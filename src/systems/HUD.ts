// DOM HUD controller: money, health, wanted stars, zone banner, speedometer, fuel bar, prompt, and controls help.
import { CONTROL_HELP } from '../data/controls';
import { GameState } from '../game/GameState';
import { Waypoint } from './BigMap';

export class HUD {
  private readonly root: HTMLElement | null;
  private readonly moneyEl: HTMLElement | null;
  private readonly clockEl: HTMLElement | null;
  private readonly healthFillEl: HTMLElement | null;
  private readonly starsEl: HTMLElement | null;
  private readonly zoneBannerEl: HTMLElement | null;
  private readonly promptEl: HTMLElement | null;
  private readonly speedPanelEl: HTMLElement | null;
  private readonly speedValueEl: HTMLElement | null;
  private readonly vehicleNameEl: HTMLElement | null;
  private readonly fuelFillEl: HTMLElement | null;
  private readonly helpToggleBtn: HTMLElement | null;
  private readonly helpBodyEl: HTMLElement | null;
  private readonly waypointBannerEl: HTMLElement | null;
  private readonly waypointArrowEl: HTMLElement | null;
  private readonly waypointTextEl: HTMLElement | null;

  private zoneTimer = 0;

  constructor() {
    this.root = document.getElementById('hud');
    this.moneyEl = document.getElementById('hud-money');
    this.clockEl = document.getElementById('hud-clock');
    this.healthFillEl = document.getElementById('hud-health-fill');
    this.starsEl = document.getElementById('hud-stars');
    this.zoneBannerEl = document.getElementById('hud-zone-banner');
    this.promptEl = document.getElementById('hud-prompt');
    this.speedPanelEl = document.getElementById('hud-speed-panel');
    this.speedValueEl = document.getElementById('hud-speed-value');
    this.vehicleNameEl = document.getElementById('hud-vehicle-name');
    this.fuelFillEl = document.getElementById('hud-fuel-fill');
    this.helpToggleBtn = document.getElementById('hud-help-toggle');
    this.helpBodyEl = document.getElementById('hud-help-body');
    this.waypointBannerEl = document.getElementById('hud-waypoint-banner');
    this.waypointArrowEl = document.getElementById('hud-waypoint-arrow');
    this.waypointTextEl = document.getElementById('hud-waypoint-text');

    this.populateControlsHelp();
    this.helpToggleBtn?.addEventListener('click', () => {
      this.helpBodyEl?.classList.toggle('collapsed');
    });
  }

  public setVisible(visible: boolean): void {
    if (!this.root) return;
    this.root.classList.toggle('hidden', !visible);
  }

  public triggerZoneBanner(zoneName: string): void {
    if (!this.zoneBannerEl) return;
    this.zoneBannerEl.textContent = zoneName;
    this.zoneBannerEl.classList.add('visible');
    window.clearTimeout(this.zoneTimer);
    this.zoneTimer = window.setTimeout(() => {
      this.zoneBannerEl?.classList.remove('visible');
    }, 3500);
  }

  public update(
    state: GameState,
    waypoint?: Waypoint | null,
    playerX = 0,
    playerZ = 0,
    playerHeading = 0,
    objective?: { text: string; targetX: number; targetZ: number; timeLeft?: number } | null,
    clockStr?: string,
  ): void {
    if (this.moneyEl) {
      this.moneyEl.textContent = `₹${state.money}`;
    }
    if (this.clockEl && clockStr) {
      this.clockEl.textContent = clockStr;
    }
    if (this.healthFillEl) {
      const pct = Math.max(0, Math.min(100, (state.health / state.maxHealth) * 100));
      this.healthFillEl.style.width = `${pct}%`;
    }
    if (this.starsEl) {
      const stars = this.starsEl.children;
      for (let i = 0; i < stars.length; i++) {
        stars[i].classList.toggle('active', i < state.wantedStars);
      }
    }

    if (this.promptEl) {
      if (state.nearMissionGiverId !== null) {
        this.promptEl.textContent = 'E — Mission baat karo';
        this.promptEl.classList.remove('hidden');
      } else if (state.nearMissionBoard) {
        this.promptEl.textContent = 'E — Mission Board kholo';
        this.promptEl.classList.remove('hidden');
      } else if (state.nearShopId !== null) {
        this.promptEl.textContent = 'E — Dukaan kholo';
        this.promptEl.classList.remove('hidden');
      } else if (!state.inVehicle && state.nearVehicleId !== null) {
        this.promptEl.textContent = 'E — Gaadi mein baitho';
        this.promptEl.classList.remove('hidden');
      } else {
        this.promptEl.classList.add('hidden');
      }
    }

    if (this.speedPanelEl && this.speedValueEl && this.vehicleNameEl) {
      this.speedPanelEl.classList.toggle('hidden', !state.inVehicle);
      if (state.inVehicle) {
        this.speedValueEl.textContent = `${state.speedKmh}`;
        this.vehicleNameEl.textContent = state.activeVehicleName ?? '';
        if (this.fuelFillEl) {
          this.fuelFillEl.style.width = `${Math.max(0, Math.min(100, state.fuel))}%`;
        }
      }
    }

    if (this.waypointBannerEl && this.waypointArrowEl && this.waypointTextEl) {
      const target = objective
        ? { x: objective.targetX, z: objective.targetZ, label: objective.text, timeLeft: objective.timeLeft }
        : waypoint
          ? { x: waypoint.x, z: waypoint.z, label: waypoint.label, timeLeft: undefined }
          : null;

      if (target) {
        const dx = target.x - playerX;
        const dz = target.z - playerZ;
        const dist = Math.round(Math.hypot(dx, dz));
        const targetAngle = Math.atan2(dx, dz);
        const relDeg = ((targetAngle - playerHeading) * 180) / Math.PI;
        this.waypointBannerEl.classList.remove('hidden');
        this.waypointArrowEl.style.transform = `rotate(${-relDeg}deg)`;
        const timerStr = target.timeLeft !== undefined ? ` (${target.timeLeft}s)` : '';
        this.waypointTextEl.textContent = `${target.label} — ${dist} m${timerStr}`;
      } else {
        this.waypointBannerEl.classList.add('hidden');
      }
    }
  }

  private populateControlsHelp(): void {
    if (!this.helpBodyEl) return;
    this.helpBodyEl.innerHTML = CONTROL_HELP.map(
      (c) => `<div class="help-row"><span class="help-key">${c.keys}</span><span>${c.action}</span></div>`,
    ).join('');
  }
}
