/* A.5 (HL) Space–time diagrams: world lines, light at 45°, the tilted axes of a frame S′ moving at
   0.60c, relativity of simultaneity, and time dilation shown with curves of equal space–time interval.
   Numbers: β = 0.60, γ = 1.25, θ = arctan 0.60 = 31.0°. Events A (−1.2 m, 2.0 m) and B (1.2 m, 2.0 m):
   ct′ = γ(ct − βx) gives A: 3.4 m, B: 1.6 m, so B happens first in S′.
   Why x′ tilts (added 30 November 2026, teacher's request): the rocket times light flashes. It sends flashes forwards
   and backwards at E1 (ct′ = 1 m: x = βγ = 0.75 m, ct = γ = 1.25 m); mirrors at rest 1.0 m ahead and behind in S′ have
   world lines x = 0.6ct ± 0.80 m (1.0 m ÷ γ). The flashes reflect at Pf (2.75 m, 3.25 m) and Pb (0.25 m, 1.75 m), both
   found where 45° lines from E1 meet 45° lines back to E2 (ct′ = 3 m: 2.25 m, 3.75 m). Both return at E2 together, so
   for the rocket each reflection happened halfway, at ct′ = 2 m, like R (1.50 m, 2.50 m). Check with the Lorentz
   transformation: Pf → x′ = 1.25(2.75 − 1.95) = 1.0 m, ct′ = 1.25(3.25 − 1.65) = 2.0 m; Pb → x′ = −1.0 m, ct′ = 2.0 m.
   The line Pb–R–Pf has slope (3.25 − 1.75) ÷ (2.75 − 0.25) = 0.60 = β: parallel to x′. For the ground, Pb is at
   ct = 1.75 m and Pf at ct = 3.25 m: not simultaneous. The tilt does not depend on these particular values (E1 at
   ct = 1.25 m uses time dilation and the mirrors 0.80 m apart use length contraction, both met later): for any two
   events placed symmetrically about R on the world line, the reflections lie on a line through R with gradient β. */
