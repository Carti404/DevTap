/** Partícula cuadrada con contorno tinta #14171D: confeti acorde a la dirección pixel art. */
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
    if (vAlpha <= 0.0) discard;
    vec2 edge = abs(gl_PointCoord - vec2(0.5));
    float border = max(edge.x, edge.y);
    vec3 ink = vec3(0.078, 0.090, 0.114);
    vec3 c = border > 0.38 ? ink : vColor;
    gl_FragColor = vec4(c, vAlpha);
  }
`;
