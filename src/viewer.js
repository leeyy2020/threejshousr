import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createRoom } from './room.js';
import { plinthShadow } from './surfaces.js';

const get = id => document.getElementById(id);
const canvas = get('room');
const status = get('status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const homeOffset = new THREE.Vector3(6.8, 6.65, 8.4);
const homeAngles = new THREE.Spherical().setFromVector3(homeOffset);

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0xffffff, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = renderer.extensions.has('EXT_color_buffer_float') ? THREE.VSMShadowMap : THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 3, -3, .05, 65);
  const target = new THREE.Vector3(0, 1.13, 0);
  camera.position.copy(target).add(homeOffset);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(target);
  controls.enablePan = false;
  controls.enableDamping = !reducedMotion.matches;
  controls.dampingFactor = .105;
  controls.rotateSpeed = .78;
  controls.zoomSpeed = .85;
  controls.minPolarAngle = .001;
  controls.maxPolarAngle = Math.PI / 2 - .10;
  controls.minZoom = .65;
  controls.maxZoom = 2.8;
  controls.autoRotateSpeed = .85;
  controls.update();

  scene.add(new THREE.HemisphereLight('#fff9ee', '#cab9a1', 1.68));
  const sun = new THREE.DirectionalLight('#fff1dc', 2.55);
  sun.position.set(-3.3, 7.5, 4.3);
  Object.assign(sun.shadow.camera, { left: -4.4, right: 4.4, top: 4.4, bottom: -4.4, near: .5, far: 20 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -.00023;
  sun.shadow.normalBias = .012;
  sun.shadow.intensity = .82;
  sun.shadow.radius = 4.8;
  sun.shadow.blurSamples = 8;
  sun.castShadow = true;
  scene.add(sun);
  const bounce = new THREE.DirectionalLight('#e4ebf2', .77);
  bounce.position.set(4.5, 3, -2.4);
  scene.add(bounce);

  const room = createRoom();
  scene.add(room.root);
  const ambientShadow = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 5.0), new THREE.MeshBasicMaterial({
    map: plinthShadow(), transparent: true, opacity: .35, depthWrite: false, toneMapped: false,
  }));
  ambientShadow.rotation.x = -Math.PI / 2;
  ambientShadow.position.set(.045, -.193, .045);
  ambientShadow.renderOrder = -1;
  scene.add(ambientShadow);

  const offset = new THREE.Vector3();
  let frame = 0;
  let lastTime = 0;
  let transition = null;
  let turning = false;
  let contextLost = false;
  const spin = get('spin');
  const spinIcon = spin.querySelector('use');
  const spinText = spin.querySelector('span');

  function requestFrame() {
    if (!frame && !document.hidden && !contextLost) frame = requestAnimationFrame(draw);
  }

  function updateButtons() {
    const plan = transition ? transition.plan : controls.getPolarAngle() < .035;
    get('perspective').setAttribute('aria-pressed', String(!plan));
    get('plan').setAttribute('aria-pressed', String(plan));
    get('zoom-out').disabled = camera.zoom <= controls.minZoom + .001;
    get('zoom-in').disabled = camera.zoom >= controls.maxZoom - .001;
  }

  function setTurning(enabled) {
    turning = enabled;
    controls.autoRotate = enabled && !transition;
    spin.setAttribute('aria-pressed', String(enabled));
    spinIcon.setAttribute('href', enabled ? '#icon-pause' : '#icon-spin');
    spinText.textContent = enabled ? '暂停环绕' : '自动环绕';
    spin.title = spinText.textContent;
    requestFrame();
  }

  function settleControls() {
    controls.autoRotate = false;
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = !reducedMotion.matches;
  }

  function setView(plan) {
    setTurning(false);
    settleControls();
    const from = new THREE.Spherical().setFromVector3(offset.copy(camera.position).sub(controls.target));
    const theta = plan ? 0 : homeAngles.theta;
    const delta = Math.atan2(Math.sin(theta - from.theta), Math.cos(theta - from.theta));
    transition = {
      plan, from, theta: from.theta + delta, phi: plan ? .001 : homeAngles.phi,
      zoom: camera.zoom, endZoom: plan ? 1.13 : 1, start: performance.now(),
      duration: reducedMotion.matches ? 0 : 360,
    };
    updateButtons();
    requestFrame();
  }

  function changeZoom(factor) {
    transition = null;
    controls.autoRotate = turning;
    camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, controls.minZoom, controls.maxZoom);
    camera.updateProjectionMatrix();
    controls.update();
    updateButtons();
    requestFrame();
  }

  function draw(now) {
    frame = 0;
    if (document.hidden || contextLost) return;
    const dt = Math.min(.05, (now - lastTime) / 1000);
    lastTime = now;
    if (transition) {
      const t = transition.duration ? Math.min(1, (now - transition.start) / transition.duration) : 1;
      const ease = t * t * (3 - 2 * t);
      const { from, theta, phi, zoom, endZoom } = transition;
      offset.setFromSphericalCoords(from.radius, THREE.MathUtils.lerp(from.phi, phi, ease), THREE.MathUtils.lerp(from.theta, theta, ease));
      camera.position.copy(controls.target).add(offset);
      camera.zoom = THREE.MathUtils.lerp(zoom, endZoom, ease);
      camera.updateProjectionMatrix();
      if (t === 1) {
        transition = null;
        controls.autoRotate = turning;
      }
    }
    controls.update(dt);
    offset.copy(camera.position).sub(controls.target).normalize();
    // Cut away a wall when the camera orbits to its exterior side.
    const rearVisible = offset.z > -.018;
    const sideVisible = offset.x > -.018;
    if (room.rear.visible !== rearVisible || room.side.visible !== sideVisible) {
      room.rear.visible = rearVisible;
      room.side.visible = sideVisible;
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
    if (!status.hidden) status.hidden = true;
    updateButtons();
    if (turning || transition) requestFrame();
  }

  function resize() {
    const { width, height } = get('viewport').getBoundingClientRect();
    if (height < 1 || width < 1) return;
    const aspect = width / height;
    const span = Math.max(6.02, 6.93 / aspect);
    camera.left = -span * aspect / 2;
    camera.right = span * aspect / 2;
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3000000 / (width * height))));
    renderer.setSize(width, height, false);
    requestFrame();
  }

  controls.addEventListener('change', requestFrame);
  controls.addEventListener('start', () => {
    transition = null;
    setTurning(false);
  });
  get('perspective').addEventListener('click', () => setView(false));
  get('plan').addEventListener('click', () => setView(true));
  get('reset').addEventListener('click', () => setView(false));
  get('zoom-in').addEventListener('click', () => changeZoom(1.2));
  get('zoom-out').addEventListener('click', () => changeZoom(1 / 1.2));
  spin.addEventListener('click', () => {
    if (!turning && (transition?.plan || controls.getPolarAngle() < .04)) setView(false);
    setTurning(!turning);
  });
  canvas.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', '+', '=', '-', '_'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    transition = null;
    setTurning(false);
    if (event.key === 'Home') return setView(false);
    if (['+', '=', '-', '_'].includes(event.key)) return changeZoom(['+', '='].includes(event.key) ? 1.15 : 1 / 1.15);
    settleControls();
    controls.enableDamping = false;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') controls.rotateLeft(event.key === 'ArrowLeft' ? .14 : -.14);
    else controls.rotateUp(event.key === 'ArrowUp' ? .10 : -.10);
    controls.update();
    controls.enableDamping = !reducedMotion.matches;
    requestFrame();
  });
  new ResizeObserver(resize).observe(get('viewport'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
    else requestFrame();
  });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost = true;
    cancelAnimationFrame(frame);
    frame = 0;
    status.hidden = false;
    status.textContent = '图形显示暂时中断，正在等待浏览器恢复…';
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    renderer.shadowMap.needsUpdate = true;
    resize();
  });
  resize();
}

try {
  start();
} catch (error) {
  console.error(error);
  status.textContent = '无法显示三维房间。请使用支持 WebGL 2 的浏览器，并启用图形加速。';
  document.querySelectorAll('button').forEach(button => { button.disabled = true; });
}
