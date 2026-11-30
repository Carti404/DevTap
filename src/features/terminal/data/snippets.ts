/** Código que «escribe» cada tap. Las primeras líneas reproducen la terminal del manual v1.2. */
export const INTRO_LINES: readonly string[] = [
  "console.log('Hola')",
  'if (10 >= 20) {',
  '  return true;',
  '}',
  'for (i = 1; i > 10; i++)',
  '  var hi = 0;',
  "devtap.device('tap', 10)",
];

export const SCRIPT: readonly string[] = [
  "const cafe = brew('fuerte');",
  'function deploy(app) {',
  '  return app.build().ship();',
  '}',
  "git.commit('fix: bug chiquito');",
  'let uptime = 100;',
  'while (uptime > 99) uptime--;',
  "server.warmup('prod');",
  'if (bug) patch(bug);',
  'const combo = taps * 2;',
  "await fetch('/api/monedas');",
  'for (const n of nodos) ping(n);',
  "docker.up('-d');",
  'return { xp: 10, btc: 0 };',
  "devtap.device('tap', 99)",
  'export default DevTap;',
];
