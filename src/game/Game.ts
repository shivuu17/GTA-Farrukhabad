// Main Game orchestrator: renderer, loop, player, vehicles, shops, traffic, pedestrians, police, missions, and save system.
import * as THREE from 'three';
import { PHASE1_VEHICLES } from '../data/vehicles';
import { DISTRICT_VILLAGES } from '../data/villages';
import { CITY_ZONES, TEST_ZONE_BOUNDS } from '../data/zones';
import {
  AudioSystem,
  BigMapSystem,
  CattleSystem,
  EnvironmentSystem,
  HUD,
  Minimap,
  MissionsSystem,
  PedestriansSystem,
  PoliceSystem,
  QualityLevel,
  SaveGameSystem,
  ShopsSystem,
  TrafficSystem,
} from '../systems';
import { MenusUI } from '../ui/Menus';
import { dist2D } from '../utils/math';
import { PerformanceMonitor } from '../utils/performance';
import { TrainSystem } from '../world/Train';
import { WorldBuilder } from '../world/WorldBuilder';
import { CameraRig } from './CameraRig';
import { CollisionSystem } from './Collision';
import { createInitialGameState, GameState } from './GameState';
import { InputManager } from './Input';
import { Player } from './Player';
import { Vehicle } from './Vehicle';

const MISSION_BOARD_POS = { x: 4, z: -15 };

export class Game {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly state: GameState;
  private readonly input: InputManager;
  private readonly collision: CollisionSystem;
  private readonly world: WorldBuilder;
  private readonly player: Player;
  private readonly vehicles: Vehicle[] = [];
  private readonly cameraRig: CameraRig;
  private readonly audio: AudioSystem;
  private readonly minimap: Minimap;
  private readonly hud: HUD;
  private readonly menus: MenusUI;
  private readonly shops: ShopsSystem;
  private readonly pedestrians: PedestriansSystem;
  private readonly traffic: TrafficSystem;
  private readonly cattle: CattleSystem;
  private readonly bigMap: BigMapSystem;
  private readonly police: PoliceSystem;
  private readonly missions: MissionsSystem;
  private readonly saveGame: SaveGameSystem;
  private readonly env: EnvironmentSystem;
  private readonly train: TrainSystem;
  private readonly perf: PerformanceMonitor;

