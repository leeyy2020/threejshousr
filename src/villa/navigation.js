// Coordinates are in model metres. The rear garden lies at negative Z.
export const elevation = { lower: -5.62, mezz: -2.84, ground: 0, upper: 3.12 };
export const eyeHeight = 1.58;
const radius = .205;
const stepLimit = .22;

function overSurface(s,x,z) {
  if(x<s.x0-.0001||x>s.x1+.0001||z<s.z0-.0001||z>s.z1+.0001)return false;
  if(!s.outline)return true;
  let inside=false;
  for(let i=0,j=s.outline.length-1;i<s.outline.length;j=i++){
    const [a,b]=s.outline[i],[c,d]=s.outline[j];
    if((b>z)!==(d>z) && x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
  }
  return inside;
}

export class WalkMap {
  constructor() {
    this.surfaces = [];
    this.blocks = [];
  }

  floor(x0, x1, z0, z1, y) {
    this.surfaces.push({ x0, x1, z0, z1, y, slopeX: 0, slopeZ: 0 });
  }

  platform(outline,y) {
    const xs=outline.map(v=>v[0]),zs=outline.map(v=>v[1]);
    this.surfaces.push({x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),y,slopeX:0,slopeZ:0,outline});
  }

  ramp(x0, x1, z0, z1, yAtOrigin, slopeX, slopeZ) {
    this.surfaces.push({ x0, x1, z0, z1, y: yAtOrigin, slopeX, slopeZ });
  }

  block(x0, x1, z0, z1, bottom, top) {
    const solid={ x0, x1, z0, z1, bottom, top };
    this.blocks.push(solid);
    return solid;
  }

  // Only consider the floor the walker can actually step onto. Several floors
  // share the same (x,z), especially in the returning stairwell.
  support(x, z, current) {
    let best = -Infinity;
    for (const s of this.surfaces) {
      if (!overSurface(s,x,z)) continue;
      const y = s.y + (x - s.x0) * s.slopeX + (z - s.z0) * s.slopeZ;
      if (Math.abs(y - current) <= stepLimit && y > best) best = y;
    }
    return best;
  }

  clear(x, z, y) {
    for (const s of this.surfaces) {
      if (!overSurface(s,x,z)) continue;
      const overhead = s.y + (x-s.x0)*s.slopeX + (z-s.z0)*s.slopeZ - y;
      if (overhead > stepLimit && overhead < eyeHeight + .25) return false;
    }
    for (const b of this.blocks) {
      if (y + .08 >= b.top || y + eyeHeight + .11 <= b.bottom) continue;
      const dx = Math.max(b.x0 - x, 0, x - b.x1);
      const dz = Math.max(b.z0 - z, 0, z - b.z1);
      if (dx * dx + dz * dz < radius * radius) return false;
    }
    return true;
  }

  tryStep(p, dx, dz) {
    const x = p.x + dx, z = p.z + dz;
    const y = this.support(x, z, p.y);
    if (!Number.isFinite(y) || !this.clear(x, z, y)) return false;
    p.x = x; p.z = z; p.y = y;
    return true;
  }

  move(p, dx, dz) {
    const steps = Math.ceil(Math.hypot(dx, dz) / .065);
    for (let i = 0; i < steps; i++) {
      const sx = dx / steps, sz = dz / steps;
      if (!this.tryStep(p, sx, sz)) {
        if (sx) this.tryStep(p, sx, 0);
        if (sz) this.tryStep(p, 0, sz);
      }
    }
  }
}

export const viewpoints = {
  dining: { title: '餐厅与后院门', level: 'ground', x: 4.18, z: 4.50, look: [5.96, 1.23, -.75], art: 'dining' },
  garden: { title: '后院休息区', level: 'ground', x: 4.38, z: -.45, look: [4.23, 1.27, -3.63], art: 'patio' },
  wash: { title: '后院洗手台', level: 'ground', x: 6.72, z: -2.76, look: [8.0, .93, -1.16], art: 'sink' },
  kitchen: { title: '厨房与餐岛', level: 'ground', x: 5.20, z: 2.65, look: [1.55, 1.24, 2.52], art: 'kitchen' },
  entry: { title: '一层玄关', level: 'ground', x: 3.70, z: 10.65, look: [3.58, 1.42, 8.02], art: 'entry' },
  gym: { title: '健身区', level: 'ground', x: 8.68, z: 7.40, look: [7.85, 1.23, 10.26], art: 'gym' },
  wc: { title: '一层客卫', level: 'ground', x: 1.67, z: 9.31, look: [.70, .86, 10.16], art: 'wc' },
  living: { title: '地下挑空客厅', level: 'lower', x: 2.64, z: 8.80, look: [5.10, -3.20, 3.70], art: 'living' },
  lightwell: { title: '客厅仰看采光井', level: 'lower', x: 4.53, z: 7.48, look: [4.58, -.78, 3.62], art: 'well' },
  storage: { title: '夹层下储物间', level: 'lower', x: 5.49, z: 2.64, look: [2.26, -4.60, .44], art: 'store' },
  study: { title: '夹层书房', level: 'mezz', x: 5.33, z: 2.91, look: [4.17, -4.95, 7.08], art: 'study' },
  dressing: { title: '二层衣帽间', level: 'upper', x: 2.62, z: 6.16, look: [2.27, 4.39, 3.59], art: 'closet' },
  bedroom: { title: '主卧', level: 'upper', x: 2.44, z: 6.84, look: [3.14, 4.12, 9.54], art: 'master' },
  guest: { title: '二层次卧', level: 'upper', x: 6.81, z: 7.65, look: [8.99, 4.09, 9.55], art: 'guest' },
  laundry: { title: '套房家政间', level: 'upper', x: 5.61, z: 2.72, look: [5.60, 4.04, .46], art: 'laundry' },
  bath: { title: '主卧浴室', level: 'upper', x: 2.27, z: 3.05, look: [2.91, 4.19, 1.05], art: 'bath' },
};

export function locate(p) {
  if (p.y < -3.12) return p.z < 3.23 && p.x < 6.94 ? '地下 · 储物间' : '地下 · 挑空客厅';
  if (p.y < -.24) return Math.abs(p.y - elevation.mezz) < .12 && p.x < 7.15 ? '夹层 · 书房' : '地下楼梯';
  if (p.y > .25 && p.y < 2.93) return '一层至二层 · 楼梯';
  if (p.y >= 2.93) {
    if (p.x < 4.56) return p.z < 3.57 ? '二层 · 主卧浴室' : p.z < 6.70 ? '二层 · 衣帽间' : '二层 · 主卧';
    if (p.x < (p.z < 1.19 ? 6.94 : 6.04) && p.z < 3.43) return '二层 · 家政间';
    return p.x > 5.65 && p.z > 7.02 ? '二层 · 次卧' : '二层 · 楼梯厅';
  }
  if (p.z < 0 && p.z > -3.82 && p.x >= .1 && p.x <= 8.53) return '一层 · 后院';
  if (p.x > 10.62 || p.z < 0 || p.z > 11.1) return '室外 · 宅旁步道';
  if (p.x > 5.98 && p.z > 6.94) return '一层 · 健身区';
  if (p.z > 8.25 && p.x < 2.2) return '一层 · 客卫';
  if (p.z > 6.75) return '一层 · 玄关';
  return p.x > 7.14 && p.z < 2.74 ? '一层 · 门旁楼梯' : '一层 · 餐厨';
}
