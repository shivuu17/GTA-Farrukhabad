// Start screen (Continue/New Game/Confirm/Controls/Credits), Pause menu with stats, Dialogue, Mission Board, Result modal, Toasts, and Mobile Touch Overlay.
import { CONTROL_HELP } from '../data/controls';
import { MISSIONS, MissionDef } from '../data/missions';
import { GameState } from '../game/GameState';
import { InputManager } from '../game/Input';
import { QualityLevel } from '../systems/SaveGame';

export interface MenuCallbacks {
  onContinue: () => void;
  onNewGame: () => void;
  onResume: () => void;
  onRestart: () => void;
  onCancelMission: () => void;
  onSaveAndExit: () => void;
  onAcceptMission: (missionId: string) => void;
  onDeclineMission: () => void;
  onCloseBoard: () => void;
  onResultContinue: () => void;
  onCycleWeather: () => string;
  onCycleQuality: () => QualityLevel;
  onToggleMute: () => boolean;
  onVolumeChange: (vol: number) => void;
}

export class MenusUI {
  private readonly startScreen = document.getElementById('start-screen');
  private readonly continueBtn = document.getElementById('btn-continue');
  private readonly newGameBtn = document.getElementById('btn-play');
  private readonly confirmPanel = document.getElementById('start-confirm-panel');
  private readonly creditsPanel = document.getElementById('start-credits-panel');

  private readonly pauseMenu = document.getElementById('pause-menu');
  private readonly pauseMain = document.getElementById('pause-main');
  private readonly pauseControls = document.getElementById('pause-controls');
  private readonly pauseStatsEl = document.getElementById('pause-stats');
  private readonly cancelMissionBtn = document.getElementById('btn-cancel-mission');
  private readonly weatherBtn = document.getElementById('btn-weather-toggle');
  private readonly qualityBtn = document.getElementById('btn-quality-toggle');
  private readonly muteBtn = document.getElementById('btn-mute-toggle');
  private readonly volumeInput = document.getElementById('input-volume') as HTMLInputElement | null;

  private readonly dialogueModal = document.getElementById('dialogue-modal');
  private readonly dialogueTitle = document.getElementById('dialogue-title');
  private readonly dialogueGiver = document.getElementById('dialogue-giver');
  private readonly dialogueLines = document.getElementById('dialogue-lines');

  private readonly boardModal = document.getElementById('mission-board-modal');
  private readonly boardList = document.getElementById('mission-board-list');

  private readonly resultModal = document.getElementById('result-modal');
  private readonly resultTitle = document.getElementById('result-title');
  private readonly resultSub = document.getElementById('result-subtitle');
  private readonly resultStars = document.getElementById('result-stars');
  private readonly resultBtn = document.getElementById('btn-result-action');

  private readonly toastEl = document.getElementById('toast-banner');
  private readonly mobileFootGroup = document.getElementById('mobile-foot-buttons');
  private readonly mobileDriveGroup = document.getElementById('mobile-drive-buttons');
  private readonly joyBase = document.getElementById('mobile-joystick');
  private readonly joyKnob = document.getElementById('mobile-joystick-knob');

  private toastTimer = 0;
  private joyPointerId: number | null = null;
  private hasExistingSave = false;
  private pendingDialogueMissionId: string | null = null;
  private resultActionCallback: (() => void) | null = null;

  constructor(
    private readonly input: InputManager,
    private readonly callbacks: MenuCallbacks,
  ) {
    this.populateControlLists();
    this.bindButtons();
    this.bindMobileControls();
  }

  public showStartScreen(hasSave: boolean): void {
    this.hasExistingSave = hasSave;
    this.continueBtn?.classList.toggle('hidden', !hasSave);
    this.newGameBtn?.classList.toggle('primary', !hasSave);
    this.confirmPanel?.classList.add('hidden');
    this.creditsPanel?.classList.add('hidden');
    this.startScreen?.classList.remove('hidden');
  }

  public hideStartScreen(): void {
    this.startScreen?.classList.add('hidden');
  }

  public showPauseMenu(
    state: GameState,
    hasActiveMission: boolean,
    weatherLabel: string,
    quality: QualityLevel,
    muted: boolean,
    volume: number,
  ): void {
    this.pauseControls?.classList.add('hidden');
    this.pauseMain?.classList.remove('hidden');
    this.cancelMissionBtn?.classList.toggle('hidden', !hasActiveMission);
    if (this.weatherBtn) this.weatherBtn.textContent = weatherLabel;
    if (this.qualityBtn) this.qualityBtn.textContent = quality.toUpperCase();
    if (this.muteBtn) this.muteBtn.textContent = muted ? 'Muted' : 'On';
    if (this.volumeInput) this.volumeInput.value = String(Math.round(volume * 100));
    if (this.pauseStatsEl) {
      this.pauseStatsEl.innerHTML = `
        <div>Cash: <strong>₹${state.money}</strong></div>
        <div>Bank: <strong>₹${state.bankBalance}</strong></div>
        <div>Missions: <strong>${state.completedMissions.length}/6</strong></div>
        <div>Coins: <strong>${state.collectedCoins.length}/30</strong></div>
        <div style="grid-column: span 2">Zone: <strong>${state.currentZone}</strong></div>
      `;
    }
    this.pauseMenu?.classList.remove('hidden');
  }

