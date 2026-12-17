// A chain is a list of states; each state has a value (earned on every hit) and edges {target: probability}.
class Chain {
  states = [];
  add(value, edges) { this.states.push({ value, edges }); return this; }
  step(i) { let r = Math.random(); for (const [j, p] of Object.entries(this.states[i].edges)) if ((r -= p) < 0) return +j; return i; }
}
// States 0..N in a line. At state n: forward = a - s*n, back = b*n, stay = the rest. Reaching N wins.
const N = 10;
let a = 0.4, s = 0.04, b = 0.03, ms = 700, chain;
function build() {
  chain = new Chain();
  for (let n = 0; n <= N; n++) {
    const f = n < N ? Math.max(0, Math.min(1, a - s * n)) : 0, k = n < N ? Math.min(b * n, 1 - f) : 0, e = { [n]: 1 - f - k };
    if (f > 0) e[n + 1] = f; if (k > 0) e[n - 1] = k;
    chain.add(n, e);
  }
}
build();

// Upgrades: [name, effect, apply]; cost grows with each level bought.
const ups = [['Boost', 'forward +0.05', () => a += 0.05], ['Grip', 'back ×0.8', () => b *= 0.8],
  ['Stamina', 'falloff ×0.8', () => s *= 0.8], ['Speed', 'steps ×1.25', () => ms /= 1.25]];
const cost = u => Math.round(20 * 1.8 ** u.lvl);
ups.forEach(u => { u.lvl = 0; u.btn = document.getElementById('u').appendChild(document.createElement('button'));
  u.btn.onclick = () => { if (score >= cost(u)) { score -= cost(u); u[2](); u.lvl++; build(); } }; });

const c = document.getElementById('c'), x = c.getContext('2d');
let R = 30;
const pos = i => [c.width * (i + 1) / (chain.states.length + 1), c.height / 2];
// Point at u (0..1) along edge i -> j: a bent curve between states, or a loop above the state for a self-edge.
function path(i, j, u) {
  const [ax, ay] = pos(i), [bx, by] = pos(j);
  if (i == j) { const t = Math.PI / 2 + 0.6 + u * (2 * Math.PI - 1.2); return [ax + R * Math.cos(t), ay - R * 1.6 + R * Math.sin(t)]; }
  const mx = (ax + bx) / 2 + (by - ay) * 0.3, my = (ay + by) / 2 - (bx - ax) * 0.3, v = 1 - u;
  return [v * v * ax + 2 * v * u * mx + u * u * bx, v * v * ay + 2 * v * u * my + u * u * by];
}

let score = 0, from = 0, to = chain.step(0), t = 0, last = 0;
(function frame(now) {
  c.width = innerWidth; c.height = innerHeight; R = Math.min(30, c.width / (N + 2) / 4);
  if (from < N && (t += (now - last) / ms) >= 1) { score += chain.states[to].value; from = to; to = chain.step(from); t = 0; }
  last = now;
  x.font = '14px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 3.5;
  chain.states.forEach((st, i) => Object.entries(st.edges).forEach(([j, p]) => {
    x.strokeStyle = x.fillStyle = '#777'; x.beginPath();
    for (let u = 0; u <= 1.001; u += 0.02) x.lineTo(...path(i, +j, u));
    x.stroke();
    const [px, py] = path(i, +j, 0.5), [qx, qy] = path(i, +j, 0.51), d = Math.atan2(qy - py, qx - px);
    x.save(); x.translate(px, py); x.rotate(d); x.beginPath(); x.moveTo(10, 0); x.lineTo(-7, -8); x.lineTo(-7, 8); x.fill(); x.restore();
    x.fillStyle = '#aaa'; x.fillText(Math.round(p * 100) / 100, px + Math.sin(d) * 19, py - Math.cos(d) * 19);
  }));
  chain.states.forEach((st, i) => {
    x.beginPath(); x.arc(...pos(i), R, 0, 7); x.fillStyle = '#3a3a3a'; x.fill();
    x.strokeStyle = i == from ? '#fff' : '#999'; x.stroke(); x.fillStyle = '#eee'; x.fillText(st.value, ...pos(i));
  });
  if (from < N) { x.beginPath(); x.arc(...path(from, to, t), 6, 0, 7); x.fillStyle = '#f5c542'; x.fill(); }
  x.font = '32px sans-serif'; x.fillStyle = '#eee'; x.fillText(from < N ? score : 'You win!', c.width / 2, 40);
  ups.forEach(u => { u.btn.textContent = `${u[0]}: ${u[1]} (${cost(u)})`; u.btn.disabled = score < cost(u); });
  requestAnimationFrame(frame);
})(0);
