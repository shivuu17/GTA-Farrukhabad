// Procedural shop stalls (awning, counter, Hindi+English signboard, shopkeeper) from CITY_SHOPS.
import * as THREE from 'three';
import { ShopDef } from '../data/shops';
import { BoxColliderDef } from './Buildings';
import { MaterialCache } from './MaterialCache';

function createShopSignTexture(english: string, hindi: string, bgHex: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = `#${bgHex.toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(english, canvas.width / 2, 42);
    ctx.font = 'bold 28px system-ui, "Noto Sans Devanagari", sans-serif';
    ctx.fillText(hindi, canvas.width / 2, 88);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildShops(
  parent: THREE.Group,
  shops: ShopDef[],
  materials: MaterialCache,
): BoxColliderDef[] {
  const colliders: BoxColliderDef[] = [];
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  const wallMat = materials.getLambert(0xe6dfd3);
  const counterMat = materials.getLambert(0x6c462b);
  const skinMat = materials.getLambert(0xd99b72);
  const keeperShirtMat = materials.getLambert(0xf59e0b);
  const signGeo = new THREE.PlaneGeometry(4.4, 1.1);

  for (const shop of shops) {
    const group = new THREE.Group();
    group.position.set(shop.x, 0, shop.z);
    group.rotation.y = shop.rotationY;

    // Stall back booth
    const booth = new THREE.Mesh(unitBox, wallMat);
    booth.scale.set(4.8, 3.2, 3.4);
    booth.position.set(0, 1.6, -0.5);
    booth.castShadow = true;
    booth.receiveShadow = true;
    group.add(booth);

    // Colored Awning
    const awning = new THREE.Mesh(unitBox, materials.getLambert(shop.awningColor));
    awning.scale.set(5.1, 0.25, 2.0);
    awning.position.set(0, 2.95, 1.5);
    awning.rotation.x = 0.18;
    awning.castShadow = true;
    group.add(awning);

    // Front Counter
    const counter = new THREE.Mesh(unitBox, counterMat);
    counter.scale.set(4.4, 1.05, 0.8);
    counter.position.set(0, 0.52, 1.35);
    counter.castShadow = true;
    group.add(counter);

    // Shopkeeper character standing behind counter
    const body = new THREE.Mesh(unitBox, keeperShirtMat);
    body.scale.set(0.5, 0.75, 0.32);
    body.position.set(0, 1.35, 0.85);
    group.add(body);

    const head = new THREE.Mesh(unitBox, skinMat);
    head.scale.set(0.32, 0.32, 0.32);
    head.position.set(0, 1.92, 0.85);
    group.add(head);

    // Hindi + English Signboard
    const signTex = createShopSignTexture(shop.name, shop.hindiName, shop.awningColor);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(0, 3.65, 1.25);
    group.add(sign);

    parent.add(group);

    // Register compact AABB collider for booth
    colliders.push({
      minX: shop.x - 2.3,
      maxX: shop.x + 2.3,
      minZ: shop.z - 2.0,
      maxZ: shop.z + 2.0,
    });
  }

  return colliders;
}
