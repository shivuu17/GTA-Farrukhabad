// Performance monitor and optional ?debug=1 FPS overlay.

export class PerformanceMonitor {
  private readonly enabled: boolean;
  private el: HTMLDivElement | null = null;
  private frames = 0;
  private elapsed = 0;
  private currentFps = 60;

  constructor() {
    const params = new URLSearchParams(window.location.search);
    this.enabled = params.get('debug') === '1';
    if (this.enabled) {
      this.el = document.createElement('div');
      this.el.id = 'debug-fps';
      this.el.className = 'debug-fps';
      this.el.textContent = 'FPS: --';
      document.body.appendChild(this.el);
    }
  }

  public update(dt: number): void {
    if (!this.enabled || !this.el) return;
    this.frames += 1;
    this.elapsed += dt;
    if (this.elapsed >= 0.5) {
      this.currentFps = Math.round(this.frames / this.elapsed);
      this.el.textContent = `FPS: ${this.currentFps}`;
      this.frames = 0;
      this.elapsed = 0;
    }
  }

  public getFps(): number {
    return this.currentFps;
  }
}
