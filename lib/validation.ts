import { z } from 'zod';

export const STATES = ['todo', 'working', 'stuck', 'review', 'solved'] as const;
export type State = (typeof STATES)[number];

export const STATE_LABELS: Record<State, string> = {
  todo: 'To do',
  working: 'Working',
  stuck: 'Stuck',
  review: 'Review',
  solved: 'Solved',
};

const problemId = z.string().trim().min(3).max(64);

export const loginSchema = z.object({
  handle: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9._-]+$/i, 'letters, digits, dot, dash and underscore only'),
  pin: z.string().trim().regex(/^\d{4,8}$/, 'PIN is 4 to 8 digits'),
});

export const createProblemSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1)
    .max(4)
    .regex(/^[A-Za-z0-9]+$/, 'one to four letters or digits'),
  title: z.string().trim().max(120).optional().default(''),
});

export const setStateSchema = z.object({
  problemId,
  state: z.enum(STATES),
});

export const assignSchema = z.object({
  problemId,
  assigneeId: z.string().trim().max(64),
});

export const timerSchema = z.object({ problemId });

export const noteSchema = z.object({
  problemId,
  body: z.string().trim().min(1, 'write the note first').max(2000),
});

export const importListSchema = z.object({
  list: z.string().trim().min(1, 'paste the problem list first').max(4000),
});

/** One click on the board: the step a team usually takes next. */
export const NEXT_STATE: Record<State, State> = {
  todo: 'working',
  working: 'review',
  review: 'solved',
  solved: 'todo',
  stuck: 'working',
};
