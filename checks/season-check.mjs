// Known-answer check for the season timeline in ../index.html. It cuts CYCLE, ss() and seasonParams() out of the
// page itself, so it tests the code the page runs. Hand-worked answers (ss = smoothstep, t² (3 - 2t)):
// 1. t = 0: full summer. Leaves 1, every other weight 0, sunbeams 1.
// 2. t = 7: autumn colour 1, leaves still 1, falling leaves ss(6, 7.5, 7) = 20/27, sunbeams 0.55.
// 3. t = 15: deep winter. Winter, snow and snowfall 1, leaves 0, sunbeams 0.
// 4. t = 19.75: spring melt. Leaves 0.5, snow 1 - ss(18, 21) = 325/864, winter 1 - 0.784 = 0.216, sunbeams 0.784.
// 5. Season names switch at 4 (autumn), 10.5 (winter), 18.5 (spring) and 21 (summer).
// 6. The loop is 24 s, also for negative times (?t=-8 shows the same frame as t = 16), and it closes smoothly.
// Usage: node season-check.mjs            (checks the page)
//        control: node control-season.mjs (same check with the negative-time wrap removed; must fail)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const html = readFileSync(here('../index.html'), 'utf8');

export function pageSeasonCode() {
  const cut = (re, what) => {
    const m = html.match(re);
    assert.ok(m, `${what} not found in index.html`);
    return m[0];
  };
  return cut(/const CYCLE = [^\n]+\n/, 'CYCLE')
    + cut(/const ss = [^\n]+\n/, 'ss()')
    + cut(/function seasonParams\(t\) \{[\s\S]*?\n\}\n/, 'seasonParams()');
}

const WEIGHTS = ['autumn', 'leaf', 'snow', 'winter', 'fall', 'flakes', 'litter', 'beam'];
const near = (a, b, tol = 1e-12) => Math.abs(a - b) <= tol;

function expect(seasonParams, t, want) {
  const got = seasonParams(t);
  for (const [k, v] of Object.entries(want)) {
    if (typeof v === 'string') assert.equal(got[k], v, `t=${t}: ${k} is ${got[k]}, expected ${v}`);
    else assert.ok(near(got[k], v), `t=${t}: ${k} is ${got[k]}, expected ${v}`);
  }
}

export function check(code) {
  const { seasonParams, CYCLE } = new Function(`${code}; return { seasonParams, CYCLE };`)();
  assert.equal(CYCLE, 24, 'loop length changed');

  expect(seasonParams, 0, { name: 'summer', leaf: 1, autumn: 0, snow: 0, winter: 0, fall: 0, flakes: 0, litter: 0, beam: 1 });
  expect(seasonParams, 7, { name: 'autumn', autumn: 1, leaf: 1, fall: 20 / 27, litter: 0, snow: 0, beam: 0.55 });
  expect(seasonParams, 15, { name: 'winter', winter: 1, snow: 1, flakes: 1, leaf: 0, autumn: 0, fall: 0, litter: 0, beam: 0 });
  expect(seasonParams, 19.75, { name: 'spring', leaf: 0.5, snow: 325 / 864, autumn: 0, flakes: 0 });
  const spring = seasonParams(19.75);
  assert.ok(near(spring.winter, 0.216, 1e-12) && near(spring.beam, 0.784, 1e-12), `t=19.75: winter ${spring.winter}, beam ${spring.beam}`);

  for (const [t, name] of [[3.99, 'summer'], [4, 'autumn'], [10.49, 'autumn'], [10.5, 'winter'],
    [18.49, 'winter'], [18.5, 'spring'], [20.99, 'spring'], [21, 'summer'], [23.99, 'summer']]) {
    assert.equal(seasonParams(t).name, name, `t=${t}: season ${seasonParams(t).name}, expected ${name}`);
  }

  // Negative times (the ?t= URL parameter) wrap into the same loop.
  for (const t of [-8, -3, -24, -40.5]) {
    const a = seasonParams(t), b = seasonParams(t + 48);
    assert.equal(a.name, b.name, `t=${t}: season ${a.name}, but t=${t + 48} is ${b.name}`);
    for (const k of WEIGHTS) assert.ok(near(a[k], b[k], 1e-9), `t=${t}: ${k} ${a[k]} vs ${b[k]} one loop later`);
  }
  // Every weight stays in 0..1, and the end of the loop meets its start.
  for (let i = 0; i <= 2400; i++) {
    const s = seasonParams(i / 100);
    for (const k of WEIGHTS) assert.ok(s[k] >= 0 && s[k] <= 1, `t=${i / 100}: ${k} = ${s[k]} outside 0..1`);
  }
  const end = seasonParams(CYCLE - 1e-9), start = seasonParams(0);
  for (const k of WEIGHTS) assert.ok(near(end[k], start[k], 1e-6), `loop seam: ${k} jumps from ${end[k]} to ${start[k]}`);

  const f = (x) => x.toFixed(4);
  return `t=7 fall ${f(seasonParams(7).fall)} (20/27); t=19.75 snow ${f(spring.snow)} (325/864), winter ${f(spring.winter)}, beam ${f(spring.beam)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const summary = check(pageSeasonCode());
  console.log(summary);
  console.log('season names switch at 4, 10.5, 18.5, 21; t=-8 matches t=16; weights stay in 0..1; loop seam is smooth');
}
