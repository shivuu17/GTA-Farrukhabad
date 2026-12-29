// Drivable low-poly Car, Bike, Auto, E-Rickshaw, Bus, and Truck with fuel, steering, and collision.
import * as THREE from 'three';
import { VehicleSpec } from '../data/vehicles';
import { DISTRICT_VILLAGES, FIELD_PATCHES } from '../data/villages';
import { TEST_ZONE_BOUNDS } from '../data/zones';
import { clamp, lerp } from '../utils/math';
import { CollisionSystem } from './Collision';
import { InputSnapshot } from './Input';

export class Vehicle {
  public readonly spec: VehicleSpec;
  public readonly mesh = new THREE.Group();
  private readonly bodyTiltGroup = new THREE.Group();

  public x: number;
  public z: number;
  public heading: number;
  public speed = 0;
  public fuel = 100;
  public health = 100;
  public readonly collisionRadius: number;

  private readonly wheels: THREE.Mesh[] = [];
  private readonly frontWheelPivots: THREE.Group[] = [];
  private steerVisual = 0;
  private tiltVisual = 0;
  private bodyMat: THREE.MeshLambertMaterial | null = null;
  private smokeMesh: THREE.Mesh | null = null;
  private headlightCones: THREE.Mesh[] = [];
  private smokePhase = 0;
  private repairFlashTimer = 0;

