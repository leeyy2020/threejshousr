import test from 'node:test';
import assert from 'node:assert/strict';
import { createVilla } from '../src/villa/model.js';
import { elevation, viewpoints } from '../src/villa/navigation.js';

// Construct the real geometry/colliders. Drawing procedural textures is the
// only part of scene construction that needs a browser for this navigation test.
function buildForTest() {
  const context = new Proxy({}, {
    get(target, key) {
      if (key === 'createRadialGradient' || key === 'createLinearGradient') return () => ({ addColorStop() {} });
      return target[key] ?? (() => {});
    },
  });
  const previous = globalThis.document;
  try {
    globalThis.document = { createElement: () => ({ getContext: () => context }) };
    return createVilla({ liveMirror:false });
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
}

test('the yard, both switchbacks and the partial study floor form one walkable route', () => {
  const villa = buildForTest();
  const { nav } = villa;
  const { mezz, upper, lower } = elevation;
  for (const [id, v] of Object.entries(viewpoints)) {
    const ground = v.y ?? elevation[v.level];
    assert.equal(nav.clear(v.x, v.z, ground), true, id + ' headroom and clearance');
    assert.equal(nav.support(v.x, v.z, ground), ground, id + ' floor support');
  }

  const walker = { x:6.72, y:-.144, z:-4.70 };
  function follow(points) {
    for (const [x,z,y] of points) {
      const n = Math.ceil(Math.hypot(x-walker.x,z-walker.z)/.035);
      const dx = (x-walker.x)/n, dz = (z-walker.z)/n;
      for (let i=0; i<n; i++) {
        villa.updateGate(walker,1/60,true);
        nav.move(walker,dx,dz);
      }
      assert.ok(Math.hypot(walker.x-x,walker.z-z)<.06 && Math.abs(walker.y-y)<.07,
        'could not reach ('+[x,y,z].join(', ')+') from the preceding landing');
    }
  }
  // Lane → gate → patio slider → second floor and suite bath.
  follow([[6.72,-3.26,0],[6.50,-.64,0],[6.04,.78,0],[6.55,.88,0],
    [9.95,.88,upper/2],[9.95,2.1,upper/2],[6.60,2.1,upper],[6.60,4.59,upper],
    [4.02,4.58,upper],[2.13,4.30,upper],[2.13,2.84,upper],[2.35,7.50,upper]]);
  // Return to ground, down to the study, then descend the long living-room stair.
  follow([[2.36,5,upper],[4.08,4.61,upper],[6.60,4.60,upper],[6.60,2.1,upper],
    [9.95,2.1,upper/2],[9.95,.82,upper/2],[6.53,.82,0],[6.53,2.1,0],
    [9.95,2.1,mezz/2],[9.95,.85,mezz/2],[6.59,.85,mezz],[6.51,2.89,mezz],
    [5.16,2.89,mezz],[6.57,3.21,mezz],[7.74,3.21,mezz],[7.74,8.13,lower],[6.24,8.68,lower]]);
  // Reverse both lower flights; the upper landing and the bridge need clearance in both directions.
  follow([[7.74,8.17,lower],[7.74,3.21,mezz],[6.54,3.21,mezz],[6.53,.85,mezz],
    [9.95,.85,mezz/2],[9.95,2.12,mezz/2],[6.53,2.12,0],[6.02,-.55,0],
    [6.65,-1.14,0],[6.72,-4.60,-.144],[11.04,-4.60,-.144],[11.04,11.91,-.144],
    [3.69,11.91,-.144],[3.69,10.23,0]]);
  const atGuard = {x:4.93, y:mezz, z:3.09};
  nav.move(atGuard,0,2);
  assert.ok(atGuard.z < 4.06 && atGuard.y === mezz, 'the curved guard must stop a walk into the void');
});
