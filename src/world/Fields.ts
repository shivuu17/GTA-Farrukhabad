// Instanced agricultural fields (wheat, sarson, potato), haystacks, tube wells, scarecrows, ponds, and highway furniture.
import * as THREE from 'three';
import {
  DISTRICT_HIGHWAYS,
  FIELD_PATCHES,
  HIGHWAY_DIRECTION_BOARDS,
  HIGHWAY_MILESTONES,
} from '../data/villages';
import { MaterialCache } from './MaterialCache';

function createSignTex(line1: string, line2: string, bg: string, fg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(line1, canvas.width / 2, 48);
    if (line2) {
      ctx.font = 'bold 26px system-ui, "Noto Sans Devanagari", sans-serif';
      ctx.fillText(line2, canvas.width / 2, 100);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildFieldsAndHighways(parent: THREE.Group, materials: MaterialCache): void {
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();

  const wheatMatrices: THREE.Matrix4[] = [];
  const sarsonMatrices: THREE.Matrix4[] = [];
  const potatoMatrices: THREE.Matrix4[] = [];
  const haystackMatrices: THREE.Matrix4[] = [];

  for (const f of FIELD_PATCHES) {
    // Field soil base
    const base = new THREE.Mesh(unitBox, materials.getLambert(0x6b5b3e));
    base.scale.set(f.width, 0.1, f.depth);
    base.position.set(f.x, 0.03, f.z);
    parent.add(base);

    // Instanced crop strips
    for (let dx = -f.width * 0.42; dx <= f.width * 0.42; dx += 8) {
      for (let dz = -f.depth * 0.42; dz <= f.depth * 0.42; dz += 8) {
        dummy.position.set(f.x + dx, 0.45, f.z + dz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(6.2, 0.85, 6.2);
        dummy.updateMatrix();
        if (f.crop === 'wheat') wheatMatrices.push(dummy.matrix.clone());
        else if (f.crop === 'sarson') sarsonMatrices.push(dummy.matrix.clone());
        else potatoMatrices.push(dummy.matrix.clone());
      }
    }

    // Haystack
    dummy.position.set(f.x + f.width * 0.35, 1.1, f.z + f.depth * 0.35);
    dummy.scale.set(3.2, 2.2, 3.2);
    dummy.updateMatrix();
    haystackMatrices.push(dummy.matrix.clone());

    // Tube well shed
    if (f.hasTubeWell) {
      const tw = new THREE.Mesh(unitBox, materials.getLambert(0xcbd5e1));
      tw.scale.set(3.2, 2.6, 3.2);
      tw.position.set(f.x - f.width * 0.38, 1.3, f.z - f.depth * 0.38);
      parent.add(tw);
    }

    // Pond with simple ducks
    if (f.hasPond) {
      const pond = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 0.18, 14), materials.getLambert(0x0284c7));
      pond.position.set(f.x + f.width * 0.3, 0.06, f.z - f.depth * 0.3);
      parent.add(pond);
      for (let d = 0; d < 2; d++) {
        const duck = new THREE.Mesh(unitBox, materials.getLambert(0xf8fafc));
        duck.scale.set(0.5, 0.35, 0.7);
        duck.position.set(f.x + f.width * 0.3 + d * 2.2, 0.25, f.z - f.depth * 0.3);
        parent.add(duck);
      }
    }

    // Scarecrow
    const scPost = new THREE.Mesh(unitBox, materials.getLambert(0x78350f));
    scPost.scale.set(0.18, 2.2, 0.18);
    scPost.position.set(f.x, 1.1, f.z);
    parent.add(scPost);
    const scShirt = new THREE.Mesh(unitBox, materials.getLambert(0xdc2626));
    scShirt.scale.set(1.3, 0.6, 0.25);
    scShirt.position.set(f.x, 1.6, f.z);
    parent.add(scShirt);
  }

  const addCropInst = (matrices: THREE.Matrix4[], color: number): void => {
    if (matrices.length === 0) return;
    const inst = new THREE.InstancedMesh(unitBox, materials.getLambert(color), matrices.length);
    matrices.forEach((m, i) => inst.setMatrixAt(i, m));
    inst.instanceMatrix.needsUpdate = true;
    parent.add(inst);
  };

  addCropInst(wheatMatrices, 0xd4a017); // golden wheat
  addCropInst(sarsonMatrices, 0xfacc15); // bright yellow sarson
  addCropInst(potatoMatrices, 0x3f8f29); // lush green potato
  addCropInst(haystackMatrices, 0xc29b48);

  // Highway trees along both sides (InstancedMesh)
  const trunkMat = materials.getLambert(0x6e472b);
  const leafMat = materials.getLambert(0x3a7d44);
  const trunkMatrices: THREE.Matrix4[] = [];
  const leafMatrices: THREE.Matrix4[] = [];

  for (const hwy of DISTRICT_HIGHWAYS) {
    const dx = hwy.x2 - hwy.x1;
    const dz = hwy.z2 - hwy.z1;
    const len = Math.sqrt(dx * dx + dz * dz);
    const dirX = dx / len;
    const dirZ = dz / len;
    const perpX = -dirZ;
    const perpZ = dirX;

    for (let d = 30; d < len - 30; d += 48) {
      for (const side of [-1, 1]) {
        const tx = hwy.x1 + dirX * d + perpX * side * (hwy.width * 0.8 + 4.5);
        const tz = hwy.z1 + dirZ * d + perpZ * side * (hwy.width * 0.8 + 4.5);
        dummy.position.set(tx, 1.5, tz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        trunkMatrices.push(dummy.matrix.clone());

        dummy.position.set(tx, 3.8, tz);
        dummy.scale.set(1.2, 1.0, 1.2);
        dummy.updateMatrix();
        leafMatrices.push(dummy.matrix.clone());
      }
    }
  }

  if (trunkMatrices.length > 0) {
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.26, 0.38, 3, 6), trunkMat, trunkMatrices.length);
    const leaves = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(2.1, 0), leafMat, leafMatrices.length);
    trunkMatrices.forEach((m, i) => trunks.setMatrixAt(i, m));
    leafMatrices.forEach((m, i) => leaves.setMatrixAt(i, m));
    trunks.instanceMatrix.needsUpdate = true;
    leaves.instanceMatrix.needsUpdate = true;
    parent.add(trunks, leaves);
  }

  // Highway Milestones
  for (const m of HIGHWAY_MILESTONES) {
    const tex = createSignTex(m.text, 'UP-SH • Farrukhabad', '#facc15', '#111827');
    const stone = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.4, 0.45),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    stone.position.set(m.x, 0.7, m.z);
    stone.rotation.y = m.rotationY;
    parent.add(stone);
  }

  // Highway Direction Boards
  const postMat = materials.getLambert(0x4b5563);
  const postGeo = new THREE.CylinderGeometry(0.09, 0.09, 3.4, 6);
  for (const d of HIGHWAY_DIRECTION_BOARDS) {
    const g = new THREE.Group();
    g.position.set(d.x, 0, d.z);
    g.rotation.y = d.rotationY;
    const p = new THREE.Mesh(postGeo, postMat);
    p.position.y = 1.7;
    g.add(p);
    const tex = createSignTex(d.line1, d.line2, '#15803d', '#ffffff');
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 1.8, 0.18),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    board.position.y = 3.5;
    g.add(board);
    parent.add(g);
  }
}
