import { BufferAttribute, BufferGeometry, Color, OrthographicCamera, Points, Scene, ShaderMaterial, WebGLRenderer } from 'three';

const VERTEX = /* glsl */ `
  attribute vec3 aColor;
  attribute float size;
  attribute float spin;
  varying vec3 vColor;
  varying float vSpin;
  uniform float uPixelRatio;
  void main() {
    vColor = aColor;
    vSpin = spin;
    gl_PointSize = size * uPixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Cuadrito girado y plano, con opacidad baja (partículas dispersas de Colorma). */
const FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vSpin;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float c = cos(vSpin), s = sin(vSpin);
    p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    if (max(abs(p.x), abs(p.y)) > 0.34) discard;
    gl_FragColor = vec4(vColor, 0.55);
  }
`;

/** Cuadritos que flotan lentamente hacia arriba y reaparecen abajo. Bucle continuo, pausable. */
export class SquareDrift {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(0, 1, 0, 1, -1, 1);
  private readonly geometry = new BufferGeometry();
  private readonly pos: Float32Array;
  private readonly spin: Float32Array;
  private readonly speed: Float32Array;
  private width = 1;
  private height = 1;
  private raf = 0;
  private last = 0;

  constructor(canvas: HTMLCanvasElement, colors: readonly string[], private readonly count = 46) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    this.renderer.setClearColor(0x000000, 0);
    this.pos = new Float32Array(count * 3);
    this.spin = new Float32Array(count);
    this.speed = new Float32Array(count);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const tmp = new Color();
    for (let i = 0; i < count; i += 1) {
      tmp.set(colors[i % colors.length]);
      col.set([tmp.r, tmp.g, tmp.b], i * 3);
      size[i] = 6 + Math.random() * 12;
      this.spin[i] = Math.random() * Math.PI;
      this.speed[i] = 6 + Math.random() * 14;
    }
    this.geometry.setAttribute('position', new BufferAttribute(this.pos, 3));
    this.geometry.setAttribute('aColor', new BufferAttribute(col, 3));
    this.geometry.setAttribute('size', new BufferAttribute(size, 1));
    this.geometry.setAttribute('spin', new BufferAttribute(this.spin, 1));
    const material = new ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, uniforms: { uPixelRatio: { value: 1 } },
    });
    const points = new Points(this.geometry, material);
    points.frustumCulled = false;
    this.scene.add(points);
  }

  resize(width: number, height: number, dpr: number): void {
    const ratio = Math.min(dpr, 1.5);
    const first = this.width === 1;
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    (this.scene.children[0] as Points<BufferGeometry, ShaderMaterial>).material.uniforms.uPixelRatio.value = ratio;
    this.camera.right = width;
    this.camera.bottom = height;
    this.camera.updateProjectionMatrix();
    if (first) for (let i = 0; i < this.count; i += 1) this.pos.set([Math.random() * width, Math.random() * height, 0], i * 3);
  }

  start(): void {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  dispose(): void {
    this.stop();
    this.geometry.dispose();
    this.renderer.dispose();
  }

  private readonly frame = (now: number): void => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    for (let i = 0; i < this.count; i += 1) {
      this.pos[i * 3 + 1] -= this.speed[i] * dt;
      this.pos[i * 3] += Math.sin(now / 1400 + i) * 4 * dt;
      this.spin[i] += dt * 0.4;
      if (this.pos[i * 3 + 1] < -12) {
        this.pos[i * 3 + 1] = this.height + 12;
        this.pos[i * 3] = Math.random() * this.width;
      }
    }
    this.geometry.getAttribute('position').needsUpdate = true;
    this.geometry.getAttribute('spin').needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.frame);
  };
}
