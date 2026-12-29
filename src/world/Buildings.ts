// Procedural low-poly buildings, instanced windows, and Farrukhabad Junction station.
import * as THREE from 'three';
import { BuildingDef, StationDef } from '../data/zones';
import { MaterialCache } from './MaterialCache';

export interface BoxColliderDef {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

function createSignboardTexture(english: string, hindi: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Classic Indian railway yellow board with dark border & text
    ctx.fillStyle = '#f5c518';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 64px system-ui, -apple-system, sans-serif';
    ctx.fillText(english.toUpperCase(), canvas.width / 2, 92);

    ctx.font = 'bold 60px system-ui, "Noto Sans Devanagari", sans-serif';
    ctx.fillText(hindi, canvas.width / 2, 178);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildBuildingsAndStation(
  parent: THREE.Group,
  buildings: BuildingDef[],
  station: StationDef,
  materials: MaterialCache,
): BoxColliderDef[] {
  const colliders: BoxColliderDef[] = [];
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  const windowMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  // 1. City buildings
  for (const b of buildings) {
    const bodyMat = materials.getLambert(b.color);
    const roofMat = materials.getLambert(b.roofColor);

    const mesh = new THREE.Mesh(unitBox, bodyMat);
    mesh.scale.set(b.width, b.height, b.depth);
    mesh.position.set(b.x, b.height * 0.5, b.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    const roof = new THREE.Mesh(unitBox, roofMat);
    roof.scale.set(b.width + 0.4, 0.45, b.depth + 0.4);
    roof.position.set(b.x, b.height + 0.22, b.z);
    roof.castShadow = true;
    parent.add(roof);

    colliders.push({
      minX: b.x - b.width * 0.5,
      maxX: b.x + b.width * 0.5,
      minZ: b.z - b.depth * 0.5,
      maxZ: b.z + b.depth * 0.5,
    });

    if (b.hasWindows) {
      const floors = Math.max(1, Math.floor((b.height - 1.5) / 3.2));
      const colsX = Math.max(1, Math.floor((b.width - 2) / 3.2));
      const colsZ = Math.max(1, Math.floor((b.depth - 2) / 3.2));

      for (let f = 0; f < floors; f++) {
        const wy = 2.4 + f * 3.1;
        // Front & back faces
        for (let c = 0; c < colsX; c++) {
          const wx = b.x - ((colsX - 1) * 2.6) / 2 + c * 2.6;
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1.1, 1.3, 0.12);
          dummy.position.set(wx, wy, b.z + b.depth * 0.5 + 0.04);
          dummy.updateMatrix();
          windowMatrices.push(dummy.matrix.clone());

          dummy.position.set(wx, wy, b.z - b.depth * 0.5 - 0.04);
          dummy.updateMatrix();
          windowMatrices.push(dummy.matrix.clone());
        }
        // Left & right faces
        for (let c = 0; c < colsZ; c++) {
          const wz = b.z - ((colsZ - 1) * 2.6) / 2 + c * 2.6;
          dummy.rotation.set(0, Math.PI / 2, 0);
          dummy.scale.set(1.1, 1.3, 0.12);
          dummy.position.set(b.x + b.width * 0.5 + 0.04, wy, wz);
          dummy.updateMatrix();
          windowMatrices.push(dummy.matrix.clone());

          dummy.position.set(b.x - b.width * 0.5 - 0.04, wy, wz);
          dummy.updateMatrix();
          windowMatrices.push(dummy.matrix.clone());
        }
      }
    }
  }

  // Instanced windows across all buildings
  if (windowMatrices.length > 0) {
    const winMat = materials.getLambert(0x3b5369, 0x101820);
    const winInst = new THREE.InstancedMesh(unitBox, winMat, windowMatrices.length);
    windowMatrices.forEach((m, i) => winInst.setMatrixAt(i, m));
    winInst.instanceMatrix.needsUpdate = true;
    parent.add(winInst);
  }

  // 2. Farrukhabad Junction Station Building
  const stationWallMat = materials.getLambert(0xc85a44); // heritage red-terracotta
  const stationTrimMat = materials.getLambert(0xf2e3c6); // cream trim
  const stationRoofMat = materials.getLambert(0x4f3d36);

  const stBody = new THREE.Mesh(unitBox, stationWallMat);
  stBody.scale.set(station.width, station.height, station.depth);
  stBody.position.set(station.x, station.height * 0.5, station.z);
  stBody.castShadow = true;
  stBody.receiveShadow = true;
  parent.add(stBody);

  // Central tower / portico
  const tower = new THREE.Mesh(unitBox, stationTrimMat);
  tower.scale.set(12, station.height + 4.5, station.depth + 2.2);
  tower.position.set(station.x, (station.height + 4.5) * 0.5, station.z);
  tower.castShadow = true;
  parent.add(tower);

  const towerDome = new THREE.Mesh(unitBox, stationRoofMat);
  towerDome.scale.set(9, 2.0, 9);
  towerDome.position.set(station.x, station.height + 5.5, station.z);
  towerDome.castShadow = true;
  parent.add(towerDome);

  // Signboard facing Railway Road (south side, +Z)
  const signTex = createSignboardTexture(station.name, station.hindiName);
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  const signGeo = new THREE.PlaneGeometry(16, 3.8);
  const signMesh = new THREE.Mesh(signGeo, signMat);
  signMesh.position.set(station.x, station.height + 1.8, station.z + station.depth * 0.5 + 1.2);
  parent.add(signMesh);

  colliders.push({
    minX: station.x - station.width * 0.5,
    maxX: station.x + station.width * 0.5,
    minZ: station.z - station.depth * 0.5 - 1.1,
    maxZ: station.z + station.depth * 0.5 + 1.1,
  });

  // 3. Station Platform & Canopy
  const platMat = materials.getLambert(0xb7b1a5);
  const platform = new THREE.Mesh(unitBox, platMat);
  platform.scale.set(station.platformWidth, 1.1, station.platformDepth);
  platform.position.set(station.x, 0.55, station.platformZ);
  platform.receiveShadow = true;
  parent.add(platform);

  const canopy = new THREE.Mesh(unitBox, materials.getLambert(0x3a5a78));
  canopy.scale.set(station.platformWidth * 0.65, 0.25, station.platformDepth * 0.75);
  canopy.position.set(station.x, 4.6, station.platformZ);
  canopy.castShadow = true;
  parent.add(canopy);

  colliders.push({
    minX: station.x - station.platformWidth * 0.5,
    maxX: station.x + station.platformWidth * 0.5,
    minZ: station.platformZ - station.platformDepth * 0.5,
    maxZ: station.platformZ + station.platformDepth * 0.5,
  });

  // 4. Railway Tracks behind platform
  const railMat = materials.getLambert(0x5c646d);
  const sleeperMat = materials.getLambert(0x4e3629);
  const trackLength = 260;
  const sleeperMatrices: THREE.Matrix4[] = [];

  for (const tz of station.trackZs) {
    for (const offset of [-0.75, 0.75]) {
      const rail = new THREE.Mesh(unitBox, railMat);
      rail.scale.set(trackLength, 0.16, 0.14);
      rail.position.set(0, 0.16, tz + offset);
      parent.add(rail);
    }

    for (let x = -trackLength * 0.5 + 2; x < trackLength * 0.5; x += 2.2) {
      dummy.position.set(x, 0.06, tz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.32, 0.1, 2.2);
      dummy.updateMatrix();
      sleeperMatrices.push(dummy.matrix.clone());
    }
  }

  if (sleeperMatrices.length > 0) {
    const sleeperInst = new THREE.InstancedMesh(unitBox, sleeperMat, sleeperMatrices.length);
    sleeperMatrices.forEach((m, i) => sleeperInst.setMatrixAt(i, m));
    sleeperInst.instanceMatrix.needsUpdate = true;
    parent.add(sleeperInst);
  }

  return colliders;
}
