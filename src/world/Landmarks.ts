// City landmarks: Lal Darwaza, Hospital, Police Station, College, Fatehgarh Cantt, Bus Stand, Aalu Mandi, Old City cloth racks.
import * as THREE from 'three';
import { CLOTH_RACKS, MANDI_SACK_PILES, SADAR_HANDCARTS } from '../data/cityProps';
import { BoxColliderDef } from './Buildings';
import { MaterialCache } from './MaterialCache';

export function buildLandmarks(
  parent: THREE.Group,
  materials: MaterialCache,
): BoxColliderDef[] {
  const colliders: BoxColliderDef[] = [];
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  // 1. Lal Darwaza Archway at (65, 0) — drive-through arch
  const redBrickMat = materials.getLambert(0xa43428);
  const creamTrimMat = materials.getLambert(0xf3e8d2);
  for (const side of [-7.2, 7.2]) {
    const pillar = new THREE.Mesh(unitBox, redBrickMat);
    pillar.scale.set(2.4, 9.5, 3.2);
    pillar.position.set(65 + side, 4.75, 0);
    pillar.castShadow = true;
    parent.add(pillar);
    colliders.push({ minX: 65 + side - 1.2, maxX: 65 + side + 1.2, minZ: -1.6, maxZ: 1.6 });
  }
  const archTop = new THREE.Mesh(unitBox, redBrickMat);
  archTop.scale.set(17.2, 2.6, 3.4);
  archTop.position.set(65, 10.6, 0);
  archTop.castShadow = true;
  parent.add(archTop);

  const archCrest = new THREE.Mesh(unitBox, creamTrimMat);
  archCrest.scale.set(8, 1.4, 3.6);
  archCrest.position.set(65, 12.4, 0);
  parent.add(archCrest);

  // 2. District Hospital (172, -45)
  const hospWall = materials.getLambert(0xf1f5f9);
  const crossMat = materials.getLambert(0xdc2626);
  const hosp = new THREE.Mesh(unitBox, hospWall);
  hosp.scale.set(24, 10, 18);
  hosp.position.set(172, 5, -45);
  hosp.castShadow = true;
  hosp.receiveShadow = true;
  parent.add(hosp);
  colliders.push({ minX: 160, maxX: 184, minZ: -54, maxZ: -36 });

  const crossH = new THREE.Mesh(unitBox, crossMat);
  crossH.scale.set(0.3, 1.1, 3.6);
  crossH.position.set(159.9, 6.5, -45);
  parent.add(crossH);
  const crossV = new THREE.Mesh(unitBox, crossMat);
  crossV.scale.set(0.3, 3.6, 1.1);
  crossV.position.set(159.9, 6.5, -45);
  parent.add(crossV);

  // 3. Kotwali Police Station (-35, -104)
  const polMat = materials.getLambert(0x1e3a8a);
  const polTrim = materials.getLambert(0xe2e8f0);
  const police = new THREE.Mesh(unitBox, polTrim);
  police.scale.set(22, 8.5, 16);
  police.position.set(-35, 4.25, -104);
  police.castShadow = true;
  parent.add(police);
  const polBand = new THREE.Mesh(unitBox, polMat);
  polBand.scale.set(22.4, 1.4, 16.4);
  polBand.position.set(-35, 7.2, -104);
  parent.add(polBand);
  colliders.push({ minX: -46, maxX: -24, minZ: -112, maxZ: -96 });

  // 4. Farrukhabad College (104, 160)
  const colWall = materials.getLambert(0xd9b89c);
  const college = new THREE.Mesh(unitBox, colWall);
  college.scale.set(34, 9.5, 16);
  college.position.set(104, 4.75, 164);
  college.castShadow = true;
  parent.add(college);
  colliders.push({ minX: 87, maxX: 121, minZ: 156, maxZ: 172 });

  // 5. Fatehgarh Cantonment (146..198, 35..135) — perimeter wall with open gate at x=146, z=85..97
  const canttWallMat = materials.getLambert(0x9ca3af);
  const guardMat = materials.getLambert(0x3f6212);
  const wallSegments: Array<[number, number, number, number]> = [
    [172, 35, 52, 1.2], // North wall
    [172, 135, 52, 1.2], // South wall
    [198, 85, 1.2, 100], // East wall
    [146, 58, 1.2, 46], // West wall north of gate (35..81)
    [146, 118, 1.2, 34], // West wall south of gate (101..135)
  ];
  for (const [wx, wz, ww, wd] of wallSegments) {
    const w = new THREE.Mesh(unitBox, canttWallMat);
    w.scale.set(ww, 3.2, wd);
    w.position.set(wx, 1.6, wz);
    w.castShadow = true;
    parent.add(w);
    colliders.push({ minX: wx - ww * 0.5, maxX: wx + ww * 0.5, minZ: wz - wd * 0.5, maxZ: wz + wd * 0.5 });
  }
  // Guard post + barracks inside
  const guardBox = new THREE.Mesh(unitBox, guardMat);
  guardBox.scale.set(3.2, 3.2, 3.2);
  guardBox.position.set(149, 1.6, 80);
  parent.add(guardBox);
  const barracks = new THREE.Mesh(unitBox, materials.getLambert(0x6b7280));
  barracks.scale.set(22, 6, 14);
  barracks.position.set(174, 3, 85);
  barracks.castShadow = true;
  parent.add(barracks);
  colliders.push({ minX: 163, maxX: 185, minZ: 78, maxZ: 92 });

  // 6. Bus Stand Shelter (0, 162)
  const busShelter = new THREE.Mesh(unitBox, materials.getLambert(0x475569));
  busShelter.scale.set(32, 4.2, 8);
  busShelter.position.set(0, 2.1, 165);
  busShelter.castShadow = true;
  parent.add(busShelter);
  colliders.push({ minX: -16, maxX: 16, minZ: 161, maxZ: 169 });

  // 7. Awas Vikas Park (-112, 48)
  const park = new THREE.Mesh(unitBox, materials.getLambert(0x4d9048));
  park.scale.set(28, 0.14, 20);
  park.position.set(-112, 0.05, 48);
  park.receiveShadow = true;
  parent.add(park);

  // 8. Aalu Mandi: Instanced potato sack piles + weighing platform
  const sackGeo = new THREE.BoxGeometry(0.9, 0.55, 0.7);
  const sackMat = materials.getLambert(0xa17c52);
  const sackMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  for (const [px, pz] of MANDI_SACK_PILES) {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        for (let layer = 0; layer < 2; layer++) {
          dummy.position.set(px + col * 1.0, 0.28 + layer * 0.52, pz + row * 0.85);
          dummy.rotation.set(0, (row + col) * 0.15, 0);
          dummy.updateMatrix();
          sackMatrices.push(dummy.matrix.clone());
        }
      }
    }
    colliders.push({ minX: px - 0.6, maxX: px + 2.8, minZ: pz - 0.6, maxZ: pz + 2.4 });
  }
  if (sackMatrices.length > 0) {
    const sackInst = new THREE.InstancedMesh(sackGeo, sackMat, sackMatrices.length);
    sackMatrices.forEach((m, i) => sackInst.setMatrixAt(i, m));
    sackInst.instanceMatrix.needsUpdate = true;
    parent.add(sackInst);
  }

  // Weighing scale platform in Aalu Mandi
  const scalePlat = new THREE.Mesh(unitBox, materials.getLambert(0x334155));
  scalePlat.scale.set(6, 0.25, 4);
  scalePlat.position.set(-96, 0.12, 162);
  parent.add(scalePlat);

  // 9. Sadar Bazar handcarts
  const cartMat = materials.getLambert(0x8c5832);
  for (const [cx, cz, rot] of SADAR_HANDCARTS) {
    const cart = new THREE.Mesh(unitBox, cartMat);
    cart.scale.set(2.2, 0.9, 1.3);
    cart.position.set(cx, 0.55, cz);
    cart.rotation.y = rot;
    cart.castShadow = true;
    parent.add(cart);
    colliders.push({ minX: cx - 1.1, maxX: cx + 1.1, minZ: cz - 0.8, maxZ: cz + 0.8 });
  }

  // 10. Old City block-printing colored cloth racks
  const clothColors = [0xdc2626, 0x2563eb, 0xf59e0b, 0x059669];
  CLOTH_RACKS.forEach(([rx, rz, rot], idx) => {
    const rack = new THREE.Group();
    rack.position.set(rx, 0, rz);
    rack.rotation.y = rot;
    const bar = new THREE.Mesh(unitBox, materials.getLambert(0x4b5563));
    bar.scale.set(3.2, 0.12, 0.12);
    bar.position.y = 2.4;
    rack.add(bar);
    for (let c = 0; c < 3; c++) {
      const cloth = new THREE.Mesh(unitBox, materials.getLambert(clothColors[(idx + c) % clothColors.length]));
      cloth.scale.set(0.8, 1.5, 0.08);
      cloth.position.set(-0.9 + c * 0.9, 1.6, 0);
      rack.add(cloth);
    }
    parent.add(rack);
  });

  return colliders;
}
