import { isScreen, plan, type Plan, type Screen, type Task } from './workflows';

export type Pause = 'private' | 'unsupported' | 'missing' | 'ambiguous' | 'blocked' | 'manual';
export type Status = Plan | { kind: 'paused'; reason: Pause };
export const portalId = 'hanki-desk@1';

const sensitive = [
  '[data-mz-private]',
  'input[type="password" i]',
  'input[autocomplete~="one-time-code" i]',
  'input[autocomplete*="cc-" i]',
  'input[autocomplete~="current-password" i]',
  'input[autocomplete~="new-password" i]',
].join(',');

// The host mounts this adapter explicitly in the approved portal. Never read
// form values, text, URLs with queries, or arbitrary page content.
export type Resolver = (screen: Exclude<Screen, 'private'>) => Plan;
export function inspect(
  root: HTMLElement,
  task: Task | Resolver,
): { status: Status; control?: HTMLButtonElement } {
  const pause = (reason: Pause) => ({ status: { kind: 'paused' as const, reason } });
  if (!root.isConnected || root.dataset.mzPortal !== portalId) return pause('unsupported');
  const screen = root.dataset.mzScreen;
  if (!isScreen(screen)) return pause('unsupported');
  if (screen === 'private' || root.matches(sensitive) || root.querySelector(sensitive))
    return pause('private');
  const status = typeof task === 'function' ? task(screen) : plan(task, screen);
  if (status.kind === 'done') return { status };
  const matches = Array.from(root.querySelectorAll('[data-mz-id]')).filter(
    (node) => node.getAttribute('data-mz-id') === status.step.target,
  );
  if (!matches.length) return pause('missing');
  if (matches.length !== 1) return pause('ambiguous');
  const control = matches[0];
  if (
    !(control instanceof HTMLButtonElement) ||
    control.type !== 'button' ||
    control.matches(':disabled') ||
    control.closest('[hidden],[inert],[aria-hidden=true],[aria-disabled=true]') ||
    !control.getClientRects().length ||
    control.getBoundingClientRect().width <= 0 ||
    control.getBoundingClientRect().height <= 0 ||
    getComputedStyle(control).pointerEvents === 'none' ||
    getComputedStyle(control).visibility !== 'visible'
  )
    return pause('blocked');
  for (let node: HTMLElement | null = control; node; node = node.parentElement) {
    if (getComputedStyle(node).opacity === '0') return pause('blocked');
    if (node === root) break;
  }
  return { status, control };
}

// Pointer is presentation only. No automatic activation, typing or submission.
// A pause is latched. Fixing the DOM alone must not resume observation.
export function observe(
  root: HTMLElement,
  pointer: HTMLElement,
  task: Task | Resolver,
  publish: (s: Status) => void,
  coach: HTMLElement | null = null,
) {
  let previous: HTMLButtonElement | undefined;
  let previousStatus = '';
  let closed = false;
  const mutations = new MutationObserver(check);
  const size = new ResizeObserver(check);
  function unmark() {
    if (previous) {
      size.unobserve(previous);
      previous.removeAttribute('data-mz-focus');
      previous = undefined;
    }
    // The host may have cloned a marked control during a rerender.
    root.querySelectorAll('[data-mz-focus]').forEach((node) => node.removeAttribute('data-mz-focus'));
    pointer.hidden = true;
  }
  function disconnect() {
    closed = true;
    mutations.disconnect();
    size.disconnect();
    window.removeEventListener('scroll', check, true);
    window.removeEventListener('resize', check);
    unmark();
  }
  function check() {
    if (closed) return;
    const { status, control } = inspect(root, task);
    if (status.kind !== 'step') {
      disconnect();
      publish(status);
      return;
    }
    if (control !== previous) {
      unmark();
      if (control) {
        previous = control;
        size.observe(control);
        control.setAttribute('data-mz-focus', '');
        control.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      }
    }
    if (control) {
      const box = control.getBoundingClientRect();
      pointer.hidden = box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth;
      pointer.style.transform =
        'translate3d(' +
        Math.min(innerWidth - 32, box.right - 8) +
        'px,' +
        (box.top + box.height * 0.65) +
        'px,0)';
    }
    const key = JSON.stringify(status);
    if (key !== previousStatus) {
      previousStatus = key;
      publish(status);
    }
  }
  mutations.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: [
      'data-mz-portal',
      'data-mz-screen',
      'data-mz-id',
      'data-mz-private',
      'hidden',
      'inert',
      'disabled',
      'aria-disabled',
      'aria-hidden',
      'class',
      'style',
      'type',
      'autocomplete',
    ],
  });
  size.observe(root);
  if (coach) size.observe(coach);
  window.addEventListener('scroll', check, true);
  window.addEventListener('resize', check);
  check();
  return disconnect;
}
