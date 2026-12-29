// Instanced streetlamps, benches, dustbins, milestones, zone signboards, and Hindi hoardings.
import * as THREE from 'three';
import {
  DUSTBIN_COORDS,
  HINDI_HOARDINGS,
  MILESTONE_COORDS,
  STREET_CROSSING_SIGNS,
  ZONE_SIGNBOARDS,
} from '../data/cityProps';
import { BenchDef, LampDef } from '../data/zones';
import { MaterialCache } from './MaterialCache';

export interface CircleColliderDef {
  x: number;
  z: number;
  radius: number;
}

function createBoardTexture(
  line1: string,
  line2: string,
  bgColor: string,
  textColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = textColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(line1, canvas.width / 2, 54);
    ctx.font = 'bold 30px system-ui, "Noto Sans Devanagari", sans-serif';
    ctx.fillText(line2, canvas.width / 2, 112);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildProps(
  parent: THREE.Group,
  lamps: LampDef[],
  benches: BenchDef[],
  materials: MaterialCache,
): CircleColliderDef[] {
  const colliders: CircleColliderDef[] = [];
  const dummy = new THREE.Object3D();

  // Streetlamps
  if (lamps.length > 0) {
    const poleMat = materials.getLambert(0x3a4048);
    const bulbMat = materials.getLambert(0xfff1c1, 0x443a1a);

    const poleGeo = new THREE.CylinderGeometry(0.11, 0.15, 5.2, 6);
    const armGeo = new THREE.BoxGeometry(0.12, 0.12, 1.3);
    const bulbGeo = new THREE.BoxGeometry(0.32, 0.14, 0.45);

    const poles = new THREE.InstancedMesh(poleGeo, poleMat, lamps.length);
    const arms = new THREE.InstancedMesh(armGeo, poleMat, lamps.length);
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lamps.length);
    poles.castShadow = true;

    lamps.forEach((lamp, i) => {
      dummy.position.set(lamp.x, 2.6, lamp.z);
      dummy.rotation.set(0, lamp.rotationY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);

      const forwardX = Math.sin(lamp.rotationY) * 0.55;
      const forwardZ = Math.cos(lamp.rotationY) * 0.55;
      dummy.position.set(lamp.x + forwardX, 5.15, lamp.z + forwardZ);
      dummy.updateMatrix();
      arms.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lamp.x + forwardX * 1.85, 5.05, lamp.z + forwardZ * 1.85);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);

      colliders.push({ x: lamp.x, z: lamp.z, radius: 0.35 });
    });

    poles.instanceMatrix.needsUpdate = true;
    arms.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    parent.add(poles, arms, bulbs);
  }

  // Benches
  if (benches.length > 0) {
    const woodMat = materials.getLambert(0x8c5832);
    const legMat = materials.getLambert(0x2e3238);
    const seatGeo = new THREE.BoxGeometry(2.0, 0.14, 0.65);
    const backGeo = new THREE.BoxGeometry(2.0, 0.55, 0.12);
    const legGeo = new THREE.BoxGeometry(1.75, 0.42, 0.55);

    const seats = new THREE.InstancedMesh(seatGeo, woodMat, benches.length);
    const backs = new THREE.InstancedMesh(backGeo, woodMat, benches.length);
    const legs = new THREE.InstancedMesh(legGeo, legMat, benches.length);

    benches.forEach((b, i) => {
      const baseY = b.z < -25 && Math.abs(b.x) < 40 ? 1.1 : 0.0;
      dummy.position.set(b.x, baseY + 0.45, b.z);
      dummy.rotation.set(0, b.rotationY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      seats.setMatrixAt(i, dummy.matrix);

      dummy.position.set(b.x, baseY + 0.21, b.z);
      dummy.updateMatrix();
      legs.setMatrixAt(i, dummy.matrix);

      const backOffsetZ = -Math.cos(b.rotationY) * 0.28;
      const backOffsetX = -Math.sin(b.rotationY) * 0.28;
      dummy.position.set(b.x + backOffsetX, baseY + 0.78, b.z + backOffsetZ);
      dummy.updateMatrix();
      backs.setMatrixAt(i, dummy.matrix);
    });

    seats.instanceMatrix.needsUpdate = true;
    backs.instanceMatrix.needsUpdate = true;
    legs.instanceMatrix.needsUpdate = true;
    parent.add(seats, backs, legs);
  }

  // Dustbins (InstancedMesh)
  if (DUSTBIN_COORDS.length > 0) {
    const binGeo = new THREE.CylinderGeometry(0.28, 0.24, 0.85, 8);
    const binMat = materials.getLambert(0x16a34a);
    const bins = new THREE.InstancedMesh(binGeo, binMat, DUSTBIN_COORDS.length);
    DUSTBIN_COORDS.forEach(([bx, bz], i) => {
      dummy.position.set(bx, 0.42, bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bins.setMatrixAt(i, dummy.matrix);
    });
    bins.instanceMatrix.needsUpdate = true;
    parent.add(bins);
  }

  // Milestones (InstancedMesh)
  if (MILESTONE_COORDS.length > 0) {
    const msGeo = new THREE.BoxGeometry(0.6, 0.9, 0.35);
    const msMat = materials.getLambert(0xfacc15);
    const milestones = new THREE.InstancedMesh(msGeo, msMat, MILESTONE_COORDS.length);
    MILESTONE_COORDS.forEach(([mx, mz], i) => {
      dummy.position.set(mx, 0.45, mz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      milestones.setMatrixAt(i, dummy.matrix);
    });
    milestones.instanceMatrix.needsUpdate = true;
    parent.add(milestones);
  }

  // Zone & Crossing Signboards
  const postMat = materials.getLambert(0x4b5563);
  const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.2, 6);
  const allSigns = [...ZONE_SIGNBOARDS, ...STREET_CROSSING_SIGNS];

  for (const s of allSigns) {
    const g = new THREE.Group();
    g.position.set(s.x, 0, s.z);
    g.rotation.y = s.rotationY;

    const post = new THREE.Mesh(postGeo, postMat);
    post.position.y = 1.6;
    g.add(post);

    const w = s.width ?? 5.4;
    const tex = createBoardTexture(s.english, s.hindi, s.bgColor, s.textColor);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(w, 1.6, 0.16),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    board.position.y = 3.3;
    g.add(board);
    parent.add(g);
  }

  // Hindi Hoardings
  for (const h of HINDI_HOARDINGS) {
    const g = new THREE.Group();
    g.position.set(h.x, 0, h.z);
    g.rotation.y = h.rotationY;

    for (const px of [-2.4, 2.4]) {
      const p = new THREE.Mesh(postGeo, postMat);
      p.scale.set(1.4, 1.5, 1.4);
      p.position.set(px, 2.4, 0);
      g.add(p);
    }

    const tex = createBoardTexture(h.title, h.subtitle, h.bgColor, '#fef3c7');
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 2.4, 0.2),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    board.position.y = 4.9;
    g.add(board);
    parent.add(g);
  }

  return colliders;
}
