// Low-poly third-person player character with walk/run animation, jump, shirt color, and collision.
import * as THREE from 'three';
import { PLAYER_SPAWN, TEST_ZONE_BOUNDS } from '../data/zones';
import { lerp, lerpAngle } from '../utils/math';
import { CollisionSystem } from './Collision';
import { InputSnapshot } from './Input';

export class Player {
  public readonly mesh = new THREE.Group();
  public x = PLAYER_SPAWN.x;
  public y = 0;
  public z = PLAYER_SPAWN.z;
  public heading = PLAYER_SPAWN.heading;
  public readonly radius = 0.45;

  private vy = 0;
  private grounded = true;
  private walkPhase = 0;
  private idleTimer = 0;

  private readonly shirtMat: THREE.MeshLambertMaterial;
  private readonly leftArm: THREE.Mesh;
  private readonly rightArm: THREE.Mesh;
  private readonly leftLeg: THREE.Mesh;
  private readonly rightLeg: THREE.Mesh;
  private readonly dustPuff: THREE.Mesh;

  private readonly walkSpeed = 5.4;
  private readonly sprintSpeed = 9.4;
  private readonly jumpVelocity = 7.4;
  private readonly gravity = 20.0;

  constructor(scene: THREE.Scene) {
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xd99b72 });
    this.shirtMat = new THREE.MeshLambertMaterial({ color: 0x2b6cb0 });
    const pantsMat = new THREE.MeshLambertMaterial({ color: 0x2d3748 });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x1a1c20 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.32), this.shirtMat);
    torso.position.y = 1.08;
    torso.castShadow = true;
    this.mesh.add(torso);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), skinMat);
    head.position.y = 1.66;
    head.castShadow = true;
    this.mesh.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.38), hairMat);
    hair.position.y = 1.81;
    this.mesh.add(hair);

    const armGeo = new THREE.BoxGeometry(0.18, 0.62, 0.18);
    armGeo.translate(0, -0.26, 0);
    this.leftArm = new THREE.Mesh(armGeo, this.shirtMat);
    this.leftArm.position.set(-0.39, 1.38, 0);
    this.leftArm.castShadow = true;
    this.mesh.add(this.leftArm);

    this.rightArm = new THREE.Mesh(armGeo, this.shirtMat);
    this.rightArm.position.set(0.39, 1.38, 0);
    this.rightArm.castShadow = true;
    this.mesh.add(this.rightArm);

    const legGeo = new THREE.BoxGeometry(0.22, 0.72, 0.22);
    legGeo.translate(0, -0.36, 0);
    this.leftLeg = new THREE.Mesh(legGeo, pantsMat);
    this.leftLeg.position.set(-0.15, 0.72, 0);
    this.leftLeg.castShadow = true;
    this.mesh.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(legGeo, pantsMat);
    this.rightLeg.position.set(0.15, 0.72, 0);
    this.rightLeg.castShadow = true;
    this.mesh.add(this.rightLeg);

    this.dustPuff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28, 0),
      new THREE.MeshBasicMaterial({ color: 0xd6c39a, transparent: true, opacity: 0.55 }),
    );
    this.dustPuff.position.set(0, 0.2, -0.35);
    this.dustPuff.visible = false;
    this.mesh.add(this.dustPuff);

    this.reset();
    scene.add(this.mesh);
  }

  public setShirtColor(color: number): void {
    this.shirtMat.color.setHex(color);
  }

  public reset(): void {
    this.x = PLAYER_SPAWN.x;
    this.y = 0;
    this.z = PLAYER_SPAWN.z;
    this.heading = PLAYER_SPAWN.heading;
    this.vy = 0;
    this.grounded = true;
    this.walkPhase = 0;
    this.shirtMat.color.setHex(0x2b6cb0);
    this.mesh.visible = true;
    this.syncTransform();
  }

  public setVisible(visible: boolean): void {
    this.mesh.visible = visible;
  }

  public setPosition(x: number, z: number): void {
    this.x = x;
    this.y = 0;
    this.z = z;
    this.vy = 0;
    this.grounded = true;
    this.syncTransform();
  }

  public update(
    dt: number,
    input: InputSnapshot,
    cameraYaw: number,
    collision: CollisionSystem,
  ): boolean {
    let hitBoundary = false;

    const forwardX = -Math.sin(cameraYaw);
    const forwardZ = -Math.cos(cameraYaw);
    const rightX = Math.cos(cameraYaw);
    const rightZ = -Math.sin(cameraYaw);

    let moveWorldX = forwardX * input.moveY + rightX * input.moveX;
    let moveWorldZ = forwardZ * input.moveY + rightZ * input.moveX;

    const mag = Math.sqrt(moveWorldX * moveWorldX + moveWorldZ * moveWorldZ);
    const isMoving = mag > 0.05;

    if (isMoving) {
      moveWorldX /= mag;
      moveWorldZ /= mag;

      const speed = input.sprint ? this.sprintSpeed : this.walkSpeed;
      const nextX = this.x + moveWorldX * speed * dt;
      const nextZ = this.z + moveWorldZ * speed * dt;

      const res = collision.resolveCircle(nextX, nextZ, this.radius, TEST_ZONE_BOUNDS);
      this.x = res.x;
      this.z = res.z;
      hitBoundary = res.hitBoundary;

      const targetHeading = Math.atan2(moveWorldX, moveWorldZ);
      this.heading = lerpAngle(this.heading, targetHeading, Math.min(1, dt * 12));

      const animRate = input.sprint ? 14 : 9.5;
      this.walkPhase += dt * animRate;
      this.idleTimer = 0;
      const swing = Math.sin(this.walkPhase) * (input.sprint ? 0.85 : 0.55);
      this.leftArm.rotation.x = swing;
      this.rightArm.rotation.x = -swing;
      this.leftLeg.rotation.x = -swing;
      this.rightLeg.rotation.x = swing;
      this.dustPuff.visible = input.sprint && this.grounded && Math.sin(this.walkPhase * 2) > 0.2;
    } else {
      this.idleTimer += dt;
      this.dustPuff.visible = false;
      // Subtle idle breathing + occasional phone-check pose after 4s
      const phonePose = this.idleTimer > 4 && this.idleTimer % 9 < 3.2 ? -0.95 : 0;
      this.leftArm.rotation.x = lerp(this.leftArm.rotation.x, Math.sin(this.idleTimer * 2) * 0.04, Math.min(1, dt * 8));
      this.rightArm.rotation.x = lerp(this.rightArm.rotation.x, phonePose, Math.min(1, dt * 6));
      this.leftLeg.rotation.x = lerp(this.leftLeg.rotation.x, 0, Math.min(1, dt * 12));
      this.rightLeg.rotation.x = lerp(this.rightLeg.rotation.x, 0, Math.min(1, dt * 12));
    }

    if (this.grounded && input.jump) {
      this.vy = this.jumpVelocity;
      this.grounded = false;
    }

    if (!this.grounded) {
      this.vy -= this.gravity * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.grounded = true;
      }
    }

    this.syncTransform();
    return hitBoundary;
  }

  private syncTransform(): void {
    this.mesh.position.set(this.x, this.y, this.z);
    this.mesh.rotation.y = this.heading;
  }
}
