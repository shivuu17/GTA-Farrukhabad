// Instanced low-poly tree builder (trunks + foliage canopies) + colliders.
import * as THREE from 'three';
import { TreeDef } from '../data/zones';
import { MaterialCache } from './MaterialCache';
import { CircleColliderDef } from './Props';

export function buildTrees(
  parent: THREE.Group,
  trees: TreeDef[],
  materials: MaterialCache,
): CircleColliderDef[] {
  const colliders: CircleColliderDef[] = [];
  if (trees.length === 0) return colliders;

  const trunkMat = materials.getLambert(0x6e472b);
  const leafMat = materials.getLambert(0x3a7d44);

  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.36, 2.8, 6);
  const canopyGeo = new THREE.DodecahedronGeometry(1.9, 0);

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, trees.length);
  const canopies = new THREE.InstancedMesh(canopyGeo, leafMat, trees.length);

  trunks.castShadow = true;
  canopies.castShadow = true;

  const dummy = new THREE.Object3D();
  trees.forEach((tree, i) => {
    const s = tree.scale;
    dummy.position.set(tree.x, 1.4 * s, tree.z);
    dummy.rotation.set(0, i * 1.1, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tree.x, 3.6 * s, tree.z);
    dummy.scale.set(s * 1.1, s * 0.95, s * 1.1);
    dummy.updateMatrix();
    canopies.setMatrixAt(i, dummy.matrix);

    colliders.push({ x: tree.x, z: tree.z, radius: 0.55 * s });
  });

  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  parent.add(trunks, canopies);

  return colliders;
}
