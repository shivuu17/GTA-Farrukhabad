// Missions (6 story missions + Mission Board), Taxi mode, and 30 collectible Farrukhabad coins.
import * as THREE from 'three';
import { FARRU_COINS, MISSIONS, MissionDef, TAXI_DESTINATIONS } from '../data/missions';
import { GameState } from '../game/GameState';
import { Vehicle } from '../game/Vehicle';
import { dist2D } from '../utils/math';

export interface ActiveMissionRuntime {
  def: MissionDef;
  stepIdx: number;
  timeLeft: number;
  crashes: number;
}

export interface TaxiJob {
  active: boolean;
  pickedUp: boolean;
  pickupX: number;
  pickupZ: number;
  dropX: number;
  dropZ: number;
  dropName: string;
  fare: number;
}

export interface MissionCallbacks {
  onToast: (msg: string) => void;
  onMissionComplete: (title: string, reward: number, stars: number) => void;
  onMissionFail: (reason: string, missionId: string) => void;
  onOpenDialogue: (mission: MissionDef) => void;
  onSave: () => void;
}

export class MissionsSystem {
  private readonly markerRing: THREE.Mesh;
  private readonly coinMeshes: Array<{ id: string; x: number; z: number; mesh: THREE.Mesh }> = [];
  private readonly giverMeshes: Array<{ mission: MissionDef; mesh: THREE.Group }> = [];

  public active: ActiveMissionRuntime | null = null;
  public taxi: TaxiJob | null = null;

  constructor(
    scene: THREE.Scene,
    private readonly state: GameState,
    private readonly callbacks: MissionCallbacks,
  ) {
    // Glowing target ring for active mission/taxi step
    const ringGeo = new THREE.RingGeometry(2.2, 3.2, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
    });
    this.markerRing = new THREE.Mesh(ringGeo, ringMat);
    this.markerRing.position.y = 0.22;
    this.markerRing.visible = false;
    scene.add(this.markerRing);

