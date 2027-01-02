// Written answers that can hold equations (the question bank, js/questions.js). Styles: css/equation-editor.css.
// An answer is saved as ordinary text, with each equation as LaTeX between ⟦ and ⟧: "Use ⟦v^2=u^2+2as⟧ to find v".
// So answers saved before equations were added open as they were, and nothing but text and equations is ever kept.
window.AnswerBox = (() => {
  const SAME_SITE = 'text/x-dpphys-answer';   // lets a copied equation be pasted into another answer box

  function equation(latex) {
    const s = document.createElement('span');
    s.className = 'answer-eq';
    s.contentEditable = 'false';
    s.tabIndex = 0;
    s.setAttribute('role', 'button');
    setLatex(s, latex);
    return s;
  }
  // MathJax skips the box itself (class mathjax_ignore), so a typed $ stays a $, but draws this part of it
  function setLatex(s, latex) {
    if (window.MathJax && MathJax.typesetClear) MathJax.typesetClear([s]);
    s.dataset.eq = latex;
    s.setAttribute('aria-label', 'Equation: ' + latex + '. Press Enter to edit it.');
    const math = document.createElement('span');
    math.className = 'mathjax_process';
    // On a narrow screen MathJax may start a new line at a gap: so the gaps before units are drawn as fixed spaces
    math.textContent = '\\(\\displaystyle ' + latex.replace(/\\,(?=\s*\\mathrm)/g, '\\text{\u00a0}') + '\\)';
    s.replaceChildren(math);
  }
  function draw(s) {
    if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([s]).catch(console.error);
  }
  // Saved text -> text and equations
  const parse = (text) => String(text || '').split(/(⟦[^⟦⟧]*⟧)/).filter(Boolean)
    .map((t) => (/^⟦.*⟧$/s.test(t) ? equation(t.slice(1, -1)) : document.createTextNode(t)));
  // Text and equations -> saved text
  function read(box) {
    let out = '';
    const walk = (node) => node.childNodes.forEach((n) => {
      if (n.nodeType === 3) out += n.nodeValue.replace(/[⟦⟧]/g, '');
      else if (n.nodeType !== 1) return;
      else if (n.dataset.eq !== undefined) out += '⟦' + n.dataset.eq + '⟧';
      else if (n.nodeName === 'BR') out += '\n';
      else { if (/^(DIV|P)$/.test(n.nodeName) && out && !out.endsWith('\n')) out += '\n'; walk(n); }
    });
    walk(box);
    return out.replace(/\u00a0/g, ' ').replace(/\s+$/, '');
  }

  // Fills `holder` with an answer box and its Equation button. opts: { label, placeholder, onChange(text) }
  function mount(holder, value, opts) {
    const box = document.createElement('div');
    box.className = 'answer-box mathjax_ignore';
    box.contentEditable = 'true';
    box.tabIndex = 0;
    box.spellcheck = true;
    box.setAttribute('role', 'textbox');
    box.setAttribute('aria-multiline', 'true');
    box.setAttribute('aria-label', opts.label);
    box.dataset.placeholder = opts.placeholder;
    box.append(...parse(value));
    const empty = () => box.classList.toggle('is-empty', !box.textContent && !box.querySelector('.answer-eq') && box.querySelectorAll('br').length < 2);   // the browser leaves one <br> in an emptied box
    empty();
    const changed = () => { empty(); opts.onChange(read(box)); };

    const cursor = () => {
      const sel = document.getSelection();
      return sel.rangeCount && box.contains(sel.anchorNode) && box.contains(sel.focusNode) ? sel.getRangeAt(0).cloneRange() : null;
    };
    // Puts text and equations at the cursor (or at the end), then the cursor after them
    function place(nodes, range) {
      if (!range || !box.contains(range.startContainer)) { range = document.createRange(); range.selectNodeContents(box); range.collapse(false); }
      range.deleteContents();
      const last = nodes[nodes.length - 1];
      nodes.slice().reverse().forEach((n) => range.insertNode(n));
      box.focus();
      const sel = document.getSelection();
      if (last.nodeType === 3) sel.collapse(last, last.length); else { const r = document.createRange(); r.setStartAfter(last); sel.removeAllRanges(); sel.addRange(r); }
      nodes.forEach((n) => { if (n.nodeType === 1) draw(n); });
      changed();
    }
    async function insert() {
      const range = cursor();
      const r = await EquationEditor.open({ display: false, where: false });
      if (!r || !r.latex) { box.focus(); if (range) { const sel = document.getSelection(); sel.removeAllRanges(); sel.addRange(range); } return; }
      place([equation(r.latex), document.createTextNode(' ')], range);   // the space gives the cursor somewhere to go
    }
    async function edit(s) {
      const r = await EquationEditor.open({ latex: s.dataset.eq, display: false, where: false, editing: true });
      if (!r) { s.focus(); return; }
      if (r.remove) { if (window.MathJax && MathJax.typesetClear) MathJax.typesetClear([s]); s.remove(); } else { setLatex(s, r.latex); draw(s); }
      box.focus();
      changed();
    }

    box.addEventListener('input', changed);
    box.addEventListener('beforeinput', (e) => {
      if (e.inputType === 'insertParagraph') { e.preventDefault(); document.execCommand('insertLineBreak'); }
      if (/^format|^insertFromDrop/.test(e.inputType)) e.preventDefault();   // text and equations only
    });
    const onCopy = (e) => {
      const range = cursor();
      if (!range || range.collapsed) return;
      const part = document.createElement('div');
      part.append(range.cloneContents());
      const text = read(part);
      e.preventDefault();
      e.clipboardData.setData(SAME_SITE, text);
      e.clipboardData.setData('text/plain', text.replace(/[⟦⟧]/g, ''));
      if (e.type === 'cut') { document.execCommand('delete'); }
    };
    box.addEventListener('copy', onCopy);
    box.addEventListener('cut', onCopy);
    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const own = e.clipboardData.getData(SAME_SITE);
      if (own.includes('⟦')) { const nodes = parse(own); if (nodes[nodes.length - 1].nodeType === 1) nodes.push(document.createTextNode(' ')); place(nodes, cursor()); return; }
      document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\r/g, ''));
    });
    const at = (e) => e.target.closest && e.target.closest('.answer-eq');
    box.addEventListener('click', (e) => { const s = at(e); if (s) { e.preventDefault(); edit(s); } });
    box.addEventListener('keydown', (e) => { const s = at(e); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); edit(s); } });

    const tools = document.createElement('p');
    tools.className = 'answer-tools';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary';
    btn.textContent = 'Insert equation';
    btn.addEventListener('mousedown', (e) => e.preventDefault());   // keep the cursor in the box
    btn.addEventListener('click', insert);
    tools.append(btn);
    holder.replaceChildren(box, tools);
    return box;
  }
  return { mount, read };
})();
