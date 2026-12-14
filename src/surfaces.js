import * as THREE from 'three';

// All surface images are drawn locally so the room also opens offline.
export function seededRandom(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function paintedTexture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function parquetTexture() {
  const random = seededRandom(35);
  return paintedTexture(1200, 1000, (ctx, width, height) => {
    ctx.fillStyle = '#af825d';
    ctx.fillRect(0, 0, width, height);
    ctx.translate(width / 2, height / 2);
    ctx.rotate(Math.PI / 4);
    const strip = 30;
    const length = strip * 5;
    const colors = ['#d1ac83', '#d5b38d', '#c7a17c', '#d9b790', '#cfaa83', '#c8a17b', '#d4ae87'];
    function plank(x, y, vertical) {
      ctx.save();
      ctx.translate(x, y);
      if (vertical) {
        ctx.translate(strip, 0);
        ctx.rotate(Math.PI / 2);
      }
      ctx.fillStyle = colors[Math.floor(random() * colors.length)];
      ctx.fillRect(.45, .45, length - .9, strip - .9);
      ctx.strokeStyle = 'rgba(117,77,43,.17)';
      ctx.lineWidth = .65;
      for (let i = 0; i < 12; i++) {
        const row = 2 + random() * (strip - 4);
        const offset = random() * 4 - 2;
        const start = random() * 30;
        ctx.beginPath();
        ctx.moveTo(start, row);
        ctx.bezierCurveTo(length * .34, row + offset, length * .58, row - offset, length - random() * 18, row + offset);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (let j = -32; j < 32; j++) {
      for (let i = -37; i < 34; i++) {
        if ((i + j) % 10 !== 0) continue;
        plank(i * strip, j * strip, false);
        plank((i + 5) * strip, j * strip, true);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const [x, y] of [[width * .07, 0], [0, height * .08]]) {
      const edge = ctx.createLinearGradient(0, 0, x, y);
      edge.addColorStop(0, 'rgba(77,54,36,.22)');
      edge.addColorStop(.35, 'rgba(77,54,36,.08)');
      edge.addColorStop(1, 'rgba(77,54,36,0)');
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, width, height);
    }
  });
}

export function oakGrain() {
  const random = seededRandom(17);
  const texture = paintedTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f4e5d3';
    ctx.fillRect(0, 0, w, h);
    for (let n = 0; n < 230; n++) {
      const y = random() * h;
      const bend = random() * 12 - 6;
      ctx.strokeStyle = n % 3 ? 'rgba(113,74,43,.10)' : 'rgba(255,255,235,.37)';
      ctx.lineWidth = .4 + random() * 1.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * .35, y + bend, w * .7, y - bend, w, y);
      ctx.stroke();
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function linenTexture(stripes = false) {
  const random = seededRandom(103);
  const texture = paintedTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f7f3eb';
    ctx.fillRect(0, 0, w, h);
    if (stripes) {
      ctx.fillStyle = '#80795f';
      for (let x = 8; x < w; x += 32) {
        ctx.fillRect(x, 0, 4, h);
        ctx.fillRect(x + 7, 0, 1.5, h);
      }
    }
    for (let v = 0; v < w; v += 2) {
      ctx.fillStyle = v % 4 ? 'rgba(92,76,62,.08)' : 'rgba(255,255,255,.19)';
      ctx.fillRect(v, 0, .8, h);
      ctx.fillRect(0, v, w, .8);
    }
    for (let i = 0; i < 1700; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(87,68,45,.075)' : 'rgba(255,255,255,.22)';
      ctx.fillRect(random() * w, random() * h, 1 + random() * 2.5, .9);
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(stripes ? 2 : 5, stripes ? 1 : 5);
  return texture;
}

export function rugTexture() {
  const random = seededRandom(81);
  return paintedTexture(850, 580, (ctx, w, h) => {
    ctx.fillStyle = '#ded1b7';
    ctx.fillRect(0, 0, w, h);
    for (const x of [16, 27, 45, w - 47, w - 29, w - 18]) {
      ctx.fillStyle = x === 45 || x === w - 47 ? '#a87c5d' : '#968a6f';
      ctx.fillRect(x, 0, 2, h);
    }
    ctx.strokeStyle = '#9d8d71';
    ctx.lineWidth = 2.3;
    for (const x of [70, w - 70]) {
      for (let y = 22; y < h; y += 32) {
        ctx.beginPath();
        ctx.moveTo(x, y - 7);
        ctx.lineTo(x + 5, y);
        ctx.lineTo(x, y + 7);
        ctx.lineTo(x - 5, y);
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#b5a68c';
    ctx.lineWidth = 2;
    for (let x = 120; x < w - 110; x += 76) {
      for (let y = 48; y < h - 25; y += 83) {
        ctx.beginPath();
        ctx.moveTo(x - 5, y - 3);
        ctx.lineTo(x, y + 2);
        ctx.lineTo(x + 5, y - 3);
        ctx.stroke();
      }
    }
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = y % 2 ? 'rgba(255,252,232,.33)' : 'rgba(86,73,52,.10)';
      ctx.fillRect(0, y, w, 1.1);
    }
    ctx.fillStyle = 'rgba(255,255,255,.27)';
    for (let i = 0; i < 10000; i++) ctx.fillRect(random() * w, random() * h, 2.5, .9);
  });
}

export function printTexture(botanical) {
  return paintedTexture(360, 460, (ctx, w, h) => {
    ctx.fillStyle = botanical ? '#e4e0ca' : '#f0dfc6';
    ctx.fillRect(0, 0, w, h);
    if (botanical) {
      ctx.translate(166, 426);
      ctx.rotate(-.13);
      ctx.strokeStyle = '#485844';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(2, -105, 10, -260, 51, -352);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const y = -46 - i * 48;
        const x = 7 + i * i * 1.4;
        const side = i % 2 ? 1 : -1;
        ctx.fillStyle = i % 3 ? '#69745a' : '#8b9272';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + side * 62, y - 8, x + side * 96, y - 47, x + side * 104, y - 80);
        ctx.bezierCurveTo(x + side * 56, y - 88, x + side * 22, y - 52, x, y);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#bc6748';
      ctx.beginPath();
      ctx.arc(220, 105, 53, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#bfa27d';
      ctx.beginPath();
      ctx.moveTo(0, 270); ctx.bezierCurveTo(99, 216, 206, 212, w, 277); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
      ctx.fillStyle = '#697361';
      ctx.beginPath();
      ctx.moveTo(0, 344); ctx.bezierCurveTo(144, 289, 218, 339, w, 241); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
      ctx.strokeStyle = '#f0dfc6';
      ctx.lineWidth = 2.3;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(-10, 363 + i * 11); ctx.bezierCurveTo(155, 306 + i * 11, 240, 371 + i * 11, 375, 267 + i * 11);
        ctx.stroke();
      }
    }
  });
}

export function shadowTexture() {
  return paintedTexture(128, 128, (ctx) => {
    const fade = ctx.createRadialGradient(64, 64, 1, 64, 64, 63);
    fade.addColorStop(0, 'rgba(50,38,30,.86)');
    fade.addColorStop(.44, 'rgba(50,38,30,.52)');
    fade.addColorStop(.78, 'rgba(50,38,30,.13)');
    fade.addColorStop(1, 'rgba(50,38,30,0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 128, 128);
  });
}

export function plinthShadow() {
  return paintedTexture(320, 270, (ctx, w, h) => {
    ctx.fillStyle = '#534538';
    ctx.shadowColor = 'rgba(65,52,42,.80)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;
    ctx.fillRect(33, 27, w - 66, h - 54);
  });
}
