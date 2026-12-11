// D-1103 point 1414 (the designer: "-1 attribute per HALF star. so at 5* ihnjury its -10") and point 1415 ("the victory scren, if someone
// got injured, should tell what the injury does"): an injury's cost, and its words on the week report.
import { describe, expect, it } from 'vitest';
import { P, injuryFee, injuryTenths } from '../src/engine';
import { injuryEffect } from '../src/engine/roster/injury';

describe('D-1103 points 1414-1415: an injury costs −1 attribute a half star, and says so', () => {
  it('−1 a half star: 1★ −2, 3½★ −7, 5★ −10', () => {
    expect(P.roster.injuryAttrTenths).toBe(-20);
    expect([1, 3.5, 5].map(star => injuryTenths({ star }) / 10)).toEqual([-2, -7, -10]);
  });
  it('its effect in words: the attribute, the loss, the treatment', () => {
    expect(injuryEffect({ star: 2, attr: 'STR' })).toBe(`STR −4 until healed (treatment ${injuryFee(2)} gold)`);
  });
});
