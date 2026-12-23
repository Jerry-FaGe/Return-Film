import { current, history } from './history';
import { ease } from '../timeline';

// The rail and list are separate panes. Never crossfade them into Projects.
export const rebuildAt = 232;
export function layout(f: number) {
  const list = 252 * (1 - ease(f, rebuildAt, 250));
  const rail = 58 * (1 - ease(f, 260, 268));
  const integrated = ease(f, 261, 280);
  const projects = 272 * ease(f, 270, 298);
  const edge = list + rail + projects;
  // The content column gets the whole released gutter plus more line length.
  const extra = 310 - 38 * ease(f, 241, 297) - edge;
  return { list, rail, edge, projects, integrated, extra };
}

// The title, selection and all visible turns change on the very same frame.
export function switchAt(f: number) {
  const index = f < 54 ? 0 : current(f);
  return { index, item: history[index] };
}