    // NPC mission givers with "!" floating marker
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xd99b72 });
    const shirtMat = new THREE.MeshLambertMaterial({ color: 0x059669 });
    const bangMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    for (const m of MISSIONS) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.3), shirtMat);
      body.position.y = 1.0;
      g.add(body);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), skinMat);
      head.position.y = 1.56;
      g.add(head);
      const bang = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.18), bangMat);
      bang.position.y = 2.3;
      g.add(bang);

      g.position.set(m.giverX, 0, m.giverZ);
      scene.add(g);
      this.giverMeshes.push({ mission: m, mesh: g });
    }

    // 30 Collectible Farrukhabad Coins
    const coinGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.14, 14);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshLambertMaterial({ color: 0xfacc15, emissive: 0x854d0e });

    for (const c of FARRU_COINS) {
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      mesh.position.set(c.x, 1.0, c.z);
      scene.add(mesh);
      this.coinMeshes.push({ id: c.id, x: c.x, z: c.z, mesh });
    }
  }

  public syncCollectedCoins(): void {
    for (const c of this.coinMeshes) {
      c.mesh.visible = !this.state.collectedCoins.includes(c.id);
    }
  }

  public startMissionById(id: string): void {
    const def = MISSIONS.find((m) => m.id === id);
    if (!def) return;
    this.taxi = null;
    this.active = {
      def,
      stepIdx: 0,
      timeLeft: def.timeLimitSec ?? 0,
      crashes: 0,
    };
    this.callbacks.onToast(`Mission Started: ${def.title}`);
  }

  public cancelActiveMission(): void {
    if (this.active) {
      this.active = null;
      this.markerRing.visible = false;
      this.callbacks.onToast('Mission cancelled');
    }
  }

  public registerCrash(): void {
    if (!this.active) return;
    this.active.crashes += 1;
    const maxC = this.active.def.maxCrashes;
    if (maxC && this.active.crashes >= maxC) {
      const id = this.active.def.id;
      this.active = null;
      this.markerRing.visible = false;
      this.callbacks.onMissionFail('Sawari darr gayi (too many crashes)!', id);
    }
  }

  public toggleTaxiMode(vehicle: Vehicle | null, playerX: number, playerZ: number): void {
    if (this.active) {
      this.callbacks.onToast('Finish active mission first!');
      return;
    }
    if (!vehicle || (vehicle.spec.kind !== 'auto' && vehicle.spec.kind !== 'car' && vehicle.spec.kind !== 'erickshaw')) {
      this.callbacks.onToast('Taxi mode ke liye Auto ya Car chalao!');
      return;
    }
    if (this.taxi) {
      this.taxi = null;
      this.markerRing.visible = false;
      this.callbacks.onToast('Taxi mode off');
      return;
    }
    const dest = TAXI_DESTINATIONS[Math.floor(Math.random() * TAXI_DESTINATIONS.length)];
    const dist = dist2D(playerX, playerZ, dest.x, dest.z);
    const fare = Math.max(80, Math.round(dist * 0.45));
    this.taxi = {
      active: true,
      pickedUp: true,
      pickupX: playerX,
      pickupZ: playerZ,
      dropX: dest.x,
      dropZ: dest.z,
      dropName: dest.name,
      fare,
    };
    this.callbacks.onToast(`Taxi Passenger: Drop at ${dest.name} (₹${fare})`);
  }

  public findNearbyGiver(x: number, z: number): MissionDef | null {
    if (this.active) return null;
    for (const g of this.giverMeshes) {
      if (this.state.completedMissions.includes(g.mission.id)) continue;
      if (dist2D(x, z, g.mission.giverX, g.mission.giverZ) < 4.5) {
        return g.mission;
      }
    }
    return null;
  }

  public update(
    dt: number,
    elapsed: number,
    playerX: number,
    playerZ: number,
    activeVehicle: Vehicle | null,
  ): void {
    // Rotate coins & check collection
    for (let i = 0; i < this.coinMeshes.length; i++) {
      const c = this.coinMeshes[i];
      if (!c.mesh.visible) continue;
      c.mesh.rotation.z = elapsed * 2.5;
      if (dist2D(playerX, playerZ, c.x, c.z) < 2.8) {
        c.mesh.visible = false;
        if (!this.state.collectedCoins.includes(c.id)) {
          this.state.collectedCoins.push(c.id);
          this.state.money += 100;
          this.callbacks.onToast(`Farrukhabad Coin! +₹100 (${this.state.collectedCoins.length}/30)`);
          this.callbacks.onSave();
        }
      }
    }

    // Hide completed mission givers
    for (const g of this.giverMeshes) {
      g.mesh.visible = !this.active && !this.state.completedMissions.includes(g.mission.id);
    }

    // Active Mission update
    if (this.active) {
      const m = this.active;
      const step = m.def.steps[m.stepIdx];
      this.markerRing.visible = true;
      this.markerRing.position.set(step.targetX, 0.22, step.targetZ);

      if (m.def.timeLimitSec) {
        m.timeLeft -= dt;
        if (m.timeLeft <= 0) {
          const id = m.def.id;
          this.active = null;
          this.markerRing.visible = false;
          this.callbacks.onMissionFail('Samay samapt ho gaya!', id);
          return;
        }
      }

      if (activeVehicle && activeVehicle.health <= 0 && step.requireVehicleKind) {
        const id = m.def.id;
        this.active = null;
        this.markerRing.visible = false;
        this.callbacks.onMissionFail('Gaadi kharab ho gayi!', id);
        return;
      }

      const d = dist2D(playerX, playerZ, step.targetX, step.targetZ);
      const vehicleOk =
        !step.requireVehicleKind ||
        (activeVehicle !== null &&
          (step.requireVehicleKind === 'any' || activeVehicle.spec.kind === step.requireVehicleKind));

      if (d <= step.radius && vehicleOk) {
        m.stepIdx += 1;
        if (m.stepIdx >= m.def.steps.length) {
          // Mission Complete!
          let finalReward = m.def.reward;
          if (m.def.id === 'm4_aalu_truck' && activeVehicle) {
            finalReward = Math.max(400, Math.round(m.def.reward * (activeVehicle.health / 100)));
          }
          const stars = m.crashes === 0 && (!m.def.timeLimitSec || m.timeLeft > 20) ? 3 : m.crashes <= 2 ? 2 : 1;
          this.state.money += finalReward;
          if (!this.state.completedMissions.includes(m.def.id)) {
            this.state.completedMissions.push(m.def.id);
          }
          const title = m.def.title;
          this.active = null;
          this.markerRing.visible = false;
          this.callbacks.onSave();
          this.callbacks.onMissionComplete(title, finalReward, stars);
        } else {
          this.callbacks.onToast(m.def.steps[m.stepIdx].instruction);
        }
      }
      return;
    }

    // Taxi mode update
    if (this.taxi) {
      this.markerRing.visible = true;
      this.markerRing.position.set(this.taxi.dropX, 0.22, this.taxi.dropZ);
      if (activeVehicle && dist2D(playerX, playerZ, this.taxi.dropX, this.taxi.dropZ) < 9) {
        this.state.money += this.taxi.fare;
        this.callbacks.onToast(`Sawari utari! +₹${this.taxi.fare}`);
        this.taxi = null;
        this.markerRing.visible = false;
        this.callbacks.onSave();
      }
      return;
    }

    this.markerRing.visible = false;
  }

  public getCurrentObjective(): { text: string; targetX: number; targetZ: number; timeLeft?: number } | null {
    if (this.active) {
      const step = this.active.def.steps[this.active.stepIdx];
      return {
        text: step.instruction,
        targetX: step.targetX,
        targetZ: step.targetZ,
        timeLeft: this.active.def.timeLimitSec ? Math.max(0, Math.ceil(this.active.timeLeft)) : undefined,
      };
    }
    if (this.taxi) {
      return {
        text: `Taxi Drop: ${this.taxi.dropName}`,
        targetX: this.taxi.dropX,
        targetZ: this.taxi.dropZ,
      };
    }
    return null;
  }
}