  public hidePauseMenu(): void {
    this.pauseMenu?.classList.add('hidden');
  }

  public showDialogue(mission: MissionDef): void {
    this.pendingDialogueMissionId = mission.id;
    if (this.dialogueTitle) this.dialogueTitle.textContent = `${mission.title} • ${mission.hindiTitle}`;
    if (this.dialogueGiver) this.dialogueGiver.textContent = mission.giverName;
    if (this.dialogueLines) {
      this.dialogueLines.innerHTML = mission.dialogue.map((l) => `<p>${l}</p>`).join('');
    }
    this.dialogueModal?.classList.remove('hidden');
  }

  public hideDialogue(): void {
    this.pendingDialogueMissionId = null;
    this.dialogueModal?.classList.add('hidden');
  }

  public showMissionBoard(completedIds: string[], onReplay: (id: string) => void): void {
    if (!this.boardList) return;
    this.boardList.innerHTML = '';
    const completed = MISSIONS.filter((m) => completedIds.includes(m.id));
    if (completed.length === 0) {
      this.boardList.innerHTML = '<div class="shop-item-desc">Abhi tak koi mission complete nahi hua.</div>';
    } else {
      for (const m of completed) {
        const row = document.createElement('div');
        row.className = 'shop-item-row';
        row.innerHTML = `
          <div class="shop-item-info">
            <div class="shop-item-name">${m.title}</div>
            <div class="shop-item-desc">Reward: ₹${m.reward}</div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shop-buy-btn';
        btn.textContent = 'Replay';
        btn.addEventListener('click', () => {
          this.hideMissionBoard();
          onReplay(m.id);
        });
        row.appendChild(btn);
        this.boardList.appendChild(row);
      }
    }
    this.boardModal?.classList.remove('hidden');
  }

  public hideMissionBoard(): void {
    this.boardModal?.classList.add('hidden');
  }

  public showResult(
    title: string,
    subtitle: string,
    stars: number | null,
    btnText: string,
    onAction?: () => void,
  ): void {
    if (this.resultTitle) this.resultTitle.textContent = title;
    if (this.resultSub) this.resultSub.textContent = subtitle;
    if (this.resultStars) {
      this.resultStars.textContent = stars !== null ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
    }
    if (this.resultBtn) this.resultBtn.textContent = btnText;
    this.resultActionCallback = onAction ?? null;
    this.resultModal?.classList.remove('hidden');
  }

  public hideResult(): void {
    this.resultModal?.classList.add('hidden');
  }

  public setMobileMode(inVehicle: boolean): void {
    this.mobileFootGroup?.classList.toggle('hidden', inVehicle);
    this.mobileDriveGroup?.classList.toggle('hidden', !inVehicle);
  }

  public showToast(message: string): void {
    if (!this.toastEl) return;
    this.toastEl.textContent = message;
    this.toastEl.classList.add('visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl?.classList.remove('visible');
    }, 2400);
  }

  private populateControlLists(): void {
    const html = CONTROL_HELP.map(
      (c) => `<div class="ctrl-row"><span class="ctrl-key">${c.keys}</span><span>${c.action}</span></div>`,
    ).join('');
    const startList = document.getElementById('start-controls-list');
    const pauseList = document.getElementById('pause-controls-list');
    if (startList) startList.innerHTML = html;
    if (pauseList) pauseList.innerHTML = html;
  }

  private bindButtons(): void {
    this.continueBtn?.addEventListener('click', () => this.callbacks.onContinue());

    this.newGameBtn?.addEventListener('click', () => {
      if (this.hasExistingSave) {
        this.confirmPanel?.classList.remove('hidden');
      } else {
        this.callbacks.onNewGame();
      }
    });

    document.getElementById('btn-confirm-new')?.addEventListener('click', () => {
      this.confirmPanel?.classList.add('hidden');
      this.callbacks.onNewGame();
    });
    document.getElementById('btn-cancel-new')?.addEventListener('click', () => {
      this.confirmPanel?.classList.add('hidden');
    });

    const startCtrlPanel = document.getElementById('start-controls-panel');
    document.getElementById('btn-start-controls')?.addEventListener('click', () => {
      this.creditsPanel?.classList.add('hidden');
      startCtrlPanel?.classList.toggle('hidden');
    });
    document.getElementById('btn-start-credits')?.addEventListener('click', () => {
      startCtrlPanel?.classList.add('hidden');
      this.creditsPanel?.classList.toggle('hidden');
    });

    document.getElementById('btn-resume')?.addEventListener('click', () => this.callbacks.onResume());
    this.cancelMissionBtn?.addEventListener('click', () => {
      this.callbacks.onCancelMission();
      this.callbacks.onResume();
    });
    document.getElementById('btn-pause-controls')?.addEventListener('click', () => {
      this.pauseMain?.classList.add('hidden');
      this.pauseControls?.classList.remove('hidden');
    });
    document.getElementById('btn-pause-controls-back')?.addEventListener('click', () => {
      this.pauseControls?.classList.add('hidden');
      this.pauseMain?.classList.remove('hidden');
    });
    document.getElementById('btn-save-exit')?.addEventListener('click', () => this.callbacks.onSaveAndExit());
    document.getElementById('btn-restart')?.addEventListener('click', () => this.callbacks.onRestart());

    this.weatherBtn?.addEventListener('click', () => {
      const next = this.callbacks.onCycleWeather();
      if (this.weatherBtn) this.weatherBtn.textContent = next;
    });
    this.qualityBtn?.addEventListener('click', () => {
      const next = this.callbacks.onCycleQuality();
      if (this.qualityBtn) this.qualityBtn.textContent = next.toUpperCase();
    });
    this.muteBtn?.addEventListener('click', () => {
      const m = this.callbacks.onToggleMute();
      if (this.muteBtn) this.muteBtn.textContent = m ? 'Muted' : 'On';
    });
    this.volumeInput?.addEventListener('input', () => {
      if (this.volumeInput) this.callbacks.onVolumeChange(Number(this.volumeInput.value) / 100);
    });

    document.getElementById('btn-dialogue-accept')?.addEventListener('click', () => {
      const id = this.pendingDialogueMissionId;
      this.hideDialogue();
      if (id) this.callbacks.onAcceptMission(id);
    });
    document.getElementById('btn-dialogue-decline')?.addEventListener('click', () => {
      this.hideDialogue();
      this.callbacks.onDeclineMission();
    });

    document.getElementById('btn-board-close')?.addEventListener('click', () => {
      this.hideMissionBoard();
      this.callbacks.onCloseBoard();
    });

    this.resultBtn?.addEventListener('click', () => {
      this.hideResult();
      if (this.resultActionCallback) {
        const cb = this.resultActionCallback;
        this.resultActionCallback = null;
        cb();
      } else {
        this.callbacks.onResultContinue();
      }
    });
  }

  private bindMobileControls(): void {
    if (this.joyBase && this.joyKnob) {
      this.joyBase.addEventListener('pointerdown', (e: PointerEvent) => {
        this.joyPointerId = e.pointerId;
        this.joyBase?.setPointerCapture(e.pointerId);
        this.updateJoystick(e);
      });
      this.joyBase.addEventListener('pointermove', (e: PointerEvent) => {
        if (e.pointerId === this.joyPointerId) this.updateJoystick(e);
      });
      const resetJoy = (e: PointerEvent): void => {
        if (e.pointerId !== this.joyPointerId) return;
        this.joyPointerId = null;
        this.input.mobileJoyX = 0;
        this.input.mobileJoyY = 0;
        if (this.joyKnob) this.joyKnob.style.transform = 'translate(0px, 0px)';
      };
      this.joyBase.addEventListener('pointerup', resetJoy);
      this.joyBase.addEventListener('pointercancel', resetJoy);
    }

    this.bindHoldButton('m-btn-jump', (v) => (this.input.mobileJump = v));
    this.bindHoldButton('m-btn-sprint', (v) => (this.input.mobileSprint = v));
    this.bindHoldButton('m-btn-accel', (v) => (this.input.mobileAccel = v));
    this.bindHoldButton('m-btn-brake', (v) => (this.input.mobileBrake = v));
    this.bindHoldButton('m-btn-left', (v) => (this.input.mobileLeft = v));
    this.bindHoldButton('m-btn-right', (v) => (this.input.mobileRight = v));
    this.bindHoldButton('m-btn-horn', (v) => (this.input.mobileHorn = v));

    document.getElementById('m-btn-interact')?.addEventListener('pointerdown', () => this.input.triggerMobileInteract());
    document.getElementById('m-btn-exit')?.addEventListener('pointerdown', () => this.input.triggerMobileInteract());
    document.getElementById('m-btn-map')?.addEventListener('pointerdown', () => this.input.triggerMobileMap());
  }

  private bindHoldButton(id: string, setter: (active: boolean) => void): void {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      setter(true);
    });
    const release = (): void => setter(false);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
  }

  private updateJoystick(e: PointerEvent): void {
    if (!this.joyBase || !this.joyKnob) return;
    const rect = this.joyBase.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxRadius = rect.width * 0.36;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    this.joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    this.input.mobileJoyX = dx / maxRadius;
    this.input.mobileJoyY = -dy / maxRadius;
  }
}
