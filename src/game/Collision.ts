// Lightweight 2D AABB, circle, Ganga river bank, and zone boundary collision solver.
import { GANGA_RIVER_BOUNDS, ZoneBounds } from '../data/zones';
import { clamp } from '../utils/math';

export interface Box2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Circle2D {
  x: number;
  z: number;
  radius: number;
}

export interface CollisionResult {
  x: number;
  z: number;
  collided: boolean;
  hitBoundary: boolean;
}

export class CollisionSystem {
  private readonly boxes: Box2D[] = [];
  private readonly circles: Circle2D[] = [];
  private readonly result: CollisionResult = { x: 0, z: 0, collided: false, hitBoundary: false };

  public addBox(box: Box2D): void {
    this.boxes.push(box);
  }

  public addCircle(circle: Circle2D): void {
    this.circles.push(circle);
  }

  public clear(): void {
    this.boxes.length = 0;
    this.circles.length = 0;
  }

  public resolveCircle(
    x: number,
    z: number,
    radius: number,
    bounds: ZoneBounds,
    isBoat = false,
  ): CollisionResult {
    let rx = x;
    let rz = z;
    let collided = false;
    let hitBoundary = false;

    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      const closestX = clamp(rx, b.minX, b.maxX);
      const closestZ = clamp(rz, b.minZ, b.maxZ);
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        collided = true;
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          rx += (dx / dist) * overlap;
          rz += (dz / dist) * overlap;
        } else {
          const leftPen = rx - b.minX;
          const rightPen = b.maxX - rx;
          const topPen = rz - b.minZ;
          const bottomPen = b.maxZ - rz;
          const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
          if (minPen === leftPen) rx = b.minX - radius;
          else if (minPen === rightPen) rx = b.maxX + radius;
          else if (minPen === topPen) rz = b.minZ - radius;
          else rz = b.maxZ + radius;
        }
      }
    }

    for (let i = 0; i < this.circles.length; i++) {
      const c = this.circles[i];
      const dx = rx - c.x;
      const dz = rz - c.z;
      const minDist = radius + c.radius;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        collided = true;
        const dist = Math.sqrt(Math.max(distSq, 1e-6));
        const overlap = minDist - dist;
        rx += (dx / dist) * overlap;
        rz += (dz / dist) * overlap;
      }
    }

    if (isBoat) {
      // Keep boats inside Ganga river water
      const bMinX = GANGA_RIVER_BOUNDS.minX + radius + 2;
      const bMaxX = GANGA_RIVER_BOUNDS.maxX - radius - 2;
      if (rx < bMinX) {
        rx = bMinX;
        collided = true;
      } else if (rx > bMaxX) {
        rx = bMaxX;
        collided = true;
      }
    } else if (
      // Keep land entities out of deep Ganga river water (allow Ganga Bridge at z in [-6.5, 6.5])
      rx > GANGA_RIVER_BOUNDS.minX - radius &&
      rx < GANGA_RIVER_BOUNDS.maxX + radius &&
      (rz < GANGA_RIVER_BOUNDS.bridgeZMin || rz > GANGA_RIVER_BOUNDS.bridgeZMax)
    ) {
      if (rx < (GANGA_RIVER_BOUNDS.minX + GANGA_RIVER_BOUNDS.maxX) * 0.5) {
        rx = GANGA_RIVER_BOUNDS.minX - radius;
      } else {
        rx = GANGA_RIVER_BOUNDS.maxX + radius;
      }
      collided = true;
    }

    const minX = bounds.minX + radius;
    const maxX = bounds.maxX - radius;
    const minZ = bounds.minZ + radius;
    const maxZ = bounds.maxZ - radius;

    if (rx < minX) {
      rx = minX;
      hitBoundary = true;
    } else if (rx > maxX) {
      rx = maxX;
      hitBoundary = true;
    }
    if (rz < minZ) {
      rz = minZ;
      hitBoundary = true;
    } else if (rz > maxZ) {
      rz = maxZ;
      hitBoundary = true;
    }

    this.result.x = rx;
    this.result.z = rz;
    this.result.collided = collided;
    this.result.hitBoundary = hitBoundary;
    return this.result;
  }
}
