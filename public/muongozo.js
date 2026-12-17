/* Muongozo web connector v1. Self-host this file alongside the approved app. */
(() => {
  'use strict';
  const reusable = new WeakSet();
  function mount({ root, slot, app, id, server, resetPractice }, local) {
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
    style.textContent +=
      'footer{margin:12px 0}form{display:flex;gap:6px;margin-top:12px}form input{min-width:0;margin:0}label{display:block;color:#516077;font-size:13px}textarea{display:block;width:100%;margin:4px 0 10px;font:15px/1.45 system-ui;padding:6px;border:1px solid #c3cfdf;resize:vertical}section[data-stage=recording]{border-top-color:#bf3831}.record{background:#edf7f3;padding:8px;margin:6px 0;color:#005d52;font-size:14px}button{margin:2px 0}:host{--brand:#5037bc}';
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
    function locate(target = current().target, screen = current().screen) {
      if (!safe() || root.dataset.mzScreen !== screen) return null;
      const matches = [...root.querySelectorAll('[data-mz-control]')].filter(
        (n) => n.dataset.mzControl === target,
      );
      const button = matches[0];
      if (
        matches.length !== 1 ||
        !(button instanceof HTMLButtonElement) ||
        button.type !== 'button' ||
        (stage !== 'recording' &&
          button.hasAttribute('data-mz-next') &&
          button.dataset.mzNext !== (guide.steps[index + 1]?.screen ?? guide.finish)) ||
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
    // Demonstrations retain only the explicit IDs on the host contract.
    let edges = [],
      pendingEdge,
      teacherScreen,
      driftTimer,
      answer = '',
      previewGuide;
    const validId = (value) =>
      typeof value === 'string' &&
      /^[a-z][a-z0-9-]{0,39}$/.test(value) &&
      !/(^|-)(private|payment|password|otp|pin|submit|delete|approve|pay|transfer|login)(-|$)/.test(
        value,
      );
    function stopTeaching() {
      clearTimeout(timer);
      pendingEdge = undefined;
      stage = 'interrupted';
      draw();
    }
    function beginTeaching() {
      if (!safe() || !validId(root.dataset.mzScreen)) return stopTeaching();
      if (teacherScreen && teacherScreen !== root.dataset.mzScreen) return stopTeaching();
      teacherScreen = root.dataset.mzScreen;
      stage = 'recording';
      draw();
    }
    function teachClick(e) {
      if (!(e.target instanceof Element)) return;
      const hit = e.target.closest('button');
      if (!hit) return;
      const target = hit.dataset.mzControl;
      if (
        !safe() ||
        pendingEdge ||
        !validId(target) ||
        root.dataset.mzScreen !== teacherScreen ||
        locate(target, teacherScreen) !== hit
      )
        return stopTeaching();
      pendingEdge = { screen: teacherScreen, target, expected: hit.dataset.mzNext };
      timer = setTimeout(stopTeaching, 6000);
    }
    function confirmChange() {
      if (!safe()) return stopTeaching();
      const to = root.dataset.mzScreen;
      if (to === teacherScreen) return;
      if (
        !pendingEdge ||
        !validId(to) ||
        edges.some((e) => e.screen === to) ||
        (pendingEdge.expected && pendingEdge.expected !== to)
      )
        return stopTeaching();
      const { screen, target } = pendingEdge;
      edges.push({ screen, target, to });
      teacherScreen = to;
      pendingEdge = undefined;
      clearTimeout(timer);
      if (edges.length === 12) stage = 'review';
      draw();
    }
    async function deliver() {
      if (!safe() || !edges.length || pendingEdge) return stopTeaching();
      if (local) {
        previewGuide = {
          name: local.name,
          finish: edges.at(-1).to,
          steps: edges.map(({ screen, target, to }) => {
            const approved = local.steps.find(
              (s, i) =>
                s.screen === screen &&
                s.target === target &&
                (local.steps[i + 1]?.screen ?? local.finish) === to,
            );
            return approved
              ? { ...approved }
              : {
                  screen,
                  target,
                  sw: 'Chagua ' + target,
                  en: 'Choose ' + target,
                  whySw: 'Fungua hatua inayofuata.',
                  whyEn: 'Open the next step.',
                };
          }),
        };
        stage = 'editing';
        draw();
        return;
      }
      const turn = ++epoch;
      stage = 'sync';
      draw();
      try {
        await post({ action: 'record', token, edges });
        if (turn !== epoch || disposed) return;
        token = undefined;
        stage = 'sent';
        draw();
      } catch {
        if (turn === epoch) end('error');
      }
    }
    function teachingPanel(title) {
      if (stage === 'sent') {
        title(tr('Hatua zimepokelewa', 'Recording received'));
        node(
          'p',
          tr(
            'Rudi Workplace kisha chagua “Refresh” kuhakiki rasimu.',
            'Return to Workplace and refresh to review the draft.',
          ),
        );
        button(panel, tr('Funga', 'Close'), exit);
        return;
      }
      if (stage === 'editing') {
        title(tr('Hariri maelekezo', 'Edit instructions'));
        const edits = [];
        previewGuide.steps.forEach((s, i) => {
          node('b', i + 1 + '. ' + s.target);
          for (const [key, label] of [
            ['sw', 'Kiswahili'],
            ['en', 'English'],
            ['whySw', 'Kwa nini?'],
            ['whyEn', 'Why?'],
          ]) {
            const field = node('textarea', '', node('label', label));
            field.value = s[key];
            field.maxLength = key.startsWith('why') ? 300 : 200;
            field.oninput = () => {
              s[key] = field.value;
              replay.disabled = edits.some((input) => !input.value.trim());
            };
            edits.push(field);
          }
        });
        if (typeof resetPractice !== 'function')
          node(
            'p',
            tr(
              'Rudi kwenye skrini ya kwanza kabla ya kujaribu.',
              'Return to the first screen before trying the guide.',
            ),
          );
        const replay = button(
          panel,
          tr('Jaribu kama mwanafunzi', 'Try as learner'),
          () => {
            if (!safe()) return stopTeaching();
            if (typeof resetPractice === 'function') resetPractice(previewGuide.steps[0].screen);
            guide = previewGuide;
            index = 0;
            stage = 'active';
            check();
            draw();
          },
          true,
        );
        replay.disabled = edits.some((input) => !input.value.trim());
        return;
      }
      const recording = stage === 'recording';
      title(
        recording
          ? tr('Ninarekodi hatua', 'Recording steps')
          : stage === 'review'
            ? tr('Hakiki hatua', 'Review steps')
            : stage === 'interrupted'
              ? tr('Rekodi imesitishwa', 'Recording paused')
              : 'Teach Muongozo',
      );
      if (stage === 'interrupted')
        node(
          'p',
          tr(
            'Hatua haikuhifadhiwa. Rudi kwenye skrini salama ya mwisho.',
            'That action was not saved. Return to the last supported screen.',
          ),
        );
      if (stage === 'teach' || (recording && !edges.length))
        node(
          'p',
          tr(
            'Onyesha jinsi ya kufanya kazi hii. Tunarekodi vitambulisho vya skrini na vitufe vilivyowekwa alama pekee.',
            'Demonstrate a task. Only marked screen and button IDs are recorded.',
          ),
        );
      edges.forEach(
        (e, i) =>
          (node('div', i + 1 + ' · ' + e.screen + ' → ' + e.target + ' → ' + e.to).className = 'record'),
      );
      if (recording && edges.length)
        node(
          'p',
          tr(
            'Umemaliza? Chagua “Hakiki” au endelea kwenye mfumo.',
            'Finished? Choose Review or continue in the app.',
          ),
        );
      if (recording)
        node('small', tr('Hatua zilizokamilika', 'Confirmed steps') + ' · ' + edges.length + ' / 12');
      const foot = node('footer', '');
      if (stage === 'teach' || stage === 'interrupted')
        button(
          foot,
          edges.length ? tr('Endelea', 'Resume') : tr('Anza kurekodi', 'Start recording'),
          beginTeaching,
          true,
        );
      if ((recording || stage === 'interrupted') && edges.length)
        button(
          foot,
          tr('Hakiki', 'Review'),
          () => {
            if (pendingEdge || !safe()) return stopTeaching();
            stage = 'review';
            draw();
          },
          true,
        );
      if (stage === 'review') {
        button(
          foot,
          local ? tr('Hariri', 'Edit') : tr('Tuma rasimu', 'Send to Workplace'),
          deliver,
          true,
        );
        if (edges.length < 12) button(foot, tr('Endelea', 'Continue'), beginTeaching);
      }
      if (edges.length && stage !== 'recording')
        button(foot, tr('Tengua', 'Undo'), () => {
          teacherScreen = edges.pop().screen;
          stage = 'interrupted';
          draw();
        });
      button(foot, tr('Ghairi', 'Cancel'), exit);
    }
    function checkBinding() {
      if (
        !token ||
        !safe() ||
        stage !== 'paused' ||
        root.dataset.mzScreen !== current().screen ||
        locate()
      )
        return;
      const target = current().target;
      const count = [...root.querySelectorAll('[data-mz-control]')].filter(
        (n) => n.dataset.mzControl === target,
      ).length;
      const replacements = [...root.querySelectorAll('[data-mz-replaces]')].filter(
        (n) =>
          n.dataset.mzReplaces === target &&
          validId(n.dataset.mzControl) &&
          locate(n.dataset.mzControl, current().screen) === n,
      );
      const candidate = replacements.length === 1 ? replacements[0].dataset.mzControl : undefined;
      stage = 'changed';
      draw();
      event('drift', {
        reason: count > 1 ? 'duplicate' : count === 0 ? 'missing' : 'changed',
        candidate,
      });
    }
    function askStep(s) {
      const box = node('form', '');
      box.autocomplete = 'off';
      const question = node('input', '', box);
      question.placeholder = tr('Uliza kuhusu hatua hii…', 'Ask about this step…');
      question.maxLength = 160;
      question.setAttribute('aria-label', question.placeholder);
      question.spellcheck = false;
      const submit = node('button', tr('Uliza', 'Ask'), box);
      submit.type = 'submit';
      box.onsubmit = (e) => {
        e.preventDefault();
        if (!safe() || !locate()) return pause();
        const q = question.value.trim().toLowerCase();
        question.value = '';
        if (!q) return;
        if (/password|siri|otp|pin\b|\d{4}|@/.test(q))
          answer = tr('Usiweke taarifa binafsi.', 'Leave out personal details.');
        else if (/why|kwa nini|kwanini|maana|sababu/.test(q)) {
          answer = lang === 'sw' ? s.whySw : s.whyEn;
          event('hint');
        } else if (/wapi|stuck|kwama|where|sioni|show|nionyeshe|nibonyeze|can.t find/.test(q)) {
          answer = tr('Tafuta alama ya zambarau. ', 'Look for the purple outline. ') + s[lang];
          mark?.scrollIntoView({ block: 'center' });
        } else if (/next|what now|halafu|sasa|rudia|repeat|nifanye/.test(q)) answer = s[lang];
        else answer = tr('Uliza “Kwa nini?” au “Nibonyeze wapi?”', 'Try “Why?” or “Where do I click?”');
        draw();
      };
      if (answer) node('p', answer).setAttribute('role', 'status');
    }

    function end(next = 'idle') {
      epoch++;
      clearTimeout(timer);
      unmark();
      clearTimeout(driftTimer);
      edges = [];
      pendingEdge = teacherScreen = previewGuide = undefined;
      answer = '';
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
        if (data.teach) {
          stage = 'teach';
          draw();
          return;
        }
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
      if (stage === 'recording') return confirmChange();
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
          answer = '';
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
        if (!found) {
          pause();
          clearTimeout(driftTimer);
          driftTimer = setTimeout(checkBinding, 650);
          return;
        }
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
      if (stage === 'recording') return teachClick(e);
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
        answer = '';
        draw();
      });
      const title = (text) => {
        const el = node('strong', text);
        el.setAttribute('role', 'status');
      };
      if (['teach', 'recording', 'interrupted', 'review', 'sent', 'editing'].includes(stage))
        return teachingPanel(title);
      if (stage === 'changed') {
        title(tr('Muonekano umebadilika', 'Interface changed'));
        node(
          'p',
          tr(
            'Mwongozo umesimama hadi mkufunzi ahakiki hatua hii.',
            'Guidance has stopped for trainer review.',
          ),
        );
        button(panel, tr('Funga', 'Close'), exit);
        return;
      }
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
          title(tr('Jifunze au fundisha', 'Learn or teach'));
          node(
            'p',
            tr(
              'Onyesha hatua zako, hariri maelekezo kisha ujaribu kama mwanafunzi.',
              'Demonstrate the task, edit both languages and try the guide as a learner.',
            ),
          );
          const modes = node('footer', '');
          button(
            modes,
            'Teach Muongozo',
            () => {
              stage = 'teach';
              draw();
            },
            true,
          );
          button(modes, tr('Anza mazoezi', 'Start practice'), () => start());
          node(
            'small',
            tr('Mazoezi ya ndani · Hakuna data inayotumwa', 'Offline practice · No data sent'),
          );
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
      askStep(s);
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
      if (e.key === 'Escape' && stage === 'recording') return stopTeaching();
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
        'data-mz-next',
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
