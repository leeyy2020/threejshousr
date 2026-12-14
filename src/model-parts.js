import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const up = new THREE.Vector3(0, 1, 0);

export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = object.receiveShadow = true;
  parent.add(object);
  return object;
}

export function group(parent, name, x = 0, y = 0, z = 0) {
  const object = new THREE.Group();
  object.name = name;
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

export function box(parent, material, w, h, d, x, y, z, radius = 0) {
  const geometry = radius ? new RoundedBoxGeometry(w, h, d, 2, radius) : new THREE.BoxGeometry(w, h, d);
  return mesh(parent, geometry, material, x, y, z);
}

export function cushion(parent, material, w, h, d, x, y, z, power = .46) {
  const geometry = new THREE.SphereGeometry(1, 32, 20);
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const direction = new THREE.Vector3();
  const spow = (value, exponent) => Math.sign(value) * Math.pow(Math.abs(value), exponent);
  for (let i = 0; i < position.count; i++) {
    const px = spow(position.getX(i), power);
    const py = spow(position.getY(i), power);
    const pz = spow(position.getZ(i), power);
    position.setXYZ(i, px * w / 2, py * h / 2, pz * d / 2);
    const exponent = 2 / power - 1;
    direction.set(spow(px, exponent) / w, spow(py, exponent) / h, spow(pz, exponent) / d).normalize();
    normal.setXYZ(i, direction.x, direction.y, direction.z);
  }
  return mesh(parent, geometry, material, x, y, z);
}

export function rod(parent, material, start, end, bottom, top = bottom, segments = 12) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = b.clone().sub(a);
  const object = mesh(parent, new THREE.CylinderGeometry(top, bottom, direction.length(), segments), material);
  object.position.addVectors(a, b).multiplyScalar(.5);
  object.quaternion.setFromUnitVectors(up, direction.normalize());
  return object;
}

export function turned(parent, material, profile, x, y, z, segments = 44) {
  const points = profile.map(([r, h]) => new THREE.Vector2(r, h));
  return mesh(parent, new THREE.LatheGeometry(points, segments), material, x, y, z);
}

export function panel(parent, material, w, h, x, y, z) {
  const object = mesh(parent, new THREE.PlaneGeometry(w, h), material, x, y, z);
  object.castShadow = false;
  return object;
}

export function leafGeometry() {
  const positions = [], uvs = [], indices = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const width = .25 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, .88))), .76);
    const bend = .20 * Math.sin(Math.PI * t) - .10 * t * t;
    for (const side of [-1, 0, 1]) {
      positions.push(width * side, t, bend + (side ? 0 : width * .36));
      uvs.push((side + 1) / 2, t);
    }
    if (i) for (let j = 0; j < 2; j++) {
      const a = (i - 1) * 3 + j;
      indices.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Keep each furnishing movable as a unit while drawing its same-material parts together.
export function batchParts(parent) {
  parent.updateWorldMatrix(true, true);
  const inverse = parent.matrixWorld.clone().invert();
  const batches = new Map();
  const sourceGeometries = new Set();
  parent.traverse(part => {
    if (!part.isMesh) return;
    const key = [part.material.id, part.castShadow, part.receiveShadow].join('-');
    if (!batches.has(key)) batches.set(key, { material: part.material, casts: part.castShadow, receives: part.receiveShadow, geometries: [] });
    const relative = new THREE.Matrix4().multiplyMatrices(inverse, part.matrixWorld);
    const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
    geometry.applyMatrix4(relative);
    batches.get(key).geometries.push(geometry);
    sourceGeometries.add(part.geometry);
  });
  parent.clear();
  for (const batch of batches.values()) {
    const parts = batch.geometries;
    const geometry = parts.length === 1 ? parts[0] : mergeGeometries(parts);
    const output = mesh(parent, geometry, batch.material);
    output.castShadow = batch.casts;
    output.receiveShadow = batch.receives;
    if (parts.length > 1) parts.forEach(part => part.dispose());
  }
  sourceGeometries.forEach(part => part.dispose());
}