  private quality: QualityLevel;
  private animFrameId = 0;
  private lastTime = 0;
  private elapsedTime = 0;
  private autoSaveTimer = 30;
  private hornCooldown = 0;
  private fuelToastCooldown = 0;
  private canttWarned = false;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 380);

    this.state = createInitialGameState();
    this.saveGame = new SaveGameSystem();
    this.quality = window.innerWidth <= 820 ? 'low' : 'medium';
    this.input = new InputManager(canvas);
    this.collision = new CollisionSystem();
    this.scene.fog = new THREE.Fog(0x8ecae6, 130, 360);
    this.env = new EnvironmentSystem(this.scene);
    this.world = new WorldBuilder();
    this.world.build(this.scene, this.collision);
    this.train = new TrainSystem(this.scene);

    this.player = new Player(this.scene);
    for (const spec of PHASE1_VEHICLES) this.vehicles.push(new Vehicle(spec, this.scene));

    this.cameraRig = new CameraRig();
    this.audio = new AudioSystem();
    this.minimap = new Minimap();
    this.hud = new HUD();
    this.perf = new PerformanceMonitor();
    this.police = new PoliceSystem(this.scene, this.state, this.audio);

    this.menus = new MenusUI(this.input, {
      onContinue: () => this.continueSavedGame(),
      onNewGame: () => this.startNewGame(),
      onResume: () => this.resumeGame(),
      onRestart: () => this.restartGame(),
      onCancelMission: () => this.missions.cancelActiveMission(),
      onSaveAndExit: () => this.saveAndExitToMenu(),
      onAcceptMission: (id) => {
        this.missions.startMissionById(id);
        this.state.phase = 'playing';
      },
      onDeclineMission: () => {
        this.state.phase = 'playing';
      },
      onCloseBoard: () => {
        this.state.phase = 'playing';
      },
      onResultContinue: () => {
        this.state.phase = 'playing';
      },
      onCycleWeather: () => {
        const w = this.env.cycleWeather();
        this.menus.showToast(`Weather: ${w}`);
        return w;
      },
      onCycleQuality: () => {
        this.quality = this.quality === 'low' ? 'medium' : this.quality === 'medium' ? 'high' : 'low';
        this.applyQuality();
        return this.quality;
      },
      onToggleMute: () => {
        const next = !this.audio.isMuted();
        this.audio.setMuted(next);
        this.persistSave();
        return next;
      },
      onVolumeChange: (v) => {
        this.audio.setVolume(v);
        this.persistSave();
      },
    });

    this.missions = new MissionsSystem(this.scene, this.state, {
      onToast: (msg) => this.menus.showToast(msg),
      onSave: () => this.persistSave(),
      onOpenDialogue: (m) => {
        this.state.phase = 'dialogue';
        this.menus.showDialogue(m);
      },
      onMissionComplete: (title, reward, stars) => {
        this.audio.playMissionComplete();
        this.state.phase = 'result';
        this.menus.showResult('Mission Complete!', `${title} — +₹${reward}`, stars, 'Continue');
      },
      onMissionFail: (reason, missionId) => {
        this.audio.playMissionFail();
        this.state.phase = 'result';
        this.menus.showResult('Mission Failed', reason, null, 'Retry', () => {
          this.missions.startMissionById(missionId);
          this.state.phase = 'playing';
        });
      },
    });

    this.shops = new ShopsSystem(
      this.state,
      this.player,
      () => (this.state.activeVehicleId ? this.getVehicleById(this.state.activeVehicleId) : null),
      {
        onToast: (msg) => {
          if (msg.includes('Coin')) this.audio.playCoinSparkle();
          this.menus.showToast(msg);
        },
        onCloseShop: () => {
          if (this.state.phase === 'shop') this.state.phase = 'playing';
        },
        onPurchaseSaved: () => {
          this.audio.playBuyChaChing();
          this.persistSave();
        },
      },
    );

    this.pedestrians = new PedestriansSystem(this.scene);
    this.traffic = new TrafficSystem(this.scene, this.audio);
    this.cattle = new CattleSystem(this.scene);
    this.bigMap = new BigMapSystem(
      () => {
        if (this.state.phase === 'map') this.state.phase = 'playing';
      },
      (msg) => this.menus.showToast(msg),
    );

    window.addEventListener('resize', this.onResize);
    this.applyQuality();
    if (new URLSearchParams(window.location.search).get('debug') === '1') {
      const skipBtn = document.createElement('button');
      skipBtn.textContent = 'Skip +4h';
      skipBtn.className = 'setting-btn';
      skipBtn.style.cssText = 'position:fixed;top:36px;left:50%;transform:translateX(-50%);z-index:90;';
      skipBtn.addEventListener('click', () => {
        this.env.skipHours(4);
        this.menus.showToast(`Time: ${this.env.getFormattedClock()}`);
      });
      document.body.appendChild(skipBtn);
    }
    this.menus.showStartScreen(this.saveGame.hasSave());
    this.hud.setVisible(false);
  }

  public start(): void {
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private applyQuality(): void {
    const pr = this.quality === 'low' ? 1.0 : this.quality === 'medium' ? Math.min(window.devicePixelRatio, 1.25) : Math.min(window.devicePixelRatio, 1.5);
    this.renderer.setPixelRatio(pr);
    this.renderer.shadowMap.enabled = this.quality !== 'low';
    this.env.setShadowsEnabled(this.quality !== 'low');
  }

  private continueSavedGame(): void {
    this.audio.unlock();
    const data = this.saveGame.load();
    if (data) {
      this.state.money = data.money;
      this.state.bankBalance = data.bankBalance;
      this.state.health = Math.max(20, data.health);
      this.state.currentZone = data.currentZone;
      this.state.shirtColor = data.shirtColor;
      this.state.completedMissions = data.completedMissions ?? [];
      this.state.collectedCoins = data.collectedCoins ?? [];
      this.state.fuel = data.fuel ?? 100;
      if (data.timeOfDay !== undefined) this.env.timeOfDay = data.timeOfDay;
      if (data.muted !== undefined) this.audio.setMuted(data.muted);
      if (data.volume !== undefined) this.audio.setVolume(data.volume);
      if (data.quality) {
        this.quality = data.quality;
        this.applyQuality();
      }
      this.player.setShirtColor(this.state.shirtColor);
      this.player.setPosition(data.playerX, data.playerZ);
      this.missions.syncCollectedCoins();
    }
    this.enterPlayState();
  }

  private startNewGame(): void {
    this.audio.unlock();
    this.saveGame.clear();
    this.resetWorldAndState();
    this.enterPlayState();
  }

  private enterPlayState(): void {
    this.state.phase = 'playing';
    this.menus.hideStartScreen();
    this.menus.hidePauseMenu();
    this.hud.setVisible(true);
    this.hud.triggerZoneBanner(this.state.currentZone);
    this.menus.setMobileMode(this.state.inVehicle);
  }

  private pauseGame(): void {
    if (this.state.phase !== 'playing') return;
    this.state.phase = 'paused';
    this.audio.updateEngine(false, 0, null);
    this.menus.showPauseMenu(
      this.state,
      this.missions.active !== null,
      this.env.weather,
      this.quality,
      this.audio.isMuted(),
      this.audio.getVolume(),
    );
  }

  private resumeGame(): void {
    if (this.state.phase !== 'paused') return;
    this.state.phase = 'playing';
    this.menus.hidePauseMenu();
  }

  private saveAndExitToMenu(): void {
    this.persistSave();
    this.menus.hidePauseMenu();
    this.hud.setVisible(false);
    this.state.phase = 'start';
    this.menus.showStartScreen(this.saveGame.hasSave());
  }

  private restartGame(): void {
    this.resetWorldAndState();
    this.enterPlayState();
  }

  private resetWorldAndState(): void {
    this.player.reset();
    for (const v of this.vehicles) v.reset();
    this.shops.close();
    this.police.clearWanted();
    this.missions.cancelActiveMission();
    this.state.money = 500;
    this.state.bankBalance = 0;
    this.state.health = 100;
    this.state.fuel = 100;
    this.state.shirtColor = 0x2b6cb0;
    this.state.completedMissions = [];
    this.state.collectedCoins = [];
    this.state.inVehicle = false;
    this.state.activeVehicleId = null;
    this.state.activeVehicleName = null;
    this.state.speedKmh = 0;
    this.canttWarned = false;
    this.missions.syncCollectedCoins();
    this.cameraRig.reset(this.player.heading);
  }

  private persistSave(): void {
    const av = this.state.activeVehicleId ? this.getVehicleById(this.state.activeVehicleId) : null;
    this.saveGame.save({
      money: this.state.money,
      bankBalance: this.state.bankBalance,
      health: this.state.health,
      playerX: av ? av.x : this.player.x,
      playerZ: av ? av.z : this.player.z,
      currentZone: this.state.currentZone,
      shirtColor: this.state.shirtColor,
      completedMissions: this.state.completedMissions,
      collectedCoins: this.state.collectedCoins,
      fuel: this.state.fuel,
      timeOfDay: this.env.timeOfDay,
      muted: this.audio.isMuted(),
      volume: this.audio.getVolume(),
      quality: this.quality,
      savedAt: Date.now(),
    });
  }

  private loop = (now: number): void => {
    this.animFrameId = requestAnimationFrame(this.loop);
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.perf.update(dt);
    const inputSnap = this.input.getSnapshot();

    if (inputSnap.pausePressed) {
      if (this.state.phase === 'map') {
        this.bigMap.close();
        this.state.phase = 'playing';
      } else if (this.state.phase === 'shop') {
        this.shops.close();
        this.state.phase = 'playing';
      } else if (this.state.phase === 'playing') {
        this.pauseGame();
      } else if (this.state.phase === 'paused') {
        this.resumeGame();
      }
    }

    if (inputSnap.mapPressed) {
      if (this.state.phase === 'playing') {
        const av = this.state.activeVehicleId ? this.getVehicleById(this.state.activeVehicleId) : null;
        this.state.phase = 'map';
        this.bigMap.open(av ? av.x : this.player.x, av ? av.z : this.player.z, av ? av.heading : this.player.heading);
      } else if (this.state.phase === 'map') {
        this.bigMap.close();
        this.state.phase = 'playing';
      }
    }

    if (this.state.phase === 'start') {
      this.cameraRig.updateMenuPan(this.camera, dt);
      this.env.update(dt * 0.2, 45, -5, 0);
    } else if (this.state.phase === 'playing') {
      this.elapsedTime += dt;
      this.autoSaveTimer -= dt;
      if (this.autoSaveTimer <= 0) {
        this.persistSave();
        this.autoSaveTimer = 30;
      }
      const av = this.state.activeVehicleId ? this.getVehicleById(this.state.activeVehicleId) : null;
      const px = av ? av.x : this.player.x;
      const pz = av ? av.z : this.player.z;
      const rainScale = this.quality === 'low' ? 0.4 : this.quality === 'medium' ? 0.75 : 1.0;
      this.env.update(dt, px, pz, rainScale);
      this.world.update(this.elapsedTime, px, pz, this.env.isNight, this.env.weather === 'rain');
      this.train.update(dt, px, pz, () => this.audio.playTrainHorn());
      this.audio.updateAmbient(dt, this.env.isNight, this.env.weather === 'rain', px > 175);
      this.updatePlaying(dt, inputSnap);
    } else {
      this.audio.updateEngine(false, 0, null);
    }

    this.renderer.render(this.scene, this.camera);
  };

  private updatePlaying(dt: number, inputSnap: ReturnType<InputManager['getSnapshot']>): void {
    if (this.state.boundaryToastTimer > 0) this.state.boundaryToastTimer -= dt;
    if (this.hornCooldown > 0) this.hornCooldown -= dt;
    if (this.fuelToastCooldown > 0) this.fuelToastCooldown -= dt;

    let hitBoundary = false;
    const activeVehicle = this.state.activeVehicleId ? this.getVehicleById(this.state.activeVehicleId) : null;
    const curX = activeVehicle ? activeVehicle.x : this.player.x;
    const curZ = activeVehicle ? activeVehicle.z : this.player.z;

    if (inputSnap.taxiPressed && this.state.inVehicle) {
      this.missions.toggleTaxiMode(activeVehicle, curX, curZ);
    }

    const nearGiver = !this.state.inVehicle ? this.missions.findNearbyGiver(curX, curZ) : null;
    const nearBoard = !this.state.inVehicle && dist2D(curX, curZ, MISSION_BOARD_POS.x, MISSION_BOARD_POS.z) < 4.5;
    const nearShop = this.shops.findNearestShop(curX, curZ, this.state.inVehicle);

    this.state.nearMissionGiverId = nearGiver ? nearGiver.id : null;
    this.state.nearMissionBoard = nearBoard;
    this.state.nearShopId = nearShop ? nearShop.id : null;

    if (inputSnap.interactPressed) {
      if (nearGiver) {
        this.state.phase = 'dialogue';
        this.menus.showDialogue(nearGiver);
        return;
      }
      if (nearBoard) {
        this.state.phase = 'dialogue';
        this.menus.showMissionBoard(this.state.completedMissions, (id) => {
          this.missions.startMissionById(id);
          this.state.phase = 'playing';
        });
        return;
      }
      if (nearShop) {
        this.state.phase = 'shop';
        this.audio.playShopBell();
        this.shops.open(nearShop);
        this.hud.update(this.state);
        return;
      }
    }

    if (this.state.inVehicle && activeVehicle) {
      if (inputSnap.interactPressed) {
        this.exitVehicle(activeVehicle);
      } else {
        const res = activeVehicle.update(dt, inputSnap, this.collision, this.env.weather === 'rain');
        activeVehicle.setHeadlights(this.env.isNight);
        hitBoundary = res.hitBoundary;
        this.state.speedKmh = activeVehicle.getSpeedKmh();
        this.state.fuel = activeVehicle.fuel;
        this.audio.updateEngine(true, Math.abs(activeVehicle.speed) / activeVehicle.spec.maxSpeed, activeVehicle.spec.kind);

        if (inputSnap.handbrake && Math.abs(activeVehicle.speed) > 8) {
          this.audio.playBrakeScreech();
        }
        if (res.hardCrash) {
          this.audio.playCrashThud();
          this.cameraRig.triggerShake(0.38);
          this.state.health = Math.max(0, this.state.health - 15);
          this.missions.registerCrash();
        }
        if (res.outOfFuel && this.fuelToastCooldown <= 0) {
          this.menus.showToast('Petrol khatam! Petrol pump jao');
          this.fuelToastCooldown = 3.0;
        }
        if (inputSnap.horn && this.hornCooldown <= 0) {
          this.audio.playHorn(activeVehicle.spec.kind === 'bike');
          this.hornCooldown = 0.35;
        }

        this.cameraRig.update(
          this.camera,
          activeVehicle.x,
          0,
          activeVehicle.z,
          activeVehicle.heading,
          true,
          Math.abs(activeVehicle.speed),
          inputSnap,
          dt,
        );
      }
    } else {
      hitBoundary = this.player.update(dt, inputSnap, this.cameraRig.yaw, this.collision);
      this.state.speedKmh = 0;

      let closestId: string | null = null;
      let closestDist = 3.6;
      for (const v of this.vehicles) {
        const d = dist2D(this.player.x, this.player.z, v.x, v.z);
        if (d < closestDist) {
          closestDist = d;
          closestId = v.spec.id;
        }
      }
      this.state.nearVehicleId = closestId;

      if (inputSnap.interactPressed && closestId) {
        const target = this.getVehicleById(closestId);
        if (target) this.enterVehicle(target);
      }

      this.cameraRig.update(
        this.camera,
        this.player.x,
        this.player.y,
        this.player.z,
        this.player.heading,
        false,
        0,
        inputSnap,
        dt,
      );
    }

    if (hitBoundary && this.state.boundaryToastTimer <= 0) {
      this.menus.showToast(TEST_ZONE_BOUNDS.boundaryMessage);
      this.state.boundaryToastTimer = 2.6;
    }

    const finalV = this.state.activeVehicleId ? this.getVehicleById(this.state.activeVehicleId) : null;
    const px = finalV ? finalV.x : this.player.x;
    const pz = finalV ? finalV.z : this.player.z;
    const pHead = finalV ? finalV.heading : this.player.heading;

    this.updateZoneDetection(px, pz);

    const cattleRes = this.cattle.update(dt, px, pz, this.state.inVehicle && inputSnap.horn);
    if (cattleRes.blockedByCattle && finalV) {
      finalV.speed *= 0.2;
      finalV.x += cattleRes.pushX * 0.4;
      finalV.z += cattleRes.pushZ * 0.4;
    }

    if (this.bigMap.waypoint && dist2D(px, pz, this.bigMap.waypoint.x, this.bigMap.waypoint.z) < 26) {
      this.menus.showToast(`Pahunch gaye: ${this.bigMap.waypoint.label}!`);
      this.bigMap.waypoint = null;
    }

    const hitPedHard = this.pedestrians.update(
      dt,
      px,
      pz,
      finalV ? finalV.x : 0,
      finalV ? finalV.z : 0,
      finalV ? Math.abs(finalV.speed) : 0,
      this.state.inVehicle,
      (msg) => this.menus.showToast(msg),
    );
    if (hitPedHard) {
      this.police.addWantedStars(this.state.wantedStars + 1, (m) => this.menus.showToast(m));
    }

    this.traffic.update(dt, px, pz);
    this.missions.update(dt, this.elapsedTime, px, pz, finalV);

    this.police.update(
      dt,
      px,
      pz,
      this.state.speedKmh,
      () => this.handleBusted(),
      (m) => this.menus.showToast(m),
    );

    if (this.state.health <= 0) {
      this.handleWasted();
      return;
    }

    const obj = this.missions.getCurrentObjective();
    this.hud.update(this.state, this.bigMap.waypoint, px, pz, pHead, obj, this.env.getFormattedClock());
    this.minimap.render(
      px,
      pz,
      pHead,
      this.state.speedKmh,
      this.vehicles,
      this.state.activeVehicleId,
      this.bigMap.waypoint,
      obj ? { x: obj.targetX, z: obj.targetZ } : null,
      this.police.getActiveCars(),
    );
  }

  private handleBusted(): void {
    const fine = Math.min(this.state.money, Math.max(100, Math.round(this.state.money * 0.1)));
    this.state.money -= fine;
    if (this.state.inVehicle) {
      this.state.inVehicle = false;
      this.state.activeVehicleId = null;
      this.state.activeVehicleName = null;
      this.player.setVisible(true);
      this.menus.setMobileMode(false);
    }
    this.player.setPosition(-35, -86); // Outside Kotwali Police Station
    this.missions.cancelActiveMission();
    this.persistSave();
    this.state.phase = 'result';
    this.menus.showResult('BUSTED / Pakde Gaye!', `Fine: ₹${fine} — Kotwali Police Station`, null, 'Continue');
  }

  private handleWasted(): void {
    const bill = Math.min(this.state.money, 200);
    this.state.money -= bill;
    this.state.health = 100;
    this.police.clearWanted();
    if (this.state.inVehicle) {
      this.state.inVehicle = false;
      this.state.activeVehicleId = null;
      this.state.activeVehicleName = null;
      this.player.setVisible(true);
      this.menus.setMobileMode(false);
    }
    this.player.setPosition(154, -45); // District Hospital
    this.missions.cancelActiveMission();
    this.persistSave();
    this.state.phase = 'result';
    this.menus.showResult('WASTED / Hospital pahuncha diye gaye', `Hospital Bill: ₹${bill}`, null, 'Continue');
  }

  private updateZoneDetection(x: number, z: number): void {
    for (const zone of CITY_ZONES) {
      if (x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ) {
        if (this.state.currentZone !== zone.name) {
          this.state.currentZone = zone.name;
          this.hud.triggerZoneBanner(`${zone.name} • ${zone.hindiName}`);
          if (zone.restricted && !this.canttWarned) {
            this.menus.showToast('Warning: Restricted Area — Fatehgarh Cantonment!');
            this.police.addWantedStars(3, (m) => this.menus.showToast(m));
            this.canttWarned = true;
          } else if (!zone.restricted) {
            this.canttWarned = false;
          }
        }
        return;
      }
    }

    for (const v of DISTRICT_VILLAGES) {
      if (dist2D(x, z, v.x, v.z) <= v.radius) {
        if (this.state.currentZone !== v.name) {
          this.state.currentZone = v.name;
          this.hud.triggerZoneBanner(`${v.name} • ${v.hindiName}`);
          this.canttWarned = false;
        }
        return;
      }
    }
  }

  private enterVehicle(vehicle: Vehicle): void {
    this.audio.playDoorClick();
    if (this.pedestrians.hasNearbyPedestrian(vehicle.x, vehicle.z, 7.5)) {
      this.police.addWantedStars(this.state.wantedStars + 1, (m) => this.menus.showToast(m));
    }
    this.state.inVehicle = true;
    this.state.activeVehicleId = vehicle.spec.id;
    this.state.activeVehicleName = vehicle.spec.name;
    this.state.fuel = vehicle.fuel;
    this.state.nearVehicleId = null;
    this.player.setVisible(false);
    this.menus.setMobileMode(true);
  }

  private exitVehicle(vehicle: Vehicle): void {
    this.audio.playDoorClick();
    this.audio.updateEngine(false, 0, null);
    vehicle.setHeadlights(false);
    const sideX = vehicle.x - Math.cos(vehicle.heading) * 2.1;
    const sideZ = vehicle.z + Math.sin(vehicle.heading) * 2.1;
    const res = this.collision.resolveCircle(sideX, sideZ, this.player.radius, TEST_ZONE_BOUNDS);
    this.player.setPosition(res.x, res.z);
    this.player.setVisible(true);

    vehicle.speed *= 0.2;
    this.state.inVehicle = false;
    this.state.activeVehicleId = null;
    this.state.activeVehicleName = null;
    this.state.speedKmh = 0;
    this.menus.setMobileMode(false);
  }

  private getVehicleById(id: string): Vehicle | null {
    for (const v of this.vehicles) {
      if (v.spec.id === id) return v;
    }
    return null;
  }

  private onResize = (): void => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  public dispose(): void {
    cancelAnimationFrame(this.animFrameId);
    window.removeEventListener('resize', this.onResize);
    this.input.dispose();
    this.world.dispose();
    this.renderer.dispose();
  }
}
