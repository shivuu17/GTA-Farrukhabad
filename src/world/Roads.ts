// Procedural road, footpath, lane marking, and crossing builder from RoadSegment data.
import * as THREE from 'three';
import { RoadSegment } from '../data/zones';
import { MaterialCache } from './MaterialCache';

export function buildRoads(
  parent: THREE.Group,
  roads: RoadSegment[],
  materials: MaterialCache,
): void {
  const asphaltMat = materials.getLambert(0x2d3138);
  const footpathMat = materials.getLambert(0x9a968c);
  const lineMat = materials.getLambert(0xf2f0e6);

  const dashMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  for (const road of roads) {
    const dx = road.x2 - road.x1;
    const dz = road.z2 - road.z1;
    const length = Math.sqrt(dx * dx + dz * dz);
    const angle = Math.atan2(dx, dz);
    const cx = (road.x1 + road.x2) * 0.5;
    const cz = (road.z1 + road.z2) * 0.5;

    // Footpath base (slightly wider & raised)
    const footpathGeo = new THREE.BoxGeometry(road.width + 4.2, 0.14, length + 4.2);
    const footpath = new THREE.Mesh(footpathGeo, footpathMat);
    footpath.position.set(cx, 0.05, cz);
    footpath.rotation.y = angle;
    footpath.receiveShadow = true;
    parent.add(footpath);

    // Asphalt surface
    const roadGeo = new THREE.BoxGeometry(road.width, 0.16, length);
    const mesh = new THREE.Mesh(roadGeo, asphaltMat);
    mesh.position.set(cx, 0.09, cz);
    mesh.rotation.y = angle;
    mesh.receiveShadow = true;
    parent.add(mesh);

    // Dashed center lane markings
    const step = 6;
    const count = Math.floor(length / step);
    const dirX = dx / length;
    const dirZ = dz / length;

    for (let i = 1; i < count; i++) {
      const dist = i * step;
      const px = road.x1 + dirX * dist;
      const pz = road.z1 + dirZ * dist;
      dummy.position.set(px, 0.18, pz);
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(0.24, 1, 2.6);
      dummy.updateMatrix();
      dashMatrices.push(dummy.matrix.clone());
    }

    // Zebra crossings near intersections
    if (road.hasCrossings) {
      for (const endOffset of [10, length - 10]) {
        const px = road.x1 + dirX * endOffset;
        const pz = road.z1 + dirZ * endOffset;
        const perpX = dirZ;
        const perpZ = -dirX;
        for (let s = -2; s <= 2; s++) {
          const sx = px + perpX * (s * 1.6);
          const sz = pz + perpZ * (s * 1.6);
          dummy.position.set(sx, 0.185, sz);
          dummy.rotation.set(0, angle, 0);
          dummy.scale.set(0.65, 1, 2.4);
          dummy.updateMatrix();
          dashMatrices.push(dummy.matrix.clone());
        }
      }
    }
  }

  if (dashMatrices.length > 0) {
    const dashGeo = new THREE.BoxGeometry(1, 0.02, 1);
    const dashInst = new THREE.InstancedMesh(dashGeo, lineMat, dashMatrices.length);
    dashMatrices.forEach((m, idx) => dashInst.setMatrixAt(idx, m));
    dashInst.instanceMatrix.needsUpdate = true;
    parent.add(dashInst);
  }
}
