// Day-night cycle (1 game day ~ 10 real mins), sun/moon/stars, clouds, and Clear/Cloudy/Light Rain weather.
import * as THREE from 'three';

export type WeatherKind = 'clear' | 'cloudy' | 'rain';

export class EnvironmentSystem {
  public timeOfDay = 8.5; // 08:30 AM start
  public weather: WeatherKind = 'clear';
  public isNight = false;

  private readonly hemi: THREE.HemisphereLight;
  private readonly sun: THREE.DirectionalLight;
  private readonly skyColor = new THREE.Color(0x8ecae6);
  private readonly sunDisc: THREE.Mesh;
  private readonly moonDisc: THREE.Mesh;
  private readonly stars: THREE.Points;
  private readonly clouds: THREE.Group;
  private readonly rainPoints: THREE.Points;
  private readonly rainPositions: Float32Array;
  private readonly rainCount = 420;
  private weatherTimer = 180;

  constructor(private readonly scene: THREE.Scene) {
    this.hemi = new THREE.HemisphereLight(0xfff6e5, 0x5c6b57, 0.78);
    scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff1d6, 1.35);
    this.sun.position.set(110, 150, 80);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.width = 1024;
    this.sun.shadow.mapSize.height = 1024;
    this.sun.shadow.camera.near = 20;
    this.sun.shadow.camera.far = 380;
    const d = 140;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    scene.add(this.sun);
    scene.add(this.sun.target);

    // Sun & Moon discs
    this.sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(12, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0, fog: false }),
    );
    scene.add(this.sunDisc);

    this.moonDisc = new THREE.Mesh(
      new THREE.SphereGeometry(9, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false }),
    );
    scene.add(this.moonDisc);

    // Stars (visible at night)
    const starCount = 240;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 900;
      starPos[i * 3 + 1] = 120 + Math.random() * 180;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 900;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xf8fafc, size: 2.2, fog: false }),
    );
    scene.add(this.stars);

    // Simple low-poly cloud sprites/boxes
    this.clouds = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.78 });
    const cloudGeo = new THREE.BoxGeometry(28, 5, 16);
    for (let i = 0; i < 16; i++) {
      const c = new THREE.Mesh(cloudGeo, cloudMat);
      c.position.set(((i * 137) % 900) - 450, 95 + (i % 3) * 12, ((i * 211) % 800) - 400);
      this.clouds.add(c);
    }
    scene.add(this.clouds);

    // Light Rain particles around player (reused buffer, zero per-frame allocations)
    this.rainPositions = new Float32Array(this.rainCount * 3);
    for (let i = 0; i < this.rainCount; i++) {
      this.rainPositions[i * 3] = (Math.random() - 0.5) * 60;
      this.rainPositions[i * 3 + 1] = Math.random() * 28;
      this.rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainPoints = new THREE.Points(
      rainGeo,
      new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.35, transparent: true, opacity: 0.65 }),
    );
    this.rainPoints.visible = false;
    scene.add(this.rainPoints);
  }

  public setShadowsEnabled(enabled: boolean): void {
    this.sun.castShadow = enabled;
  }

  public cycleWeather(): WeatherKind {
    this.weather = this.weather === 'clear' ? 'cloudy' : this.weather === 'cloudy' ? 'rain' : 'clear';
    return this.weather;
  }

  public skipHours(hours: number): void {
    this.timeOfDay = (this.timeOfDay + hours) % 24;
  }

  public getFormattedClock(): string {
    const totalMins = Math.floor(this.timeOfDay * 60);
    const h24 = Math.floor(totalMins / 60) % 24;
    const mins = totalMins % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${ampm}`;
  }

  public update(dt: number, playerX: number, playerZ: number, rainDensityScale = 1): void {
    // Advance game clock (~10 real mins = 24 game hours)
    this.timeOfDay = (this.timeOfDay + dt * 0.04) % 24;

    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.weatherTimer = 150 + Math.random() * 120;
      const r = Math.random();
      this.weather = r < 0.6 ? 'clear' : r < 0.85 ? 'cloudy' : 'rain';
    }

    const t = this.timeOfDay;
    this.isNight = t < 5.5 || t >= 19.5;

    // Sky & Sun colors
    if (t >= 5.5 && t < 7.5) {
      this.skyColor.setHex(0xf4a261); // sunrise
      this.sun.intensity = 0.85;
      this.hemi.intensity = 0.6;
    } else if (t >= 7.5 && t < 17.0) {
      this.skyColor.setHex(0x8ecae6); // bright day
      this.sun.intensity = 1.35;
      this.hemi.intensity = 0.78;
    } else if (t >= 17.0 && t < 19.5) {
      this.skyColor.setHex(0xe76f51); // orange sunset over Ganga
      this.sun.intensity = 0.9;
      this.hemi.intensity = 0.6;
    } else {
      this.skyColor.setHex(0x0f172a); // night
      this.sun.intensity = 0.28;
      this.hemi.intensity = 0.32;
    }

    if (this.weather === 'cloudy') {
      this.skyColor.lerp(new THREE.Color(0x64748b), 0.45);
      this.sun.intensity *= 0.65;
    } else if (this.weather === 'rain') {
      this.skyColor.lerp(new THREE.Color(0x334155), 0.6);
      this.sun.intensity *= 0.5;
    }

    this.scene.background = this.skyColor;
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(this.skyColor);
    }

    // Sun & Moon positions around player
    const sunAngle = ((t - 6) / 24) * Math.PI * 2;
    const sunX = playerX + Math.cos(sunAngle) * 260;
    const sunY = Math.sin(sunAngle) * 220;
    this.sunDisc.position.set(sunX, sunY, playerZ - 80);
    this.sunDisc.visible = sunY > -15;

    this.moonDisc.position.set(playerX - Math.cos(sunAngle) * 260, -sunY, playerZ - 80);
    this.moonDisc.visible = -sunY > -15;

    this.stars.position.set(playerX, 0, playerZ);
    this.stars.visible = this.isNight && this.weather !== 'rain';

    // Keep shadow camera centered near player
    this.sun.position.set(playerX + 75, 115, playerZ + 55);
    this.sun.target.position.set(playerX, 0, playerZ);
    this.sun.target.updateMatrixWorld();

    // Drift clouds gently
    this.clouds.position.x = (this.clouds.position.x + dt * 2.5) % 400;

    // Rain update
    this.rainPoints.visible = this.weather === 'rain' && rainDensityScale > 0;
    if (this.rainPoints.visible) {
      this.rainPoints.position.set(playerX, 0, playerZ);
      const activeCount = Math.floor(this.rainCount * rainDensityScale);
      for (let i = 0; i < activeCount; i++) {
        this.rainPositions[i * 3 + 1] -= dt * 26;
        if (this.rainPositions[i * 3 + 1] < 0) {
          this.rainPositions[i * 3 + 1] = 28;
        }
      }
      const attr = this.rainPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      attr.needsUpdate = true;
    }
  }
}
