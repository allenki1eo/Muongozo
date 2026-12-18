/* Muongozo web connector v1. Self-host this file alongside the approved app. */
(() => {
  'use strict';
  const reusable = new WeakSet();
  // Only compare a query to the approved guide copy supplied by the caller.
  // No page text, account labels or saved questions enter the index.
  const sensitive = (text) =>
    /\b(?!20\d\d\b)\d{4}\b|@|https?:|\b(?:otp|password|pin|nywila|nenosiri|tin|cvv)\b|siri|(?:\d[ -]*){5}/i.test(
      text,
    );
  function discover(query, guides) {
    if (sensitive(query)) return { reason: 'private', matches: [] };
    const words = (text) =>
      text
        .toLowerCase()
        .normalize('NFKC')
        .match(/[\p{L}\d]+/gu) || [];
    const groups = [
      'taarifa ripoti report reports',
      'risiti receipt receipts stakabadhi',
      'stock inventory bidhaa stoo akiba',
      'mzigo mizigo deliveries delivery shehena',
      'picha screenshot screenshots gallery',
      'mwezi monthly month',
      'rasimu draft',
      'novemba november',
      'oktoba october',
      'mafuta fuel',
    ];
    const synonyms = new Map(
      groups.flatMap((group) => group.split(' ').map((word) => [word, group.split(' ')[0]])),
    );
    const ignored = new Set(
      words(
        'the and for want need help with show where have this that find open view how can get please check see what looking choose click tap next select your from you now nataka naomba ningependa nahitaji nisaidie kunisaidia tafadhali jinsi yangu hatua hii hapa nitapata wapi kuangalia kujua kufungua kuona kupata nitafute natafuta chagua bonyeza kwenye sasa ndani ili au kwa kazi nianzie nini naweza nifanye',
      ),
    );
    function tokens(text) {
      return new Set(
        words(text)
          .filter((w) => w.length > 2 && !ignored.has(w))
          .map((w) => synonyms.get(w) || w),
      );
    }
    const keys = tokens(query);
    if (!keys.size) return { reason: 'unknown', matches: [] };
    const scores = guides
      .map((g, i) => {
        const title = tokens([g.name, g.sw, g.en, ...(g.aliases || [])].join(' '));
        const body = tokens(g.steps.map((s) => s.sw + ' ' + s.en).join(' '));
        let score = 0;
        for (const word of keys) score += title.has(word) ? 4 : body.has(word) ? 1 : 0;
        return { i, score };
      })
      .filter((r) => r.score)
      .sort((a, b) => b.score - a.score);
    const matches = scores.filter((r) => r.score >= Math.min(4, scores[0].score)).map((r) => r.i);
    return { reason: matches.length > 1 ? 'choose' : matches.length ? 'match' : 'unknown', matches };
  }
  function mount(
    {
      root,
      slot,
      app,
      id,
      server,
      resetPractice,
      guides,
      resumePractice,
      memory = false,
      floating = false,
      onLanguage,
    },
    local,
  ) {
    if (
      guides &&
      (!local ||
        !Array.isArray(guides) ||
        !guides.length ||
        new Set(guides.map((g) => g.key)).size !== guides.length ||
        guides.some((g) => !/^task-[a-z0-9-]{1,40}$/.test(g.key) || !g.steps?.length || !g.sw || !g.en))
    )
      throw Error('Provide distinct task IDs and bilingual guides.');
    let compact = false;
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
    style.textContent += `section {scrollbar-width:thin}
form button{white-space:nowrap;flex-shrink:0}
button:disabled{opacity:.45;cursor:default}
button[aria-label="Punguza"],button[aria-label="Minimize"]{min-width:36px}
progress{-webkit-appearance:none;appearance:none;background:#e5e8ef}
progress::-webkit-progress-bar{background:#e5e8ef}
progress::-webkit-progress-value{background:var(--brand)}
progress::-moz-progress-bar{background:var(--brand)}
header{gap:7px}
header b{margin-right:auto}
header button,.voice button,button.plain{border:0;color:var(--brand);font-size:13px;min-height:36px;padding:5px 7px}
header button{background:#f3f4fa}
.voice{display:flex;gap:8px}
.voice button{padding-left:2px}
.voice+small:empty{display:none}
section.dock{position:fixed;z-index:2147482999;right:20px;bottom:20px;width:min(395px,calc(100vw - 40px));max-height:calc(100dvh - 40px);overflow:auto;box-shadow:0 10px 40px #12204a25}
section.compact{padding:0;width:auto;max-width:calc(100vw - 32px);border:0}
.compact button{margin:0;padding:12px 18px}
.choice{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;min-height:52px;margin:7px 0;padding:10px 12px;font-size:14px;background:#f8f9ff}
.choice small{font-size:12px;font-weight:500;margin:0;text-align:right;min-width:59px}
.remember{display:flex;align-items:center;gap:7px;cursor:pointer;margin:13px 0 0}
.remember input{width:17px;min-height:17px;margin:0;accent-color:var(--brand)}
section.dock strong{letter-spacing:-.025em;font-size:20px;line-height:1.25;margin:13px 0}
section.dock progress{height:7px;border:0;display:block}
section.dock footer{margin:10px 0}
section.dock [role=status]:is(p){background:#eff6f5;color:#115749;padding:10px 12px;margin:9px 0}
section.dock[data-stage=paused]{border-top-color:#ca792d}
@media(max-width:740px){
 section.dock{bottom:8px;right:8px;width:calc(100vw - 16px);max-height:48dvh;padding:12px 15px}
 section.dock.compact{width:auto;padding:0}
 section.dock strong{font-size:17px;margin:8px 0}
 .dock form,.dock footer{margin:6px 0}
 .dock header button,.dock .voice button{min-height:33px}
 .dock .choice{min-height:43px;margin:5px 0}
 .dock small{margin:5px 0}
}
`;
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
      if (matches.length !== 1 || !usable(button)) return null;
      if (
        stage !== 'recording' &&
        button.hasAttribute('data-mz-next') &&
        button.dataset.mzNext !== (guide.steps[index + 1]?.screen ?? guide.finish)
      )
        return null;
      return button;
    }
    function usable(button) {
      if (
        !(button instanceof HTMLButtonElement) ||
        button.type !== 'button' ||
        button.matches(':disabled') ||
        button.closest('[hidden],[inert],[aria-disabled=true],[aria-hidden=true]')
      )
        return false;
      const rect = button.getBoundingClientRect();
      if (
        !rect.width ||
        !rect.height ||
        getComputedStyle(button).pointerEvents === 'none' ||
        getComputedStyle(button).visibility !== 'visible'
      )
        return null;
      for (let n = button; n; n = n.parentElement) if (getComputedStyle(n).opacity === '0') return null;
      return true;
    }
    function position() {
      if (!mark) return;
      if (stage === 'paused' && mark !== recovery()) return unmark();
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
      alternative,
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
    // Each draw owns one speech session. Old callbacks can never populate a new step.
    let recognizer,
      speech,
      voiceTurn = 0,
      voiceTimer;
    function quiet() {
      voiceTurn++;
      clearTimeout(voiceTimer);
      voiceTimer = undefined;
      const old = recognizer;
      recognizer = undefined;
      old?.abort();
      if (speech) {
        speech = undefined;
        window.speechSynthesis?.cancel();
      }
    }
    function voice(input, words) {
      const row = node('div', '');
      row.className = 'voice';
      const mic = button(row, '', dictate);
      const speaker = button(row, '', read);
      const status = node('small', '');
      status.setAttribute('role', 'status');
      const turn = () => safe() && !disposed && input.isConnected && !document.hidden;
      function reset(message = '') {
        quiet();
        mic.textContent = tr('Ongea', 'Speak');
        speaker.textContent = tr('Sikiliza', 'Listen');
        status.textContent = message;
      }
      reset();
      async function dictate() {
        if (!turn()) return;
        if (recognizer || voiceTimer) return reset();
        reset();
        const id = voiceTurn;
        const locale = lang === 'sw' ? 'sw-TZ' : 'en-US';
        const fail = () => {
          if (id === voiceTurn)
            reset(tr('Sauti haipatikani. Andika hapa.', 'Local dictation unavailable. Type instead.'));
        };
        try {
          const Api = window.SpeechRecognition ?? window.webkitSpeechRecognition;
          if (!window.isSecureContext || !Api?.available || !('processLocally' in Api.prototype))
            return fail();
          mic.textContent = tr('Acha', 'Stop');
          status.textContent = tr('Nakagua kifaa…', 'Checking device…');
          voiceTimer = setTimeout(fail, 15000);
          const ready = await Api.available({ langs: [locale], processLocally: true });
          if (id !== voiceTurn) return;
          if (!turn() || ready !== 'available') return fail();
          const rec = new Api();
          rec.processLocally = true;
          if (rec.processLocally !== true) return fail();
          rec.lang = locale;
          rec.continuous = false;
          rec.interimResults = false;
          recognizer = rec;
          rec.onresult = (e) => {
            if (id !== voiceTurn || !turn()) return;
            const text = e.results[0]?.[0]?.transcript.trim().slice(0, input.maxLength);
            if (!text) return fail();
            if (sensitive(text)) {
              input.value = '';
              return reset(tr('Usitaje taarifa binafsi.', 'Leave out personal details.'));
            }
            input.value = text;
            reset(tr('Kagua maneno yako kwanza.', 'Review your words before sending.'));
            input.focus();
          };
          rec.onerror = rec.onend = fail;
          status.textContent = tr('Nakusikiliza…', 'Listening…');
          rec.start();
        } catch {
          fail();
        }
      }
      function read() {
        if (!turn()) return;
        if (speech) return reset();
        reset();
        const synth = window.speechSynthesis;
        const fail = () =>
          reset(tr('Hakuna sauti ya Kiswahili kwenye kifaa.', 'No local English voice available.'));
        try {
          const selected = synth
            ?.getVoices()
            .find((v) => v.localService && v.lang.toLowerCase().split(/[-_]/)[0] === lang);
          if (!selected || !window.SpeechSynthesisUtterance) return fail();
          const line = new SpeechSynthesisUtterance(words);
          line.voice = selected;
          line.lang = selected.lang;
          line.rate = 0.92;
          line.onend = () => {
            if (speech === line) reset();
          };
          line.onerror = () => {
            if (speech === line) fail();
          };
          speech = line;
          speaker.textContent = tr('Acha', 'Stop');
          synth.speak(line);
        } catch {
          fail();
        }
      }
    }
    function hideVoice() {
      if (document.hidden && (recognizer || voiceTimer || speech)) draw();
    }

    // Optional practice memory is confined to a versioned set of fictional tasks.
    const memoryKey = 'muongozo.practice.v1.' + app;
    let history = {},
      remember = false,
      storageFailed = false;
    if (guides && memory) {
      try {
        const stored = JSON.parse(localStorage.getItem(memoryKey));
        if (stored && typeof stored === 'object') {
          remember = true;
          for (const g of guides) {
            const item = stored[g.key];
            if (
              item &&
              [item.finished, item.reached].every((n) => Number.isSafeInteger(n) && n >= 0) &&
              item.reached <= g.steps.length
            )
              history[g.key] = { finished: item.finished, reached: item.reached };
          }
        }
      } catch {
        storageFailed = true;
      }
    }
    function saveHistory() {
      if (!memory || !guides) return;
      try {
        if (remember) localStorage.setItem(memoryKey, JSON.stringify(history));
        else localStorage.removeItem(memoryKey);
        storageFailed = false;
      } catch {
        remember = false;
        storageFailed = true;
      }
    }
    function progress() {
      if (!guides) return;
      const record = (history[guide.key] ??= { finished: 0, reached: 0 });
      record.reached = index;
      if (index === guide.steps.length) record.finished++;
      if (remember) saveHistory();
    }

    let result;
    function beginPractice(g) {
      if (!safe()) return end('private');
      result = undefined;
      const reached = history[g.key]?.reached ?? 0;
      if (typeof resumePractice === 'function') {
        index = reached < g.steps.length ? reached : 0;
        resumePractice(g.steps[index].screen);
      }
      start(undefined, g);
    }
    function catalog(title) {
      const prompt = tr('Unataka kufanya nini?', 'What would you like to do?');
      title(prompt);
      const form = node('form', '');
      form.autocomplete = 'off';
      const input = node('input', '', form);
      input.maxLength = 180;
      input.spellcheck = false;
      input.placeholder = tr('Mfano, nahitaji ripoti ya mwezi', 'Try “I need a monthly report”');
      input.setAttribute('aria-label', prompt);
      node('button', tr('Tafuta', 'Find'), form).className = 'primary';
      form.onsubmit = (e) => {
        e.preventDefault();
        if (!safe()) return end('private');
        result = discover(input.value, guides);
        input.value = '';
        draw();
      };
      const feedback = {
        private: tr('Usiweke taarifa binafsi.', 'Leave out personal details.'),
        unknown: tr(
          'Sina mwongozo huo. Chagua hapa chini.',
          'I could not match that request. Choose a task below.',
        ),
        choose: tr('Ni kazi ipi kati ya hizi?', 'Which of these did you mean?'),
        match: tr('Chagua ili kuanza.', 'Select the guide to start.'),
      };
      const message = result ? feedback[result.reason] : tr('Miongozo iliyopo', 'Available guides');
      const choices = result?.matches.length ? result.matches.map((i) => guides[i]) : guides;
      voice(input, [result ? message : prompt, ...choices.map((g) => g[lang])].join('. '));
      node('small', message).setAttribute('role', 'status');
      choices.forEach((g) => {
        const prior = history[g.key];
        const unfinished = prior?.reached && prior.reached < g.steps.length;
        const b = button(panel, g[lang], () => beginPractice(g));
        b.className = 'choice';
        const info = unfinished
          ? (resumePractice
              ? tr('Endelea · ', 'Resume · ')
              : tr('Uliishia hatua ya ', 'Last reached step ')) +
            (prior.reached + 1) +
            ' / ' +
            g.steps.length
          : prior?.finished
            ? tr('Umekamilisha mara ', 'Completed × ') + prior.finished
            : tr('Hatua ', 'Steps ') + g.steps.length;
        node('small', info, b);
      });
      if (result)
        button(panel, tr('Onyesha zote', 'Show all'), () => {
          result = undefined;
          draw();
        }).className = 'plain';
      if (memory) {
        const label = node('label', '');
        label.className = 'remember';
        const box = node('input', '', label);
        box.type = 'checkbox';
        box.checked = remember;
        label.append(tr('Kumbuka maendeleo kwenye kifaa hiki', 'Remember progress on this device'));
        box.onchange = () => {
          remember = box.checked;
          if (!remember) history = {};
          saveHistory();
          draw();
        };
        if (storageFailed) node('small', tr('Hifadhi haipatikani.', 'Device storage unavailable.'));
      }
      if (Object.keys(history).length)
        button(panel, tr('Futa historia', 'Clear history'), () => {
          history = {};
          remember = false;
          saveHistory();
          draw();
        }).className = 'plain';
    }
    // A corrective pointer never counts as a step. The host must explicitly
    // mark a unique return button and its destination, even on an unexpected view.
    function recovery() {
      if (!safe() || !guide || !current()) return;
      const expected = current().screen;
      if (!validId(root.dataset.mzScreen) || !validId(expected) || root.dataset.mzScreen === expected)
        return;
      const options = [...root.querySelectorAll('[data-mz-return]')].filter(
        (el) => el.dataset.mzReturn === expected,
      );
      const el = options[0];
      if (options.length === 1 && el?.dataset.mzNext === expected && usable(el)) return el;
    }
    function focusMark() {
      if (!mark) return;
      mark.scrollIntoView({ block: 'center' });
      mark.focus({ preventScroll: true });
      if (floating) {
        const a = mark.getBoundingClientRect(),
          b = panel.getBoundingClientRect();
        if (a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right) {
          compact = true;
          draw();
        }
      }
    }
    function showReturn() {
      const el = recovery();
      if (!el) return;
      unmark();
      mark = el;
      resize.observe(mark);
      focusMark();
      position();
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
        alternative = undefined;
        const detail = s.answers?.find((a) => a.terms.some((term) => q.includes(term)));
        const matches =
          guides && /nataka|nahitaji|badilisha|instead|switch|i want|i need/.test(q)
            ? discover(q, guides).matches
            : [];
        if (sensitive(q)) answer = tr('Usiweke taarifa binafsi.', 'Leave out personal details.');
        else if (matches.length === 1 && guides[matches[0]] !== guide) {
          alternative = guides[matches[0]];
          answer = tr('Ubadili kazi? ', 'Switch tasks? ') + alternative[lang];
        } else if (detail) answer = detail[lang];
        else if (/why|kwa nini|kwanini|maana|sababu|mbona|how come/.test(q)) {
          answer = lang === 'sw' ? s.whySw : s.whyEn;
          event('hint');
        } else if (/progress|maendeleo|nimefika|hatua ngapi|how far|how many steps/.test(q)) {
          answer =
            tr('Umemaliza hatua ', 'Steps completed ') +
            index +
            ' / ' +
            guide.steps.length +
            '. ' +
            s[lang];
        } else if (/before|previous|iliyopita|iliyotangulia/.test(q)) {
          answer = index
            ? tr('Hatua iliyopita. ', 'Previous step. ') + guide.steps[index - 1][lang]
            : tr('Hii ni hatua ya kwanza.', 'This is the first step.');
        } else if (/wapi|stuck|kwama|where|sioni|show|nionyeshe|nibonyeze|can.t find/.test(q)) {
          answer = tr('Tafuta alama ya zambarau. ', 'Look for the purple outline. ') + s[lang];
          mark?.scrollIntoView({ block: 'center' });
        } else if (/next|what now|halafu|sasa|rudia|repeat|nifanye/.test(q)) answer = s[lang];
        else answer = tr('Uliza “Kwa nini?” au “Nibonyeze wapi?”', 'Try “Why?” or “Where do I click?”');
        draw();
      };
      const visible = answer || (why ? (lang === 'sw' ? s.whySw : s.whyEn) : s[lang]);
      voice(question, visible);
      if (answer) {
        const reply = node('p', answer);
        reply.setAttribute('role', 'status');
        if (alternative) {
          button(
            panel,
            tr('Badili kazi', 'Switch tasks'),
            () => {
              if (!safe() || !locate()) return pause();
              const next = alternative;
              end();
              beginPractice(next);
            },
            true,
          );
          button(panel, tr('Baki hapa', 'Stay here'), () => {
            alternative = undefined;
            answer = '';
            draw();
          });
        }
        if (floating) panel.scrollTop = panel.scrollHeight;
      }
    }

    function end(next = 'idle') {
      epoch++;
      result = undefined;
      compact = false;
      clearTimeout(timer);
      unmark();
      clearTimeout(driftTimer);
      edges = [];
      pendingEdge = teacherScreen = previewGuide = undefined;
      alternative = undefined;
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
    async function start(code, selection = local) {
      if (!safe()) return end('private');
      const turn = ++epoch;
      stage = 'loading';
      draw();
      try {
        const data = local ? { guide: selection } : await post({ action: 'connect', token: code });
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
      alternative = undefined;
      answer = '';
      why = false;
      compact = false;
      stage = 'paused';
      draw();
    }
    function check() {
      if (disposed) return;
      if (stage === 'paused') {
        if (mark && recovery() !== mark) unmark();
        draw();
        return;
      }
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
        compact = false;
        stage = 'sync';
        draw();
        event('advance', { target: current().target, to }, () => {
          index++;
          progress();
          alternative = undefined;
          answer = '';
          why = ticket = false;
          if (index === guide.steps.length) {
            compact = false;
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
          mark.scrollIntoView({ block: floating ? 'center' : 'nearest', inline: 'nearest' });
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
      quiet();
      panel.className = (floating ? 'dock' : '') + (compact ? ' compact' : '');
      panel.scrollTop = 0;
      panel.replaceChildren();
      panel.lang = lang;
      panel.dataset.stage = stage;
      panel.style.setProperty('--brand', brand?.color ?? '#5037bc');
      if (compact) {
        button(
          panel,
          'Muongozo · ' + tr('Fungua', 'Open'),
          () => {
            compact = false;
            draw();
          },
          true,
        );
        return;
      }
      const head = node('header', '', panel);
      node('b', (brand?.assistant ? brand.assistant + ' · ' + brand.name : brand?.name) || (guides ? 'Muongozo Copilot' : 'Muongozo · Hanki'), head);
      button(head, tr('English', 'Kiswahili'), () => {
        lang = lang === 'sw' ? 'en' : 'sw';
        onLanguage?.(lang);
        alternative = undefined;
        answer = '';
        draw();
      });
      if (floating) {
        const hide = button(head, '−', () => {
          compact = true;
          draw();
        });
        hide.setAttribute('aria-label', tr('Punguza', 'Minimize'));
      }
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
        if (guides) return catalog(title);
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
        node('p', guides ? guide[lang] : guide.name);
        if (guides) {
          const finished = history[guide.key].finished;
          node(
            'p',
            tr('Umekamilisha mara ', 'Completed × ') +
              finished +
              '. ' +
              tr('Jaribu tena bila msaada.', 'Try again without hints.'),
          );
        }
        button(panel, tr('Funga', 'Close'), exit);
        return;
      }
      if (stage === 'loading' || stage === 'pending' || stage === 'sync') {
        title(tr('Subiri kidogo…', 'One moment…'));
        return;
      }
      if (stage === 'paused') {
        title(tr('Mwongozo umesimama', 'Guide paused'));
        const ready = safe() && !!locate();
        if (!safe())
          node(
            'p',
            tr(
              'Umeingia sehemu binafsi. Rudi kwenye sehemu salama.',
              'Private area. Return to the safe workspace.',
            ),
          );
        else if (ready) node('p', tr('Umerudi kwenye hatua sahihi.', 'You are back on track.'));
        else if (recovery()) {
          node(
            'p',
            tr('Umefungua sehemu tofauti. Rudi kwenye hatua ya ', 'Different view. Return to step ') +
              (index + 1) +
              '.',
          );
          button(panel, tr('Nionyeshe pa kurudi', 'Show the way back'), showReturn);
        } else
          node(
            'p',
            tr('Rudi kwenye hatua hii kisha uendelee. ', 'Return to this step before resuming. ') +
              current()[lang],
          );
        const foot = node('footer', '');
        button(
          foot,
          tr('Endelea', 'Resume'),
          () => {
            if (!safe() || !locate()) return draw();
            stage = 'active';
            check();
            draw();
          },
          true,
        );
        foot.firstElementChild.disabled = !ready;
        button(foot, tr('Toka', 'Exit'), exit);
        return;
      }
      const s = current();
      node(
        'small',
        (guides ? guide[lang] : guide.name) +
          ' · ' +
          tr('Hatua', 'Step') +
          ' ' +
          (index + 1) +
          ' / ' +
          guide.steps.length,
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
          focusMark();
        },
        true,
      );
      button(foot, why ? tr('Ficha', 'Hide') : tr('Kwa nini?', 'Why?'), () => {
        alternative = undefined;
        answer = '';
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
        'data-mz-return',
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
    document.addEventListener('visibilitychange', hideVoice);
    draw();
    check();
    return {
      destroy() {
        if (disposed) return;
        reusable.add(box);
        disposed = true;
        quiet();
        document.removeEventListener('visibilitychange', hideVoice);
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
    discover,
    copilot: (options) => mount({ ...options, floating: options.floating ?? true }, options.guides?.[0]),
    mount: (options) => mount(options),
    practice: (options) => mount(options, options.guide),
  };
})();
