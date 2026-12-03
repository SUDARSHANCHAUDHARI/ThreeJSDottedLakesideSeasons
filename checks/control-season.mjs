// Control for season-check.mjs: the same check with the negative-time wrap removed (plain t % CYCLE, the easy
// mistake: ?t=-8 would then show summer instead of the winter at t = 16). It must fail.
import { check, pageSeasonCode } from './season-check.mjs';

const code = pageSeasonCode();
const broken = code.replace('((t % CYCLE) + CYCLE) % CYCLE', 't % CYCLE');
if (broken === code) {
  console.error('control could not find the wrap in seasonParams(); update control-season.mjs');
  process.exit(2);
}
check(broken);
console.log('control passed: season-check cannot tell a broken wrap');
