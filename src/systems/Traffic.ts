// Ambient left-hand-lane traffic: cars, bikes, autos, e-rickshaws, bus route, and Aalu Mandi trucks.
import * as THREE from 'three';
import { AudioSystem } from './Audio';

type TrafficKind = 'car' | 'bike' | 'auto' | 'erickshaw' | 'bus' | 'truck' | 'tractor';

interface TrafficUnit {
  group: THREE.Group;
  kind: TrafficKind;
  waypoints: Array<[number, number]>;
  wpIdx: number;
  x: number;
  z: number;
  heading: number;
  baseSpeed: number;
  currentSpeed: number;
  radius: number;
}

// Left-hand traffic loops (counter-clockwise outer/inner loops keep vehicles on the left side!)
const LOOP_RAILWAY_NEHRU: Array<[number, number]> = [
  [-62.5, 2.5],
  [62.5, 2.5],
  [62.5, 62.5],
  [-62.5, 62.5],
];

const LOOP_EAST_GHAT: Array<[number, number]> = [
  [67.5, -2.5],
  [137.5, -2.5],
  [137.5, 62.5],
  [67.5, 62.5],
];

const LOOP_BUS_ROUTE: Array<[number, number]> = [
  [-62.5, 137.5],
  [62.5, 137.5],
  [62.5, 2.5],
  [-62.5, 2.5],
];

const LOOP_MANDI_TRUCKS: Array<[number, number]> = [
  [-137.5, 67.5],
  [-67.5, 67.5],
  [-67.5, 137.5],
  [-137.5, 137.5],
];

const LOOP_CIVIL_NORTH: Array<[number, number]> = [
  [-137.5, -72.5],
  [62.5, -72.5],
  [62.5, -2.5],
  [-137.5, -2.5],
];

// Highway Loops (left-side driving, faster outside city)
const LOOP_HWY_WEST: Array<[number, number]> = [
  [-195, 62],
  [-310, 62],
  [-540, 236],
  [-820, 276],
  [-660, -124],
  [-560, -524],
  [-195, -78],
];

const LOOP_HWY_SOUTH: Array<[number, number]> = [
  [-4, 175],
  [16, 536],
  [-540, 244],
  [-310, 69],
  [-195, 69],
];

const LOOP_HWY_EAST: Array<[number, number]> = [
  [140, 3],
  [560, -56],
  [780, 236],
  [560, -64],
  [140, -3],
];

export class TrafficSystem {
  private readonly units: TrafficUnit[] = [];
  private hornTimer = 4.0;

