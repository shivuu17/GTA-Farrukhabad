// Bootstrap only: mounts styles, shows loading tips, starts Game, and registers PWA service worker.
import './styles/main.css';
import './styles/hud.css';
import './styles/menus.css';
import { Game } from './game/Game';

const TIPS = [
  'Sadar Bazar mein mithaas try karo!',
  'Sankisa mein stupa dekhna mat bhoolna.',
  'Panchal Ghat par sunset dekhna!',
  'Tractor se khet mein aaram se chala sakte ho.',
  'Gaadi mein petrol khatam ho to Petrol Pump jao!',
];

const loadingEl = document.getElementById('loading-screen');
const barEl = document.getElementById('loading-bar-fill');
const tipEl = document.getElementById('loading-tip');

if (tipEl) {
  tipEl.textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
}
if (barEl) {
  barEl.style.width = '45%';
}

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
if (canvas) {
  const game = new Game(canvas);
  if (barEl) barEl.style.width = '100%';
  window.setTimeout(() => {
    loadingEl?.classList.add('hidden');
    game.start();
  }, 350);
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration failure
    });
  });
}
