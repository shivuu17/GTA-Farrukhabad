// Ganga river, Panchal/Quila/Rani Ghats (steps, temples, boats, sitting people), and Ganga Bridge.
import * as THREE from 'three';
import { GANGA_GHATS } from '../data/cityProps';
import { GANGA_RIVER_BOUNDS } from '../data/zones';
import { BoxColliderDef } from './Buildings';
import { MaterialCache } from './MaterialCache';

export interface RiverController {
  update: (time: number) => void;
}

export function buildRiverAndGhats(
  parent: THREE.Group,
  materials: MaterialCache,
): { colliders: BoxColliderDef[]; controller: RiverController } {
  const colliders: BoxColliderDef[] = [];
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  // 1. Ganga Water Plane (animated gently in update)
  const riverWidth = GANGA_RIVER_BOUNDS.maxX - GANGA_RIVER_BOUNDS.minX;
  const riverLen = GANGA_RIVER_BOUNDS.maxZ - GANGA_RIVER_BOUNDS.minZ;
  const riverCenterX = (GANGA_RIVER_BOUNDS.minX + GANGA_RIVER_BOUNDS.maxX) * 0.5;
  const riverCenterZ = (GANGA_RIVER_BOUNDS.minZ + GANGA_RIVER_BOUNDS.maxZ) * 0.5;

  const waterGeo = new THREE.PlaneGeometry(riverWidth, riverLen, 16, 32);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshLambertMaterial({
    color: 0x1d70a2,
    emissive: 0x092438,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(riverCenterX, -0.35, riverCenterZ);
  parent.add(waterMesh);

  // Sandy riverbanks
  const sandMat = materials.getLambert(0xd6c39a);
  const westBank = new THREE.Mesh(unitBox, sandMat);
  westBank.scale.set(10, 0.25, riverLen);
  westBank.position.set(GANGA_RIVER_BOUNDS.minX - 2, -0.18, riverCenterZ);
  parent.add(westBank);

  const eastBank = new THREE.Mesh(unitBox, sandMat);
  eastBank.scale.set(36, 0.35, riverLen);
  eastBank.position.set(GANGA_RIVER_BOUNDS.maxX + 14, -0.15, riverCenterZ);
  parent.add(eastBank);

  // 2. Ganga Bridge (z = 0, x = 208..326)
  const bridgeDeckMat = materials.getLambert(0x4b5563);
  const railMat = materials.getLambert(0xd97706);
  const bridgeLen = 122;
  const bridgeCenterX = 266;

  const deck = new THREE.Mesh(unitBox, bridgeDeckMat);
  deck.scale.set(bridgeLen, 0.4, 11.4);
  deck.position.set(bridgeCenterX, 0.25, 0);
  deck.receiveShadow = true;
  parent.add(deck);

  for (const rz of [-5.8, 5.8]) {
    const rail = new THREE.Mesh(unitBox, railMat);
    rail.scale.set(bridgeLen, 0.9, 0.35);
    rail.position.set(bridgeCenterX, 0.85, rz);
    parent.add(rail);
    colliders.push({
      minX: bridgeCenterX - bridgeLen * 0.5,
      maxX: bridgeCenterX + bridgeLen * 0.5,
      minZ: rz - 0.25,
      maxZ: rz + 0.25,
    });
  }

  // Bridge pillars
  for (let px = 222; px <= 302; px += 26) {
    const pillar = new THREE.Mesh(unitBox, materials.getLambert(0x6b7280));
    pillar.scale.set(2.2, 2.2, 9);
    pillar.position.set(px, -0.9, 0);
    parent.add(pillar);
  }

  // 3. Panchal Ghat, Quila Ghat, Rani Ghat
  const stepMat = materials.getLambert(0xcbb994);
  const templeMat = materials.getLambert(0xe07a5f);
  const spireMat = materials.getLambert(0xf4a261);
  const boatWoodMat = materials.getLambert(0x7f4f24);
  const boats: THREE.Group[] = [];

  for (const ghat of GANGA_GHATS) {
    // 5 wide steps going down toward the river (+X)
    for (let s = 0; s < 5; s++) {
      const step = new THREE.Mesh(unitBox, stepMat);
      step.scale.set(2.6, 0.28, ghat.width);
      step.position.set(ghat.x + s * 2.2, 0.15 - s * 0.16, ghat.z);
      step.receiveShadow = true;
      parent.add(step);
    }

    // Small ghat temple
    const tx = ghat.x - 4;
    const tz = ghat.z - ghat.width * 0.35;
    const tBase = new THREE.Mesh(unitBox, templeMat);
    tBase.scale.set(4.5, 3.6, 4.5);
    tBase.position.set(tx, 1.8, tz);
    tBase.castShadow = true;
    parent.add(tBase);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.2, 4), spireMat);
    spire.position.set(tx, 5.2, tz);
    spire.rotation.y = Math.PI / 4;
    spire.castShadow = true;
    parent.add(spire);
    colliders.push({ minX: tx - 2.3, maxX: tx + 2.3, minZ: tz - 2.3, maxZ: tz + 2.3 });

    // Sitting people on ghat steps
    const skinMat = materials.getLambert(0xd99b72);
    for (let p = 0; p < 3; p++) {
      const pz = ghat.z - 6 + p * 6;
      const px = ghat.x + 3.5;
      const torso = new THREE.Mesh(unitBox, materials.getLambert(p % 2 === 0 ? 0xe76f51 : 0xf4a261));
      torso.scale.set(0.45, 0.6, 0.35);
      torso.position.set(px, 0.35, pz);
      parent.add(torso);
      const head = new THREE.Mesh(unitBox, skinMat);
      head.scale.set(0.28, 0.28, 0.28);
      head.position.set(px, 0.82, pz);
      parent.add(head);
    }

    // Floating wooden boats
    for (const [bxOff, bzOff] of ghat.boatOffsets) {
      const boat = new THREE.Group();
      const hull = new THREE.Mesh(unitBox, boatWoodMat);
      hull.scale.set(4.6, 0.65, 1.7);
      boat.add(hull);
      const bench = new THREE.Mesh(unitBox, materials.getLambert(0xbc6c25));
      bench.scale.set(0.5, 0.2, 1.5);
      bench.position.y = 0.35;
      boat.add(bench);
      boat.position.set(ghat.x + bxOff, -0.22, ghat.z + bzOff);
      parent.add(boat);
      boats.push(boat);
    }
  }

  return {
    colliders,
    controller: {
      update: (time: number) => {
        waterMesh.position.y = -0.35 + Math.sin(time * 1.4) * 0.06;
        for (let i = 0; i < boats.length; i++) {
          boats[i].position.y = -0.22 + Math.sin(time * 1.8 + i * 1.3) * 0.08;
          boats[i].rotation.z = Math.sin(time * 1.3 + i) * 0.04;
        }
      },
    },
  };
}
