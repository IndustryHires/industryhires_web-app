import * as THREE from "three";

/**
 * A bolted pipe joint, built to real proportions: two weld-neck flanges, a spiral-wound gasket and
 * eight stud bolts. Photographed, not cartooned: bare steel under three studio softboxes.
 * Runs in flange.worker.ts, so compiling and drawing never hold up scrolling.
 * Only draws when something changes.
 */
export type SceneSize = { width: number; height: number; pixelRatio: number };

export type FlangeScene = {
  /** Resolves once everything is compiled. Until then nothing is drawn, so scrolling never stalls. */
  ready: Promise<void>;
  /** 0 = pulled apart, 1 = bolted tight. */
  setProgress: (p: number) => void;
  /** Pointer position from -1 to 1. */
  setPointer: (x: number, y: number) => void;
  resize: (size: SceneSize) => void;
};

const BOLTS = 8;
const BOLT_CIRCLE = 1.24;
const DISC = 1.52;
const THICK = 0.34;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Fine streaks, so the steel reads as turned on a lathe and not as plastic. */
function brushedTexture() {
  const w = 512;
  const h = 512;
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#8c8c8c";
  ctx.fillRect(0, 0, w, h);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2600; i++) {
    const v = Math.round(105 + rand() * 95);
    ctx.fillStyle = `rgba(${v},${v},${v},${0.08 + rand() * 0.2})`;
    ctx.fillRect(0, rand() * h, w, 0.4 + rand() * 1.4);
  }
  for (let i = 0; i < 60; i++) {
    const v = rand() > 0.5 ? 200 : 70;
    ctx.fillStyle = `rgba(${v},${v},${v},0.07)`;
    ctx.beginPath();
    ctx.ellipse(rand() * w, rand() * h, 20 + rand() * 70, 8 + rand() * 24, rand() * 3, 0, 7);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** A dark studio with strip lights: long, clean highlights on curved steel. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x050506);
  const panel = (w: number, h: number, x: number, y: number, z: number, power: number) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(power, power, power),
        side: THREE.DoubleSide,
      }),
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel(12, 2.6, 0, 8, 3, 15); // overhead strip
  panel(2, 9, -9, 1.5, 4, 9); // left edge
  panel(1.3, 9, 9, 0, -3, 12); // right rim
  panel(7, 0.7, 2, -6, 5, 2.4); // low fill
  panel(5, 5, 3, 2, 10, 0.9); // soft front
  panel(9, 7, -11, 0, 1, 0.55); // fill for the flange faces
  panel(9, 7, 11, 0, 1, 0.4);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, 0.015).texture;
  pmrem.dispose();
  room.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  return env;
}

