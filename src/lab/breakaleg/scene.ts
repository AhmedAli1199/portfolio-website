import * as THREE from "three";
import type { Director, Scene } from "@/lab/theatre/Theatre";
import type { Sound } from "@/lab/theatre/sound";
import { DT, LEGS, MOUNT, PARAMS, Robot, rollout } from "./robot";
import { Adapter, type GaitMap } from "./adapt";

const UP = new THREE.Vector3(0, 1, 0);
const FEMUR = 0.11, TIBIA = 0.15;
const TRIES = 12;

/** The classic hexapod walk: two sets of three legs, taking turns. */
export const TRIPOD = (() => {
  const g = new Float64Array(PARAMS);
  for (let l = 0; l < LEGS; l++) g.set([l % 2 ? 0.5 : 0, (0.55 - 0.08) / 0.88, 1, 0.5], l * 4);
  return g;
})();

export type Trial = { cell: number; speed: number };
export type Status = {
  stage: "walking" | "hurt" | "trying" | "found" | "stuck";
  broken: number[];
  healthy: number;
  hurt: number;
  trials: Trial[];
  current: number; // index being tried
  best: number;
  using: "old" | "new";
};

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,.5)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

type Leg = {
  femur: THREE.Mesh; tibia: THREE.Mesh; knee: THREE.Mesh; hip: THREE.Mesh; foot: THREE.Mesh; hit: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
};

export class BreakALegScene implements Scene {
  status: Status;
  onStatus: () => void = () => undefined;
  adapter: Adapter | null = null;
  reveal = 0; // share of the map that has been shown
  private renderer: THREE.WebGLRenderer;
  private scene3 = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(32, 1, 0.05, 30);
  private root = new THREE.Group(); // simulation axes: x forward, y left, z up
  private bot = new THREE.Group();
  private legs: Leg[] = [];
  private spot: THREE.SpotLight;
  private rim: THREE.SpotLight;
  private hemi: THREE.HemisphereLight;
  private cone: THREE.Mesh;
  private floorTex: THREE.Texture;
  private floor: THREE.Mesh;
  private dust: THREE.Points;
  private prints: { m: THREE.Mesh; life: number }[] = [];
  private printN = 0;
  private sparks: { m: THREE.Sprite; v: THREE.Vector3; life: number }[] = [];
  private debris: { m: THREE.Mesh; v: THREE.Vector3; w: THREE.Vector3; life: number }[] = [];
  private sim = new Robot();
  private gait = Float64Array.from(TRIPOD);
  private target: Float64Array = TRIPOD;
  private wasDown = new Uint8Array(LEGS);
  private raf = 0;
  private last = 0;
  private acc = 0;
  private rate = 1;
  private lightTo = 0;
  private light = 0;
  private camA = -0.95;
  private camR = 1.5;
  private camRTo = 1.5;
  private camH = 0.62;
  private focus = new THREE.Vector3(0, 0.08, 0);
  private shake = 0;
  private hover = -1;
  private live = false;
  private run = 0;
  private dead = false;
  private ro: ResizeObserver;
  private glow = glowTexture();
  private ray = new THREE.Raycaster();
  private walking = false;

