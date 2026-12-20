import type { Copy } from './copy';
import type { State } from './validation';

/**
 * Change-log lines are written once and read by people who may not share a
 * language, so the row stores what happened, not the sentence: a small JSON
 * payload after a version prefix, rendered into whichever language is on
 * screen. Rows written before this change hold a plain sentence and are shown
 * as they are.
 */
const PREFIX = 'v1:';

export type EventParams = {
  label?: string;
  from?: string;
  to?: string;
  name?: string;
  duration?: string;
  imported?: boolean;
};

export function encodeEventDetail(params: EventParams): string {
  return PREFIX + JSON.stringify(params);
}

export function renderEventDetail(copy: Copy, action: string, detail: string): string {
  if (!detail.startsWith(PREFIX)) return detail;

  let params: EventParams;
  try {
    params = JSON.parse(detail.slice(PREFIX.length)) as EventParams;
  } catch {
    return detail;
  }

  const label = params.label ?? '';
  const state = (key?: string): string =>
    key && key in copy.states ? copy.states[key as State] : (key ?? '');

  switch (action) {
    case 'problem.create':
      return params.imported ? copy.log.detail.imported(label) : copy.log.detail.added(label);
    case 'problem.state':
      return copy.log.detail.state(label, state(params.from), state(params.to));
    case 'problem.assign':
      return copy.log.detail.assigned(label, params.name || copy.board.nobody);
    case 'timer.start':
      return copy.log.detail.timerStarted(label);
    case 'timer.stop':
      return copy.log.detail.timerPaused(label, params.duration ?? '');
    case 'note.add':
      return copy.log.detail.noteAdded(label);
    case 'board.reset':
      return copy.log.detail.demoReset();
    default:
      return detail;
  }
}
