import { describe, it, expect } from 'vitest';

import { healthCheck } from '../src/index';

describe('healthCheck', () => {
  it('healthCheck returns ok', () => {
    expect(healthCheck()).toBe('ok');
  });
});
