/* A.5 (HL) The light clock: why a moving clock runs slow, and where the space–time interval comes from
   (teacher's request, December 2026, from slides 49–56 and 108 of the A.5 deck; Dobson in S′, Nosbod in S).
   Numbers (a 3–4–5 triangle): mirrors L = 2.0 m apart; v = 0.60c, γ = 1/√(1 − 0.36) = 1.25.
     Dobson (S′): the light goes up 2.0 m and down 2.0 m, so cΔt′ = 4.0 m, Δx′ = 0 (proper time);
       Δt′ = 4.0 ÷ 3.00 × 10⁸ = 1.33 × 10⁻⁸ s = 13 ns.
     Nosbod (S): cΔt = γ cΔt′ = 5.0 m; Δx = vΔt = 0.60 × 5.0 = 3.0 m; each half of the zigzag √(2.0² + 1.5²) = 2.5 m.
     Pythagoras: (cΔt)² = (cΔt′)² + (Δx)²: 25 = 16 + 9. Interval: 4.0² − 0² = 5.0² − 3.0² = 16 m².
     Newton (Galilean): the light keeps the room's sideways speed and goes up at c, so the tick takes the same time;
       it returns 0.60 × 4.0 = 2.4 m along, and along the zigzag its speed would be √(c² + v²) = √1.36 c = 1.17c.
     Lengths at right angles to the motion are unchanged, so the mirrors are 2.0 m apart in S as well; along the motion
       the room (1.4 m wide in S′) is drawn length-contracted in S, 1.4 ÷ 1.25 = 1.12 m (independent review, December 2026).
   Unfolding: reflecting the zigzag's second half in the top mirror (the line y = 2.0 m) maps (3.0, 0) to (3.0, 4.0),
   so the light's path becomes the straight line from (0, 0) to (3.0, 4.0): sides 3.0, 4.0 and 5.0 m.
   On screen light moves 1.25 m of the picture each second (c), so a tick lasts 3.2 s for Dobson and 4.0 s for Nosbod:
   slowed down 3.2 ÷ 1.33 × 10⁻⁸ = 2.4 × 10⁸ times. The room moves 0.75 m s⁻¹ on screen (0.60c); the light's upward
   speed in S is 0.80c (1.0 m s⁻¹), so √(0.60² + 0.80²) = 1: the light's speed is c in both frames.
   No pauses: the clock keeps ticking (and the room keeps crossing) on the scene clock while captions are read. */
