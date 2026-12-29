// Full-screen district Big Map (M key / mobile Map button) with click/tap waypoint placement and legend.
import { DISTRICT_HIGHWAYS, DISTRICT_VILLAGES } from '../data/villages';
import { CITY_ZONES, GANGA_RIVER_BOUNDS, PHASE1_ROADS } from '../data/zones';

export interface Waypoint {
  x: number;
  z: number;
  label: string;
}

export class BigMapSystem {
  private readonly overlay = document.getElementById('bigmap-overlay');
  private readonly canvas = document.getElementById('bigmap-canvas') as HTMLCanvasElement | null;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly closeBtn = document.getElementById('bigmap-close');
  private readonly clearBtn = document.getElementById('bigmap-clear');

  private readonly mapW = 760;
  private readonly mapH = 560;
  private readonly worldMinX = -1040;
  private readonly worldMaxX = 1000;
  private readonly worldMinZ = -840;
  private readonly worldMaxZ = 740;

  private openFlag = false;
  public waypoint: Waypoint | null = null;

  constructor(private readonly onCloseCallback: () => void, private readonly onToast: (msg: string) => void) {
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    if (this.canvas) {
      this.canvas.width = this.mapW;
      this.canvas.height = this.mapH;
      this.canvas.addEventListener('click', this.onCanvasClick);
    }

    this.closeBtn?.addEventListener('click', () => {
      this.close();
      this.onCloseCallback();
    });

    this.clearBtn?.addEventListener('click', () => {
      this.waypoint = null;
      this.onToast('Waypoint cleared');
    });
  }

  public isOpen(): boolean {
    return this.openFlag;
  }

  public open(playerX: number, playerZ: number, playerHeading: number): void {
    this.openFlag = true;
    this.overlay?.classList.remove('hidden');
    this.render(playerX, playerZ, playerHeading);
  }

  public close(): void {
    this.openFlag = false;
    this.overlay?.classList.add('hidden');
  }

  private worldToCanvas(wx: number, wz: number): [number, number] {
    const cx = ((wx - this.worldMinX) / (this.worldMaxX - this.worldMinX)) * this.mapW;
    const cy = ((wz - this.worldMinZ) / (this.worldMaxZ - this.worldMinZ)) * this.mapH;
    return [cx, cy];
  }

  private canvasToWorld(cx: number, cy: number): [number, number] {
    const wx = this.worldMinX + (cx / this.mapW) * (this.worldMaxX - this.worldMinX);
    const wz = this.worldMinZ + (cy / this.mapH) * (this.worldMaxZ - this.worldMinZ);
    return [wx, wz];
  }

  private onCanvasClick = (e: MouseEvent): void => {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * this.mapW;
    const cy = ((e.clientY - rect.top) / rect.height) * this.mapH;
    const [wx, wz] = this.canvasToWorld(cx, cy);

    // Snap label to nearest village or zone if close
    let label = 'Waypoint';
    let bestD = 110;
    for (const v of DISTRICT_VILLAGES) {
      const d = Math.hypot(wx - v.x, wz - v.z);
      if (d < bestD) {
        bestD = d;
        label = v.name;
      }
    }
    if (bestD === 110) {
      for (const z of CITY_ZONES) {
        const d = Math.hypot(wx - z.labelX, wz - z.labelZ);
        if (d < bestD) {
          bestD = d;
          label = z.name;
        }
      }
    }

    this.waypoint = { x: wx, z: wz, label };
    this.onToast(`Waypoint set: ${label}`);
    this.renderLast();
  };

  private lastPX = 0;
  private lastPZ = 0;
  private lastHead = 0;

  private renderLast(): void {
    this.render(this.lastPX, this.lastPZ, this.lastHead);
  }

  public render(playerX: number, playerZ: number, playerHeading: number): void {
    this.lastPX = playerX;
    this.lastPZ = playerZ;
    this.lastHead = playerHeading;

    const ctx = this.ctx;
    if (!ctx) return;

    ctx.fillStyle = '#18222c';
    ctx.fillRect(0, 0, this.mapW, this.mapH);

    // Ganga river
    const [rx1, rz1] = this.worldToCanvas(GANGA_RIVER_BOUNDS.minX, GANGA_RIVER_BOUNDS.minZ);
    const [rx2, rz2] = this.worldToCanvas(GANGA_RIVER_BOUNDS.maxX, GANGA_RIVER_BOUNDS.maxZ);
    ctx.fillStyle = '#1d70a2';
    ctx.fillRect(rx1, rz1, rx2 - rx1, rz2 - rz1);

    // City area highlight
    const [cx1, cz1] = this.worldToCanvas(-205, -165);
    const [cx2, cz2] = this.worldToCanvas(205, 185);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.fillRect(cx1, cz1, cx2 - cx1, cz2 - cz1);

    // Highways & City Roads
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    for (const h of DISTRICT_HIGHWAYS) {
      const [x1, y1] = this.worldToCanvas(h.x1, h.z1);
      const [x2, y2] = this.worldToCanvas(h.x2, h.z2);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    for (const r of PHASE1_ROADS) {
      const [x1, y1] = this.worldToCanvas(r.x1, r.z1);
      const [x2, y2] = this.worldToCanvas(r.x2, r.z2);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Towns & Villages
    ctx.textAlign = 'center';
    for (const v of DISTRICT_VILLAGES) {
      const [vx, vy] = this.worldToCanvas(v.x, v.z);
      ctx.fillStyle = v.size === 'town' ? '#f59e0b' : '#4ade80';
      ctx.beginPath();
      ctx.arc(vx, vy, v.size === 'town' ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText(v.name, vx, vy - 10);
    }

    // City label
    const [cityX, cityY] = this.worldToCanvas(0, 0);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('FARRUKHABAD CITY', cityX, cityY - 12);

    // Waypoint marker
    if (this.waypoint) {
      const [wx, wy] = this.worldToCanvas(this.waypoint.x, this.waypoint.z);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(wx, wy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText(`★ ${this.waypoint.label}`, wx, wy + 18);
    }

    // Player arrow
    const [px, py] = this.worldToCanvas(playerX, playerZ);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-playerHeading + Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 4);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
