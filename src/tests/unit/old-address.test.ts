import { describe, expect, it } from 'vitest';
import { HOME, atOldAddress } from '../../platform/web/online-config';

describe('the game moved to a new address', () => {
  it('tells only the visitors of the old one', () => {
    expect(atOldAddress('socrateskratos3-dotcom.github.io')).toBe(true);
    for (const host of [new URL(HOME).hostname, 'localhost', 'github.io.example.com']) expect(atOldAddress(host)).toBe(false);
  });
});
