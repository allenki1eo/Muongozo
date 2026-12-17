import { inspect, portalId } from '../live/observer';
import { isScreen, type Screen } from '../live/workflows';
import { transition, type Frame } from './model';

// Scope capture to the sandbox. Only retain a click when the expected
// destination appears. Never subscribe to key or input events.
export function record(
  root: HTMLElement,
  start: Screen,
  append: (frame: Frame) => void,
  halt: () => void,
) {
  let page = start;
  let pending: Frame | undefined;
  let closed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const observer = new MutationObserver(check);
  function valid() {
    const screen = root.dataset.mzScreen;
    return (
      root.isConnected &&
      root.dataset.mzPortal === portalId &&
      isScreen(screen) &&
      screen !== 'private' &&
      inspect(root, () => ({ kind: 'done', result: { sw: '', en: '' } })).status.kind === 'done'
    );
  }
  function check() {
    if (closed) return;
    if (!valid()) return stop();
    const view = root.dataset.mzScreen;
    if (view === page) return;
    if (!pending || view !== pending.to) return stop();
    const frame = pending;
    pending = undefined;
    clearTimeout(timer);
    page = frame.to;
    append(frame);
  }
  function capture(e: MouseEvent) {
    if (!valid() || pending || page === 'private' || root.dataset.mzScreen !== page) return stop();
    const btn = e.target instanceof Element ? e.target.closest('button') : null;
    if (!btn) return;
    const edge = transition(page, btn.dataset.mzId || '');
    if (!edge) return stop();
    const frame = edge.frame;
    const { control } = inspect(root, () => ({
      kind: 'step',
      step: { target: frame.action, position: 1, text: frame.text, why: frame.why },
      total: 1,
      recover: false,
    }));
    if (control !== btn) return stop();
    pending = frame;
    timer = setTimeout(stop, 2000);
  }
  function disconnect() {
    closed = true;
    observer.disconnect();
    clearTimeout(timer);
    root.removeEventListener('click', capture, true);
  }
  function stop() {
    if (!closed) {
      disconnect();
      halt();
    }
  }
  root.addEventListener('click', capture, true);
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-mz-screen', 'data-mz-portal', 'data-mz-private', 'autocomplete', 'type'],
  });
  check();
  return disconnect;
}