(() => {
  'use strict';
  const { D, C, clamp, smooth, fade, lerp } = Anim;
  const NB = ' ';
  const L = 2.0, BETA = 0.6, GAMMA = 1 / Math.sqrt(1 - BETA * BETA);
  const CS = 1.25;                          // c on screen: metres of the picture per second
  const TICK_A = 2 * L / CS;                // 3.2 s: one tick for Dobson
  const CT = GAMMA * 2 * L;                 // 5.0 m: cΔt for Nosbod
  const DX = BETA * CT;                     // 3.0 m: Δx
  const TICK_B = CT / CS;                   // 4.0 s
  const VS = BETA * CS;                     // 0.75 m s⁻¹: the room's speed on screen
  const NEWTON_X = BETA * 2 * L;            // 2.4 m: where Newton's flash would return
  const NEWTON_V = Math.sqrt(1 + BETA * BETA);   // 1.17 (× c)
  const LOOP = TICK_B + 1.0;                // one crossing of the room in the ground view: 5.0 s
  const AX = 1.5;                           // where the room stands in Dobson's view
  const P_COL = C.force, S_COL = '200,210,240', NEWT = '170,182,220', V_COL = C.vel, EV = C.white, BAD = C.pos;
  const MIRROR = '214,222,240';

  // ---------- captions (read at about 15 characters a second, as in the other animations) ----------
  const TXT = [
    `Dobson has a light clock: a flash of light bounces between two mirrors 2.0${NB}m apart. One tick is up to the top mirror and back down.`,
    `Dobson moves with the clock (his frame is S′). For him the light goes straight up and straight down: 4.0${NB}m each tick, so cΔt′${NB}=${NB}4.0${NB}m.`,
    `The flash leaves the bottom mirror and comes back to it: in S′ the two events happen at the same place, Δx′${NB}=${NB}0. So Δt′ is the proper time (Δt₀ in the data booklet).`,
    `Now the same clock in Nosbod’s frame (S): he stands on the ground, and Dobson’s room moves to the right at v${NB}=${NB}0.60c.`,
    `The mirrors are still 2.0${NB}m apart: lengths at right angles to the motion don’t change. (Along the motion the room is shorter: length contraction.)`,
    'The mirrors move while the light travels, so for Nosbod the light follows a zigzag: a longer path.',
    `And in S the flash leaves from one place and comes back at another: the two events are Δx${NB}=${NB}vΔt apart.`,
    'Predict: the light’s path is longer for Nosbod. Does a tick take longer for him too?',
    'Newton (Galilean relativity) would say no. The light would be like a ball thrown straight up in a moving train: it keeps the train’s sideways speed, and a tick takes the same time.',
    `But then, along the longer zigzag, the light would travel at √(c²${NB}+${NB}v²)${NB}=${NB}1.17c, not at c.`,
    'Einstein’s second postulate: light travels at c for every inertial observer. So on the longer path the light takes longer, and the tick lasts longer.',
    `The numbers that fit: while the light travels 5.0${NB}m, the room moves 0.60${NB}×${NB}5.0${NB}=${NB}3.0${NB}m. Check: each half of the zigzag is √(2.0²${NB}+${NB}1.5²)${NB}=${NB}2.5${NB}m.`,
    `So for Nosbod cΔt${NB}=${NB}5.0${NB}m each tick, but for Dobson cΔt′${NB}=${NB}4.0${NB}m. Nosbod measures the longer time.`,
    'Now unfold the zigzag: flip its second half up over the line of the top mirror. The light’s path becomes one straight line.',
    `This makes a right-angled triangle. Its vertical side is two mirror gaps, 4.0${NB}m: the light’s path for Dobson, cΔt′.`,
    `Its base is Δx${NB}=${NB}3.0${NB}m, how far the clock moves in S. Its long side is the light’s path for Nosbod, cΔt${NB}=${NB}5.0${NB}m.`,
    `Pythagoras: (cΔt)²${NB}=${NB}(cΔt′)²${NB}+${NB}(Δx)². Check: 5.0²${NB}=${NB}4.0²${NB}+${NB}3.0², since 25${NB}=${NB}16${NB}+${NB}9.`,
    `Rearrange: (cΔt′)²${NB}=${NB}(cΔt)²${NB}−${NB}(Δx)².`,
    `In Dobson’s frame the flash leaves and returns at the same place, so Δx′${NB}=${NB}0. Subtracting (Δx′)² changes nothing, so…`,
    `(cΔt′)²${NB}−${NB}(Δx′)²${NB}=${NB}(cΔt)²${NB}−${NB}(Δx)². Both sides are 16${NB}m². This is the space–time interval.`,
    'Dobson and Nosbod disagree about the time and the distance between the two events, but they agree on the interval. This is true for any two events: the interval is invariant.',
    `And Δt${NB}÷${NB}Δt′${NB}=${NB}5.0${NB}÷${NB}4.0${NB}=${NB}1.25, which is γ at 0.60c. The moving clock runs slow: Δt${NB}=${NB}γΔt′ (Δt${NB}=${NB}γΔt₀ in the data booklet), time dilation.`,
  ];
  const T0 = 4.4, GAP = 0.2, RATE = 15;
  const CAPS = []; {
    let t = T0;
    for (const txt of TXT) {
      let d = Math.max(4.6, txt.length / RATE + 1.2);
      if (txt.startsWith('Predict')) d += 6;
      CAPS.push([+t.toFixed(2), +(t + d).toFixed(2), txt]); t += d + GAP;
    }
  }
  const CA = (i) => CAPS[i][0], CB = (i) => CAPS[i][1];
  const T_B = CA(3), T_ZIG = CA(5), T_DX = CA(6), T_NEWT = CA(8), T_FAST = CA(9), T_EIN = CA(10), T_NUM = CA(11);
  const T_UNF = CA(13), T_VERT = CA(14), T_BASE = CA(15), T_PYTH = CA(16), T_REARR = CA(17), T_ZERO = CA(18);
  const T_INT = CA(19), T_GAM = CA(21);
  const END = CB(TXT.length - 1) + 0.4, DURATION = END + 10;

  // ---------- layout: the picture in metres (x across from the first event, y up from the bottom mirror) ----------
  const XL = -2.0, XR = 5.4, YB = -1.0, YT = 4.5;
  // The camera starts close (the room and the ground: x from −2.0 m to 5.0 m, y from −1.0 m to 3.2 m) and
  // pulls back to the whole box above when the zigzag unfolds; on wide screens it then slides left for the equations.
  const ZX = 1.5, ZY = 1.1, ZW = 7.0, ZH = 4.2;
  let unit = 50, wide = true, fs = 14, panel = null, cam = null;
  function resize(s) {
    const W = s.W, H = s.H, capFs = Math.round(clamp(W / 44, 15, 25));
    wide = W / H > 1.25 && W >= 600;
    const capH = capFs * (W < 520 ? 7 : 3.8), top = 14, aH = H - capH - top;
    const pw = wide ? W * 0.36 : 0, aW = W - (wide ? 30 : 16), aWs = W - pw - 30;
    const uZoom = Math.min(aW / ZW, aH / ZH), uFull = Math.min(aWs / (XR - XL), aH / (YT - YB));
    cam = { uZoom, uFull, cxZoom: W / 2, cxFull: W / 2, cxLeft: wide ? 15 + aWs / 2 : W / 2, cy: top + aH / 2 };
    fs = Math.round(clamp(W / 62, 11, 17));
    panel = wide ? { x: W - pw - 6, w: pw - 10, y: H * 0.1 } : { x: 14, w: W - 28, y: H * 0.08 };
  }
  let ox = 0, oy = 0;
  function setCamera(t) {
    const out = smooth((t - T_UNF - 0.2) / 2.2) * (1 - smooth((t - END) / 1.0));
    const left = wide ? smooth((t - T_PYTH + 0.4) / 1.6) * (1 - smooth((t - END) / 1.0)) : 0;
    unit = lerp(cam.uZoom, cam.uFull, out);
    const wx = lerp(ZX, (XL + XR) / 2, out), wy = lerp(ZY, (YB + YT) / 2, out);
    const sx = lerp(lerp(cam.cxZoom, cam.cxFull, out), cam.cxLeft, left);
    ox = sx - wx * unit; oy = cam.cy + wy * unit;
  }
  const X = (x) => ox + x * unit, Y = (y) => oy - y * unit;
  const P = (p) => [X(p[0]), Y(p[1])];

  // ---------- drawing ----------
  // k: the x-scale of everything in Dobson's room. 1 in his own frame; 1/γ = 0.80 in Nosbod's frame, where the room
  // moves at 0.60c and is length-contracted along the motion (heights are unchanged).
  // a stick figure, feet at (x, y), h metres tall
  function person(s, x, y, h, rgb, a, k = 1) {
    if (a <= 0) return;
    const { g } = s, r = 0.11 * h;
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = `rgba(${rgb},${a})`; g.lineWidth = Math.max(1.5, unit * 0.035); g.lineCap = 'round';
    g.beginPath(); g.ellipse(X(x), Y(y + h - r), r * unit * k, r * unit, 0, 0, Math.PI * 2); g.stroke();
    const neck = y + h - 2 * r, hip = y + 0.47 * h, w1 = 0.16 * h * k, w2 = 0.2 * h * k;
    g.beginPath();
    g.moveTo(X(x), Y(neck)); g.lineTo(X(x), Y(hip));
    g.moveTo(X(x - w1), Y(y)); g.lineTo(X(x), Y(hip)); g.lineTo(X(x + w1), Y(y));
    g.moveTo(X(x - w2), Y(neck - 0.3 * h)); g.lineTo(X(x), Y(neck - 0.08 * h)); g.lineTo(X(x + w2), Y(neck - 0.3 * h));
    g.stroke();
  }
  // a mirror: a bright bar with short hatching on its back (up = the hatching is above it)
  function mirror(s, x, y, a, up, k = 1) {
    if (a <= 0) return;
    const { g } = s, w = 0.36 * k;
    D.line(s, X(x - w), Y(y), X(x + w), Y(y), MIRROR, 0.95 * a, Math.max(2.5, unit * 0.06));
    g.strokeStyle = `rgba(${MIRROR},${0.5 * a})`; g.lineWidth = 1;
    g.beginPath();
    for (let j = -w; j <= w + 1e-9; j += 0.12 * k) { g.moveTo(X(x + j), Y(y)); g.lineTo(X(x + j - 0.07 * k), Y(y + (up ? 0.1 : -0.1))); }
    g.stroke();
  }
  // Dobson's room: mirrors at y = 0 and y = L, Dobson standing beside the light, wheels on the ground
  function room(s, cx, a, withDobson = true, wheels = true, k = 1) {
    if (a <= 0) return;
    const { g } = s;
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = `rgba(${P_COL},${0.85 * a})`; g.lineWidth = 1.8;
    g.fillStyle = `rgba(255,170,85,${0.05 * a})`;
    g.beginPath(); g.rect(X(cx - 0.7 * k), Y(2.15), 1.4 * k * unit, 2.3 * unit); g.fill(); g.stroke();
    mirror(s, cx, L, a, true, k); mirror(s, cx, 0, a, false, k);
    D.line(s, X(cx), Y(-0.15), X(cx), Y(-0.1), MIRROR, 0.6 * a, 2);
    if (withDobson) person(s, cx + 0.38 * k, -0.15, 1.5, P_COL, a, k);
    if (wheels) for (const dx of [-0.45, 0.45]) {
      g.strokeStyle = `rgba(${P_COL},${0.8 * a})`; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(X(cx + dx * k), Y(-0.27), 0.11 * unit * k, 0.11 * unit, 0, 0, Math.PI * 2); g.stroke();
    }
  }
  // a dashed outline where the room was at an event (in Nosbod's frame, so contracted)
  function ghostRoom(s, cx, a, y0 = -0.15, y1 = 2.15, k = 1 / GAMMA) {
    if (a <= 0) return;
    const { g } = s;
    g.strokeStyle = `rgba(${P_COL},${0.4 * a})`; g.lineWidth = 1.2; g.setLineDash([5, 5]);
    g.beginPath(); g.rect(X(cx - 0.7 * k), Y(Math.max(y0, y1)), 1.4 * k * unit, Math.abs(y1 - y0) * unit); g.stroke(); g.setLineDash([]);
  }
  function label(s, txt, x, y, a, rgb, align = 'center', size = fs, weight = 600, back = true) {
    if (a <= 0) return;
    const { g } = s; g.font = D.sans(size, weight);
    const lines = Array.isArray(txt) ? txt : [txt];
    if (back) {
      const w = Math.max(...lines.map((l) => g.measureText(l).width)), hgt = size * (1.3 * lines.length + 0.1);
      const x0 = align === 'left' ? x - 3 : align === 'right' ? x - w - 3 : x - w / 2 - 3;
      g.fillStyle = `rgba(4,6,13,${0.75 * a})`; g.beginPath(); g.roundRect(x0, y - size * 0.75, w + 6, hgt, 4); g.fill();
    }
    D.text(s, lines, x, y, size, a, D.sans(size, weight), rgb, align);
  }
  // a double-headed measuring arrow with a label
  function measure(s, x1, y1, x2, y2, rgb, a, txt, lx, ly, align = 'center') {
    if (a <= 0) return;
    D.arrow(s, X((x1 + x2) / 2), Y((y1 + y2) / 2), X(x2), Y(y2), rgb, a, '', { width: 1.5, head: 8, blur: 0 });
    D.arrow(s, X((x1 + x2) / 2), Y((y1 + y2) / 2), X(x1), Y(y1), rgb, a, '', { width: 1.5, head: 8, blur: 0 });
    if (txt) label(s, txt, X(lx), Y(ly), a, rgb, align);
  }
  const dot = (s, p, rgb, a, r = 10) => { if (a > 0) D.glowDot(s, X(p[0]), Y(p[1]), r, rgb, a); };

  // the light's height above the bottom mirror, d metres of picture after leaving it, going up at speed u (× c)
  const height = (d, u) => { const h = d * u; return h <= L ? h : 2 * L - h; };

  // ---------- Dobson's frame (S′): the room at rest ----------
  function partA(s, t) {
    const a = fade(t, 3.2, T_B + 0.6, 0.8, 0.9);
    if (a <= 0) return;
    room(s, AX, a, true, false);
    // the flash: up and down for ever, one tick every 3.2 s
    const u = ((t - 3.4) % TICK_A + TICK_A) % TICK_A, d = u * CS, y = height(d, 1);
    const run = smooth((t - 3.4) / 0.4);
    const tail = [];
    for (let k = 0; k <= 12; k++) { const dd = Math.max(0, d - k * 0.06); tail.push([X(AX), Y(height(dd, 1))]); }
    D.glowLine(s, tail, C.light, 0.55 * a * run, 1.4);
    dot(s, [AX, y], C.light, a * run, 12);
    // a flash leaves (and arrives) at the bottom mirror at the start of every tick
    const flash = 1 - smooth(Math.min(u, TICK_A - u) / 0.35);
    dot(s, [AX, 0], EV, 0.8 * a * run * flash, 18);
    // labels
    const la = a * smooth((t - CA(0) - 1.0) / 0.6);
    measure(s, AX - 0.95, 0, AX - 0.95, L, MIRROR, la, '2.0 m', AX - 1.1, 1.0, 'right');
    label(s, 'Dobson (S′)', X(AX), Y(2.55), la, P_COL);
    const ca = a * smooth((t - CA(1) - 2.0) / 0.6);
    label(s, ['light path each tick:', `cΔt′ = 4.0${NB}m`], X(AX + 0.85), Y(1.15), ca, C.light, 'left');
    const ea = a * smooth((t - CA(2) - 0.6) / 0.6);
    dot(s, [AX, 0], EV, ea, 11);
    label(s, 'leaves', X(AX - 0.15), Y(-0.45), ea, EV, 'right', fs, 600, false);
    label(s, 'returns', X(AX + 0.15), Y(-0.45), ea, EV, 'left', fs, 600, false);
    label(s, `same place: Δx′ = 0`, X(AX), Y(-0.85), ea * smooth((t - CA(2) - 2.5) / 0.6), EV);
  }

  // ---------- Nosbod's frame (S): the room crosses the picture again and again ----------
  function partB(s, t) {
    const on = fade(t, T_B - 0.2, DURATION - 0.8, 0.9, 0.7);
    if (on <= 0) return;
    const fold = smooth((t - T_UNF - 0.2) / 1.0);                 // the moving room gives way to the triangle
    // the ground, with a mark every metre, and Nosbod
    const ga = on;
    D.line(s, X(-8), Y(-0.39), X(11), Y(-0.39), S_COL, 0.7 * ga, 1.4);
    for (let x = -8; x <= 11; x++) D.line(s, X(x), Y(-0.39), X(x), Y(-0.5), S_COL, 0.5 * ga, 1);
    person(s, -1.45, -0.39, 1.7, S_COL, ga);
    label(s, 'Nosbod (S)', X(-1.45), Y(-0.75), ga, S_COL, 'center', fs, 600, false);

    // the pinned picture of one tick: where the room was at the two events, and the light's zigzag
    const pin = on * smooth((t - T_ZIG - 1.2) / 0.8);
    const newtonDim = 1 - 0.75 * fade(t, T_NEWT, T_EIN + 1.5, 0.6, 1.0);
    const flip = smooth((t - T_UNF - 1.2) / 2.6);
    const cosF = Math.cos(Math.PI * flip);
    const yF = (y) => L - (L - y) * cosF;                          // reflection in the top mirror, as a flip
    if (pin > 0) {
      ghostRoom(s, 0, pin); ghostRoom(s, DX, pin);
      if (flip > 0) {                                             // the mirror image of the second room
        ghostRoom(s, DX, pin * smooth(flip / 0.3), yF(-0.15), yF(2.15));
        mirror(s, DX, yF(0), 0.6 * pin * smooth(flip / 0.3), cosF <= 0, 1 / GAMMA);
      }
      const zA = pin * newtonDim * (0.55 + 0.45 * fold);
      D.glowLine(s, [P([0, 0]), P([DX / 2, L])], C.light, zA, 1.5);
      if (flip > 0) D.line(s, X(DX / 2), Y(L), X(DX), Y(0), C.light, 0.3 * pin, 1.2, [4, 5]);
      D.glowLine(s, [P([DX / 2, L]), P([DX, yF(0)])], C.light, zA, 1.5);
    }

    // the moving room, crossing once every 5.0 s (it leaves x = 0 at the start of each tick)
    const ra0 = on * (1 - fold);
    if (ra0 > 0) {
      const ph = ((t - T_B) % LOOP + LOOP) % LOOP, sT = ph - 0.5;         // seconds since the flash left
      const fadeLoop = smooth(ph / 0.35) * (1 - smooth((ph - LOOP + 0.4) / 0.4));
      const ra = ra0 * fadeLoop, cx = VS * sT;
      room(s, cx, ra, true, true, 1 / GAMMA);
      D.arrow(s, X(cx - 0.35), Y(2.5), X(cx + 0.45), Y(2.5), V_COL, ra, '', { width: 2.2, head: 10 });
      label(s, 'v = 0.60c', X(cx + 0.55), Y(2.5), ra, V_COL, 'left', fs, 600, false);
      label(s, 'Dobson (S′)', X(cx), Y(2.95), ra * (1 - smooth((t - T_ZIG) / 0.8)), P_COL, 'center', fs, 600, false);
      measure(s, cx + 0.8, 0, cx + 0.8, L, MIRROR, ra * fade(t, CA(4) - 0.2, CB(4) + 0.3, 0.6, 0.8), '2.0 m', cx + 0.95, 1.0, 'left');
      // the real flash (hidden while Newton's idea is shown on its own)
      const realA = ra * (1 - fade(t, T_NEWT + 0.3, T_EIN + 0.4, 0.6, 0.6));
      const newtA = ra * fade(t, T_NEWT + 0.6, T_EIN + 4.2, 0.6, 1.2);
      const path = (u, tick) => {                                       // the light's path so far
        const d = clamp(sT, 0, tick) * CS, pts = [[0, 0]];
        const xNow = BETA * d, yNow = height(d, u);
        const half = L / u;                                              // picture metres travelled (upwards) at the top
        if (d > half) pts.push([BETA * half, L]);
        pts.push([xNow, yNow]); return pts;
      };
      // real light: sideways 0.60c, upwards 0.80c; Newton's: sideways 0.60c, upwards c
      const draw = (u, tick, rgb, al, dash) => {
        if (al <= 0 || sT < 0) return;
        const pts = path(u, tick).map(P);
        if (dash) { for (let k = 0; k < pts.length - 1; k++) D.line(s, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], rgb, 0.8 * al, 1.6, [5, 5]); }
        else D.glowLine(s, pts, rgb, 0.85 * al, 1.5);
        // once back on the bottom mirror, the flash rides on with it and fades
        const last = sT <= tick ? pts[pts.length - 1] : P([VS * sT, 0]), k = 1 - smooth((sT - tick) / 0.25);
        D.glowDot(s, last[0], last[1], 12, rgb, al * k);
      };
      draw(Math.sqrt(1 - BETA * BETA), TICK_B, C.light, realA, false);
      draw(1, TICK_A, NEWT, newtA, true);
      // the flash leaving (white) at the start of each tick
      dot(s, [0, 0], EV, ra * (1 - smooth(Math.abs(sT) / 0.35)), 18);
      if (newtA > 0.05 && sT > 0) {
        const nx = BETA * Math.min(sT, TICK_A) * CS, ny = height(Math.min(sT, TICK_A) * CS, 1);
        label(s, 'Newton?', X(nx) + fs * 0.9, Y(ny) - fs * 0.2, newtA * 0.9, NEWT, 'left', fs, 600, false);
      }
    }

    // Newton's zigzag, pinned while it is discussed: it returns at 2.4 m and needs 1.17c
    const nz = on * fade(t, T_NEWT + 4.8, T_EIN + 4.2, 0.8, 1.2);
    if (nz > 0) {
      const pts = [[0, 0], [NEWTON_X / 2, L], [NEWTON_X, 0]].map(P);
      for (let k = 0; k < 2; k++) D.line(s, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], NEWT, 0.75 * nz, 1.4, [5, 5]);
      const fa = nz * smooth((t - T_FAST - 0.8) / 0.6);
      label(s, `${NEWTON_V.toFixed(2)}c ?`, X(NEWTON_X / 2), Y(L + 0.95), fa, NEWT);
      const xa = nz * smooth((t - T_EIN - 1.0) / 0.5);           // crossed out once the postulate is stated
      if (xa > 0) {
        const c = [X(NEWTON_X / 2), Y(L + 0.95)], r = fs * 1.4;
        D.line(s, c[0] - r, c[1] - r * 0.6, c[0] + r, c[1] + r * 0.6, BAD, xa, 2.4);
        D.line(s, c[0] - r, c[1] + r * 0.6, c[0] + r, c[1] - r * 0.6, BAD, xa, 2.4);
      }
    }

    // the two events, for Nosbod at different places
    // (dimmed while Newton's version is shown, so there is only one bright return point)
    const ea = on * smooth((t - T_DX - 0.6) / 0.6) * newtonDim;
    if (ea > 0) {
      dot(s, [0, 0], EV, ea, 11); dot(s, [DX, 0], EV, ea, 11);
      const lab = 1 - smooth((t - T_UNF) / 0.8);
      label(s, 'leaves', X(-0.12), Y(0.28), ea * lab, EV, 'right');
      label(s, 'returns', X(DX + 0.12), Y(0.28), ea * lab, EV, 'left');
      const txt = t < T_NUM + 1.0 ? 'Δx = vΔt' : `Δx = 3.0${NB}m`;
      measure(s, 0, -0.62, DX, -0.62, S_COL, ea, txt, DX / 2, -0.86);
    }
    // the half-zigzags are 2.5 m long
    const ha = on * fade(t, T_NUM + 3.0, T_UNF + 0.8, 0.6, 0.6);
    label(s, `2.5${NB}m`, X(DX / 4 - 0.3), Y(L / 2 + 0.25), ha, C.light, 'right');
    label(s, `2.5${NB}m`, X(3 * DX / 4 + 0.3), Y(L / 2 + 0.25), ha, C.light, 'left');
    const ta = on * fade(t, CA(12) + 0.5, T_UNF + 0.8, 0.6, 0.6);
    label(s, `light path: cΔt = 5.0${NB}m`, X(DX / 2), Y(L + 0.95), ta, C.light);

    // the triangle
    const va = on * smooth((t - T_VERT - 0.6) / 0.8);
    if (va > 0) {
      D.glowLine(s, [P([DX, 0]), P([DX, 2 * L])], P_COL, va, 1.6);
      const r = 0.22;                                             // right-angle mark
      D.line(s, X(DX - r), Y(0), X(DX - r), Y(r), S_COL, va, 1.3); D.line(s, X(DX - r), Y(r), X(DX), Y(r), S_COL, va, 1.3);
      label(s, wide || s.W >= 520 ? ['cΔt′', `= 4.0${NB}m`] : ['cΔt′', `4.0${NB}m`], X(DX + 0.82), Y(2 * L - 0.55), va, P_COL, 'left');
    }
    const ba = on * smooth((t - T_BASE - 0.4) / 0.8);
    if (ba > 0) D.glowLine(s, [P([0, 0]), P([DX, 0])], S_COL, ba, 1.6);
    const hy = on * smooth((t - T_BASE - 2.6) / 0.8);
    if (hy > 0) {
      D.glowLine(s, [P([0, 0]), P([DX, 2 * L])], C.light, hy, 2.0);
      label(s, ['cΔt', `= 5.0${NB}m`], X(DX / 2 - 0.45), Y(L + 0.45), hy, C.light, 'right');
    }
    // keep the light moving along the unfolded path while the equations are read (once every 5.0 s)
    const ma = on * smooth((t - T_UNF - 4.0) / 0.8);
    if (ma > 0) {
      const ph = ((t - T_UNF - 4.0) % LOOP + LOOP) % LOOP, k = clamp(ph / TICK_B, 0, 1);
      const al = ma * smooth(ph / 0.3) * (1 - smooth((ph - TICK_B) / 0.4));
      dot(s, [DX * k, 2 * L * k], C.light, al, 12);
    }
  }

  // ---------- the equations ----------
  const EQS = [
    { t: T_PYTH + 0.6, txt: '(cΔt)² = (cΔt′)² + (Δx)²', rgb: C.text },
    { t: T_PYTH + 3.0, txt: '5.0² = 4.0² + 3.0²', rgb: C.muted, small: true },
    { t: T_REARR + 0.6, txt: '(cΔt′)² = (cΔt)² − (Δx)²', rgb: C.text },
    { t: T_ZERO + 1.5, txt: 'Δx′ = 0, so', rgb: P_COL, small: true },
    { t: T_INT + 0.4, txt: '(cΔt′)² − (Δx′)² = (cΔt)² − (Δx)²', rgb: C.text, box: true },
    { t: T_INT + 3.0, txt: '16 m² = 16 m²', rgb: C.muted, small: true },
    { t: T_GAM + 1.0, txt: 'Δt = γΔt′ = γΔt₀,  γ = 1.25', rgb: C.light },
  ];
  function equations(s, t) {
    const on = fade(t, T_PYTH, END + 0.2, 0.6, 0.6);
    if (on <= 0) return;
    const { g } = s;
    if (!wide) {                       // phones: the equations go over a darkened picture
      g.fillStyle = `rgba(4,6,13,${0.82 * on})`; g.fillRect(0, 0, s.W, s.H);
    }
    const big = Math.round(clamp(s.W / 38, 15, 26));
    let y = panel.y + big;
    for (const e of EQS) {
      const a = on * smooth((t - e.t) / 0.7);
      let size = e.small ? Math.round(big * 0.8) : big;
      g.font = D.serif(size, false);
      const w = g.measureText(e.txt).width, room = panel.w - (e.box ? 24 : 6);
      if (w > room) { size = Math.floor(size * room / w); g.font = D.serif(size, false); }
      const cx = panel.x + panel.w / 2;
      if (e.box && a > 0) {
        const bw = Math.min(panel.w, g.measureText(e.txt).width + 24), bh = size * 2.0;
        g.strokeStyle = `rgba(${BAD},${0.9 * a})`; g.lineWidth = 2;
        g.beginPath(); g.roundRect(cx - bw / 2, y - bh * 0.5, bw, bh, 6); g.stroke();
        const ls = Math.round(clamp(s.W / 70, 11, 15));
        D.text(s, 'space–time interval (Δs)²', cx, y + bh * 0.5 + ls * 0.9, ls, a, D.sans(ls, 700), BAD);
        D.text(s, e.txt, cx, y, size, a, D.serif(size, false), e.rgb);
        y += size * 3.1;
        continue;
      }
      D.text(s, e.txt, cx, y, size, a, D.serif(size, false), e.rgb);
      y += size * (e.small ? 1.7 : 1.9);
    }
  }

  Anim.register('light-clock', {
    duration: DURATION,
    poster: T_INT + 4,
    // score: a quiet, steady B minor, with a slow swell like a clock's breathing (no ticks)
    music: { chords: [[47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64], [42, 49, 54, 57, 61]], bar: 9, pad: 'sine', cutoff: 850, drone: 0.1, shimmer: 0.25, tremolo: 0.12, volume: 0.39 },
    resize,
    info: {
      CAPS, DURATION,
      check() {
        return {
          gamma: +GAMMA.toFixed(4), ctPrime: 2 * L, ct: +CT.toFixed(4), dx: +DX.toFixed(4),
          halfZigzag: +Math.hypot(L, DX / 2).toFixed(4), pythagoras: [+(CT * CT).toFixed(4), +(4 * L * L + DX * DX).toFixed(4)],
          interval: [+((2 * L) ** 2 - 0).toFixed(4), +(CT * CT - DX * DX).toFixed(4)],
          newtonX: +NEWTON_X.toFixed(4), newtonSpeed: +NEWTON_V.toFixed(4), tickNs: +(2 * L / 3.00e8 * 1e9).toFixed(2),
          slowdown: +(TICK_A / (2 * L / 3.00e8)).toExponential(2), upSpeedS: +Math.sqrt(1 - BETA * BETA).toFixed(4),
          reading: CAPS.map(([a, b, txt]) => +(txt.length / (b - a - 0.6)).toFixed(1)),
        };
      },
    },
    frame(s, t) {
      setCamera(t);
      D.background(s, 0.28);
      partA(s, t);
      partB(s, t);
      D.legend(s, [['dot', C.light, 'light'], ['line', P_COL, 'Dobson, frame S′'], ['line', S_COL, 'Nosbod, frame S'],
        ...(t > T_NEWT && t < T_EIN + 5 ? [['line', NEWT, 'Newton’s prediction']] : [])], fade(t, CA(0), END, 0.8, 0.8));
      equations(s, t);
      D.captions(s, t, CAPS);
      const ea = fade(t, END, DURATION - 0.2, 0.9, 0.8);
      if (ea > 0) {
        s.g.fillStyle = `rgba(4,6,13,${0.8 * ea})`; s.g.fillRect(0, 0, s.W, s.H);
        const s1 = Math.round(clamp(s.W / 26, 20, 46)), s2 = Math.round(clamp(s.W / 48, 14, 22));
        const fit = (txt, size) => { s.g.font = D.serif(size, false); const w = s.g.measureText(txt).width; return w > s.W - 40 ? Math.floor(size * (s.W - 40) / w) : size; };
        const e1 = '(cΔt′)² − (Δx′)² = (cΔt)² − (Δx)²', z1 = fit(e1, s1);
        D.text(s, e1, s.W / 2, s.H * 0.3, z1, ea, D.serif(z1, false));
        s.g.font = D.sans(s2);
        D.text(s, D.wrap(s, 'The space–time interval is the same in every frame, for any two events', s.W - 40), s.W / 2, s.H * 0.3 + z1 * 1.3, s2, ea * 0.85, D.sans(s2));
        const e2 = 'Δt = γΔt₀', z2 = fit(e2, s1);
        D.text(s, e2, s.W / 2, s.H * 0.3 + z1 * 3.0, z2, ea, D.serif(z2, false), C.light);
        s.g.font = D.sans(s2);
        D.text(s, D.wrap(s, 'Here Δt₀ = Δt′, the proper time. At 0.60c, γ = 1.25', s.W - 40), s.W / 2, s.H * 0.3 + z1 * 3.0 + z2 * 1.3, s2, ea * 0.85, D.sans(s2));
      }
      D.title(s, t, 0.4, 3.8, 'The light clock', 'Why a moving clock runs slow, and the space–time interval (HL)');
      D.vignette(s, t, DURATION);
    },
  });
})();
