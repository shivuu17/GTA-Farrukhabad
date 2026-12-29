// Passing passenger train at Farrukhabad Junction every ~85 seconds (non-drivable).
import * as THREE from 'three';

export class TrainSystem {
  private readonly group = new THREE.Group();
  private x = -220;
  private active = false;
  private cooldown = 18; // first train arrives 18s after start
  private hornPlayed = false;

  constructor(scene: THREE.Scene) {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const engineMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
    const coachMat = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });
    const stripeMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });

    // Locomotive
    const loco = new THREE.Mesh(unitBox, engineMat);
    loco.scale.set(14, 3.6, 3.0);
    loco.position.set(0, 2.0, 0);
    loco.castShadow = true;
    this.group.add(loco);

    // 4 Passenger coaches
    for (let i = 1; i <= 4; i++) {
      const coach = new THREE.Mesh(unitBox, coachMat);
      coach.scale.set(15, 3.4, 2.9);
      coach.position.set(-i * 16.5, 1.9, 0);
      coach.castShadow = true;
      this.group.add(coach);

      const stripe = new THREE.Mesh(unitBox, stripeMat);
      stripe.scale.set(15.1, 0.35, 2.95);
      stripe.position.set(-i * 16.5, 2.2, 0);
      this.group.add(stripe);
    }

    this.group.position.set(this.x, 0, -40);
    this.group.visible = false;
    scene.add(this.group);
  }

  public update(dt: number, playerX: number, playerZ: number, onTrainHorn: () => void): void {
    if (!this.active) {
      this.cooldown -= dt;
      if (this.cooldown <= 0) {
        this.active = true;
        this.x = -220;
        this.hornPlayed = false;
        this.group.visible = true;
      }
      return;
    }

    this.x += dt * 28;
    this.group.position.x = this.x;

    if (!this.hornPlayed && this.x > -75) {
      this.hornPlayed = true;
      if (Math.hypot(playerX, playerZ + 40) < 160) {
        onTrainHorn();
      }
    }

    if (this.x > 260) {
      this.active = false;
      this.group.visible = false;
      this.cooldown = 85;
    }
  }
}
