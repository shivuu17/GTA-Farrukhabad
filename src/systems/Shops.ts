// Interactive shop system: proximity detection, Shop Menu UI, purchases, repair, refuel, and Bank/ATM.
import { ALL_SHOPS, ShopDef, ShopItem } from '../data/shops';
import { GameState } from '../game/GameState';
import { Player } from '../game/Player';
import { Vehicle } from '../game/Vehicle';
import { dist2D } from '../utils/math';

export interface ShopUICallbacks {
  onToast: (msg: string) => void;
  onCloseShop: () => void;
  onPurchaseSaved?: () => void;
}

export class ShopsSystem {
  private readonly menuEl = document.getElementById('shop-menu');
  private readonly titleEl = document.getElementById('shop-menu-title');
  private readonly subtitleEl = document.getElementById('shop-menu-subtitle');
  private readonly moneyEl = document.getElementById('shop-menu-money');
  private readonly bankRowEl = document.getElementById('shop-bank-balance');
  private readonly itemsEl = document.getElementById('shop-menu-items');
  private readonly closeBtn = document.getElementById('shop-menu-close');

  private activeShop: ShopDef | null = null;

  constructor(
    private readonly state: GameState,
    private readonly player: Player,
    private readonly getActiveVehicle: () => Vehicle | null,
    private readonly callbacks: ShopUICallbacks,
  ) {
    this.closeBtn?.addEventListener('click', () => {
      this.close();
      this.callbacks.onCloseShop();
    });
  }

  public findNearestShop(x: number, z: number, inVehicle: boolean): ShopDef | null {
    let best: ShopDef | null = null;
    let bestDist = inVehicle ? 6.5 : 4.2;

    for (let i = 0; i < ALL_SHOPS.length; i++) {
      const s = ALL_SHOPS[i];
      if (inVehicle && !s.allowVehicle) continue;
      const d = dist2D(x, z, s.x, s.z);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  public open(shop: ShopDef): void {
    this.activeShop = shop;
    this.renderMenu();
    this.menuEl?.classList.remove('hidden');
  }

  public close(): void {
    this.activeShop = null;
    this.menuEl?.classList.add('hidden');
  }

  public isOpen(): boolean {
    return this.activeShop !== null;
  }

  private renderMenu(): void {
    const shop = this.activeShop;
    if (!shop) return;

    if (this.titleEl) this.titleEl.textContent = shop.name;
    if (this.subtitleEl) this.subtitleEl.textContent = shop.hindiName;
    if (this.moneyEl) this.moneyEl.textContent = `Cash: ₹${this.state.money}`;

    if (this.bankRowEl) {
      if (shop.category === 'bank') {
        this.bankRowEl.classList.remove('hidden');
        this.bankRowEl.textContent = `Bank Balance: ₹${this.state.bankBalance}`;
      } else {
        this.bankRowEl.classList.add('hidden');
      }
    }

    if (!this.itemsEl) return;
    this.itemsEl.innerHTML = '';

    for (const item of shop.items) {
      const row = document.createElement('div');
      row.className = 'shop-item-row';

      const info = document.createElement('div');
      info.className = 'shop-item-info';

      const nameEl = document.createElement('div');
      nameEl.className = 'shop-item-name';
      nameEl.textContent = item.name;

      const descEl = document.createElement('div');
      descEl.className = 'shop-item-desc';
      descEl.textContent = item.description;

      info.appendChild(nameEl);
      info.appendChild(descEl);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shop-buy-btn';
      btn.textContent = item.price > 0 ? `Buy ₹${item.price}` : 'Use';
      btn.addEventListener('click', () => this.handlePurchase(item));

      row.appendChild(info);
      row.appendChild(btn);
      this.itemsEl.appendChild(row);
    }
  }

  private handlePurchase(item: ShopItem): void {
    const eff = item.effect;

    if (eff.type === 'deposit') {
      if (this.state.money < eff.amount) {
        this.callbacks.onToast('Paise kam hain! Deposit nahi ho sakta.');
        return;
      }
      this.state.money -= eff.amount;
      this.state.bankBalance += eff.amount;
      this.callbacks.onToast(`₹${eff.amount} bank mein jama ho gaye!`);
      this.renderMenu();
      return;
    }

    if (eff.type === 'withdraw') {
      if (this.state.bankBalance < eff.amount) {
        this.callbacks.onToast('Bank balance kam hai!');
        return;
      }
      this.state.bankBalance -= eff.amount;
      this.state.money += eff.amount;
      this.callbacks.onToast(`₹${eff.amount} nikaal liye!`);
      this.renderMenu();
      return;
    }

    if (this.state.money < item.price) {
      this.callbacks.onToast(`Paise kam hain! ₹${item.price} chahiye.`);
      return;
    }

    if (eff.type === 'heal') {
      this.state.money -= item.price;
      this.state.health = Math.min(this.state.maxHealth, this.state.health + eff.amount);
      this.callbacks.onToast(`${item.name} liya — Health ${this.state.health}%`);
    } else if (eff.type === 'shirt') {
      this.state.money -= item.price;
      this.state.shirtColor = eff.color;
      this.player.setShirtColor(eff.color);
      this.callbacks.onToast(`Naya kapda pehna: ${eff.label}!`);
    } else if (eff.type === 'mobile') {
      this.state.money -= item.price;
      this.callbacks.onToast(eff.message);
    } else if (eff.type === 'repair') {
      const v = this.getActiveVehicle();
      this.state.money -= item.price;
      if (v) v.flashRepair();
      this.callbacks.onToast('Gaadi bilkul nayi jaisi ho gayi!');
    } else if (eff.type === 'refuel') {
      this.state.money -= item.price;
      this.state.fuel = 100;
      const v = this.getActiveVehicle();
      if (v) v.fuel = 100;
      this.callbacks.onToast('Tanki full ho gayi! (100% Fuel)');
    } else if (eff.type === 'flavor') {
      this.state.money -= item.price;
      this.callbacks.onToast(eff.message);
    }

    this.callbacks.onPurchaseSaved?.();
    this.renderMenu();
  }
}
