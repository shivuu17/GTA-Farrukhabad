// Smooth third-person orbit & follow camera rig with ground clamping, speed FOV, crash shake, and start menu pan.
import * as THREE from 'three';
import { clamp, lerp, lerpAngle } from '../utils/math';
import { InputSnapshot } from './Input';

export class CameraRig {
  public yaw = Math.PI;
  private pitch = 0.34;
  private distance = 8.5;
  private shakeTimer = 0;
  private shakeStrength = 0;
  private menuAngle = 0;

  private readonly targetPos = new THREE.Vector3();
  private readonly desiredCamPos = new THREE.Vector3();
  private readonly lookAtPos = new THREE.Vector3();

  public reset(heading: number): void {
    this.yaw = heading + Math.PI;
    this.pitch = 0.34;
    this.distance = 8.5;
    this.shakeTimer = 0;
  }

  public triggerShake(strength = 0.35): void {
    this.shakeTimer = 0.28;
    this.shakeStrength = strength;
  }

  public updateMenuPan(camera: THREE.PerspectiveCamera, dt: number): void {
    this.menuAngle += dt * 0.12;
    const cx = 65 + Math.cos(this.menuAngle) * 115;
    const cz = -15 + Math.sin(this.menuAngle) * 85;
    camera.position.set(cx, 38, cz);
    this.lookAtPos.set(45, 4, -5);
    camera.lookAt(this.lookAtPos);
  }

  public update(
    camera: THREE.PerspectiveCamera,
    focusX: number,
    focusY: number,
    focusZ: number,
    targetHeading: number,
    isDriving: boolean,
    speedAbs: number,
    input: InputSnapshot,
    dt: number,
  ): void {
    this.yaw += input.camDeltaYaw;
    this.pitch = clamp(this.pitch + input.camDeltaPitch, 0.08, 1.15);

    const minZoom = isDriving ? 6.5 : 4.5;
    const maxZoom = isDriving ? 16 : 12;
    this.distance = clamp(this.distance + input.camZoomDelta, minZoom, maxZoom);

    if (isDriving && Math.abs(input.camDeltaYaw) < 0.0001 && speedAbs > 1.5) {
      const behindHeading = targetHeading + Math.PI;
      this.yaw = lerpAngle(this.yaw, behindHeading, Math.min(1, dt * 2.2));
    }

    // Slight FOV increase at high speed
    const targetFov = isDriving ? 60 + clamp(speedAbs / 32, 0, 1) * 8 : 60;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = lerp(camera.fov, targetFov, Math.min(1, dt * 5));
      camera.updateProjectionMatrix();
    }

    const horizDist = Math.cos(this.pitch) * this.distance;
    const vertDist = Math.sin(this.pitch) * this.distance;

    this.targetPos.set(focusX, focusY + (isDriving ? 1.4 : 1.5), focusZ);

    this.desiredCamPos.set(
      this.targetPos.x + Math.sin(this.yaw) * horizDist,
      Math.max(0.65, this.targetPos.y + vertDist),
      this.targetPos.z + Math.cos(this.yaw) * horizDist,
    );

    const smooth = Math.min(1, dt * 10);
    camera.position.x = lerp(camera.position.x, this.desiredCamPos.x, smooth);
    camera.position.y = Math.max(0.65, lerp(camera.position.y, this.desiredCamPos.y, smooth));
    camera.position.z = lerp(camera.position.z, this.desiredCamPos.z, smooth);

    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      camera.position.x += (Math.random() - 0.5) * this.shakeStrength;
      camera.position.y += (Math.random() - 0.5) * this.shakeStrength;
    }

    this.lookAtPos.set(this.targetPos.x, this.targetPos.y + 0.3, this.targetPos.z);
    camera.lookAt(this.lookAtPos);
  }
}
