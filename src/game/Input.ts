// Unified keyboard, mouse, and mobile touch input manager.

export interface InputSnapshot {
  moveX: number; // -1 left .. +1 right
  moveY: number; // -1 backward .. +1 forward
  sprint: boolean;
  jump: boolean;
  handbrake: boolean;
  interactPressed: boolean;
  horn: boolean;
  pausePressed: boolean;
  mapPressed: boolean;
  taxiPressed: boolean;
  camDeltaYaw: number;
  camDeltaPitch: number;
  camZoomDelta: number;
  // Mobile explicit driving buttons
  driveAccel: boolean;
  driveBrake: boolean;
  driveLeft: boolean;
  driveRight: boolean;
}

export class InputManager {
  private readonly keysDown = new Set<string>();
  private interactQueued = false;
  private pauseQueued = false;
  private mapQueued = false;
  private taxiQueued = false;

  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private camDeltaYaw = 0;
  private camDeltaPitch = 0;
  private camZoomDelta = 0;

  // Mobile touch state
  public mobileJoyX = 0;
  public mobileJoyY = 0;
  public mobileJump = false;
  public mobileSprint = false;
  public mobileAccel = false;
  public mobileBrake = false;
  public mobileLeft = false;
  public mobileRight = false;
  public mobileHorn = false;

  private readonly snapshot: InputSnapshot = {
    moveX: 0,
    moveY: 0,
    sprint: false,
    jump: false,
    handbrake: false,
    interactPressed: false,
    horn: false,
    pausePressed: false,
    mapPressed: false,
    taxiPressed: false,
    camDeltaYaw: 0,
    camDeltaPitch: 0,
    camZoomDelta: 0,
    driveAccel: false,
    driveBrake: false,
    driveLeft: false,
    driveRight: false,
  };

  constructor(private readonly canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('blur', this.onBlur);
  }

  public triggerMobileInteract(): void {
    this.interactQueued = true;
  }

  public triggerMobileMap(): void {
    this.mapQueued = true;
  }

  public getSnapshot(): InputSnapshot {
    let moveX = 0;
    let moveY = 0;

    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) moveX -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) moveX += 1;
    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) moveY += 1;
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) moveY -= 1;

    if (Math.abs(this.mobileJoyX) > 0.05 || Math.abs(this.mobileJoyY) > 0.05) {
      moveX = this.mobileJoyX;
      moveY = this.mobileJoyY;
    }

    const len = Math.sqrt(moveX * moveX + moveY * moveY);
    if (len > 1) {
      moveX /= len;
      moveY /= len;
    }

    const space = this.keysDown.has('Space');
    this.snapshot.moveX = moveX;
    this.snapshot.moveY = moveY;
    this.snapshot.sprint =
      this.keysDown.has('ShiftLeft') || this.keysDown.has('ShiftRight') || this.mobileSprint;
    this.snapshot.jump = space || this.mobileJump;
    this.snapshot.handbrake = space;
    this.snapshot.interactPressed = this.interactQueued;
    this.snapshot.horn = this.keysDown.has('KeyF') || this.mobileHorn;
    this.snapshot.pausePressed = this.pauseQueued;
    this.snapshot.mapPressed = this.mapQueued;
    this.snapshot.taxiPressed = this.taxiQueued;
    this.snapshot.camDeltaYaw = this.camDeltaYaw;
    this.snapshot.camDeltaPitch = this.camDeltaPitch;
    this.snapshot.camZoomDelta = this.camZoomDelta;

    this.snapshot.driveAccel = this.mobileAccel;
    this.snapshot.driveBrake = this.mobileBrake;
    this.snapshot.driveLeft = this.mobileLeft;
    this.snapshot.driveRight = this.mobileRight;

    // Reset per-frame deltas
    this.interactQueued = false;
    this.pauseQueued = false;
    this.mapQueued = false;
    this.taxiQueued = false;
    this.camDeltaYaw = 0;
    this.camDeltaPitch = 0;
    this.camZoomDelta = 0;

    return this.snapshot;
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (!this.keysDown.has(e.code)) {
      if (e.code === 'KeyE') this.interactQueued = true;
      if (e.code === 'Escape') this.pauseQueued = true;
      if (e.code === 'KeyM') this.mapQueued = true;
      if (e.code === 'KeyT') this.taxiQueued = true;
    }
    this.keysDown.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keysDown.delete(e.code);
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (e.button === 0 || e.button === 2) {
      this.isDragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.camDeltaYaw -= dx * 0.0065;
    this.camDeltaPitch += dy * 0.005;
  };

  private onMouseUp = (): void => {
    this.isDragging = false;
  };

  private onWheel = (e: WheelEvent): void => {
    this.camZoomDelta += e.deltaY * 0.008;
  };

  private onBlur = (): void => {
    this.keysDown.clear();
    this.isDragging = false;
  };

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.canvas.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('blur', this.onBlur);
  }
}
