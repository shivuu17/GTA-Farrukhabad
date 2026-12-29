// Wanted stars (0-5), Police car spawning/pursuit, siren, flashing lights, Busted, and Escape cooldown.
import * as THREE from 'three';
import { GameState } from '../game/GameState';
import { dist2D } from '../utils/math';
import { AudioSystem } from './Audio';

interface PoliceCar {
  group: THREE.Group;
  redLight: THREE.Mesh;
  blueLight: THREE.Mesh;
  x: number;
  z: number;
  heading: number;
  speed: number;
  active: boolean;
}

const POLICE_SPAWN_POINTS: Array<[number, number]> = [
  [-35, -80], // Kotwali Police Station
  [65, -4], // Lal Darwaza
  [-65, 65], // Nehru Road
  [140, 65], // Fatehgarh edge
  [-310, 65], // Barhpur Highway
];

function createPoliceLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POLICE • पुलिस', 128, 32);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class PoliceSystem {
  private readonly cars: PoliceCar[] = [];
  private readonly roadblocks: THREE.Group[] = [];
  private escapeTimer = 0;
  private bustedTimer = 0;
  private sirenTimer = 0;
  private lightPhase = 0;

  constructor(
    scene: THREE.Scene,
    private readonly state: GameState,
    private readonly audio: AudioSystem,
  ) {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const blueMat = new THREE.MeshLambertMaterial({ color: 0x1e3a8a });
    const labelTex = createPoliceLabelTexture();
    const labelMat = new THREE.MeshBasicMaterial({ map: labelTex });
    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x111827 });

    for (let i = 0; i < 5; i++) {
      const group = new THREE.Group();

      const body = new THREE.Mesh(unitBox, whiteMat);
      body.scale.set(2.0, 0.65, 4.3);
      body.position.y = 0.62;
      body.castShadow = true;
      group.add(body);

      const cabin = new THREE.Mesh(unitBox, blueMat);
      cabin.scale.set(1.7, 0.54, 2.1);
      cabin.position.set(0, 1.18, -0.15);
      group.add(cabin);

      const signPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.45), labelMat);
      signPlane.position.set(0, 0.65, 2.16);
      group.add(signPlane);

      const redLight = new THREE.Mesh(
        unitBox,
        new THREE.MeshBasicMaterial({ color: 0xef4444 }),
      );
      redLight.scale.set(0.45, 0.2, 0.3);
      redLight.position.set(-0.35, 1.54, -0.1);
      group.add(redLight);

      const blueLight = new THREE.Mesh(
        unitBox,
        new THREE.MeshBasicMaterial({ color: 0x3b82f6 }),
      );
      blueLight.scale.set(0.45, 0.2, 0.3);
      blueLight.position.set(0.35, 1.54, -0.1);
      group.add(blueLight);

      const wGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 10);
      wGeo.rotateZ(Math.PI / 2);
      for (const [wx, wz] of [
        [-0.95, 1.3],
        [0.95, 1.3],
        [-0.95, -1.3],
        [0.95, -1.3],
      ]) {
        const w = new THREE.Mesh(wGeo, wheelMat);
        w.position.set(wx, 0.36, wz);
        group.add(w);
      }

      group.visible = false;
      scene.add(group);
      this.cars.push({
        group,
        redLight,
        blueLight,
        x: -35,
        z: -80,
        heading: 0,
        speed: 0,
        active: false,
      });
    }

    // Highway roadblocks for 5-star chase
    const barMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });
    for (const [rx, rz] of [
      [-235, 65],
      [-235, -75],
    ]) {
      const rb = new THREE.Group();
      const bar = new THREE.Mesh(unitBox, barMat);
      bar.scale.set(1.0, 1.1, 10.5);
      bar.position.set(rx, 0.55, rz);
      rb.add(bar);
      rb.visible = false;
      scene.add(rb);
      this.roadblocks.push(rb);
    }
  }

  public addWantedStars(targetMinStars: number, onToast: (msg: string) => void): void {
    const next = Math.min(5, Math.max(this.state.wantedStars, targetMinStars));
    if (next > this.state.wantedStars) {
      this.state.wantedStars = next;
      this.escapeTimer = 0;
      this.syncActiveCount();
      onToast(`Wanted Level: ${next} ★`);
    }
  }

  public clearWanted(): void {
    this.state.wantedStars = 0;
    this.escapeTimer = 0;
    this.bustedTimer = 0;
    for (const c of this.cars) {
      c.active = false;
      c.group.visible = false;
    }
    for (const rb of this.roadblocks) rb.visible = false;
  }

  private syncActiveCount(): void {
    const needed = this.state.wantedStars;
    for (let i = 0; i < this.cars.length; i++) {
      const c = this.cars[i];
      if (i < needed && !c.active) {
        const sp = POLICE_SPAWN_POINTS[i % POLICE_SPAWN_POINTS.length];
        c.x = sp[0];
        c.z = sp[1];
        c.speed = 0;
        c.active = true;
        c.group.visible = true;
      } else if (i >= needed) {
        c.active = false;
        c.group.visible = false;
      }
    }
    const showRoadblocks = this.state.wantedStars >= 5;
    for (const rb of this.roadblocks) rb.visible = showRoadblocks;
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    playerSpeedKmh: number,
    onBusted: () => void,
    onToast: (msg: string) => void,
  ): void {
    if (this.state.wantedStars <= 0) return;

    this.lightPhase += dt * 10;
    this.sirenTimer -= dt;
    if (this.sirenTimer <= 0) {
      this.audio.playSirenStep(Math.floor(this.lightPhase) % 2 === 0);
      this.sirenTimer = 0.42;
    }

    let anyClose = false;
    let touching = false;

    for (let i = 0; i < this.cars.length; i++) {
      const c = this.cars[i];
      if (!c.active) continue;

      // Flash red/blue lights
      const flash = Math.sin(this.lightPhase) > 0;
      c.redLight.visible = flash;
      c.blueLight.visible = !flash;

      const d = dist2D(c.x, c.z, playerX, playerZ);
      if (d < 75) anyClose = true;
      if (d < 6.0) touching = true;

      // Reposition far police car closer on road if > 190m away
      if (d > 190) {
        c.x = playerX + (i % 2 === 0 ? 75 : -75);
        c.z = playerZ + (i < 2 ? 75 : -75);
      }

      // Steer toward player (box-in offset per car index)
      const offsetAngle = (i - 1) * 0.45;
      const dx = playerX + Math.sin(offsetAngle) * 3 - c.x;
      const dz = playerZ + Math.cos(offsetAngle) * 3 - c.z;
      c.heading = Math.atan2(dx, dz);

      const targetSpeed = d > 10 ? 18 + this.state.wantedStars * 1.4 : d > 4.2 ? 9 : 0;
      c.speed += (targetSpeed - c.speed) * Math.min(1, dt * 3.5);
      c.x += Math.sin(c.heading) * c.speed * dt;
      c.z += Math.cos(c.heading) * c.speed * dt;

      c.group.position.set(c.x, 0, c.z);
      c.group.rotation.y = c.heading;
    }

    // Busted check: touching/close for 3s while player is slow/stopped
    if (touching && playerSpeedKmh < 14) {
      this.bustedTimer += dt;
      if (this.bustedTimer >= 3.0) {
        this.clearWanted();
        onBusted();
        return;
      }
    } else {
      this.bustedTimer = Math.max(0, this.bustedTimer - dt * 1.5);
    }

    // Escape check: no police within 75m for 30s
    if (!anyClose) {
      this.escapeTimer += dt;
      if (this.escapeTimer >= 30) {
        this.escapeTimer = 0;
        this.state.wantedStars = Math.max(0, this.state.wantedStars - 1);
        this.syncActiveCount();
        onToast('Police peeche chhoot gayi');
      }
    } else {
      this.escapeTimer = 0;
    }
  }

  public getActiveCars(): Array<{ x: number; z: number }> {
    const out: Array<{ x: number; z: number }> = [];
    for (const c of this.cars) {
      if (c.active) out.push({ x: c.x, z: c.z });
    }
    return out;
  }
}