  constructor(scene: THREE.Scene, private readonly audio: AudioSystem) {
    const configs: Array<{ kind: TrafficKind; loop: Array<[number, number]>; wp: number; color: number }> = [
      { kind: 'car', loop: LOOP_RAILWAY_NEHRU, wp: 0, color: 0xe2e8f0 },
      { kind: 'auto', loop: LOOP_RAILWAY_NEHRU, wp: 1, color: 0x15803d },
      { kind: 'bike', loop: LOOP_RAILWAY_NEHRU, wp: 2, color: 0x1d4ed8 },
      { kind: 'erickshaw', loop: LOOP_RAILWAY_NEHRU, wp: 3, color: 0x0284c7 },
      { kind: 'auto', loop: LOOP_EAST_GHAT, wp: 0, color: 0x16a34a },
      { kind: 'bike', loop: LOOP_EAST_GHAT, wp: 1, color: 0xdc2626 },
      { kind: 'erickshaw', loop: LOOP_EAST_GHAT, wp: 2, color: 0x0ea5e9 },
      { kind: 'car', loop: LOOP_EAST_GHAT, wp: 3, color: 0xf59e0b },
      { kind: 'bus', loop: LOOP_BUS_ROUTE, wp: 0, color: 0xb91c1c },
      { kind: 'car', loop: LOOP_BUS_ROUTE, wp: 2, color: 0x475569 },
      { kind: 'truck', loop: LOOP_MANDI_TRUCKS, wp: 0, color: 0xb45309 },
      { kind: 'truck', loop: LOOP_MANDI_TRUCKS, wp: 2, color: 0x92400e },
      { kind: 'car', loop: LOOP_CIVIL_NORTH, wp: 0, color: 0x334155 },
      { kind: 'bike', loop: LOOP_CIVIL_NORTH, wp: 2, color: 0x0f172a },
      // Highway traffic (trucks, buses, cars, autos, tractors with trolley)
      { kind: 'bus', loop: LOOP_HWY_WEST, wp: 0, color: 0xdc2626 },
      { kind: 'car', loop: LOOP_HWY_WEST, wp: 2, color: 0xf8fafc },
      { kind: 'truck', loop: LOOP_HWY_WEST, wp: 4, color: 0xb45309 },
      { kind: 'tractor', loop: LOOP_HWY_WEST, wp: 5, color: 0x15803d },
      { kind: 'bus', loop: LOOP_HWY_SOUTH, wp: 0, color: 0xb91c1c },
      { kind: 'auto', loop: LOOP_HWY_SOUTH, wp: 2, color: 0x16a34a },
      { kind: 'tractor', loop: LOOP_HWY_EAST, wp: 1, color: 0xdc2626 },
      { kind: 'car', loop: LOOP_HWY_EAST, wp: 3, color: 0x2563eb },
    ];

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const darkMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });

    for (const cfg of configs) {
      const group = new THREE.Group();
      const bodyMat = new THREE.MeshLambertMaterial({ color: cfg.color });
      const dims =
        cfg.kind === 'bus'
          ? [2.3, 2.6, 7.2]
          : cfg.kind === 'truck'
            ? [2.2, 2.4, 6.0]
            : cfg.kind === 'bike'
              ? [0.65, 1.0, 1.9]
              : cfg.kind === 'auto' || cfg.kind === 'erickshaw'
                ? [1.35, 1.6, 2.6]
                : [1.85, 1.3, 3.9];

      const body = new THREE.Mesh(unitBox, bodyMat);
      body.scale.set(dims[0], dims[1] * 0.65, dims[2]);
      body.position.y = dims[1] * 0.45;
      body.castShadow = true;
      group.add(body);

      const top = new THREE.Mesh(unitBox, darkMat);
      top.scale.set(dims[0] * 0.85, dims[1] * 0.4, dims[2] * 0.55);
      top.position.y = dims[1] * 0.9;
      group.add(top);

      if (cfg.kind === 'tractor') {
        const trolley = new THREE.Mesh(unitBox, new THREE.MeshLambertMaterial({ color: 0x78350f }));
        trolley.scale.set(2.0, 1.1, 3.2);
        trolley.position.set(0, 0.95, -4.1);
        group.add(trolley);
      }

      const startPt = cfg.loop[cfg.wp];
      const nextPt = cfg.loop[(cfg.wp + 1) % cfg.loop.length];
      const heading = Math.atan2(nextPt[0] - startPt[0], nextPt[1] - startPt[1]);

      group.position.set(startPt[0], 0, startPt[1]);
      group.rotation.y = heading;
      scene.add(group);

      const isHwy = cfg.loop === LOOP_HWY_WEST || cfg.loop === LOOP_HWY_SOUTH || cfg.loop === LOOP_HWY_EAST;
      this.units.push({
        group,
        kind: cfg.kind,
        waypoints: cfg.loop,
        wpIdx: (cfg.wp + 1) % cfg.loop.length,
        x: startPt[0],
        z: startPt[1],
        heading,
        baseSpeed:
          cfg.kind === 'tractor'
            ? 7.5
            : isHwy
              ? cfg.kind === 'car'
                ? 17
                : 13.5
              : cfg.kind === 'bike'
                ? 12
                : cfg.kind === 'bus' || cfg.kind === 'truck'
                  ? 8.5
                  : 10,
        currentSpeed: 8,
        radius: dims[2] * 0.55,
      });
    }
  }

  public update(dt: number, playerX: number, playerZ: number): void {
    this.hornTimer -= dt;

    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      const dxP = u.x - playerX;
      const dzP = u.z - playerZ;
      const distSqP = dxP * dxP + dzP * dzP;

      // Distance culling: pause & hide far traffic
      if (distSqP > 155 * 155) {
        u.group.visible = false;
        continue;
      }
      u.group.visible = true;

      const target = u.waypoints[u.wpIdx];
      const dx = target[0] - u.x;
      const dz = target[1] - u.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < 2.5) {
        u.wpIdx = (u.wpIdx + 1) % u.waypoints.length;
      }

      const desiredHeading = Math.atan2(dx, dz);
      u.heading = desiredHeading;

      // Slow down at crossings or if another traffic unit / player is right ahead
      let targetSpeed = dist < 12 ? u.baseSpeed * 0.6 : u.baseSpeed;
      const fwdX = Math.sin(u.heading);
      const fwdZ = Math.cos(u.heading);

      // Check player obstacle ahead
      const toPlayerX = playerX - u.x;
      const toPlayerZ = playerZ - u.z;
      const pDistSq = toPlayerX * toPlayerX + toPlayerZ * toPlayerZ;
      if (pDistSq < 11 * 11 && toPlayerX * fwdX + toPlayerZ * fwdZ > 0) {
        targetSpeed = 0;
        if (this.hornTimer <= 0 && distSqP < 35 * 35) {
          this.audio.playHorn(u.kind === 'bike');
          this.hornTimer = 3.5;
        }
      }

      // Check other traffic ahead
      for (let j = 0; j < this.units.length; j++) {
        if (i === j) continue;
        const other = this.units[j];
        const ox = other.x - u.x;
        const oz = other.z - u.z;
        const oDistSq = ox * ox + oz * oz;
        const minGap = u.radius + other.radius + 3.0;
        if (oDistSq < minGap * minGap && ox * fwdX + oz * fwdZ > 0) {
          targetSpeed = 0;
          break;
        }
      }

      u.currentSpeed += (targetSpeed - u.currentSpeed) * Math.min(1, dt * 4);
      u.x += fwdX * u.currentSpeed * dt;
      u.z += fwdZ * u.currentSpeed * dt;

      u.group.position.set(u.x, 0, u.z);
      u.group.rotation.y = u.heading;
    }
  }
}
