// Top-level procedural world builder for Phase 3 (Farrukhabad City + Ganga + 10 Towns/Villages + Highways + Fields).
import * as THREE from 'three';
import { ALL_SHOPS } from '../data/shops';
import { DISTRICT_HIGHWAYS } from '../data/villages';
import {
  PHASE1_BENCHES,
  PHASE1_BUILDINGS,
  PHASE1_LAMPS,
  PHASE1_ROADS,
  PHASE1_TREES,
  STATION_DEF,
} from '../data/zones';
import { CollisionSystem } from '../game/Collision';
import { buildBuildingsAndStation } from './Buildings';
import { buildFieldsAndHighways } from './Fields';
import { buildLandmarks } from './Landmarks';
import { MaterialCache } from './MaterialCache';
import { buildProps } from './Props';
import { buildRiverAndGhats, RiverController } from './River';
import { buildRoads } from './Roads';
import { buildShops } from './ShopsBuilder';
import { buildTrees } from './Trees';
import { VillageBuilder } from './VillageBuilder';

export class WorldBuilder {
  private readonly materials = new MaterialCache();
  private readonly root = new THREE.Group();
  private readonly villageBuilder = new VillageBuilder();
  private riverController: RiverController | null = null;

  public build(scene: THREE.Scene, collision: CollisionSystem): void {
    // District ground plane (covering [-1100..1100] x [-900..900])
    const groundGeo = new THREE.PlaneGeometry(2300, 1900);
    const groundMat = this.materials.getLambert(0x7c8c68);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(-20, -0.02, -50);
    ground.receiveShadow = true;
    this.root.add(ground);

    // Build city roads + district highways
    buildRoads(this.root, [...PHASE1_ROADS, ...DISTRICT_HIGHWAYS], this.materials);
    const bldgColliders = buildBuildingsAndStation(
      this.root,
      PHASE1_BUILDINGS,
      STATION_DEF,
      this.materials,
    );
    const landmarkColliders = buildLandmarks(this.root, this.materials);
    const villageColliders = this.villageBuilder.build(this.root, this.materials);
    buildFieldsAndHighways(this.root, this.materials);
    const shopColliders = buildShops(this.root, ALL_SHOPS, this.materials);
    const riverResult = buildRiverAndGhats(this.root, this.materials);
    this.riverController = riverResult.controller;
    const treeColliders = buildTrees(this.root, PHASE1_TREES, this.materials);
    const propColliders = buildProps(this.root, PHASE1_LAMPS, PHASE1_BENCHES, this.materials);

    bldgColliders.forEach((b) => collision.addBox(b));
    landmarkColliders.forEach((b) => collision.addBox(b));
    villageColliders.forEach((b) => collision.addBox(b));
    shopColliders.forEach((b) => collision.addBox(b));
    riverResult.colliders.forEach((b) => collision.addBox(b));
    treeColliders.forEach((c) => collision.addCircle(c));
    propColliders.forEach((c) => collision.addCircle(c));

    scene.add(this.root);
  }

  public update(time: number, playerX: number, playerZ: number, isNight = false, isRaining = false): void {
    this.riverController?.update(time);
    this.villageBuilder.update(playerX, playerZ);

    // Warm yellow windows & glowing streetlamp bulbs at night
    const winMat = this.materials.getLambert(0x3b5369, 0x101820);
    winMat.emissive.setHex(isNight ? 0xf59e0b : 0x101820);

    const bulbMat = this.materials.getLambert(0xfff1c1, 0x443a1a);
    bulbMat.emissive.setHex(isNight ? 0xfef08a : 0x443a1a);

    const asphaltMat = this.materials.getLambert(0x2d3138);
    asphaltMat.color.setHex(isRaining ? 0x1e2228 : 0x2d3138);
  }

  public dispose(): void {
    this.materials.dispose();
  }
}
