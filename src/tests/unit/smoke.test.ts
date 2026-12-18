import { describe, expect, it } from 'vitest';
import * as core from '../../core/index';

describe('infrastructure smoke', () => {
  it('imports core in a node environment without DOM', () => {
    expect(typeof (globalThis as { document?: unknown }).document).toBe('undefined');
    expect(core).toBeDefined();
  });
});