export function createFlangeScene(canvas: OffscreenCanvas, size: SceneSize): FlangeScene {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  // Reading compile logs makes the browser wait for the graphics driver.
  renderer.debug.checkShaderErrors = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-2.5, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 1, far: 16 });
  scene.add(key);

  const brushed = brushedTexture();
  const turned = brushed.clone();
  turned.repeat.set(1, 1.6);
  const steel = new THREE.MeshPhysicalMaterial({
    color: 0xc3c6c9,
    metalness: 1,
    roughness: 0.46,
    roughnessMap: turned,
    bumpMap: turned,
    bumpScale: 0.25,
    envMapIntensity: 1,
  });
  const face = new THREE.MeshPhysicalMaterial({ color: 0xb6babe, metalness: 1, roughness: 0.4 });
  const bolt = new THREE.MeshPhysicalMaterial({
    color: 0x6f7378,
    metalness: 1,
    roughness: 0.34,
  });
  const winding = new THREE.MeshPhysicalMaterial({
    color: 0x2b2c2e,
    metalness: 0.75,
    roughness: 0.42,
  });
  const yellow = new THREE.MeshPhysicalMaterial({
    color: 0xffb400,
    metalness: 0.15,
    roughness: 0.42,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
  });

  const add = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  /** Turned part: outline given as [along the axis, radius], axis along +x. */
  const turnedPart = (points: [number, number][], segments = 128) => {
    const g = new THREE.LatheGeometry(
      points.map(([x, r]) => new THREE.Vector2(r, x)),
      segments,
    );
    g.rotateZ(-Math.PI / 2);
    return g;
  };

  const boltAngle = (i: number) => ((i + 0.5) / BOLTS) * Math.PI * 2;

  // Flange disc with real bolt holes. Mating face at x = 0, the pipe runs toward +x.
  const discShape = new THREE.Shape().absarc(0, 0, DISC - 0.025, 0, Math.PI * 2, false);
  discShape.holes.push(new THREE.Path().absarc(0, 0, 0.6, 0, Math.PI * 2, true));
  for (let i = 0; i < BOLTS; i++) {
    const a = boltAngle(i);
    discShape.holes.push(
      new THREE.Path().absarc(
        Math.cos(a) * BOLT_CIRCLE,
        Math.sin(a) * BOLT_CIRCLE,
        0.125,
        0,
        Math.PI * 2,
        true,
      ),
    );
  }
  const discGeometry = new THREE.ExtrudeGeometry(discShape, {
    depth: THICK - 0.05,
    bevelEnabled: true,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    bevelSegments: 4,
    curveSegments: 180,
  });
  discGeometry.translate(0, 0, 0.025);
  discGeometry.rotateY(Math.PI / 2);

  const neckGeometry = turnedPart([
    [0.3, 0.96],
    [0.36, 0.95],
    [0.42, 0.91],
    [0.78, 0.71],
    [0.86, 0.68],
    [0.98, 0.665],
    [1.0, 0.652],
    [1.02, 0.672], // weld bead
    [1.06, 0.676],
    [1.1, 0.67],
    [1.12, 0.652],
    [1.14, 0.662],
    [16, 0.662],
  ]);
  const boreGeometry = turnedPart([
    [16, 0.56],
    [0, 0.56],
    [-0.05, 0.575],
  ]);
  // Raised face with the fine concentric grooves that bite into the gasket.
  const raised: [number, number][] = [[-0.05, 0.575]];
  for (let r = 0.6; r < 0.98; r += 0.014) raised.push([-0.05, r], [-0.043, r + 0.007]);
  raised.push([-0.05, 0.985], [-0.04, 1.0], [0.03, 1.0]);
  const raisedGeometry = turnedPart(raised);

  const makeFlange = () => {
    const group = new THREE.Group();
    add(group, discGeometry, face);
    add(group, neckGeometry, steel);
    const bore = add(group, boreGeometry, winding);
    bore.castShadow = false;
    add(group, raisedGeometry, steel);
    return group;
  };
  winding.side = THREE.DoubleSide;
  steel.side = THREE.DoubleSide;

  const joint = new THREE.Group();
  scene.add(joint);
  const right = makeFlange();
  const left = makeFlange();
  left.rotation.y = Math.PI;
  joint.add(left, right);

  // Spiral-wound gasket: yellow outer ring, wound sealing band, steel inner ring.
  const gasket = new THREE.Group();
  const ringShape = new THREE.Shape().absarc(0, 0, DISC - 0.01, 0, Math.PI * 2, false);
  ringShape.holes.push(
    new THREE.Path().absarc(0, 0, 0.97, 0, Math.PI * 2, true),
    ...discShape.holes.slice(1),
  );
  const ringGeometry = new THREE.ExtrudeGeometry(ringShape, {
    depth: 0.06,
    bevelEnabled: false,
    curveSegments: 180,
  });
  ringGeometry.translate(0, 0, -0.03);
  ringGeometry.rotateY(Math.PI / 2);
  add(gasket, ringGeometry, yellow);
  const band: [number, number][] = [];
  for (let r = 0.68; r <= 0.972; r += 0.0105) band.push([0.042, r], [0.034, r + 0.005]);
  for (let r = 0.972; r >= 0.68; r -= 0.0105) band.push([-0.042, r], [-0.034, r - 0.005]);
  add(gasket, turnedPart(band), winding);
  add(
    gasket,
    turnedPart([
      [-0.026, 0.69],
      [-0.026, 0.585],
      [0.026, 0.585],
      [0.026, 0.69],
    ]),
    steel,
  );
  joint.add(gasket);

  // Stud bolts: full thread with a heavy hex nut at each end.
  const studLength = 1.34;
  const thread: [number, number][] = [
    [-studLength / 2, 0],
    [-studLength / 2, 0.082],
  ];
  for (let x = -studLength / 2 + 0.02; x < studLength / 2 - 0.02; x += 0.026) {
    thread.push([x, 0.088], [x + 0.013, 0.104]);
  }
  thread.push([studLength / 2, 0.082], [studLength / 2, 0]);
  const studGeometry = turnedPart(thread, 28);

  const hex = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const point = [Math.cos(a) * 0.185, Math.sin(a) * 0.185] as const;
    if (i === 0) hex.moveTo(...point);
    else hex.lineTo(...point);
  }
  hex.closePath();
  const nutGeometry = new THREE.ExtrudeGeometry(hex, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.022,
    bevelSegments: 3,
  });
  nutGeometry.translate(0, 0, 0.022);
  nutGeometry.rotateY(Math.PI / 2);

  const studs = new THREE.InstancedMesh(studGeometry, bolt, BOLTS);
  const nuts = new THREE.InstancedMesh(nutGeometry, bolt, BOLTS * 2);
  for (const mesh of [studs, nuts]) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    joint.add(mesh);
  }

  const dummy = new THREE.Object3D();
  let progress = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let frame = 0;
  let compiled = false;

  function pose() {
    const p = progress;
    const close = smooth(p, 0.08, 0.6);
    const gap = 0.092; // faces almost touch: the gasket fills the rest
    const half = gap + (1 - close) * 1.15;
    right.position.x = half;
    left.position.x = -half;

    // The gasket drops in between the faces before they close.
    const drop = smooth(p, 0, 0.34);
    gasket.position.y = (1 - drop) * 2.3;
    gasket.rotation.x = (1 - drop) * 0.9;

    for (let i = 0; i < BOLTS; i++) {
      // Tightened in a star pattern, as a fitter would.
      const order = ((i * 3) % BOLTS) / BOLTS;
      const slide = smooth(p, 0.46 + order * 0.16, 0.7 + order * 0.16);
      const turn = smooth(p, 0.6 + order * 0.16, 0.84 + order * 0.16);
      const a = boltAngle(i);
      const y = Math.cos(a + Math.PI / 2) * BOLT_CIRCLE;
      const z = Math.sin(a + Math.PI / 2) * BOLT_CIRCLE;
      const x = (1 - slide) * 3.6;

      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      studs.setMatrixAt(i, dummy.matrix);

      const seat = gap + THICK;
      dummy.rotation.set(turn * Math.PI * 3 + i, 0, 0);
      dummy.position.set(x + seat + (1 - turn) * 0.12, y, z);
      dummy.updateMatrix();
      nuts.setMatrixAt(i * 2, dummy.matrix);

      dummy.rotation.set(turn * Math.PI * 3 + i, Math.PI, 0);
      dummy.position.set(-seat - (1 - turn) * 0.12 - (1 - slide) * 1.15, y, z);
      dummy.updateMatrix();
      nuts.setMatrixAt(i * 2 + 1, dummy.matrix);
    }
    studs.instanceMatrix.needsUpdate = true;
    nuts.instanceMatrix.needsUpdate = true;

    joint.rotation.x = -0.25 + p * 0.55 + pointer.y * 0.05;
    const orbit = -0.86 + p * 0.5 + pointer.x * 0.12;
    const distance = camera.aspect < 1.2 ? 15.5 : 13 - smooth(p, 0.1, 1) * 1.2;
    camera.position.set(
      Math.sin(orbit) * distance,
      1.5 + (1 - p) * 0.7 - pointer.y * 0.25,
      Math.cos(orbit) * distance,
    );
    camera.lookAt(0, (1 - drop) * 0.35, 0);
  }

  function render() {
    frame = 0;
    if (!compiled) return;
    pointer.x += (pointer.tx - pointer.x) * 0.09;
    pointer.y += (pointer.ty - pointer.y) * 0.09;
    pose();
    renderer.render(scene, camera);
    if (Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.002) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function resize({ width: w, height: h, pixelRatio }: SceneSize) {
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(pixelRatio, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the joint right of the headline on wide screens.
    if (w >= 1024) camera.setViewOffset(w, h, w * -0.12, h * 0.02, w, h);
    camera.updateProjectionMatrix();
    render();
  }
  resize(size);
  pose();

  const ready = renderer.compileAsync(scene, camera).then(() => {
    compiled = true;
    render();
  });

  return {
    ready,
    setProgress(p) {
      if (p === progress) return;
      progress = p;
      request();
    },
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
      request();
    },
    resize,
  };
}
