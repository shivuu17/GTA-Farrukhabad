// Shared Three.js material cache to minimize GPU state switches and memory.
import * as THREE from 'three';

export class MaterialCache {
  private readonly materials = new Map<string, THREE.MeshLambertMaterial>();

  public getLambert(color: number, emissive = 0x000000): THREE.MeshLambertMaterial {
    const key = `${color}_${emissive}`;
    let mat = this.materials.get(key);
    if (!mat) {
      mat = new THREE.MeshLambertMaterial({ color, emissive });
      this.materials.set(key, mat);
    }
    return mat;
  }

  public dispose(): void {
    this.materials.forEach((m) => m.dispose());
    this.materials.clear();
  }
}
