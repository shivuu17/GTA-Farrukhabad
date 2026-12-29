// Ambient pedestrians (50 low-poly NPCs) with distance culling, vehicle dodge, and hit-and-run reaction.
import * as THREE from 'three';
import { DISTRICT_VILLAGES } from '../data/villages';
import { createSeededRandom } from '../utils/random';

interface Pedestrian {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  x: number;
  z: number;
  heading: number;
  speed: number;
  walkPhase: number;
  turnTimer: number;
  state: 'walk' | 'fallen' | 'flee';
  stateTimer: number;
}

const SHIRT_COLORS = [0xe63946, 0x457b9d, 0xf4a261, 0x2a9d8f, 0xe9c46a, 0x8338ec, 0xfb8500];

const WALK_ZONES: Array<{ x1: number; z1: number; x2: number; z2: number }> = [
  // Railway Road footpaths
  { x1: -58, z1: -9, x2: 58, z2: -7 },
  { x1: -58, z1: 7, x2: 58, z2: 9 },
  // Sadar Bazar crowd
  { x1: 76, z1: 8, x2: 130, z2: 55 },
  { x1: 82, z1: 14, x2: 125, z2: 50 },
  // Nehru Road Market
  { x1: -55, z1: 56, x2: 55, z2: 74 },
  // Old City
  { x1: 76, z1: -62, x2: 128, z2: -14 },
  // Bus Stand & Aalu Mandi
  { x1: -28, z1: 130, x2: 32, z2: 156 },
  { x1: -125, z1: 132, x2: -80, z2: 156 },
  // Civil Lines & Awas Vikas
  { x1: -130, z1: -68, x2: -80, z2: -20 },
  { x1: -130, z1: 20, x2: -80, z2: 72 },
  // Panchal Ghat
  { x1: 186, z1: -32, x2: 200, z2: -8 },
];

export class PedestriansSystem {
  private readonly peds: Pedestrian[] = [];
  private hitToastCooldown = 0;

  constructor(scene: THREE.Scene) {
    const rng = createSeededRandom(55123);
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xd99b72 });
    const pantsMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const shirtMats = SHIRT_COLORS.map((c) => new THREE.MeshLambertMaterial({ color: c }));

    const torsoGeo = new THREE.BoxGeometry(0.46, 0.66, 0.28);
    const headGeo = new THREE.BoxGeometry(0.3, 0.3, 0.3);
    const legGeo = new THREE.BoxGeometry(0.18, 0.66, 0.18);
    legGeo.translate(0, -0.33, 0);

    const allZones = [
      ...WALK_ZONES,
      ...DISTRICT_VILLAGES.map((v) => ({
        x1: v.x - 28,
        z1: v.z - 16,
        x2: v.x + 28,
        z2: v.z + 28,
      })),
    ];

    for (let i = 0; i < 80; i++) {
      const zone = allZones[i % allZones.length];
      const x = zone.x1 + rng() * (zone.x2 - zone.x1);
      const z = zone.z1 + rng() * (zone.z2 - zone.z1);

      const group = new THREE.Group();
      const torso = new THREE.Mesh(torsoGeo, shirtMats[i % shirtMats.length]);
      torso.position.y = 1.0;
      group.add(torso);

      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.y = 1.52;
      group.add(head);

      const leftLeg = new THREE.Mesh(legGeo, pantsMat);
      leftLeg.position.set(-0.12, 0.68, 0);
      group.add(leftLeg);

      const rightLeg = new THREE.Mesh(legGeo, pantsMat);
      rightLeg.position.set(0.12, 0.68, 0);
      group.add(rightLeg);

      const heading = rng() * Math.PI * 2;
      group.position.set(x, 0, z);
      group.rotation.y = heading;
      scene.add(group);

      this.peds.push({
        group,
        leftLeg,
        rightLeg,
        x,
        z,
        heading,
        speed: 1.5 + rng() * 0.9,
        walkPhase: rng() * 6,
        turnTimer: 2 + rng() * 4,
        state: 'walk',
        stateTimer: 0,
      });
    }
  }

  public hasNearbyPedestrian(x: number, z: number, radius: number): boolean {
    const rSq = radius * radius;
    for (let i = 0; i < this.peds.length; i++) {
      const dx = this.peds[i].x - x;
      const dz = this.peds[i].z - z;
      if (dx * dx + dz * dz < rSq) return true;
    }
    return false;
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    vehX: number,
    vehZ: number,
    vehSpeedAbs: number,
    inVehicle: boolean,
    onHitToast: (msg: string) => void,
  ): boolean {
    if (this.hitToastCooldown > 0) this.hitToastCooldown -= dt;
    let hitHard = false;

    for (let i = 0; i < this.peds.length; i++) {
      const p = this.peds[i];
      const dxP = p.x - playerX;
      const dzP = p.z - playerZ;
      const distSqP = dxP * dxP + dzP * dzP;

      // Distance culling: only update NPCs within 115m
      if (distSqP > 115 * 115) {
        p.group.visible = false;
        continue;
      }
      p.group.visible = true;

      if (p.state === 'fallen') {
        p.stateTimer -= dt;
        p.group.rotation.x = Math.PI * 0.48;
        if (p.stateTimer <= 0) {
          p.group.rotation.x = 0;
          p.state = 'flee';
          p.stateTimer = 4.0;
        }
        continue;
      }

      // Vehicle proximity dodge / hit check
      if (inVehicle && vehSpeedAbs > 1.5) {
        const dxV = p.x - vehX;
        const dzV = p.z - vehZ;
        const distSqV = dxV * dxV + dzV * dzV;

        if (distSqV < 2.2 * 2.2) {
          p.state = 'fallen';
          p.stateTimer = 1.6;
          p.heading = Math.atan2(dxV, dzV);
          if (vehSpeedAbs > 10) hitHard = true;
          if (this.hitToastCooldown <= 0) {
            onHitToast('Dhyaan se chalao!');
            this.hitToastCooldown = 2.5;
          }
          continue;
        } else if (distSqV < 6.5 * 6.5 && vehSpeedAbs > 6) {
          // Step aside / jump away from fast vehicle
          p.heading = Math.atan2(dxV, dzV);
          p.x += Math.sin(p.heading) * 4.5 * dt;
          p.z += Math.cos(p.heading) * 4.5 * dt;
        }
      }

      let moveSpeed = p.speed;
      if (p.state === 'flee') {
        moveSpeed = 4.8;
        p.stateTimer -= dt;
        if (p.stateTimer <= 0) p.state = 'walk';
      } else {
        p.turnTimer -= dt;
        if (p.turnTimer <= 0) {
          p.heading += ((i % 2 === 0 ? 1 : -1) * Math.PI) / 2;
          p.turnTimer = 3 + (i % 4);
        }
      }

      p.x += Math.sin(p.heading) * moveSpeed * dt;
      p.z += Math.cos(p.heading) * moveSpeed * dt;

      // Keep inside district bounds
      if (p.x < -980 || p.x > 940 || p.z < -800 || p.z > 700) {
        p.heading += Math.PI;
        p.x = Math.max(-980, Math.min(940, p.x));
        p.z = Math.max(-800, Math.min(700, p.z));
      }

      p.walkPhase += dt * moveSpeed * 3.5;
      const swing = Math.sin(p.walkPhase) * 0.55;
      p.leftLeg.rotation.x = swing;
      p.rightLeg.rotation.x = -swing;

      p.group.position.set(p.x, 0, p.z);
      p.group.rotation.y = p.heading;
    }
    return hitHard;
  }
}
