import { z } from 'zod';

// The forms show "Required" for empty fields; Zod 4 would say "Invalid input: expected string, received undefined".
z.config({ customError: (issue) => (issue.input === undefined ? 'Required' : undefined) });

export { z };
