/* Muongozo web connector v1. Self-host this file alongside the approved app. */
(() => {
  'use strict';
  const reusable = new WeakSet();
  function mount({ root, slot, app, id, server }, local) {
    if (
      !(root instanceof HTMLElement) ||
      !(slot instanceof HTMLElement) ||
      root.contains(slot) ||
      slot.contains(root) ||
      (slot.shadowRoot && !reusable.has(slot.shadowRoot)) ||
      root.dataset.mzApp !== app ||
      !app
    )
      throw Error('Check the app version and the separate guide slot.');
    if (!local) {
      const url = new URL(server);
      if (
        url.origin !== server ||
        (url.protocol !== 'https:' &&
          !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) ||
        !id
      )
        throw Error('Check the Muongozo server and connector ID.');
    }
    const box = slot.shadowRoot ?? slot.attachShadow({ mode: 'open' });
    reusable.delete(box);
    const style = document.createElement('style');
    style.textContent =
      ':host{display:block;min-width:0}*{box-sizing:border-box}section{background:#fff;border:1px solid #d9e1ea;border-top:4px solid var(--brand,#5037bc);padding:18px;font:15px/1.45 system-ui;color:#18233b;overflow-wrap:anywhere}header,footer{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}header{color:var(--brand,#5037bc);font-size:14px}p{margin:12px 0}strong{display:block;font-size:18px;margin:12px 0}small{display:block;color:#506070;margin:8px 0}button,input{font:inherit;font-size:14px;padding:9px;min-height:42px;border:1px solid #d9e1ea;color:#24324d;background:white}button{cursor:pointer;font-weight:600}button.primary{background:var(--brand,#5037bc);color:white;border-color:transparent}button:hover{box-shadow:0 0 0 2px var(--brand,#5037bc)}input{width:100%;font-size:16px;margin-bottom:9px}progress{width:100%;accent-color:var(--brand,#5037bc)}button:focus-visible,input:focus-visible{outline:3px solid #d37b22}';
    const panel = document.createElement('section');
    panel.setAttribute('aria-label', 'Muongozo');
    box.append(style, panel);
    const ring = document.createElement('div');
    ring.setAttribute('aria-hidden', 'true');
    ring.style.cssText =
      'position:fixed;box-sizing:border-box;pointer-events:none;border:3px solid #6744da;box-shadow:0 0 0 3px #eee9ff;z-index:2147483000;display:none';
    document.body.appendChild(ring);
    let lang = 'sw',
      guide,
      token,
      brand,
      stage = 'idle',
      index = 0,
      why = false,
      ticket = false,
      mark = null,
      timer,
      disposed = false,
      epoch = 0;
    let queue = Promise.resolve();
    const tr = (sw, en) => (lang === 'sw' ? sw : en);
    const current = () => guide.steps[index];
    const privateSelector =
      '[data-mz-private],input[type=password i],input[autocomplete*="one-time-code" i],input[autocomplete*="password" i],input[autocomplete*="cc-" i]';
    function safe() {
      return (
        root.isConnected &&
        slot.isConnected &&
        root.dataset.mzApp === app &&
        !root.closest('[data-mz-private]') &&
        !root.querySelector(privateSelector)
      );
    }
    function locate() {
      if (!safe() || root.dataset.mzScreen !== current().screen) return null;
      const matches = [...root.querySelectorAll('[data-mz-control]')].filter(
        (n) => n.dataset.mzControl === current().target,
      );
      const button = matches[0];
      if (
        matches.length !== 1 ||
        !(button instanceof HTMLButtonElement) ||
        button.type !== 'button' ||
        button.matches(':disabled') ||
        button.closest('[hidden],[inert],[aria-disabled=true],[aria-hidden=true]')
      )
        return null;
      const rect = button.getBoundingClientRect();
      if (
        !rect.width ||
        !rect.height ||
        getComputedStyle(button).pointerEvents === 'none' ||
        getComputedStyle(button).visibility !== 'visible'
      )
        return null;
      for (let n = button; n; n = n.parentElement) if (getComputedStyle(n).opacity === '0') return null;
      return button;
    }
    function position() {
      if (!mark) return;
      if (!safe() || !root.contains(mark)) return pause();
      const r = mark.getBoundingClientRect();
      Object.assign(ring.style, {
        display: r.bottom <= 0 || r.top >= innerHeight ? 'none' : 'block',
        left: r.x - 5 + 'px',
        top: r.y - 5 + 'px',
        width: r.width + 10 + 'px',
        height: r.height + 10 + 'px',
      });
    }
    const resize = new ResizeObserver(position);
    const layout = new ResizeObserver(() => {
      if (mark) position();
    });
    layout.observe(slot);
    layout.observe(root);
    function unmark() {
      mark = null;
      resize.disconnect();
      ring.style.display = 'none';
    }
    function node(tag, text, parent = panel) {
      const el = document.createElement(tag);
      el.textContent = text;
      parent.appendChild(el);
      return el;
    }
    function button(parent, text, click, primary = false) {
      const el = node('button', text, parent);
      el.type = 'button';
      el.onclick = click;
      if (primary) el.className = 'primary';
      return el;
    }
    async function post(data) {
      const res = await fetch(server + '/bridge', {
        method: 'POST',
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, app, ...data }),
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw Error('Disconnected');
      return res.json();
    }
    function end(next = 'idle') {
      epoch++;
      clearTimeout(timer);
      unmark();
      guide = token = brand = undefined;
      index = 0;
      why = ticket = false;
      stage = next;
      if (!disposed) draw();
    }
    function exit() {
      if (token) post({ action: 'end', token, step: index }).catch(() => {});
      end();
    }
    async function start(code) {
      if (!safe()) return end('private');
      const turn = ++epoch;
      stage = 'loading';
      draw();
      try {
        const data = local ? { guide: local } : await post({ action: 'connect', token: code });
        if (turn !== epoch || disposed) return;
        guide = data.guide;
        token = data.token;
        brand = data.brand;
        stage = 'active';
        check();
        draw();
      } catch {
        if (turn === epoch) end('error');
      }
    }
    function event(action, extra = {}, done = () => {}) {
      const turn = epoch;
      const data = { action, step: index, token, ...extra };
      queue = queue
        .then(async () => {
          if (turn !== epoch || disposed) return;
          if (!local) await post(data);
          if (turn === epoch && !disposed) done();
        })
        .catch(() => {
          if (turn === epoch) end('error');
        });
    }
    function pause() {
      if (stage === 'sync') return;
      clearTimeout(timer);
      unmark();
      stage = 'paused';
      draw();
    }
    function check() {
      if (disposed) return;
      if (!safe()) {
        if (stage === 'loading') return end('private');
        if (stage === 'idle' || stage === 'error' || stage === 'done') return end('private');
        if (stage === 'active' || stage === 'pending') pause();
        return;
      }
      if (stage === 'pending') {
        const to = guide.steps[index + 1]?.screen ?? guide.finish;
        if (root.dataset.mzScreen === current().screen) return;
        if (root.dataset.mzScreen !== to) return pause();
        clearTimeout(timer);
        stage = 'sync';
        draw();
        event('advance', { target: current().target, to }, () => {
          index++;
          why = ticket = false;
          if (index === guide.steps.length) {
            stage = safe() ? 'done' : 'private';
            token = undefined;
          } else {
            stage = 'active';
            check();
          }
          draw();
        });
      } else if (stage === 'active') {
        const found = locate();
        if (!found) return pause();
        if (mark !== found) {
          unmark();
          mark = found;
          resize.observe(mark);
          mark.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
        position();
      }
    }
    function action(e) {
      if (stage !== 'active' || !mark || !(e.target instanceof Element)) return;
      const hit = e.target.closest('button');
      if (!hit) return;
      if (hit !== mark || hit !== locate()) return pause();
      stage = 'pending';
      unmark();
      draw();
      timer = setTimeout(pause, 6000);
    }
    function draw() {
      panel.replaceChildren();
      panel.lang = lang;
      panel.dataset.stage = stage;
      panel.style.setProperty('--brand', brand?.color ?? '#5037bc');
      const head = node('header', '', panel);
      node('b', brand?.name || 'Muongozo · Hanki', head);
      button(head, tr('English', 'Kiswahili'), () => {
        lang = lang === 'sw' ? 'en' : 'sw';
        draw();
      });
      const title = (text) => {
        const el = node('strong', text);
        el.setAttribute('role', 'status');
      };
      if (stage === 'private') {
        title(tr('Mwongozo umesimama.', 'Guide paused.'));
        button(panel, tr('Kagua tena', 'Check again'), () => {
          if (safe()) end();
        });
        return;
      }
      if (stage === 'idle' || stage === 'error') {
        if (stage === 'error')
          title(
            tr(
              'Imeshindikana kuunganisha. Pata msimbo mpya.',
              'Connection lost. Get a new pairing code.',
            ),
          );
        if (local) {
          title(tr('Niongoze', 'Guide me'));
          node(
            'p',
            tr('Jaribu mwongozo bila kuunganisha akaunti.', 'Try a guide without linking an account.'),
          );
          button(panel, tr('Anza mazoezi', 'Start practice'), () => start(), true);
        } else {
          title(tr('Unganisha Muongozo', 'Connect Muongozo'));
          node(
            'p',
            tr(
              'Weka msimbo wa dakika tano kutoka Muongozo. Hatua na maombi ya msaada yataonekana kwa wakufunzi wako.',
              'Use a five-minute code from Muongozo. Your trainers can see your progress and help requests.',
            ),
          );
          const input = node('input', '');
          input.autocomplete = 'off';
          input.spellcheck = false;
          input.maxLength = 64;
          input.placeholder = tr('Msimbo wa kuunganisha', 'Pairing code');
          input.setAttribute('aria-label', input.placeholder);
          const submit = () => {
            const code = input.value.trim();
            input.value = '';
            if (/^[\w-]{22}$/.test(code)) start(code);
            else end('error');
          };
          input.onkeydown = (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            }
          };
          button(panel, tr('Unganisha', 'Connect'), submit, true);
        }
        return;
      }
      if (stage === 'done') {
        title(tr('Umefanikiwa!', 'Task complete!'));
        node('p', guide.name);
        button(panel, tr('Funga', 'Close'), exit);
        return;
      }
      if (stage === 'loading' || stage === 'pending' || stage === 'sync') {
        title(tr('Subiri kidogo…', 'One moment…'));
        return;
      }
      if (stage === 'paused') {
        title(tr('Mwongozo umesimama', 'Guide paused'));
        node(
          'p',
          tr(
            'Rudi kwenye hatua salama ya mwisho kisha uendelee.',
            'Return to the last supported step before resuming.',
          ),
        );
        const foot = node('footer', '');
        button(
          foot,
          tr('Endelea', 'Resume'),
          () => {
            stage = 'active';
            check();
            draw();
          },
          true,
        );
        button(foot, tr('Toka', 'Exit'), exit);
        return;
      }
      const s = current();
      node(
        'small',
        guide.name + ' · ' + tr('Hatua', 'Step') + ' ' + (index + 1) + ' / ' + guide.steps.length,
      );
      const progress = node('progress', '');
      progress.max = guide.steps.length;
      progress.value = index + 1;
      title(s[lang]);
      if (why) node('p', lang === 'sw' ? s.whySw : s.whyEn);
      const foot = node('footer', '');
      button(
        foot,
        tr('Nionyeshe', 'Show me'),
        () => {
          check();
          if (mark) {
            mark.scrollIntoView({ block: 'center' });
            mark.focus({ preventScroll: true });
          }
        },
        true,
      );
      button(foot, why ? tr('Ficha', 'Hide') : tr('Kwa nini?', 'Why?'), () => {
        why = !why;
        if (why) event('hint');
        draw();
      });
      button(foot, tr('Sitisha', 'Pause'), pause);
      if (!local) {
        if (ticket) node('small', tr('Ombi limepokelewa.', 'Help request received.'));
        else
          button(panel, tr('Omba msaada wa mkufunzi', 'Request trainer help'), () =>
            event('help', {}, () => {
              ticket = true;
              draw();
            }),
          );
      } else
        node('small', tr('Mazoezi pekee · Hakuna data inayotumwa', 'Offline practice · No data sent'));
    }
    function escape(e) {
      if (e.key === 'Escape' && ['active', 'pending'].includes(stage)) pause();
    }
    const changes = new MutationObserver(check);
    changes.observe(root, {
      attributes: true,
      subtree: true,
      childList: true,
      attributeFilter: [
        'data-mz-app',
        'data-mz-screen',
        'data-mz-private',
        'data-mz-control',
        'type',
        'autocomplete',
        'hidden',
        'inert',
        'aria-disabled',
        'aria-hidden',
        'disabled',
        'style',
        'class',
      ],
    });
    root.addEventListener('click', action, true);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    document.addEventListener('keydown', escape);
    draw();
    check();
    return {
      destroy() {
        if (disposed) return;
        reusable.add(box);
        disposed = true;
        changes.disconnect();
        layout.disconnect();
        exit();
        ring.remove();
        box.replaceChildren();
        root.removeEventListener('click', action, true);
        window.removeEventListener('resize', position);
        window.removeEventListener('scroll', position, true);
        document.removeEventListener('keydown', escape);
      },
    };
  }
  window.Muongozo = {
    mount: (options) => mount(options),
    practice: (options) => mount(options, options.guide),
  };
})();
