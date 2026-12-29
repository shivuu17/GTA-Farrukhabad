// Circular HTML5 Canvas minimap with speed-based zoom, city & village labels, waypoint marker, and player arrow.
import { ALL_SHOPS } from '../data/shops';
import { DISTRICT_HIGHWAYS, DISTRICT_VILLAGES } from '../data/villages';
import { CITY_ZONES, GANGA_RIVER_BOUNDS, PHASE1_ROADS, STATION_DEF } from '../data/zones';
import { Vehicle } from '../game/Vehicle';
import { Waypoint } from './BigMap';

export class Minimap {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly size = 156;
  private currentScale = 0.62;

  constructor() {
    this.canvas = document.getElementById('minimap-canvas') as HTMLCanvasElement;
    if (this.canvas) {
      this.canvas.width = this.size;
      this.canvas.height = this.size;
      this.ctx = this.canvas.getContext('2d');
    } else {
      this.ctx = null;
    }
  }

  public render(
    playerX: number,
    playerZ: number,
    playerHeading: number,
    speedKmh: number,
    vehicles: Vehicle[],
    activeVehicleId: string | null,
    waypoint: Waypoint | null,
    missionTarget?: { x: number; z: number } | null,
    policeCars?: Array<{ x: number; z: number }>,
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // Zoom out slightly at high vehicle speed
    const targetScale = speedKmh > 60 ? 0.36 : speedKmh > 25 ? 0.48 : 0.62;
    this.currentScale += (targetScale - this.currentScale) * 0.08;
    const scale = this.currentScale;

    const r = this.size * 0.5;
    ctx.clearRect(0, 0, this.size, this.size);

    ctx.save();
    ctx.beginPath();
    ctx.arc(r, r, r - 2, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#1b242c';
    ctx.fillRect(0, 0, this.size, this.size);

    ctx.save();
    ctx.translate(r - playerX * scale, r - playerZ * scale);

    // Ganga river strip
    ctx.fillStyle = '#1d70a2';
    ctx.fillRect(
      GANGA_RIVER_BOUNDS.minX * scale,
      GANGA_RIVER_BOUNDS.minZ * scale,
      (GANGA_RIVER_BOUNDS.maxX - GANGA_RIVER_BOUNDS.minX) * scale,
      (GANGA_RIVER_BOUNDS.maxZ - GANGA_RIVER_BOUNDS.minZ) * scale,
    );

    // Station block
    ctx.fillStyle = '#8b4536';
    ctx.fillRect(
      (STATION_DEF.x - STATION_DEF.width * 0.5) * scale,
      (STATION_DEF.z - STATION_DEF.depth * 0.5) * scale,
      STATION_DEF.width * scale,
      STATION_DEF.depth * scale,
    );

    // City roads & district highways
    ctx.strokeStyle = '#5c6670';
    ctx.lineCap = 'square';
    for (let i = 0; i < PHASE1_ROADS.length; i++) {
      const road = PHASE1_ROADS[i];
      ctx.lineWidth = Math.max(2, road.width * scale);
      ctx.beginPath();
      ctx.moveTo(road.x1 * scale, road.z1 * scale);
      ctx.lineTo(road.x2 * scale, road.z2 * scale);
      ctx.stroke();
    }

    ctx.strokeStyle = '#788491';
    for (let i = 0; i < DISTRICT_HIGHWAYS.length; i++) {
      const hwy = DISTRICT_HIGHWAYS[i];
      ctx.lineWidth = Math.max(2.5, hwy.width * scale);
      ctx.beginPath();
      ctx.moveTo(hwy.x1 * scale, hwy.z1 * scale);
      ctx.lineTo(hwy.x2 * scale, hwy.z2 * scale);
      ctx.stroke();
    }

    // Shop dots
    ctx.fillStyle = '#4ade80';
    for (let i = 0; i < ALL_SHOPS.length; i++) {
      const s = ALL_SHOPS[i];
      ctx.fillRect(s.x * scale - 1.5, s.z * scale - 1.5, 3, 3);
    }

    // Vehicle icons
    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      if (v.spec.id === activeVehicleId) continue;
      ctx.fillStyle = v.spec.kind === 'tractor' ? '#ef4444' : v.spec.kind === 'bike' ? '#38bdf8' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(v.x * scale, v.z * scale, v.spec.kind === 'bike' ? 2.4 : 3.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // City & Village labels
    ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.font = 'bold 7px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < CITY_ZONES.length; i++) {
      const z = CITY_ZONES[i];
      ctx.fillText(z.name, z.labelX * scale, z.labelZ * scale);
    }
    ctx.fillStyle = '#fde047';
    for (let i = 0; i < DISTRICT_VILLAGES.length; i++) {
      const v = DISTRICT_VILLAGES[i];
      ctx.fillText(v.name, v.x * scale, v.z * scale);
    }

    // Waypoint & Mission Target markers
    if (waypoint) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(waypoint.x * scale, waypoint.z * scale, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    if (missionTarget) {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(missionTarget.x * scale, missionTarget.z * scale, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    if (policeCars) {
      for (let i = 0; i < policeCars.length; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#3b82f6';
        ctx.beginPath();
        ctx.arc(policeCars[i].x * scale, policeCars[i].z * scale, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Player arrow at center
    ctx.save();
    ctx.translate(r, r);
    ctx.rotate(-playerHeading + Math.PI);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(5.5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5.5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(r, r, r - 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f5c518';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', r, 11);
  }
}
