/** Punto redondo plano con contorno tinta #14171D (Flat 2.0, sin degradados). */
export const PARTICLE_VERTEX = /* glsl */ `
  attribute vec3 aColor;
  attribute float size;
  attribute float alpha;
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uPixelRatio;
  void main() {
    vColor = aColor;
    vAlpha = alpha;
    gl_PointSize = size * uPixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const PARTICLE_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5 || vAlpha <= 0.0) discard;
    vec3 ink = vec3(0.078, 0.090, 0.114);
    vec3 c = d > 0.36 ? ink : vColor;
    gl_FragColor = vec4(c, vAlpha);
  }
`;
