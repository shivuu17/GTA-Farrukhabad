// Cattle obstacles near village roads and fields: never harmed, slow/block vehicles, move aside on horn.
import * as THREE from 'three';
import { DISTRICT_VILLAGES } from '../data/villages';
import { createSeededRandom } from '../utils/random';

interface CowUnit {
  group: THREE.Group;
  x: number;
  z: number;
  heading: number;
  moveTimer: number;
}

export class CattleSystem {
  private readonly cattle: CowUnit[] = [];

  constructor(scene: THREE.Scene) {
    const rng = createSeededRandom(88412);
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
    const brownMat = new THREE.MeshLambertMaterial({ color: 0x78350f });

    for (const v of DISTRICT_VILLAGES) {
      // Place 3 cattle per village (1 near road/entry, 2 near fields)
      const offsets: Array<[number, number]> = [
        [v.entrySignPos[0] - v.x + 6, v.entrySignPos[1] - v.z + 4],
        [-36 + rng() * 14, -36 + rng() * 14],
        [32 + rng() * 14, 32 + rng() * 14],
      ];

      offsets.forEach(([ox, oz], idx) => {
        const group = new THREE.Group();
        const mat = idx % 2 === 0 ? whiteMat : brownMat;

        const body = new THREE.Mesh(unitBox, mat);
        body.scale.set(0.85, 0.8, 1.7);
        body.position.y = 0.85;
        body.castShadow = true;
        group.add(body);

        const head = new THREE.Mesh(unitBox, mat);
        head.scale.set(0.45, 0.45, 0.55);
        head.position.set(0, 1.15, 0.95);
        group.add(head);

        const x = v.x + ox;
        const z = v.z + oz;
        const heading = rng() * Math.PI * 2;
        group.position.set(x, 0, z);
        group.rotation.y = heading;
        scene.add(group);

        this.cattle.push({ group, x, z, heading, moveTimer: 0 });
      });
    }
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    hornActive: boolean,
  ): { blockedByCattle: boolean; pushX: number; pushZ: number } {
    let blockedByCattle = false;
    let pushX = 0;
    let pushZ = 0;

    for (let i = 0; i < this.cattle.length; i++) {
      const c = this.cattle[i];
      const dx = c.x - playerX;
      const dz = c.z - playerZ;
      const distSq = dx * dx + dz * dz;

      if (distSq > 130 * 130) {
        c.group.visible = false;
        continue;
      }
      c.group.visible = true;

      // Horn within 18m makes cattle slowly move aside
      if (hornActive && distSq < 18 * 18) {
        const dist = Math.sqrt(Math.max(distSq, 0.1));
        // Move perpendicular/away from vehicle
        c.heading = Math.atan2(dx / dist, dz / dist);
        c.moveTimer = 2.2;
      }

      if (c.moveTimer > 0) {
        c.moveTimer -= dt;
        c.x += Math.sin(c.heading) * 2.1 * dt;
        c.z += Math.cos(c.heading) * 2.1 * dt;
        c.group.position.set(c.x, 0, c.z);
        c.group.rotation.y = c.heading;
      }

      // Gentle obstacle check (cattle are never harmed)
      if (distSq < 2.6 * 2.6) {
        blockedByCattle = true;
        const dist = Math.sqrt(Math.max(distSq, 0.1));
        pushX = (playerX - c.x) / dist;
        pushZ = (playerZ - c.z) / dist;
      }
    }

    return { blockedByCattle, pushX, pushZ };
  }
}
