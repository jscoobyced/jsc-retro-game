import { describe, expect, it } from 'vitest';

import { appTitle } from '../src/config.js';

describe('scaffold', () => {
  it('exposes the app title', () => {
    expect(appTitle).toBe('app');
  });
});
