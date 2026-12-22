import { z } from 'zod';

z.config({
  // The forms show "Required" for empty fields; Zod 4 would say "Invalid input: expected string, received undefined".
  customError: (issue) => (issue.input === undefined ? 'Required' : undefined),
  // Zod 4 probes for `new Function` to compile parsers, which the Content Security Policy reports as unsafe-eval.
  jitless: true,
});

export { z };