  constructor(
    private el: HTMLElement,
    private sound: Sound,
    public map: GaitMap,
  ) {
    const healthy = rollout(TRIPOD, null, 5);
    this.status = { stage: "walking", broken: [], healthy, hurt: healthy, trials: [], current: -1, best: 0, using: "old" };
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }));
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.setClearColor(0x05060a);
    el.appendChild(r.domElement);
    const s = this.scene3;
    s.fog = new THREE.Fog(0x05060a, 2.2, 5.2);
    this.root.rotation.x = -Math.PI / 2;
    s.add(this.root);

    this.hemi = new THREE.HemisphereLight(0x8fa8ff, 0x101018, 0);
    s.add(this.hemi);
    this.spot = new THREE.SpotLight(0xfff0d8, 0, 8, 0.3, 0.75, 1.2);
    this.spot.castShadow = true;
    this.spot.shadow.mapSize.set(2048, 2048);
    this.spot.shadow.bias = -0.0004;
    this.spot.shadow.camera.near = 1;
    this.spot.shadow.camera.far = 5;
    s.add(this.spot, this.spot.target);
    this.rim = new THREE.SpotLight(0x4f7dff, 0, 8, 0.6, 0.8, 1.2);
    s.add(this.rim, this.rim.target);

    // floor that scrolls with the robot
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const x = c.getContext("2d")!;
    x.fillStyle = "#15171f";
    x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      x.fillStyle = `rgba(${Math.random() > 0.5 ? "255,255,255" : "0,0,0"},${Math.random() * 0.045})`;
      x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    x.strokeStyle = "rgba(255,255,255,.12)";
    x.lineWidth = 3;
    x.strokeRect(0, 0, 512, 512);
    x.strokeStyle = "rgba(255,255,255,.045)";
    x.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      x.strokeRect(i * 128, -4, 0.1, 520);
      x.strokeRect(-4, i * 128, 520, 0.1);
    }
    this.floorTex = new THREE.CanvasTexture(c);
    this.floorTex.wrapS = this.floorTex.wrapT = THREE.RepeatWrapping;
    this.floorTex.repeat.set(20, 20);
    this.floorTex.anisotropy = 8;
    this.floorTex.colorSpace = THREE.SRGBColorSpace;
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ map: this.floorTex, roughness: 0.72, metalness: 0.25 }));
    this.floor.receiveShadow = true;
    this.root.add(this.floor);

    this.cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 3.1, 64, 1, true),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        uniforms: { a: { value: 0 } },
        vertexShader: "varying vec2 vU; varying vec3 vN; varying vec3 vP; void main(){ vU=uv; vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }",
        fragmentShader: "uniform float a; varying vec2 vU; varying vec3 vN; varying vec3 vP; void main(){ float e=pow(abs(dot(normalize(vN),normalize(vP))),1.6); gl_FragColor=vec4(vec3(1.,.93,.82)*a*e*(.12+.88*vU.y)*.2,1.); }",
      }),
    );
    s.add(this.cone);

    const N = 260, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) pos.set([(Math.random() - 0.5) * 2.4, Math.random() * 1.8, (Math.random() - 0.5) * 2.4], i * 3);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.011, map: this.glow, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe6c4 }));
    s.add(this.dust);

    this.buildRobot();
    const pg = new THREE.CircleGeometry(0.014, 20);
    for (let i = 0; i < 90; i++) {
      const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: 0x6f97ff, transparent: true, opacity: 0, depthWrite: false }));
      m.position.z = 0.002;
      this.root.add(m);
      this.prints.push({ m, life: 0 });
    }

    this.sim.reset(this.gait);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(el);
    this.resize();
    r.domElement.addEventListener("pointermove", this.move);
    r.domElement.addEventListener("pointerdown", this.down);
    r.domElement.addEventListener("pointerleave", this.out);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  private buildRobot() {
    const shell = new THREE.MeshStandardMaterial({ color: 0xe9ecf4, roughness: 0.32, metalness: 0.35 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x23262f, roughness: 0.45, metalness: 0.7 });
    const shape = new THREE.Shape();
    [[0.175, 0.045], [0.14, 0.075], [0, 0.1], [-0.14, 0.075], [-0.175, 0.045], [-0.175, -0.045], [-0.14, -0.075], [0, -0.1], [0.14, -0.075], [0.175, -0.045]].forEach(([a, b], i) =>
      i ? shape.lineTo(a, b) : shape.moveTo(a, b),
    );
    const plate = (d: number, sc: number) => {
      const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 4 });
      g.scale(sc, sc, 1);
      return g;
    };
    const top = new THREE.Mesh(plate(0.014, 0.97), shell);
    top.position.z = 0.016;
    const mid = new THREE.Mesh(plate(0.03, 0.86), dark);
    mid.position.z = -0.022;
    const low = new THREE.Mesh(plate(0.008, 0.94), shell);
    low.position.z = -0.036;
    this.bot.add(top, mid, low);
    // head: two eyes and a light bar
    const eyeM = new THREE.MeshStandardMaterial({ color: 0x0b0d14, emissive: 0x7fa4ff, emissiveIntensity: 2.6 });
    [-1, 1].forEach((k) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 24, 16), eyeM);
      e.position.set(0.186, k * 0.024, 0.004);
      this.bot.add(e);
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.004), new THREE.MeshStandardMaterial({ emissive: 0x2f6bff, emissiveIntensity: 3, color: 0 }));
    bar.position.z = 0.039;
    this.bot.add(bar);
    this.root.add(this.bot);

    for (let i = 0; i < LEGS; i++) {
      const mat = new THREE.MeshStandardMaterial({ color: 0xd4d9e6, roughness: 0.3, metalness: 0.55, emissive: 0xff3b30, emissiveIntensity: 0 });
      const mk = (geo: THREE.BufferGeometry, m: THREE.Material) => {
        const o = new THREE.Mesh(geo, m);
        o.castShadow = o.receiveShadow = true;
        this.bot.add(o);
        return o;
      };
      const fg = new THREE.CylinderGeometry(0.011, 0.016, FEMUR, 16);
      const tg = new THREE.CylinderGeometry(0.012, 0.0045, TIBIA, 16);
      const leg: Leg = {
        mat,
        hip: mk(new THREE.SphereGeometry(0.02, 20, 14), dark),
        femur: mk(fg, mat),
        knee: mk(new THREE.SphereGeometry(0.0155, 20, 14), dark),
        tibia: mk(tg, mat),
        foot: mk(new THREE.SphereGeometry(0.0085, 16, 12), new THREE.MeshStandardMaterial({ color: 0x111, emissive: 0x6f97ff, emissiveIntensity: 0.3 })),
        hit: new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), new THREE.MeshBasicMaterial({ visible: false })),
      };
      leg.hit.userData.leg = i;
      this.bot.add(leg.hit);
      leg.hip.position.set(MOUNT[i][0], MOUNT[i][1], 0);
      this.legs.push(leg);
    }
    this.bot.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial) o.castShadow = true;
    });
  }

  private bone(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) {
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(UP, a.clone().sub(b).normalize());
  }

  private poseRobot() {
    const s = this.sim;
    this.bot.position.set(s.x, s.y, s.z);
    this.bot.rotation.set(s.roll, s.pitch, s.yaw, "ZYX");
    for (let i = 0; i < LEGS; i++) {
      const L = this.legs[i];
      const hip = new THREE.Vector3(MOUNT[i][0], MOUNT[i][1], 0);
      if (s.broken[i]) {
        const out = new THREE.Vector3(MOUNT[i][0] * 0.35, MOUNT[i][1], 0).normalize();
        const end = hip.clone().addScaledVector(out, 0.07).setZ(-0.035);
        this.bone(L.femur, hip, end);
        L.femur.scale.y = 0.72;
        L.knee.position.copy(end);
        L.tibia.visible = L.foot.visible = false;
        L.hit.position.copy(end);
        continue;
      }
      L.tibia.visible = L.foot.visible = true;
      L.femur.scale.y = 1;
      const foot = new THREE.Vector3(s.feet[i * 3], s.feet[i * 3 + 1], s.feet[i * 3 + 2]);
      const flat = foot.clone().sub(hip);
      const d = Math.min(flat.length(), FEMUR + TIBIA - 0.002);
      const dir = new THREE.Vector3(flat.x, flat.y, 0).normalize();
      const a = Math.atan2(flat.z, Math.hypot(flat.x, flat.y));
      const k = Math.acos(Math.max(-1, Math.min(1, (FEMUR * FEMUR + d * d - TIBIA * TIBIA) / (2 * FEMUR * d))));
      const knee = hip.clone().addScaledVector(dir, Math.cos(a + k) * FEMUR);
      knee.z += Math.sin(a + k) * FEMUR;
      this.bone(L.femur, hip, knee);
      L.knee.position.copy(knee);
      this.bone(L.tibia, knee, foot);
      L.foot.position.copy(foot);
      const load = s.contact[i] > 0.2 ? 1 : 0;
      const fm = L.foot.material as THREE.MeshStandardMaterial;
      fm.emissiveIntensity += ((load ? 3.2 : 0.15) - fm.emissiveIntensity) * 0.3;
      L.hit.position.copy(knee).lerp(foot, 0.45);
      if (load && !this.wasDown[i] && this.walking) {
        this.print(foot);
        if (this.light > 0.4) this.sound.step(0.05);
      }
      this.wasDown[i] = load;
      const want = this.hover === i && this.live ? 0.9 : 0;
      L.mat.emissiveIntensity += (want - L.mat.emissiveIntensity) * 0.2;
    }
  }

  private print(foot: THREE.Vector3) {
    const p = this.prints[this.printN++ % this.prints.length];
    const w = this.bot.localToWorld(foot.clone());
    this.root.worldToLocal(w);
    p.m.position.set(w.x, w.y, 0.002);
    p.life = 1;
  }

  private resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.cam.aspect = w / h;
    this.cam.fov = w < h ? 50 : 32;
    this.cam.updateProjectionMatrix();
  }

  private loop = (now: number) => {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.walking) {
      const k = 1 - Math.exp(-dt * 7);
      for (let i = 0; i < PARAMS; i++) {
        let d = this.target[i] - this.gait[i];
        if (i % 4 === 0) d -= Math.round(d); // phases wrap around
        this.gait[i] += d * k;
      }
      this.acc += dt * this.rate;
      let n = 0;
      while (this.acc > DT && n++ < 60) {
        this.sim.step(this.gait);
        this.acc -= DT;
      }
      if (n >= 60) this.acc = 0;
    }
    this.poseRobot();

    const s = this.sim;
    // keep numbers small and let the floor slide
    const bx = s.x, by = s.y;
    this.floor.position.set(bx, by, 0);
    this.floorTex.offset.set((bx / 10) * 20, (by / 10) * 20);
    this.root.updateMatrixWorld();
    const tgt = new THREE.Vector3(bx, 0.07, -by);
    this.focus.lerp(tgt, 1 - Math.exp(-dt * 4));
    this.light += (this.lightTo - this.light) * (1 - Math.exp(-dt * 5));
    const li = this.light;
    this.spot.position.set(this.focus.x - 0.2, 2.9, this.focus.z + 0.35);
    this.spot.target.position.copy(this.focus);
    this.spot.intensity = 78 * li;
    this.rim.position.set(this.focus.x - 1.6, 0.9, this.focus.z - 1.8);
    this.rim.target.position.copy(this.focus);
    this.rim.intensity = 7 * li;
    this.hemi.intensity = 0.35 * li;
    this.cone.position.set(this.focus.x, 1.5, this.focus.z);
    (this.cone.material as THREE.ShaderMaterial).uniforms.a.value = li;
    this.dust.position.set(this.focus.x, 0, this.focus.z);
    this.dust.rotation.y += dt * 0.03;
    (this.dust.material as THREE.PointsMaterial).opacity = li * 0.55;
    for (const p of this.prints) {
      p.life = Math.max(0, p.life - dt * 0.16);
      (p.m.material as THREE.MeshBasicMaterial).opacity = p.life * 0.5 * li;
    }
    this.sparks = this.sparks.filter((p) => {
      p.life -= dt;
      p.v.y -= 4 * dt;
      p.m.position.addScaledVector(p.v, dt);
      if (p.m.position.y < 0.01) {
        p.m.position.y = 0.01;
        p.v.y *= -0.4;
      }
      (p.m.material as THREE.SpriteMaterial).opacity = Math.max(0, p.life);
      if (p.life <= 0) {
        this.scene3.remove(p.m);
        p.m.material.dispose();
      }
      return p.life > 0;
    });
    this.debris = this.debris.filter((p) => {
      p.life -= dt;
      p.v.y -= 6 * dt;
      p.m.position.addScaledVector(p.v, dt);
      if (p.m.position.y < 0.012) {
        p.m.position.y = 0.012;
        p.v.set(p.v.x * 0.6, Math.abs(p.v.y) * 0.3, p.v.z * 0.6);
        p.w.multiplyScalar(0.7);
      }
      p.m.rotation.x += p.w.x * dt;
      p.m.rotation.z += p.w.z * dt;
      if (p.life <= 0) {
        this.scene3.remove(p.m);
        p.m.geometry.dispose();
      }
      return p.life > 0;
    });

    this.camA += dt * 0.045;
    this.camR += (this.camRTo - this.camR) * (1 - Math.exp(-dt * 1.6));
    this.shake *= Math.exp(-dt * 6);
    const j = () => (Math.random() - 0.5) * this.shake;
    this.cam.position.set(this.focus.x + Math.cos(this.camA) * this.camR + j(), this.camH * (this.camR / 1.5) + j(), this.focus.z - Math.sin(this.camA) * this.camR + j());
    const wide = this.cam.aspect > 1.2 && this.live;
    this.cam.setViewOffset(this.el.clientWidth, this.el.clientHeight, wide ? this.el.clientWidth * 0.15 : 0, wide ? 0 : this.live ? this.el.clientHeight * 0.14 : 0, this.el.clientWidth, this.el.clientHeight);
    this.cam.lookAt(this.focus);
    this.renderer.render(this.scene3, this.cam);
  };

  // ---- picking -------------------------------------------------------------------------------
  private pick(e: PointerEvent) {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.cam);
    const h = this.ray.intersectObjects(this.legs.map((l) => l.hit))[0];
    return h ? (h.object.userData.leg as number) : -1;
  }
  private move = (e: PointerEvent) => {
    if (!this.live) return;
    const i = this.pick(e);
    this.hover = i >= 0 && !this.sim.broken[i] ? i : -1;
    this.renderer.domElement.style.cursor = this.hover >= 0 ? "pointer" : "default";
  };
  private down = (e: PointerEvent) => {
    if (!this.live) return;
    const i = this.pick(e);
    if (i >= 0 && !this.sim.broken[i]) void this.breakLeg(i);
  };
  private out = () => {
    this.hover = -1;
  };

  // ---- the experiment ------------------------------------------------------------------------
  private set(p: Partial<Status>) {
    this.status = { ...this.status, ...p };
    this.onStatus();
  }
  private genes(i: number) {
    return this.map.genes.subarray(i * PARAMS, (i + 1) * PARAMS);
  }
  private damage(i: number) {
    const L = this.legs[i];
    const at = this.bot.localToWorld(L.knee.position.clone());
    const t = new THREE.Mesh(L.tibia.geometry.clone(), L.mat);
    t.position.copy(this.bot.localToWorld(L.tibia.position.clone()));
    t.quaternion.copy(L.tibia.getWorldQuaternion(new THREE.Quaternion()));
    t.castShadow = true;
    this.scene3.add(t);
    const away = at.clone().sub(this.focus).setY(0).normalize();
    this.debris.push({ m: t, v: away.multiplyScalar(0.55).add(new THREE.Vector3(0, 1.1, 0)), w: new THREE.Vector3(9, 0, 7), life: 9 });
    for (let n = 0; n < 34; n++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, color: n % 3 ? 0xffb14a : 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      sp.scale.setScalar(0.012 + Math.random() * 0.02);
      sp.position.copy(at);
      this.scene3.add(sp);
      this.sparks.push({ m: sp, v: new THREE.Vector3((Math.random() - 0.5) * 2.2, Math.random() * 1.9, (Math.random() - 0.5) * 2.2), life: 0.5 + Math.random() * 0.7 });
    }
    this.sim.broken[i] = 1;
    this.shake = 0.07;
    this.sound.snap();
    this.sound.impact();
  }

  async breakLeg(i: number) {
    if (this.sim.broken[i]) return;
    const id = ++this.run;
    const alive = () => id === this.run && !this.dead;
    const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
    this.hover = -1;
    this.damage(i);
    const br = Array.from(this.sim.broken);
    const broken = br.flatMap((b, k) => (b ? [k] : []));
    this.target = TRIPOD;
    this.rate = 1;
    const hurt = Math.max(0, rollout(TRIPOD, br, 5));
    this.adapter = new Adapter(this.map);
    this.set({ stage: "hurt", broken, hurt, trials: [], current: -1, best: 0, using: "old" });
    await pause(3800);
    if (!alive()) return;
    const A = this.adapter;
    const trials: Trial[] = [];
    while (trials.length < TRIES && !(trials.length && A.done())) {
      const c = A.next();
      this.target = this.genes(c);
      this.rate = 1.35;
      this.sound.whoosh();
      this.set({ stage: "trying", current: c });
      await pause(trials.length ? 2300 : 3000);
      if (!alive()) return;
      const speed = rollout(this.genes(c), br, 5);
      A.add(c, speed);
      trials.push({ cell: c, speed });
      const best = A.best();
      this.sound.bell(speed >= best.speed ? Math.min(12, trials.length * 2) : -7, 0.13);
      this.set({ trials: [...trials], best: Math.max(0, best.speed) });
      await pause(650);
      if (!alive()) return;
    }
    const b = A.best();
    this.target = this.genes(b.cell);
    this.rate = 1;
    const good = b.speed > hurt * 1.02;
    if (good) [0, 4, 7, 12].forEach((s, k) => setTimeout(() => alive() && this.sound.bell(s, 0.2), k * 130));
    if (!good) this.target = TRIPOD;
    this.set({ stage: good ? "found" : "stuck", current: b.cell, best: Math.max(0, b.speed), using: good ? "new" : "old" });
  }

  /** Compare the walk it knew with the one it found. */
  use(which: "old" | "new") {
    if (this.status.stage !== "found") return;
    this.target = which === "old" ? TRIPOD : this.genes(this.status.current);
    this.set({ using: which });
  }

  repair() {
    this.run++;
    this.sim.broken.fill(0);
    this.sim.reset(TRIPOD);
    this.focus.set(0, 0.07, 0);
    this.prints.forEach((p) => (p.life = 0));
    this.target = TRIPOD;
    this.gait.set(TRIPOD);
    this.rate = 1;
    this.adapter = null;
    this.sound.bell(7, 0.16);
    this.set({ stage: "walking", broken: [], hurt: this.status.healthy, trials: [], current: -1, best: 0, using: "old" });
  }

  // ---- theatre -------------------------------------------------------------------------------
  async intro(d: Director) {
    const s = d.sound;
    d.blackout(false);
    this.camRTo = this.camR = 2.3;
    this.camA = -0.55;
    await d.say("In 2015, four scientists built a robot that could walk.", { hold: 900, low: true });
    s.clunk();
    this.lightTo = 1;
    await d.wait(1500);
    this.walking = true;
    this.camRTo = 1.5;
    s.bed("pad", 0.1, 3);
    await d.wait(2600);
    await d.say("Then they broke its leg.", { hold: 1500, low: true });
    await d.say("On purpose.", { hold: 700, low: true });
    if (d.skipped) return;
    this.damage(4);
    s.bed("pad", 0, 0.6);
    this.lightTo = 0.4;
    this.camRTo = 1.15;
    s.groan();
    await d.clear(300);
    await d.wait(2600);
    await d.say("Most robots stop here.", { hold: 2400, low: true });
    await d.say("An injured animal just tries another way to move.", { hold: 3300, low: true });
    this.lightTo = 1;
    s.bed("pad", 0.12, 2);
    await d.say("So they gave the robot thousands of ways to walk, learned before it was hurt.", { hold: 900, low: true });
    const ways = [0.97, 0.8, 0.9, 0.7];
    const order = Array.from(this.map.perf.keys()).sort((a, b) => this.map.perf[a] - this.map.perf[b]);
    for (const w of ways) {
      if (d.skipped) return;
      this.target = this.genes(order[Math.floor(order.length * w) - 1]);
      s.whoosh();
      await d.wait(850);
    }
    await d.say("And it got back up.", { hold: 400, low: true });
    const A = new Adapter(this.map);
    const br = Array.from(this.sim.broken);
    for (let i = 0; i < TRIES && !(i && A.done()); i++) {
      const c = A.next();
      A.add(c, rollout(this.genes(c), br, 4));
    }
    this.target = this.genes(A.best().cell);
    [0, 4, 7, 12].forEach((n, k) => setTimeout(() => !d.skipped && s.bell(n, 0.16), k * 140));
    await d.wait(2400);
    await d.clear(400);
    if (d.skipped) return;
    d.blackout(true);
    s.clunk(1.2);
    this.lightTo = this.light = 0;
    await d.wait(900);
    await d.say("Your turn.", { hold: 1500 });
    await d.clear(400);
  }

  ready() {
    this.run++;
    this.live = true;
    this.walking = true;
    this.sim.broken.fill(0);
    this.sim.reset(TRIPOD);
    this.gait.set(TRIPOD);
    this.target = TRIPOD;
    this.focus.set(0, 0.07, 0);
    this.prints.forEach((p) => (p.life = 0));
    this.lightTo = 1;
    this.camRTo = this.cam.aspect < 1 ? 1.75 : 1.5;
    this.camA = -0.75;
    this.sound.clunk(0.8);
    this.sound.bed("pad", 0.06, 3);
  }

  dispose() {
    if (this.dead) return;
    this.dead = true;
    this.run++;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    const c = this.renderer.domElement;
    c.removeEventListener("pointermove", this.move);
    c.removeEventListener("pointerdown", this.down);
    c.removeEventListener("pointerleave", this.out);
    this.scene3.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      }
    });
    this.floorTex.dispose();
    this.glow.dispose();
    this.renderer.dispose();
    c.remove();
  }
}

export async function load(el: HTMLElement, sound: Sound) {
  const j = await fetch("/lab/gaits.json").then((r) => r.json());
  const un = (s: string) => Float64Array.from(atob(s), (c) => c.charCodeAt(0) / 255);
  const map: GaitMap = { n: j.n, perf: Float64Array.from(j.perf), cell: Int32Array.from(j.cell), desc: un(j.desc), genes: un(j.genes) };
  return new BreakALegScene(el, sound, map);
}
