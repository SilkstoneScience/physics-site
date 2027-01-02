// The equation editor (MathLive in a panel with click-to-build buttons), shared by the IA builder (js/ia/builder.js) and the
// written answers in the question bank (js/answer-box.js). MathLive is downloaded only when the editor is first opened.
// Styles: css/equation-editor.css. window.EquationEditor.open({ latex, display, editing, where }) returns a promise.
// On pages that also load js/omml.js, every equation must be able to become a Word equation.
window.EquationEditor = (() => {
  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid);
    return el;
  }
  const button = (label, onclick, cls = 'button secondary') => h('button', { type: 'button', class: cls, onclick }, label);

  const MATHLIVE = 'https://cdn.jsdelivr.net/npm/mathlive@0.111.4/';   // version agreed with the teacher (docs/IA_BUILDER_PLAN.md, section 7)
  let mathlive = null;
  function loadMathLive() {
    if (mathlive) return mathlive;
    mathlive = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = MATHLIVE + 'mathlive.min.js';
      s.onload = () => {
        const M = (window.MathLive && window.MathLive.MathfieldElement) || window.MathfieldElement;
        if (!M) { mathlive = null; reject(new Error('MathLive')); return; }
        M.fontsDirectory = MATHLIVE + 'fonts/';
        M.soundsDirectory = null; M.keypressSound = null; M.plonkSound = null;
        resolve(M);
      };
      s.onerror = () => { mathlive = null; s.remove(); reject(new Error('load')); };
      document.head.append(s);
    });
    return mathlive;
  }
  // MathLive sometimes writes its own commands; turn them into ordinary LaTeX that MathJax and Word both understand.
  function tidyLatex(t) {
    return String(t || '')
      .replace(/\\mleft/g, '\\left').replace(/\\mright/g, '\\right')
      .replace(/\\exponentialE/g, 'e').replace(/\\differentialD/g, 'd').replace(/\\imaginaryI/g, 'i')
      .replace(/\\lbrack\b/g, '[').replace(/\\rbrack\b/g, ']').replace(/\\lbrace\b/g, '\\{').replace(/\\rbrace\b/g, '\\}')
      .replace(/\\[lr]?vert\b/g, '|').replace(/\\lparen\b/g, '(').replace(/\\rparen\b/g, ')')
      .replace(/\\(enspace|enskip)\b/g, '\\;').replace(/\\degree\b/g, '^{\\circ}').replace(/\\differentialD/g, 'd')
      .replace(/\\displaystyle\s*/g, '')
      .replace(/(\\[ ,:;]|\s)+$/, '')          // gaps left over at the end
      .trim();
  }
  // Problems that would stop the equation going into Word (or showing on the page)
  function equationProblem(latex) {
    if (!latex) return 'The equation is empty.';
    if (/\\placeholder|\{\s*\}/.test(latex)) return 'Fill in (or delete) the empty boxes first.';
    const bad = window.Omml ? window.Omml.unsupported(latex) : [];
    if (bad.length) return `Word can't take ${bad.length === 1 ? 'this part' : 'these parts'} yet: ${bad.join(' ')}. Please write it another way, or ask your teacher.`;
    try { if (/merror/.test(MathJax.tex2mml(latex))) return 'Part of this equation can\'t be read. Please check it.'; } catch (e) { /* MathJax not ready: skip this check */ }
    return '';
  }
  // The click-to-build buttons. '#0' = what's selected (or an empty box if nothing is), '#?' = an empty box to fill in.
  // A power or subscript attaches to whatever is just before the cursor.
  const EQ_TOOLS = [
    ['Build', [['a⁄b', '\\frac{#0}{#?}', 'Fraction'], ['xⁿ', '^{#?}', 'Power'], ['xₙ', '_{#?}', 'Subscript'], ['√x', '\\sqrt{#0}', 'Square root'], ['ⁿ√x', '\\sqrt[#?]{#0}', 'Root'],
      ['( )', '\\left(#0\\right)', 'Brackets'], ['x̄', '\\overline{#0}', 'Bar (mean)'], ['eˣ', 'e^{#?}', 'e to a power']]],
    ['Symbols', [['×', '\\times'], ['÷', '\\div'], ['·', '\\cdot'], ['±', '\\pm'], ['≈', '\\approx'], ['∝', '\\propto'], ['≠', '\\neq'], ['≤', '\\le'], ['≥', '\\ge'],
      ['→', '\\rightarrow'], ['°', '^{\\circ}', 'Degrees'], ['∞', '\\infty'], ['%', '\\%']]],
    ['Greek', [['Δ', '\\Delta'], ['α', '\\alpha'], ['β', '\\beta'], ['γ', '\\gamma'], ['δ', '\\delta'], ['ε', '\\varepsilon'], ['η', '\\eta'], ['θ', '\\theta'], ['λ', '\\lambda'],
      ['μ', '\\mu'], ['π', '\\pi'], ['ρ', '\\rho'], ['σ', '\\sigma'], ['τ', '\\tau'], ['φ', '\\varphi'], ['ω', '\\omega'], ['Ω', '\\Omega']]],
    ['Functions', [['sin', '\\sin'], ['cos', '\\cos'], ['tan', '\\tan'], ['sin⁻¹', '\\sin^{-1}'], ['ln', '\\ln'], ['log', '\\log']]],
  ];
  const EQ_SHORTCUTS = Object.assign(
    Object.fromEntries('alpha beta gamma delta Delta eta theta lambda mu pi rho sigma tau omega Omega Phi Theta Lambda Sigma'.split(' ').map(g => [g, '\\' + g])),
    { epsilon: '\\varepsilon', phi: '\\varphi', sin: '\\sin', cos: '\\cos', tan: '\\tan', ln: '\\ln', log: '\\log', sqrt: '\\sqrt{#0}',
      '+-': '\\pm', '<=': '\\le', '>=': '\\ge', '!=': '\\neq', '->': '\\rightarrow', infty: '\\infty' });
  // Opens the editor. Resolves with { latex, display }, { remove: true }, or null (cancelled).
  // where: false leaves out "Where does it go?" (the question bank, where every equation sits in the line of text).
  function open({ latex = '', display = true, editing = false, where = true } = {}) {
    return new Promise(resolve => {
      const back = document.activeElement;
      const msg = h('p', { class: 'iab-eqmsg', role: 'alert' });
      const holder = h('div', { class: 'iab-eqfield' }, h('p', { class: 'iab-note' }, 'Loading the equation editor…'));
      const disp = h('fieldset', { class: 'iab-eqdisplay' }, h('legend', {}, 'Where does it go?'),
        h('label', {}, h('input', { type: 'radio', name: 'eqdisp', value: '1', checked: display }), ' On its own line'),
        h('label', {}, h('input', { type: 'radio', name: 'eqdisp', value: '0', checked: !display }), ' Inside the sentence'));
      let mf = null;
      let units = false, words = false;           // the "unit" or "words" button is on
      let gapAt = -1, plainAt = -1;               // where "unit" put its gap, and where it was turned off
      // MathLive's on-screen keyboard sits at the bottom of the window (above this editor: --keyboard-zindex in the CSS);
      // leave room for it so the buttons stay reachable.
      const kbRoom = () => { const k = window.mathVirtualKeyboard; panel.style.paddingBottom = k && k.visible ? (k.boundingRect.height + 16) + 'px' : ''; };
      const close = result => {
        try { if (window.mathVirtualKeyboard) { window.mathVirtualKeyboard.hide(); window.mathVirtualKeyboard.removeEventListener('geometrychange', kbRoom); } } catch (e) { /* ignore */ }
        removeEventListener('keydown', onKey, true);
        panel.remove();
        if (back && back.focus) back.focus();
        resolve(result);
      };
      const onKey = e => { if (e.key === 'Escape' && !(window.mathVirtualKeyboard && window.mathVirtualKeyboard.visible)) { e.preventDefault(); close(null); } };
      const done = () => {
        if (!mf) return;
        const t = tidyLatex(mf.getValue('latex-expanded'));
        const p = equationProblem(t);
        if (p) { msg.textContent = p; return; }
        close({ latex: t, display: disp.querySelector('input:checked').value === '1' });
      };
      const palette = h('div', { class: 'iab-eqtools' }, EQ_TOOLS.map(([group, tools]) => h('div', { class: 'iab-eqgroup', role: 'group', 'aria-label': group },
        h('span', { class: 'iab-eqgroup-h' }, group),
        tools.map(([label, tex, title]) => h('button', { type: 'button', class: 'iab-eqbtn', title: title || label, 'aria-label': title || label, onmousedown: e => e.preventDefault(),
          onclick: () => { if (!mf) return; if (mf.mode === 'text') setTyping('math'); mf.insert(tex, { format: 'latex', selectionMode: /#[?0]/.test(tex) ? 'placeholder' : 'after' }); mf.focus(); msg.textContent = ''; } }, label)))));
      // "unit" and "words" stay on until pressed again (or until the other one is pressed)
      const typingBtn = (label, title, onclick) => h('button', { type: 'button', class: 'iab-eqbtn', title, 'aria-label': title, 'aria-pressed': 'false', onmousedown: e => e.preventDefault(), onclick }, label);
      const unitBtn = typingBtn('unit', 'Unit: upright letters, e.g. m s. Press again to turn it off', () => setTyping(units ? 'math' : 'unit'));
      const wordBtn = typingBtn('words', 'Words. Press again to turn it off', () => setTyping(words || (mf && mf.mode === 'text') ? 'math' : 'text'));
      palette.firstChild.append(unitBtn, wordBtn);
      const showTyping = () => { unitBtn.setAttribute('aria-pressed', String(units)); wordBtn.setAttribute('aria-pressed', String(words || mf.mode === 'text')); };
      const before = () => (mf.getElementInfo(mf.position) || {}).latex || '';   // what is just before the cursor ('' at the start of a box)
      const inBox = () => !mf.selectionIsCollapsed && /^\\placeholder/.test(mf.getValue(...mf.selection.ranges[0], 'latex'));   // an empty box is selected, ready to be filled
      function setTyping(kind) {
        if (!mf) return;
        const [from, to] = mf.selection.ranges[0], box = inBox();
        if (box && kind === 'text') { mf.insert('x'); mf.executeCommand('deleteBackward'); }   // empty the box but stay in it
        else if (!box) mf.position = to;                  // so that nothing selected is lost
        if (gapAt > 0 && gapAt === mf.position && before() === '\\,') mf.executeCommand('deleteBackward');   // no unit was typed: take its gap away again
        if (units) plainAt = mf.position;
        units = kind === 'unit'; words = kind === 'text'; gapAt = -1;
        if (mf.mode !== (kind === 'text' ? 'text' : 'math')) mf.mode = kind === 'text' ? 'text' : 'math';
        if (units && !box) {
          if (to > from) mf.applyStyle({ variantStyle: 'up' }, { range: [from, to] });   // selected letters become upright
          else if (before() && !/^(\\[ ,:;]|\\placeholder.*)$/.test(before())) { mf.insert('\\,'); gapAt = mf.position; }   // the gap between a number and its unit
        }
        mf.focus(); showTyping(); msg.textContent = '';
      }
      // MathLive goes back to symbols when the cursor leaves the words: if the button is still on, carry on with words
      let busy = false;
      const keepTyping = () => {
        if (busy) return;
        busy = true;
        if (words && (inBox() || (mf.selectionIsCollapsed && mf.mode !== 'text'))) setTyping('text'); else showTyping();
        busy = false;
      };
      // Tab from inside words: on to the next empty box, or out of the equation if there isn't one (MathLive would select the words, and the next letter would replace them)
      const tabOnward = e => {
        e.stopPropagation();
        const step = e.shiftKey ? -1 : 1;
        for (let i = mf.position + step; i > 0 && i <= mf.lastOffset; i += step) {
          if (/^\\placeholder/.test((mf.getElementInfo(i) || {}).latex || '')) { e.preventDefault(); mf.selection = { ranges: [[i - 1, i]], direction: 'forward' }; return; }
        }
      };
      const kbBtn = button('On-screen keyboard', () => {
        try {
          const k = window.mathVirtualKeyboard;
          k.removeEventListener('geometrychange', kbRoom); k.addEventListener('geometrychange', kbRoom);
          if (k.visible) k.hide(); else { if (mf) mf.focus(); k.show(); }
          setTimeout(kbRoom, 300);
        } catch (e) { /* ignore */ }
      }, 'iab-linkbtn');
      const panel = h('div', { class: 'iab-eqpanel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'iab-eqtitle' },
        h('div', { class: 'iab-eqbox' },
          h('h3', { id: 'iab-eqtitle' }, editing ? 'Edit the equation' : 'Insert an equation'),
          holder, palette,
          h('p', { class: 'iab-note' }, 'Click the buttons to build it, or type: / makes a fraction, ^ a power, _ a subscript; type a Greek letter\'s name (e.g. lambda). Press → to move out of a power or fraction. Turn on "unit" to type units, so they are upright: m s', h('sup', {}, '−1'), '. Press it again to go back to symbols. ', kbBtn),
          where ? disp : null, msg,
          h('div', { class: 'iab-eqactions' },
            button(editing ? 'Save' : 'Insert', done, 'button'),
            button('Cancel', () => close(null)),
            editing ? button('Delete the equation', () => close({ remove: true }), 'button secondary danger') : null)));
      document.body.append(panel);
      addEventListener('keydown', onKey, true);
      loadMathLive().then(() => {
        mf = document.createElement('math-field');
        mf.setAttribute('aria-label', 'Equation');
        mf.addEventListener('input', () => { msg.textContent = ''; });
        mf.addEventListener('selection-change', keepTyping);
        mf.addEventListener('keydown', e => { if (e.key === 'Tab' && mf.mode === 'text') tabOnward(e); }, true);
        mf.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); done(); } });
        holder.innerHTML = '';
        holder.append(mf);                          // options can only be set once it's on the page
        try {
          mf.smartFence = true;
          mf.smartSuperscript = false;              // otherwise typing 10^14 gives 10¹4
          mf.mathModeSpace = '\\,';                 // the space bar makes a small gap, needed between units (m s⁻¹)
          // Only these typed shortcuts: MathLive's own list turns ordinary letter pairs into functions (e.g. "lg", "dt").
          mf.inlineShortcuts = EQ_SHORTCUTS;
          mf.menuItems = [];
          // The style of each new letter: upright for a unit, ordinary straight after one, otherwise as MathLive chooses
          const usual = mf.onInsertStyle;
          mf.onInsertStyle = (field, at, near) => (units ? { variant: 'normal', variantStyle: 'up' } : at === plainAt ? { variant: 'normal', variantStyle: '' } : usual(field, at, near));
        } catch (e) { /* keep MathLive's defaults */ }
        mf.value = latex;
        setTimeout(() => mf.focus(), 30);
      }, () => { holder.innerHTML = '<p class="iab-eqmsg">The equation editor couldn\'t load. It needs an internet connection: please check yours and try again.</p>'; });
    });
  }
  return { open };
})();
