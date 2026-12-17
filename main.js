// A chain is a list of states; each state has a value (earned on every hit) and edges {target: probability}.
class Chain {
  states = [];
  add(value, edges) { this.states.push({ value, edges }); return this; }
  step(i) { let r = Math.random(); for (const [j, p] of Object.entries(this.states[i].edges)) if ((r -= p) < 0) return +j; return i; }
}
const chain = new Chain().add(1, { 0: 0.8, 1: 0.2 }).add(1, { 0: 1 });

const c = document.getElementById('c'), x = c.getContext('2d'), R = 30;
// States are spaced evenly on a circle, so the layout updates itself as states are added.
const pos = i => { const n = chain.states.length, a = Math.PI + 2 * Math.PI * i / n, r = n > 1 ? Math.min(c.width, c.height) / 3.5 : 0;
  return [c.width / 2 + r * Math.cos(a), c.height / 2 + r * Math.sin(a)]; };
// Point at u (0..1) along edge i -> j: a bent curve between states, or an outward loop for a self-edge.
function path(i, j, u) {
  const [ax, ay] = pos(i), [bx, by] = pos(j);
  if (i == j) { const dx = ax - c.width / 2, dy = ay - c.height / 2 || -1, d = Math.hypot(dx, dy), a = Math.atan2(-dy, -dx) + 0.6 + u * (2 * Math.PI - 1.2);
    return [ax + dx / d * R * 1.6 + R * Math.cos(a), ay + dy / d * R * 1.6 + R * Math.sin(a)]; }
  const mx = (ax + bx) / 2 + (by - ay) * 0.2, my = (ay + by) / 2 - (bx - ax) * 0.2, s = 1 - u;
  return [s * s * ax + 2 * s * u * mx + u * u * bx, s * s * ay + 2 * s * u * my + u * u * by];
}

let score = 0, from = 0, to = chain.step(0), t = 0, last = 0;
(function frame(now) {
  c.width = innerWidth; c.height = innerHeight;
  if ((t += (now - last) / 700) >= 1) { score += chain.states[to].value; from = to; to = chain.step(from); t = 0; }
  last = now;
  x.font = '16px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 3.5;
  chain.states.forEach((s, i) => Object.entries(s.edges).forEach(([j, p]) => {
    x.strokeStyle = x.fillStyle = '#777'; x.beginPath();
    for (let u = 0; u <= 1.001; u += 0.02) x.lineTo(...path(i, +j, u));
    x.stroke();
    const [px, py] = path(i, +j, 0.5), [qx, qy] = path(i, +j, 0.51), a = Math.atan2(qy - py, qx - px);
    x.save(); x.translate(px, py); x.rotate(a); x.beginPath(); x.moveTo(10, 0); x.lineTo(-7, -8); x.lineTo(-7, 8); x.fill(); x.restore();
    x.fillStyle = '#aaa'; x.fillText(p, px + Math.sin(a) * 19, py - Math.cos(a) * 19);
  }));
  chain.states.forEach((s, i) => {
    x.beginPath(); x.arc(...pos(i), R, 0, 7); x.fillStyle = '#3a3a3a'; x.fill();
    x.strokeStyle = i == from ? '#fff' : '#999'; x.stroke(); x.fillStyle = '#eee'; x.fillText(s.value, ...pos(i));
  });
  x.beginPath(); x.arc(...path(from, to, t), 6, 0, 7); x.fillStyle = '#f5c542'; x.fill();
  x.font = '32px sans-serif'; x.fillStyle = '#eee'; x.fillText(score, c.width / 2, 40);
  requestAnimationFrame(frame);
})(0);