  constructor(spec: VehicleSpec, scene: THREE.Scene) {
    this.spec = spec;
    this.x = spec.spawnX;
    this.z = spec.spawnZ;
    this.heading = spec.spawnHeading;
    this.collisionRadius =
      spec.kind === 'bike' ? 0.85 : spec.kind === 'bus' || spec.kind === 'truck' ? 2.1 : 1.45;

    this.mesh.add(this.bodyTiltGroup);
    if (spec.kind === 'bike') {
      this.buildBikeMesh();
    } else if (spec.kind === 'tractor') {
      this.buildTractorMesh();
    } else if (spec.kind === 'boat') {
      this.buildBoatMesh();
    } else if (spec.kind === 'auto' || spec.kind === 'erickshaw') {
      this.buildAutoMesh();
    } else if (spec.kind === 'bus' || spec.kind === 'truck') {
      this.buildHeavyMesh();
    } else {
      this.buildCarMesh();
    }

    this.smokeMesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.45, 0),
      new THREE.MeshBasicMaterial({ color: 0x4b5563, transparent: true, opacity: 0.72 }),
    );
    this.smokeMesh.position.set(0, 1.5, 1.1);
    this.smokeMesh.visible = false;
    this.mesh.add(this.smokeMesh);

    if (spec.kind !== 'boat') {
      const coneGeo = new THREE.ConeGeometry(1.4, 7.5, 8, 1, true);
      coneGeo.rotateX(-Math.PI / 2);
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xfef3c7,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(0, 0.7, spec.length * 0.5 + 3.8);
      cone.visible = false;
      this.mesh.add(cone);
      this.headlightCones.push(cone);
    }

    this.syncTransform();
    scene.add(this.mesh);
  }

  public setHeadlights(on: boolean): void {
    for (let i = 0; i < this.headlightCones.length; i++) {
      this.headlightCones[i].visible = on;
    }
  }

  public reset(): void {
    this.x = this.spec.spawnX;
    this.z = this.spec.spawnZ;
    this.heading = this.spec.spawnHeading;
    this.speed = 0;
    this.fuel = 100;
    this.health = 100;
    if (this.smokeMesh) this.smokeMesh.visible = false;
    this.steerVisual = 0;
    this.tiltVisual = 0;
    this.bodyTiltGroup.rotation.z = 0;
    this.syncTransform();
  }

  public flashRepair(): void {
    this.health = 100;
    if (this.smokeMesh) this.smokeMesh.visible = false;
    this.repairFlashTimer = 0.4;
    if (this.bodyMat) this.bodyMat.emissive.setHex(0x22c55e);
  }

  public getSpeedKmh(): number {
    return Math.round(Math.abs(this.speed) * 3.6);
  }

  public update(
    dt: number,
    input: InputSnapshot | null,
    collision: CollisionSystem,
    isRaining = false,
  ): { hitBoundary: boolean; outOfFuel: boolean; hardCrash: boolean } {
    if (this.repairFlashTimer > 0) {
      this.repairFlashTimer -= dt;
      if (this.repairFlashTimer <= 0 && this.bodyMat) {
        this.bodyMat.emissive.setHex(0x000000);
      }
    }

    if (this.smokeMesh) {
      this.smokeMesh.visible = this.health < 45;
      if (this.smokeMesh.visible) {
        this.smokePhase += dt * 5;
        this.smokeMesh.position.y = 1.45 + Math.sin(this.smokePhase) * 0.25;
        this.smokeMesh.rotation.y += dt * 2;
      }
    }

    let hitBoundary = false;
    let outOfFuel = false;
    let hardCrash = false;
    const s = this.spec;

    let throttle = 0;
    let steerInput = 0;
    let handbrake = false;

    if (input) {
      if (input.moveY > 0.05 || input.driveAccel) throttle += 1;
      if (input.moveY < -0.05 || input.driveBrake) throttle -= 1;
      if (input.moveX < -0.05 || input.driveLeft) steerInput += 1;
      if (input.moveX > 0.05 || input.driveRight) steerInput -= 1;
      if (Math.abs(input.moveX) > 0.05 && !input.driveLeft && !input.driveRight) {
        steerInput = -input.moveX;
      }
      handbrake = input.handbrake;
    }

    if (this.fuel <= 0 && throttle !== 0) {
      throttle = 0;
      outOfFuel = true;
    }

    if (throttle > 0) {
      this.speed += s.acceleration * throttle * dt;
      this.fuel = Math.max(0, this.fuel - dt * 1.15);
    } else if (throttle < 0) {
      if (this.speed > 0.5) {
        this.speed -= s.brakeDecel * dt;
      } else {
        this.speed += s.acceleration * 0.65 * throttle * dt;
        this.fuel = Math.max(0, this.fuel - dt * 0.7);
      }
    } else {
      const dragDrop = s.drag * dt * (this.speed >= 0 ? 1 : -1);
      if (Math.abs(this.speed) <= Math.abs(dragDrop)) {
        this.speed = 0;
      } else {
        this.speed -= dragDrop;
      }
    }

    if (handbrake) {
      const hbDrop = s.brakeDecel * 1.45 * dt;
      if (Math.abs(this.speed) <= hbDrop) {
        this.speed = 0;
      } else {
        this.speed -= Math.sign(this.speed) * hbDrop;
      }
    }

    // Off-road (fields) & village speed-breaker check
    let effectiveMax = s.maxSpeed;
    let bumpY = 0;
    if (s.kind !== 'tractor') {
      for (let i = 0; i < FIELD_PATCHES.length; i++) {
        const f = FIELD_PATCHES[i];
        if (
          Math.abs(this.x - f.x) < f.width * 0.5 &&
          Math.abs(this.z - f.z) < f.depth * 0.5
        ) {
          effectiveMax = s.maxSpeed * 0.55;
          if (Math.abs(this.speed) > 1.5) {
            bumpY = Math.abs(Math.sin(this.x * 0.8 + this.z * 0.8)) * 0.14;
          }
          break;
        }
      }
    }

    for (let i = 0; i < DISTRICT_VILLAGES.length; i++) {
      const [bx, bz] = DISTRICT_VILLAGES[i].speedBreakerPos;
      const dx = this.x - bx;
      const dz = this.z - bz;
      if (dx * dx + dz * dz < 4.5 * 4.5 && Math.abs(this.speed) > 2) {
        this.speed *= 0.92;
        bumpY = Math.max(bumpY, 0.16);
        break;
      }
    }

    this.speed = clamp(this.speed, -s.reverseSpeed, effectiveMax);
    this.bodyTiltGroup.position.y = bumpY;

    const gripScale = isRaining ? 0.84 : 1.0;
    const speedFactor = clamp(Math.abs(this.speed) / 4.5, 0, 1);
    const reverseSign = this.speed >= -0.1 ? 1 : -1;
    this.heading += steerInput * s.turnSpeed * gripScale * speedFactor * reverseSign * dt;

    const nextX = this.x + Math.sin(this.heading) * this.speed * dt;
    const nextZ = this.z + Math.cos(this.heading) * this.speed * dt;

    const res = collision.resolveCircle(
      nextX,
      nextZ,
      this.collisionRadius,
      TEST_ZONE_BOUNDS,
      s.kind === 'boat',
    );
    if (res.collided) {
      if (Math.abs(this.speed) > 12) {
        hardCrash = true;
        this.health = Math.max(0, this.health - 18);
      }
      this.speed *= 0.45;
    }
    this.x = res.x;
    this.z = res.z;
    hitBoundary = res.hitBoundary;

    const wheelSpinDelta = (this.speed * dt) / s.wheelRadius;
    for (let i = 0; i < this.wheels.length; i++) {
      this.wheels[i].rotation.x += wheelSpinDelta;
    }

    this.steerVisual = lerp(this.steerVisual, steerInput * 0.42, Math.min(1, dt * 10));
    for (let i = 0; i < this.frontWheelPivots.length; i++) {
      this.frontWheelPivots[i].rotation.y = this.steerVisual;
    }

    const targetTilt =
      s.kind === 'bike'
        ? -steerInput * speedFactor * 0.28
        : steerInput * speedFactor * (handbrake ? 0.12 : 0.065);
    this.tiltVisual = lerp(this.tiltVisual, targetTilt, Math.min(1, dt * 8));
    this.bodyTiltGroup.rotation.z = this.tiltVisual;

    this.syncTransform();
    return { hitBoundary, outOfFuel, hardCrash };
  }

  private syncTransform(): void {
    this.mesh.position.set(this.x, 0, this.z);
    this.mesh.rotation.y = this.heading;
  }

  private addFourWheels(w: number, l: number, r: number): void {
    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x1e2024 });
    const wheelGeo = new THREE.CylinderGeometry(r, r, 0.28, 12);
    wheelGeo.rotateZ(Math.PI / 2);

    const offsets: Array<[number, number, boolean]> = [
      [-w * 0.48, l * 0.31, true],
      [w * 0.48, l * 0.31, true],
      [-w * 0.48, -l * 0.31, false],
      [w * 0.48, -l * 0.31, false],
    ];
    for (const [wx, wz, isFront] of offsets) {
      const pivot = new THREE.Group();
      pivot.position.set(wx, r, wz);
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.castShadow = true;
      pivot.add(wheel);
      this.mesh.add(pivot);
      this.wheels.push(wheel);
      if (isFront) this.frontWheelPivots.push(pivot);
    }
  }

  private buildCarMesh(): void {
    const s = this.spec;
    this.bodyMat = new THREE.MeshLambertMaterial({ color: s.bodyColor });
    const cabinMat = new THREE.MeshLambertMaterial({ color: 0x26323f });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(s.width, 0.65, s.length), this.bodyMat);
    chassis.position.y = 0.62;
    chassis.castShadow = true;
    this.bodyTiltGroup.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.84, 0.56, s.length * 0.52), this.bodyMat);
    cabin.position.set(0, 1.18, -0.18);
    cabin.castShadow = true;
    this.bodyTiltGroup.add(cabin);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.86, 0.42, s.length * 0.46), cabinMat);
    glass.position.set(0, 1.16, -0.18);
    this.bodyTiltGroup.add(glass);

    this.addFourWheels(s.width, s.length, s.wheelRadius);
  }

  private buildAutoMesh(): void {
    const s = this.spec;
    this.bodyMat = new THREE.MeshLambertMaterial({ color: s.bodyColor });
    const roofMat = new THREE.MeshLambertMaterial({ color: s.accentColor });

    const base = new THREE.Mesh(new THREE.BoxGeometry(s.width, 0.6, s.length), this.bodyMat);
    base.position.y = 0.55;
    base.castShadow = true;
    this.bodyTiltGroup.add(base);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.94, 0.9, s.length * 0.72), roofMat);
    canopy.position.set(0, 1.28, -0.12);
    canopy.castShadow = true;
    this.bodyTiltGroup.add(canopy);

    this.addFourWheels(s.width, s.length, s.wheelRadius);
  }

  private buildHeavyMesh(): void {
    const s = this.spec;
    this.bodyMat = new THREE.MeshLambertMaterial({ color: s.bodyColor });
    const accentMat = new THREE.MeshLambertMaterial({ color: s.accentColor });

    const body = new THREE.Mesh(new THREE.BoxGeometry(s.width, s.height * 0.75, s.length), this.bodyMat);
    body.position.y = s.height * 0.45 + 0.3;
    body.castShadow = true;
    this.bodyTiltGroup.add(body);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(s.width + 0.06, 0.35, s.length * 0.92), accentMat);
    stripe.position.y = 1.3;
    this.bodyTiltGroup.add(stripe);

    this.addFourWheels(s.width, s.length, s.wheelRadius);
  }

  private buildBikeMesh(): void {
    const s = this.spec;
    this.bodyMat = new THREE.MeshLambertMaterial({ color: s.bodyColor });
    const metalMat = new THREE.MeshLambertMaterial({ color: s.accentColor });
    const seatMat = new THREE.MeshLambertMaterial({ color: 0x1e2024 });

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 1.35), metalMat);
    frame.position.set(0, 0.56, 0);
    frame.castShadow = true;
    this.bodyTiltGroup.add(frame);

    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.52), this.bodyMat);
    tank.position.set(0, 0.82, 0.22);
    tank.castShadow = true;
    this.bodyTiltGroup.add(tank);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.65), seatMat);
    seat.position.set(0, 0.78, -0.32);
    this.bodyTiltGroup.add(seat);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.1), metalMat);
    handle.position.set(0, 0.98, 0.58);
    this.bodyTiltGroup.add(handle);

    const wheelGeo = new THREE.CylinderGeometry(s.wheelRadius, s.wheelRadius, 0.16, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [wz, isFront] of [[0.72, true], [-0.72, false]] as Array<[number, boolean]>) {
      const pivot = new THREE.Group();
      pivot.position.set(0, s.wheelRadius, wz);
      const wheel = new THREE.Mesh(wheelGeo, seatMat);
      wheel.castShadow = true;
      pivot.add(wheel);
      this.mesh.add(pivot);
      this.wheels.push(wheel);
      if (isFront) this.frontWheelPivots.push(pivot);
    }
  }

  private buildTractorMesh(): void {
    const s = this.spec;
    this.bodyMat = new THREE.MeshLambertMaterial({ color: s.bodyColor });
    const metalMat = new THREE.MeshLambertMaterial({ color: s.accentColor });
    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x1e2024 });

    // Engine hood + rear chassis
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.85, 1.8), this.bodyMat);
    hood.position.set(0, 1.05, 0.65);
    hood.castShadow = true;
    this.bodyTiltGroup.add(hood);

    const rearBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 1.3), this.bodyMat);
    rearBody.position.set(0, 0.95, -0.75);
    rearBody.castShadow = true;
    this.bodyTiltGroup.add(rearBody);

    // Exhaust stack
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), metalMat);
    exhaust.position.set(0.32, 1.75, 0.95);
    this.bodyTiltGroup.add(exhaust);

    // Canopy / rollbar
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 1.4), metalMat);
    canopy.position.set(0, 2.25, -0.65);
    this.bodyTiltGroup.add(canopy);

    // Big rear wheels & smaller front wheels
    const rearGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.42, 14);
    rearGeo.rotateZ(Math.PI / 2);
    const frontGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 12);
    frontGeo.rotateZ(Math.PI / 2);

    for (const [wx, wz, isFront] of [
      [-0.85, 1.15, true],
      [0.85, 1.15, true],
      [-0.92, -0.8, false],
      [0.92, -0.8, false],
    ] as Array<[number, number, boolean]>) {
      const pivot = new THREE.Group();
      pivot.position.set(wx, isFront ? 0.38 : 0.68, wz);
      const wheel = new THREE.Mesh(isFront ? frontGeo : rearGeo, wheelMat);
      wheel.castShadow = true;
      pivot.add(wheel);
      this.mesh.add(pivot);
      this.wheels.push(wheel);
      if (isFront) this.frontWheelPivots.push(pivot);
    }
  }

  private buildBoatMesh(): void {
    const s = this.spec;
    this.bodyMat = new THREE.MeshLambertMaterial({ color: s.bodyColor });
    const trimMat = new THREE.MeshLambertMaterial({ color: s.accentColor });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(s.width, 0.75, s.length), this.bodyMat);
    hull.position.y = 0.25;
    hull.castShadow = true;
    this.bodyTiltGroup.add(hull);

    const bench = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.8, 0.22, 0.55), trimMat);
    bench.position.set(0, 0.65, 0);
    this.bodyTiltGroup.add(bench);
  }
}