(() => {
  'use strict';
  const { D, C, clamp, smooth, fade, lerp } = Anim;
  const BETA = 0.6, GAMMA = 1 / Math.sqrt(1 - BETA * BETA), THETA = Math.atan(BETA);
  const S_COL = '200,210,240', P_COL = C.force, EV = C.white, BLUE = C.vel;
  const XMAX = 4.8, CTMAX = 5.2, CTMIN = -0.35, EVX = 1.2, EVC = 2.0;

  let unit = 50, ox = 0, oy = 0;
  const X = (x) => ox + x * unit, Y = (ct) => oy - ct * unit;
  function resize(s) {
    const capH = clamp(s.W / 44, 15, 25) * (s.W < 520 ? 7 : 3.6), top = 36;
    unit = Math.min(s.W / (2 * XMAX + 1.2), (s.H - capH - top) / (CTMAX - CTMIN + 0.4));
    const spare = s.H - capH - top - (CTMAX - CTMIN + 0.4) * unit;
    ox = s.W / 2; oy = s.H - capH - spare / 2 - (-CTMIN + 0.15) * unit;
  }
  // Clip drawing to the diagram's area.
  const clip = (s, f) => {
    const { g } = s; g.save(); g.beginPath();
    g.rect(X(-XMAX), Y(CTMAX), 2 * XMAX * unit, (CTMAX - CTMIN) * unit); g.clip(); f(); g.restore();
  };
  // A line through (x0, ct0) with direction (dx, dct), clipped by the diagram.
  const longLine = (x0, c0, dx, dc, L = 20) => [[X(x0 - dx * L), Y(c0 - dc * L)], [X(x0 + dx * L), Y(c0 + dc * L)]];

  function axesS(s, a) {
    if (a <= 0) return;
    const fs = Math.round(clamp(s.W / 60, 12, 18));
    clip(s, () => {
      for (let x = -4; x <= 4; x++) if (x) D.line(s, X(x), Y(CTMIN), X(x), Y(CTMAX), S_COL, 0.06 * a);
      for (let c = 1; c <= 5; c++) D.line(s, X(-XMAX), Y(c), X(XMAX), Y(c), S_COL, 0.06 * a);
    });
    D.arrow(s, X(-XMAX), Y(0), X(XMAX), Y(0), S_COL, 0.8 * a, '', { width: 1.6, head: 9, blur: 0 });
    D.arrow(s, X(0), Y(CTMIN), X(0), Y(CTMAX), S_COL, 0.8 * a, '', { width: 1.6, head: 9, blur: 0 });
    D.text(s, 'x', X(XMAX) - 4, Y(0) + fs * 1.1, fs, a, D.serif(fs), S_COL);
    D.text(s, 'ct', X(0) - fs * 1.2, Y(CTMAX) + fs * 0.4, fs, a, D.serif(fs), S_COL);
  }
  function axesP(s, beta, a, grid) {
    if (a <= 0) return;
    const fs = Math.round(clamp(s.W / 60, 12, 18)), g = 1 / Math.sqrt(1 - beta * beta);
    clip(s, () => {
      if (grid > 0) for (let n = -9; n <= 9; n++) {
        if (!n) continue;
        // lines of constant x′ (x − βct = n/γ) and of constant ct′ (ct − βx = n/γ)
        const p1 = longLine(n / g, 0, beta, 1), p2 = longLine(0, n / g, 1, beta);
        D.line(s, p1[0][0], p1[0][1], p1[1][0], p1[1][1], P_COL, 0.09 * grid);
        D.line(s, p2[0][0], p2[0][1], p2[1][0], p2[1][1], P_COL, 0.09 * grid);
      }
      const ctA = longLine(0, 0, beta, 1), xA = longLine(0, 0, 1, beta);
      D.glowLine(s, ctA, P_COL, a, 1.5);
      D.glowLine(s, xA, P_COL, a, 1.5);
    });
    const tc = CTMAX - 0.25, tx = XMAX - 0.35;
    D.text(s, 'ct′', X(beta * tc) + fs * 1.0, Y(tc) + fs * 0.3, fs, a, D.serif(fs), P_COL);
    D.text(s, 'x′', X(tx) - fs * 0.2, Y(beta * tx) - fs * 1.0, fs, a, D.serif(fs), P_COL);
  }
  function light(s, t, a) {
    if (a <= 0) return;
    const grow = clamp((t - 9.3) / 2.2, 0, 1) * CTMAX;
    clip(s, () => {
      D.glowLine(s, [[X(0), Y(0)], [X(grow), Y(grow)]], C.light, a, 1.6);
      D.glowLine(s, [[X(0), Y(0)], [X(-grow), Y(grow)]], C.light, a, 1.6);
    });
    const fs = Math.round(clamp(s.W / 70, 11, 16));
    if (grow > 4) D.text(s, 'light', X(4.2) + fs * 1.6, Y(4.2), fs, a, D.sans(fs, 600), C.light);
  }
  function arc(s, from, to, r, rgb, a, label) {
    const { g } = s; if (a <= 0) return;
    g.strokeStyle = `rgba(${rgb},${a})`; g.lineWidth = 1.6;
    g.beginPath(); g.arc(X(0), Y(0), r, from, to, to < from); g.stroke();
    const m = (from + to) / 2, fs = Math.round(clamp(s.W / 60, 12, 18));
    D.text(s, label, X(0) + Math.cos(m) * (r + fs * 0.9), Y(0) + Math.sin(m) * (r + fs * 0.9), fs, a, D.serif(fs), rgb);
  }
  function event(s, x, c, label, a, below = false) {
    if (a <= 0) return;
    const fs = Math.round(clamp(s.W / 60, 12, 18));
    D.glowDot(s, X(x), Y(c), 16, EV, a);
    D.text(s, label, X(x) + (x < 0 ? -fs : fs), Y(c) + (below ? fs : -fs * 0.9), fs, a, D.sans(fs, 700), EV);
  }

  // The light-flash construction of the x′ axis is inserted at story time T_IN and lasts INS seconds; the rest of the
  // story runs as before, shifted by INS (the drawing code below uses old(t), the time on the original timeline).
  const T_IN = 19.2, INS = 26.6;
  const old = (t) => (t < T_IN ? t : t < T_IN + INS ? T_IN : t - INS);
  const sh = (t) => (t >= T_IN ? t + INS : t);
  const INSERT = [
    [0.2, 4.8, 'Why does the x′ axis tilt? The rocket decides which events happen at the same time by using light.'],
    [5.0, 10.4, 'At ct′ = 1 m it sends a flash forwards and one backwards. Mirrors 1.0 m in front and 1.0 m behind, moving with the rocket, reflect them.'],
    [10.6, 15.6, 'Both reflections arrive back together at ct′ = 3 m. For the rocket the mirrors are at rest and light has speed c both ways, so out and back take equal times: each reflection happened at ct′ = 2 m, the same time as event R.'],
    [15.8, 21.2, 'So for the rocket the two reflections and R are simultaneous. The line joining them isn\'t flat: it tilts up from the x direction by θ.'],
    [21.4, 26.4, 'For the ground they aren\'t simultaneous: the back reflection happens at ct = 1.75 m, the front one at ct = 3.25 m.'],
  ];
  const CAPS = [
    [4.4, 9.0, 'Position x goes across and ct goes up. ct (c times t) is a distance, so both axes are in metres. An object at rest has a vertical world line.'],
    [9.2, 13.6, 'Light travels at 45°: one metre across for every metre of ct.'],
    [13.8, 19.0, 'A rocket at 0.60c has a world line tilted by θ from the ct axis: tan θ = v/c = 0.60, so θ = 31°.'],
    ...INSERT.map(([a, b, txt]) => [T_IN + a, T_IN + b, txt]),
  ];
  const LATER = [
    [19.2, 24.6, 'Try it at any time, with mirrors at any distance: the line always tilts like this. The one through the origin is the rocket\'s x′ axis. Light is still halfway between x′ and ct′: speed c for the rocket too.'],
    [24.8, 28.8, 'Events A and B happen at the same time for the ground: the line joining them is parallel to the x axis.'],
    [29.0, 33.4, 'For the rocket, lines of equal time are parallel to x′. B is lower on the ct′ axis, so B happens first.'],
    [33.6, 38.0, 'These curves join events with the same space–time interval. They mark 1 m, 2 m, 3 m… of ct in every frame.'],
    [38.2, 42.8, 'At this event the rocket\'s clock reads ct′ = 2 m, but the ground\'s clocks read ct = 2.5 m. Measured from the ground, the moving clock runs slow: time dilation.'],
  ];
  CAPS.push(...LATER.map(([a, b, txt]) => [sh(a), sh(b), txt]));
  // No pauses (teacher, 17 November 2026): the animation plays at one constant speed. Two clocks:
  // the story clock (captions, drawing the diagram) waits at these moments so each caption can be read, while the
  // real clock keeps light pulses and "now" dots moving along the world lines at a constant rate.
  // The new captions get just enough waiting time to be read at 15 characters a second, near their end.
  const INS_WAITS = INSERT.map(([a, b, txt]) => [T_IN + b - 0.6, +Math.max(0, txt.length / 15 + 0.6 - (b - a)).toFixed(1)]).filter((w) => w[1] > 0);
  const WAITS = [[8.4, 3.9], [12.7, 2.5], [18.1, 3], ...INS_WAITS,
    ...[[23.9, 9.9], [27.9, 2.5], [32.5, 3], [37.1, 3], [41.9, 5.0], [46.4, 3]].map(([st, d]) => [sh(st), d])];
  const STORY = 48 + INS, DURATION = STORY + WAITS.reduce((n, w) => n + w[1], 0);
  const story = (t) => {                     // real time → story time
    let acc = 0;
    for (const [st, d] of WAITS) { if (t < st + acc) return t - acc; if (t < st + acc + d) return st; acc += d; }
    return Math.min(t - acc, STORY);
  };
  const realOf = (st) => st + WAITS.filter((w) => w[0] < st).reduce((n, w) => n + w[1], 0);
  // moving dots: every 6.5 s a light pulse and the "now" points of the clocks leave the origin together,
  // rising 1 m of ct each second (light at 45°, the rocket 0.60 m across for each 1 m up)
  const RISE = 1.0, CYCLE = 6.5;
  function moving(s, t, tr, on) {
    const ct = ((tr * RISE) % CYCLE), fadeIn = smooth(ct / 0.4) * (1 - smooth((ct - CTMAX + 0.4) / 0.4));
    if (ct > CTMAX || fadeIn <= 0) return;
    clip(s, () => {
      const la = fade(t, 11.5, 47.2, 0.6, 0.7) * on * fadeIn;                 // light, once its lines are drawn
      if (la > 0) { D.glowDot(s, X(ct), Y(ct), 12, C.light, 0.8 * la); D.glowDot(s, X(-ct), Y(ct), 12, C.light, 0.8 * la); }
      const ra = fade(t, 8.3, 24.6, 0.1, 0.8) * on * fadeIn;                  // the object at rest (its line is complete at 8.3)
      if (ra > 0) D.glowDot(s, X(-3), Y(ct), 10, C.good, 0.8 * ra);
      const pa = fade(t, 17.2, 47.2, 0.6, 0.7) * on * fadeIn;                 // the rocket (its world line is the ct′ axis)
      if (pa > 0) D.glowDot(s, X(BETA * ct), Y(ct), 10, P_COL, 0.85 * pa);
      const ga = fade(t, 33.7, 47.2, 0.6, 0.7) * on * fadeIn;                 // a ground clock at x = 0
      if (ga > 0) D.glowDot(s, X(0), Y(ct), 10, S_COL, 0.85 * ga);
    });
  }

  // ---------- why x′ tilts: the rocket times light flashes (the inserted part) ----------
  const E1 = [BETA * GAMMA, GAMMA], E2 = [3 * BETA * GAMMA, 3 * GAMMA], R = [2 * BETA * GAMMA, 2 * GAMMA];
  const PF = [(E1[0] - E1[1] + E2[0] + E2[1]) / 2, 0]; PF[1] = PF[0] - E1[0] + E1[1];    // 45° out from E1 meets 45° back to E2
  const PB = [(E1[0] + E1[1] + E2[0] - E2[1]) / 2, 0]; PB[1] = E1[0] + E1[1] - PB[0];
  const MIR = 1 / GAMMA;                     // the mirrors' world lines: x = βct ± 1/γ (each 1.0 m from the rocket in S′)
  const TRIP = E2[1] - E1[1];                // 2.5 m of ct, out and back, for both flashes
  const DF = PF[1] - E1[1], DB = PB[1] - E1[1];   // ct from E1 to each reflection: 2.0 m and 0.5 m
  // a point d metres of ct after E1, along the forward and the backward flash (out to the mirror, then back to the rocket)
  const fwd = (d) => (d <= DF ? [E1[0] + d, E1[1] + d] : [PF[0] - (d - DF), E1[1] + d]);
  const bwd = (d) => (d <= DB ? [E1[0] - d, E1[1] + d] : [PB[0] + (d - DB), E1[1] + d]);
  const T_LOOP = T_IN + 8.4;                 // from then on the flashes repeat every 4 s on the real clock
  function radar(s, tS, tr, on) {
    const u = tS - T_IN, a = fade(u, 0.4, INS + 3.4, 0.5, 0.9) * on;
    const la = fade(u, 15.9, INS + 7.0, 1.2, 1.0) * on;     // the line of equal time stays while x′ swings in beside it
    if (a <= 0 && la <= 0) return;
    const fs = Math.round(clamp(s.W / 70, 11, 16));
    const ma = a * smooth((u - 1.0) / 0.8);
    const dot = (P, rgb, al, r = 9) => { if (al > 0) D.glowDot(s, X(P[0]), Y(P[1]), r, rgb, al); };
    const d = clamp(u - 5.8, 0, TRIP);       // the flash paths are drawn as they go, 1 m of ct per second of the story
    clip(s, () => {
      for (const sg of [-1, 1]) { const p = longLine(sg * MIR, 0, BETA, 1); D.line(s, p[0][0], p[0][1], p[1][0], p[1][1], P_COL, 0.55 * ma, 1.4, [3, 5]); }
      if (d > 0) for (const [f, dc] of [[fwd, DF], [bwd, DB]]) {
        const pts = [f(0)]; if (d > dc) pts.push(f(dc)); pts.push(f(d));
        D.glowLine(s, pts.map(([x, c]) => [X(x), Y(c)]), C.light, 0.8 * a, 1.3);
      }
      // the line of equal time for the rocket, through Pb, R and Pf, with a flat line for comparison
      if (la > 0) {
        const p = longLine(R[0], R[1], 1, BETA);
        D.line(s, p[0][0], p[0][1], p[1][0], p[1][1], P_COL, 0.9 * la, 1.8, [7, 5]);
        D.line(s, X(-XMAX), Y(R[1]), X(XMAX), Y(R[1]), S_COL, 0.4 * la * (1 - smooth((u - 21.2) / 0.6)), 1.2, [3, 6]);
      }
      // for the ground, the two reflections are at different values of ct
      const ga = a * smooth((u - 21.5) / 0.8);
      if (ga > 0) for (const P of [PB, PF]) D.line(s, X(0), Y(P[1]), X(P[0]), Y(P[1]), S_COL, 0.85 * ga, 1.3, [4, 4]);
      // the flashes themselves, on the real clock: they leave the rocket together at E1, every 4 s
      const fa = a * smooth((u - 8.4) / 0.6), ph = (tr - realOf(T_LOOP)) % 4.0;
      if (fa > 0 && ph >= 0 && ph <= TRIP) {
        const k = smooth(ph / 0.25) * (1 - smooth((ph - TRIP + 0.25) / 0.25));
        for (const f of [fwd, bwd]) dot(f(ph), C.light, fa * k, 11);
        dot([E1[0] + BETA * ph, E1[1] + ph], P_COL, fa * k, 10);
      }
    });
    // the events, as the story reaches them
    dot(E1, EV, a * smooth((u - 5.2) / 0.5), 12);
    dot(PB, C.light, a * smooth((d - DB) / 0.2), 10);
    dot(PF, C.light, a * smooth((d - DF) / 0.2), 10);
    dot(E2, EV, a * smooth((u - 10.6) / 0.5), 12);
    dot(R, EV, a * smooth((u - 10.8) / 0.6), 13);
    // θ between a flat line and the line of equal time, at R
    const ta = la * smooth((u - 16.6) / 0.6) * (1 - smooth((u - INS) / 0.8));
    if (ta > 0) {
      const { g } = s, r = unit * 0.9;
      g.strokeStyle = `rgba(${P_COL},${ta})`; g.lineWidth = 1.6;
      g.beginPath(); g.arc(X(R[0]), Y(R[1]), r, -THETA, 0); g.stroke();
      D.text(s, 'θ', X(R[0]) + (r + fs * 0.7) * Math.cos(THETA / 2), Y(R[1]) - (r + fs * 0.7) * Math.sin(THETA / 2), fs, ta, D.serif(fs), P_COL);
    }
    // labels; those that lines run past get a dark backing so they stay readable
    const lab = (txt, P, al, rgb, side, back = false) => {
      if (al <= 0) return;
      const x = X(P[0]) + side * fs * 0.8, y = Y(P[1]) + fs * 0.1;
      if (back) {
        const { g } = s; g.font = D.sans(fs, 600); const w = g.measureText(txt).width;
        g.fillStyle = `rgba(4,6,13,${0.8 * al})`; g.beginPath();
        g.roundRect(side > 0 ? x - 3 : x - w - 3, y - fs * 0.7, w + 6, fs * 1.4, 4); g.fill();
      }
      D.text(s, txt, x, y, fs, al, D.sans(fs, 600), rgb, side > 0 ? 'left' : 'right');
    };
    lab('ct′ = 1 m', [E1[0] + 0.1, E1[1] - 0.32], a * smooth((u - 5.2) / 0.5), EV, 1, true);   // below the forward flash
    lab('ct′ = 3 m', E2, a * smooth((u - 10.6) / 0.5), EV, -1, true);
    lab('R', [R[0] - 0.12, R[1] - 0.32], a * smooth((u - 10.8) / 0.6), EV, -1, true);
    lab('mirrors', [BETA * 4.6 - MIR, 4.6], ma * 0.85, P_COL, -1);
    const ga = a * smooth((u - 21.5) / 0.8), narrow = s.W < 520;
    lab(narrow ? '1.75 m' : 'ct = 1.75 m', [-0.15, PB[1]], ga, S_COL, -1, true);
    lab(narrow ? '3.25 m' : 'ct = 3.25 m', [-0.15, PF[1]], ga, S_COL, -1, true);
  }

  Anim.register('spacetime', {
    duration: DURATION,
    poster: realOf(sh(40)),
    // score: calm and precise (pure tones, a low drone, a soft shimmer)
    music: { chords: [[53, 57, 60, 64, 67], [50, 57, 60, 64, 65], [46, 53, 57, 62, 64], [48, 55, 57, 62, 64]], bar: 8, pad: 'sine', cutoff: 900, drone: 0.09, shimmer: 0.3, volume: 0.29 },
    resize,
    info: {
      story, realOf, WAITS, CAPS, STORY, T_IN, INS, E1, E2, R, PF, PB, MIR,
      check() {   // the flash construction, checked with the Lorentz transformation
        const tp = ([x, c]) => [+(GAMMA * (x - BETA * c)).toFixed(4), +(GAMMA * (c - BETA * x)).toFixed(4)];
        return { E1: tp(E1), E2: tp(E2), R: tp(R), PF: tp(PF), PB: tp(PB), slope: +((PF[1] - PB[1]) / (PF[0] - PB[0])).toFixed(4),
          groundCt: [PB[1], PF[1]], mirror: MIR, reading: CAPS.map(([a, b, txt]) => +(txt.length / (realOf(b) - realOf(a) - 0.6)).toFixed(1)) };
      },
    },
    frame(s, tr) {
      const tS = story(tr), t = old(tS);      // tS: the whole story; t: the original timeline (frozen during the insert)
      const insQ = fade(tS, T_IN + 4.6, T_IN + INS + 2.0, 0.6, 0.8);   // quieter background while the flashes play
      D.background(s, 0.28);
      const on = smooth((t - 3.6) / 1) * (1 - smooth((t - 47.2) / 0.7));
      axesS(s, on);
      // an object at rest at x = −3 m
      const rest = fade(t, 4.6, 24.6, 0.4, 0.8) * on, rc = clamp((t - 4.8) / 3.5, 0, 1) * CTMAX;
      if (rest > 0) {
        clip(s, () => D.glowLine(s, [[X(-3), Y(0)], [X(-3), Y(rc)]], C.good, rest, 1.5));
        if (rc < CTMAX) D.glowDot(s, X(-3), Y(rc), 12, C.good, rest);
        const fs = Math.round(clamp(s.W / 70, 11, 16));
        D.text(s, 'at rest', X(-3) - fs * 0.4, Y(0.5), fs, rest, D.sans(fs, 600), C.good, 'right');
      }
      light(s, t, fade(t, 9.3, 47.2, 0.4, 0.7) * on);
      // the rocket's world line, then its axes swinging from S's axes to S′'s
      const swing = smooth((t - 19.4) / 3.2), beta = BETA;
      const wl = fade(t, 13.9, 19.6, 0.4, 0.4) * on, rcRocket = clamp((t - 14.0) / 3.2, 0, 1) * (CTMAX - 0.3);
      if (wl > 0) {
        clip(s, () => D.glowLine(s, [[X(0), Y(0)], [X(beta * rcRocket), Y(rcRocket)]], P_COL, wl, 1.6));
        D.glowDot(s, X(beta * rcRocket), Y(rcRocket), 14, P_COL, wl * (1 - insQ));   // hidden while the flashes play (it would sit still)
        const fs = Math.round(clamp(s.W / 70, 11, 16));
        if (rcRocket > 3) D.text(s, 'rocket, 0.60c', X(beta * 3.4) + fs * 0.6, Y(3.4), fs, wl * (1 - insQ), D.sans(fs, 600), P_COL, 'left');
      }
      arc(s, -Math.PI / 2, -Math.PI / 2 + THETA, unit * 1.3, P_COL, fade(t, 15.5, 33.4, 0.6, 0.6) * on, 'θ');
      if (t >= 19.4) {
        const b = lerp(0.001, beta, swing);
        axesP(s, b, on * (t < 19.9 ? smooth((t - 19.4) / 0.5) : 1), smooth((t - 22.6) / 1.5) * on);
        arc(s, 0, -Math.atan(b), unit * 1.6, P_COL, fade(t, 21.0, 33.4, 0.6, 0.6) * on, 'θ');
      }
      // simultaneity
      const sim = fade(t, 24.9, 33.6, 0.5, 0.6) * on;
      if (sim > 0) {
        D.line(s, X(-XMAX), Y(EVC), X(XMAX), Y(EVC), BLUE, 0.8 * sim * (1 - smooth((t - 29) / 0.8) * 0.6), 1.6, [6, 5]);
        const p = smooth((t - 29.1) / 1.6) * sim;
        if (p > 0) for (const xe of [-EVX, EVX]) {
          const cMeet = (EVC - BETA * xe) / (1 - BETA * BETA);            // where the line ∥ x′ meets ct′
          const xm = BETA * cMeet;
          D.line(s, X(xe), Y(EVC), X(lerp(xe, xm, p)), Y(lerp(EVC, cMeet, p)), P_COL, 0.95 * p, 1.6, [6, 5]);
          if (p > 0.95) D.glowDot(s, X(xm), Y(cMeet), 12, P_COL, sim);
        }
        event(s, -EVX, EVC, "A", sim, true); event(s, EVX, EVC, "B", sim, true);
      }
      // curves of equal interval and time dilation
      const hy = fade(t, 33.7, 47.2, 0.8, 0.7) * on;
      if (hy > 0) {
        clip(s, () => {
          for (let k = 1; k <= 4; k++) {
            const pts = [];
            for (let u = -2.4; u <= 2.4; u += 0.04) pts.push([X(k * Math.sinh(u)), Y(k * Math.cosh(u))]);
            D.glowLine(s, pts, C.field, hy * 0.75, 1.1);
            D.glowDot(s, X(0), Y(k), 9, S_COL, hy);
            D.glowDot(s, X(BETA * GAMMA * k), Y(GAMMA * k), 9, P_COL, hy);
          }
        });
        const td = fade(t, 38.3, 47.2, 0.6, 0.7) * on, fs = Math.round(clamp(s.W / 70, 11, 16));
        if (td > 0) {
          const xm = BETA * GAMMA * 2, cm = GAMMA * 2;
          D.line(s, X(0), Y(cm), X(xm), Y(cm), C.white, 0.8 * td, 1.4, [5, 4]);
          D.text(s, 'ct = 2.5 m', X(0) - fs * 0.5, Y(cm), fs, td, D.sans(fs, 600), S_COL, 'right');
          D.text(s, 'ct′ = 2 m', X(xm) + fs * 0.9, Y(cm) + fs * 0.2, fs, td, D.sans(fs, 600), P_COL, 'left');
        }
      }
      radar(s, tS, tr, on);
      moving(s, t, tr, on * (1 - insQ));
      D.captions(s, tS, CAPS);
      const ea = fade(t, 43.0, 47.6, 0.9, 0.8);
      if (ea > 0) {
        s.g.fillStyle = `rgba(4,6,13,${0.7 * ea})`; s.g.fillRect(0, 0, s.W, s.H);
        const s1 = Math.round(clamp(s.W / 22, 24, 54)), s2 = Math.round(clamp(s.W / 48, 14, 22));
        D.text(s, 'γ = 1 / √(1 − v²/c²)', s.W / 2, s.H * 0.36, s1, ea, D.serif(s1));
        D.text(s, 'At 0.60c, γ = 1 / √0.64 = 1.25', s.W / 2, s.H * 0.36 + s1 * 1.2, s2, ea * 0.85, D.sans(s2));
        D.text(s, '(ct)² − x² = (ct′)² − (x′)²', s.W / 2, s.H * 0.36 + s1 * 2.4, Math.round(s1 * 0.7), ea * 0.9, D.serif(Math.round(s1 * 0.7)));
        s.g.font = D.sans(s2); D.text(s, D.wrap(s, 'The space–time interval is the same in every frame', s.W - 40), s.W / 2, s.H * 0.36 + s1 * 3.3, s2, ea * 0.85, D.sans(s2));
      }
      D.title(s, t, 0.4, 3.8, 'Space–time diagrams', 'How two observers see the same events (HL)');
      D.vignette(s, tr, DURATION);
    },
  });
})();
