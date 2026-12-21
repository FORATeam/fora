// @vitest-environment node
import { expect, it } from 'vitest';

import { getQueryClient } from './queryclient';

it('creates a separate client for each server request', () => {
  expect(getQueryClient()).not.toBe(getQueryClient());
});
