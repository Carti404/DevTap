import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, NormalBlending, OrthographicCamera, Points, Scene, ShaderMaterial, WebGLRenderer,
} from 'three';
import { PARTICLE_FRAGMENT, PARTICLE_VERTEX } from './particleShaders';

export interface BurstSpec {
  count: number;
  colors: readonly string[];
  speed: number;
  size: number;
  gravity: number;
  life: number;
  /** Ángulo central y apertura en radianes (por defecto hacia arriba, abanico amplio). */
  angle?: number;
  spread?: number;
  glow?: boolean;
  /** Sin variación aleatoria de velocidad, vida ni tamaño (paquetes de red). */
  exact?: boolean;
}

const MAX = 600;

/**
 * Partículas planas (Flat 2.0: círculo sólido con contorno tinta) en un lienzo WebGL transparente.
 * Coordenadas en px CSS del contenedor. El bucle solo corre mientras hay partículas vivas.
 */
export class ParticleField {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(0, 1, 0, 1, -1, 1);
  private readonly geometry = new BufferGeometry();
  private readonly flat: Points;
  private readonly pos = new Float32Array(MAX * 3);
  private readonly col = new Float32Array(MAX * 3);
  private readonly size = new Float32Array(MAX);
  private readonly alpha = new Float32Array(MAX);
  private readonly vel = new Float32Array(MAX * 2);
  private readonly age = new Float32Array(MAX);
  private readonly ttl = new Float32Array(MAX);
  private readonly grav = new Float32Array(MAX);
  private next = 0;
  private alive = 0;
  private raf = 0;
  private last = 0;
  private readonly tmp = new Color();

  constructor(canvas: HTMLCanvasElement, private readonly random: () => number = Math.random) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    this.renderer.setClearColor(0x000000, 0);
    this.geometry.setAttribute('position', new BufferAttribute(this.pos, 3));
    this.geometry.setAttribute('aColor', new BufferAttribute(this.col, 3));
    this.geometry.setAttribute('size', new BufferAttribute(this.size, 1));
    this.geometry.setAttribute('alpha', new BufferAttribute(this.alpha, 1));
    const material = new ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms: { uPixelRatio: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: NormalBlending,
    });
    this.flat = new Points(this.geometry, material);
    this.flat.frustumCulled = false;
    this.scene.add(this.flat);
  }

  resize(width: number, height: number, dpr: number): void {
    const ratio = Math.min(dpr, 1.5);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    (this.flat.material as ShaderMaterial).uniforms.uPixelRatio.value = ratio;
    this.camera.right = width;
    this.camera.bottom = height;
    this.camera.updateProjectionMatrix();
  }

  burst(x: number, y: number, spec: BurstSpec): void {
    const angle = spec.angle ?? -Math.PI / 2;
    const spread = spec.spread ?? Math.PI * 1.4;
    for (let n = 0; n < spec.count; n += 1) {
      const i = this.next;
      this.next = (this.next + 1) % MAX;
      const jitter = (min: number, range: number) => (spec.exact ? 1 : min + this.random() * range);
      const a = angle + (spec.exact ? 0 : (this.random() - 0.5) * spread);
      const v = spec.speed * jitter(0.45, 0.75);
      this.pos.set([x, y, 0], i * 3);
      this.vel[i * 2] = Math.cos(a) * v;
      this.vel[i * 2 + 1] = Math.sin(a) * v;
      this.tmp.set(spec.colors[n % spec.colors.length]);
      this.col.set([this.tmp.r, this.tmp.g, this.tmp.b], i * 3);
      this.size[i] = spec.size * jitter(0.6, 0.7);
      this.alpha[i] = 1;
      this.age[i] = 0;
      this.ttl[i] = spec.life * jitter(0.7, 0.5);
      this.grav[i] = spec.gravity;
    }
    (this.flat.material as ShaderMaterial).blending = spec.glow ? AdditiveBlending : NormalBlending;
    this.start();
  }

  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.geometry.dispose();
    (this.flat.material as ShaderMaterial).dispose();
    this.renderer.dispose();
  }

  private start(): void {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private readonly frame = (now: number): void => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.step(dt);
    this.markDirty();
    this.renderer.render(this.scene, this.camera);
    this.raf = this.alive > 0 ? requestAnimationFrame(this.frame) : 0;
  };

  private step(dt: number): void {
    let alive = 0;
    for (let i = 0; i < MAX; i += 1) {
      if (this.age[i] >= this.ttl[i]) {
        this.alpha[i] = 0;
        continue;
      }
      this.age[i] += dt;
      this.vel[i * 2] *= 0.985;
      this.vel[i * 2 + 1] = this.vel[i * 2 + 1] * 0.985 + this.grav[i] * dt;
      this.pos[i * 3] += this.vel[i * 2] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 2 + 1] * dt;
      const k = this.age[i] / this.ttl[i];
      this.alpha[i] = k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2;
      alive += 1;
    }
    this.alive = alive;
  }

  private markDirty(): void {
    for (const name of ['position', 'aColor', 'size', 'alpha']) this.geometry.getAttribute(name).needsUpdate = true;
  }
}
