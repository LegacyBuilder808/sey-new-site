(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const vh = () => innerHeight;
  // progress of element el: 0 when its top is at `from` (fraction of viewport), 1 when its top is at `to`
  const prog = (el, from, to) => clamp((vh() * from - el.getBoundingClientRect().top) / (vh() * (from - to)));

  // 1. page progress bar
  const sp = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'sp', innerHTML: '<i></i>' }));

  // 2. hero headline word reveal
  const h1 = $('header.phero h1');
  if (h1 && !reduce) {
    let i = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t.trim()) { frag.append(t); return; }
            const o = document.createElement('span'); o.className = 'sw'; const inn = document.createElement('span'); inn.style.setProperty('--i', i++); inn.textContent = t; o.append(inn); frag.append(o);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(h1);
  }

  // 3. "still stuck" headline: scroll-filled words
  const stuck = $$('section h2').find((h) => /plenty of ideas/i.test(h.textContent));
  let words = [];
  if (stuck && !reduce) {
    stuck.classList.add('wf');
    const split = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) { const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach((t) => { if (!t.trim()) { f.append(t); return; } const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); }); n.replaceWith(f); }
      else if (n.nodeType === 1) split(n);
    });
    split(stuck); words = $$('.w', stuck);
  }

  // 4. 90-day track + counter
  const steps = $('.cols.steps');
  let dt, dtBar, dtDot, dtN, cols = [];
  if (steps) {
    dt = document.createElement('div'); dt.id = 'dt';
    dt.innerHTML = '<span>Day 1</span><div class="bar"><i></i><b></b></div><span class="n">Day 1</span>';
    steps.before(dt); dtBar = $('.bar i', dt); dtDot = $('.bar b', dt); dtN = $('.n', dt); cols = $$('.col', steps);
  }

  // 6. sticky apply bar
  const hero = $('header.phero'), apply = $('#apply');
  const ab = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'ab', innerHTML: '<span>The Execution Lab &nbsp;·&nbsp; Enrollment closes January 26</span><a class="btn solid" href="#apply">Apply for the Execution Lab</a>' }));

  // 7. hero art: slow parallax + cursor tilt
  const art = $('.el-art'); let tx = 0, ty = 0;
  if (art && !reduce) addEventListener('pointermove', (e) => { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); });

  function frame() {
    const max = document.documentElement.scrollHeight - vh();
    $('i', sp).style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (art && !reduce) art.style.transform = `perspective(1100px) translateY(${scrollY * 0.1}px) rotateY(${tx * 7}deg) rotateX(${ty * -5}deg) scale(${1 + Math.min(scrollY, 900) * 0.00016})`;
    if (words.length) { const p = prog(stuck, 0.82, 0.3); words.forEach((w, i) => w.classList.toggle('on', p * words.length > i - 0.1)); }
    if (steps) {
      const r = steps.getBoundingClientRect(); const p = clamp((vh() * 0.78 - r.top) / (r.height * 0.8 + vh() * 0.1));
      dtBar.style.transform = `scaleX(${p})`; dtDot.style.left = p * 100 + '%'; dtN.textContent = 'Day ' + Math.max(1, Math.round(p * 90));
      if (!reduce) cols.forEach((c, i) => { const on = p > i / 3 - 0.02; c.classList.toggle('dim', !on); c.classList.toggle('lit', on && p < (i + 1) / 3 + 0.34 && p > i / 3); });
    }
    const past = hero && hero.getBoundingClientRect().bottom < 0; const atApply = apply && apply.getBoundingClientRect().top < vh() * 0.7 && apply.getBoundingClientRect().bottom > 0;
    ab.classList.toggle('show', past && !atApply);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
