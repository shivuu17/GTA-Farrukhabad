// Chunked procedural town/village builder: houses (InstancedMesh), chaupal, school, temple/mosque-style, landmarks, speed breakers.
import * as THREE from 'three';
import { DISTRICT_VILLAGES, VillageDef } from '../data/villages';
import { createSeededRandom } from '../utils/random';
import { BoxColliderDef } from './Buildings';
import { MaterialCache } from './MaterialCache';

interface VillageChunk {
  def: VillageDef;
  group: THREE.Group;
}

function createVillageSignTex(english: string, hindi: string, bg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.fillText(english, canvas.width / 2, 54);
    ctx.font = 'bold 30px system-ui, "Noto Sans Devanagari", sans-serif';
    ctx.fillText(hindi, canvas.width / 2, 112);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class VillageBuilder {
  private readonly chunks: VillageChunk[] = [];

  public build(parent: THREE.Group, materials: MaterialCache): BoxColliderDef[] {
    const colliders: BoxColliderDef[] = [];
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const dummy = new THREE.Object3D();

    const mudWallMat = materials.getLambert(0xd4b483);
    const brickWallMat = materials.getLambert(0xc97b63);
    const roofMats = [
      materials.getLambert(0x8d5b4c),
      materials.getLambert(0x6d597a),
      materials.getLambert(0x5c5346),
    ];
    const kachchaMat = materials.getLambert(0xa68a64);
    const treeLeafMat = materials.getLambert(0x3a7d44);
    const trunkMat = materials.getLambert(0x6e472b);
    const poleMat = materials.getLambert(0x4b5563);
    const wireMat = materials.getLambert(0x1f2937);

    for (const v of DISTRICT_VILLAGES) {
      const rng = createSeededRandom(v.x * 31 + v.z * 17);
      const group = new THREE.Group();
      group.position.set(v.x, 0, v.z);

      // Kachcha/brick village main cross-roads
      const roadEW = new THREE.Mesh(unitBox, kachchaMat);
      roadEW.scale.set(v.radius * 1.7, 0.1, 7.5);
      roadEW.position.set(0, 0.04, 0);
      group.add(roadEW);

      const roadNS = new THREE.Mesh(unitBox, kachchaMat);
      roadNS.scale.set(7.5, 0.1, v.radius * 1.5);
      roadNS.position.set(0, 0.04, 0);
      group.add(roadNS);

      // Entry Signboard (in world space offset from village center)
      const [sx, sz, sRot] = v.entrySignPos;
      const signGroup = new THREE.Group();
      signGroup.position.set(sx - v.x, 0, sz - v.z);
      signGroup.rotation.y = sRot;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.2, 6), poleMat);
      post.position.y = 1.6;
      signGroup.add(post);
      const tex = createVillageSignTex(v.name, v.hindiName, v.size === 'town' ? '#b45309' : '#15803d');
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 1.7, 0.16),
        new THREE.MeshBasicMaterial({ map: tex }),
      );
      board.position.y = 3.3;
      signGroup.add(board);
      group.add(signGroup);

      // Speed Breaker near entry
      const [bx, bz, bRot] = v.speedBreakerPos;
      const breaker = new THREE.Mesh(unitBox, materials.getLambert(0xfacc15));
      breaker.scale.set(1.1, 0.22, 8.2);
      breaker.position.set(bx - v.x, 0.1, bz - v.z);
      breaker.rotation.y = bRot;
      group.add(breaker);

      // Instanced Houses
      const mudMatrices: THREE.Matrix4[] = [];
      const brickMatrices: THREE.Matrix4[] = [];
      const roofMatrices: THREE.Matrix4[] = [];

      const cols = v.size === 'town' ? 6 : 5;
      let placed = 0;
      for (let r = -2; r <= 2 && placed < v.houseCount; r++) {
        for (let c = -Math.floor(cols / 2); c <= Math.floor(cols / 2) && placed < v.houseCount; c++) {
          if (Math.abs(r) === 0 || Math.abs(c) === 0) continue; // keep main cross-roads clear
          const hx = c * 15 + (rng() - 0.5) * 3;
          const hz = r * 16 + (rng() - 0.5) * 3;
          if (Math.abs(hx) < 22 && Math.abs(hz) < 20) continue; // keep shops/chaupal clear

          const hw = 6.2 + rng() * 3.5;
          const hd = 5.5 + rng() * 3.2;
          const hh = v.size === 'town' ? 4.2 + rng() * 4.5 : 3.4 + rng() * 2.4;

          dummy.position.set(hx, hh * 0.5, hz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(hw, hh, hd);
          dummy.updateMatrix();
          if (rng() > 0.45) brickMatrices.push(dummy.matrix.clone());
          else mudMatrices.push(dummy.matrix.clone());

          dummy.position.set(hx, hh + 0.2, hz);
          dummy.scale.set(hw + 0.4, 0.4, hd + 0.4);
          dummy.updateMatrix();
          roofMatrices.push(dummy.matrix.clone());

          colliders.push({
            minX: v.x + hx - hw * 0.5,
            maxX: v.x + hx + hw * 0.5,
            minZ: v.z + hz - hd * 0.5,
            maxZ: v.z + hz + hd * 0.5,
          });
          placed++;
        }
      }

      if (mudMatrices.length > 0) {
        const inst = new THREE.InstancedMesh(unitBox, mudWallMat, mudMatrices.length);
        mudMatrices.forEach((m, i) => inst.setMatrixAt(i, m));
        inst.instanceMatrix.needsUpdate = true;
        group.add(inst);
      }
      if (brickMatrices.length > 0) {
        const inst = new THREE.InstancedMesh(unitBox, brickWallMat, brickMatrices.length);
        brickMatrices.forEach((m, i) => inst.setMatrixAt(i, m));
        inst.instanceMatrix.needsUpdate = true;
        group.add(inst);
      }
      if (roofMatrices.length > 0) {
        const inst = new THREE.InstancedMesh(
          unitBox,
          roofMats[Math.abs(v.x) % roofMats.length],
          roofMatrices.length,
        );
        roofMatrices.forEach((m, i) => inst.setMatrixAt(i, m));
        inst.instanceMatrix.needsUpdate = true;
        group.add(inst);
      }

      // Chaupal / Panchayat + Big Tree at (0, 22)
      const chaupal = new THREE.Mesh(unitBox, materials.getLambert(0xfef3c7));
      chaupal.scale.set(9, 1.0, 7);
      chaupal.position.set(0, 0.5, 22);
      group.add(chaupal);
      const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 4, 6), trunkMat);
      treeTrunk.position.set(-5.5, 2, 22);
      group.add(treeTrunk);
      const treeTop = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4, 0), treeLeafMat);
      treeTop.position.set(-5.5, 5.2, 22);
      group.add(treeTop);

      // Primary School + Flag Pole at (-24, 24)
      const school = new THREE.Mesh(unitBox, materials.getLambert(0xfde68a));
      school.scale.set(12, 4.2, 7);
      school.position.set(-24, 2.1, 24);
      group.add(school);
      const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 6), poleMat);
      flagPole.position.set(-24, 3, 18);
      group.add(flagPole);
      const flag = new THREE.Mesh(unitBox, materials.getLambert(0xf97316));
      flag.scale.set(1.2, 0.7, 0.08);
      flag.position.set(-23.3, 5.5, 18);
      group.add(flag);
      colliders.push({ minX: v.x - 30, maxX: v.x - 18, minZ: v.z + 20.5, maxZ: v.z + 27.5 });

      // Respectful generic Temple & Mosque-style buildings
      const temple = new THREE.Mesh(unitBox, materials.getLambert(0xfb923c));
      temple.scale.set(5, 3.6, 5);
      temple.position.set(24, 1.8, 22);
      group.add(temple);
      const shikhara = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.2, 4), materials.getLambert(0xea580c));
      shikhara.position.set(24, 5.2, 22);
      shikhara.rotation.y = Math.PI / 4;
      group.add(shikhara);

      const mosque = new THREE.Mesh(unitBox, materials.getLambert(0xf8fafc));
      mosque.scale.set(6, 3.8, 5);
      mosque.position.set(24, 1.9, -24);
      group.add(mosque);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.8, 8, 6), materials.getLambert(0x16a34a));
      dome.position.set(24, 4.4, -24);
      group.add(dome);

      // Hand Pump & Overhead Water Tank
      const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.3, 6), materials.getLambert(0x2563eb));
      pump.position.set(8, 0.65, 12);
      group.add(pump);

      const tankTower = new THREE.Mesh(unitBox, poleMat);
      tankTower.scale.set(2.4, 7, 2.4);
      tankTower.position.set(-24, 3.5, -24);
      group.add(tankTower);
      const tankTop = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 2.4, 10), materials.getLambert(0x94a3b8));
      tankTop.position.set(-24, 8.2, -24);
      group.add(tankTop);

      // Electricity poles + wire look
      for (let px = -30; px <= 30; px += 20) {
        const ep = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 5.5, 6), poleMat);
        ep.position.set(px, 2.75, -5.5);
        group.add(ep);
      }
      const wire = new THREE.Mesh(unitBox, wireMat);
      wire.scale.set(60, 0.05, 0.05);
      wire.position.set(0, 5.2, -5.5);
      group.add(wire);

      // Special Landmarks
      if (v.special === 'stupa') {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(12, 14, 4, 16), materials.getLambert(0xc97b63));
        base.position.set(0, 2, -46);
        group.add(base);
        const stupaDome = new THREE.Mesh(new THREE.SphereGeometry(9, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), materials.getLambert(0xd9b89c));
        stupaDome.position.set(0, 4, -46);
        group.add(stupaDome);
        const harmika = new THREE.Mesh(unitBox, materials.getLambert(0xf59e0b));
        harmika.scale.set(2.4, 2.2, 2.4);
        harmika.position.set(0, 13.5, -46);
        group.add(harmika);
        colliders.push({ minX: v.x - 13, maxX: v.x + 13, minZ: v.z - 59, maxZ: v.z - 33 });
      } else if (v.special === 'temple_pond') {
        const pond = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 0.2, 16), materials.getLambert(0x0284c7));
        pond.position.set(-28, 0.05, -44);
        group.add(pond);
      } else if (v.special === 'cold_storage') {
        const godown = new THREE.Mesh(unitBox, materials.getLambert(0x64748b));
        godown.scale.set(22, 8.5, 14);
        godown.position.set(0, 4.25, -46);
        group.add(godown);
        colliders.push({ minX: v.x - 11, maxX: v.x + 11, minZ: v.z - 53, maxZ: v.z - 39 });
      }

      parent.add(group);
      this.chunks.push({ def: v, group });
    }

    return colliders;
  }

  public update(playerX: number, playerZ: number): void {
    const maxDistSq = 360 * 360;
    for (let i = 0; i < this.chunks.length; i++) {
      const c = this.chunks[i];
      const dx = c.def.x - playerX;
      const dz = c.def.z - playerZ;
      c.group.visible = dx * dx + dz * dz < maxDistSq;
    }
  }
}
