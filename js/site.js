// Shared code used by every page: MathJax settings, the syllabus list,
// and the header, menu and footer.

// MathJax settings: $...$ for inline maths, $$...$$ for displayed equations.
window.MathJax = {
  tex: { inlineMath: [['$', '$'], ['\\(', '\\)']] },
  // On narrow screens, break long displayed equations onto a new line instead of making them scroll.
  output: { displayOverflow: 'linebreak', linebreaks: { inline: true } },
};

// Redraw the equations when the page's width changes: a phone turned sideways, a window resized, or a page first drawn
// in a window with no width (a hidden pane or tab). MathJax wraps a displayed equation to the width it finds when it first
// draws it and never re-wraps by itself, so a page drawn in a very narrow window would keep its equations stacked one
// symbol per line (seen in the preview pane, November 2026).
(function () {
  // Nothing to do where there is no page to draw (the checker, tools/check.mjs, reads this file without a browser).
  if (typeof document === 'undefined' || !document.documentElement || !window.addEventListener) return;
  let lastWidth = document.documentElement.clientWidth, timer;
  const redraw = () => {
    const width = document.documentElement.clientWidth;
    if (!width || Math.abs(width - lastWidth) < 8) return;
    const startup = window.MathJax && MathJax.startup;
    if (!startup || !startup.document || !startup.document.rerender) return; // MathJax isn't ready: try at the next change
    lastWidth = width;
    // 20 is MathJax's "compiled" state: measure the width again, then lay every equation out afresh.
    startup.promise = (startup.promise || Promise.resolve()).then(() => startup.document.rerender(20)).catch(console.error);
  };
  const later = () => { clearTimeout(timer); timer = setTimeout(redraw, 250); };
  window.addEventListener('resize', later);
  window.addEventListener('pageshow', later);
  document.addEventListener('visibilitychange', later);
})();

// The syllabus. Edit here to rename a topic; menus and topic lists update everywhere.
// hl: true marks topics that are HL only (as in the IB guide's syllabus roadmap).
// hlExtra: true marks topics for everyone that also have additional HL content.
window.SYLLABUS = [
  { id: 'A', title: 'Space, time and motion', topics: [
    { id: 'A.1', title: 'Kinematics' },
    { id: 'A.2', title: 'Forces and momentum' },
    { id: 'A.3', title: 'Work, energy and power' },
    { id: 'A.4', title: 'Rigid body mechanics', hl: true },
    { id: 'A.5', title: 'Galilean and special relativity', hl: true },
  ] },
  { id: 'B', title: 'The particulate nature of matter', topics: [
    { id: 'B.1', title: 'Thermal energy transfers' },
    { id: 'B.2', title: 'Greenhouse effect' },
    { id: 'B.3', title: 'Gas laws' },
    { id: 'B.4', title: 'Thermodynamics', hl: true },
    { id: 'B.5', title: 'Current and circuits' },
  ] },
  { id: 'C', title: 'Wave behaviour', topics: [
    { id: 'C.1', title: 'Simple harmonic motion', hlExtra: true },
    { id: 'C.2', title: 'Wave model' },
    { id: 'C.3', title: 'Wave phenomena', hlExtra: true },
    { id: 'C.4', title: 'Standing waves and resonance' },
    { id: 'C.5', title: 'Doppler effect', hlExtra: true },
  ] },
  { id: 'D', title: 'Fields', topics: [
    { id: 'D.1', title: 'Gravitational fields', hlExtra: true },
    { id: 'D.2', title: 'Electric and magnetic fields', hlExtra: true },
    { id: 'D.3', title: 'Motion in electromagnetic fields' },
    { id: 'D.4', title: 'Induction', hl: true },
  ] },
  { id: 'E', title: 'Nuclear and quantum physics', topics: [
    { id: 'E.1', title: 'Structure of the atom', hlExtra: true },
    { id: 'E.2', title: 'Quantum physics', hl: true },
    { id: 'E.3', title: 'Radioactive decay', hlExtra: true },
    { id: 'E.4', title: 'Fission' },
    { id: 'E.5', title: 'Fusion and stars' },
  ] },
];

// "A.1" -> "a1.html"
window.topicFile = (id) => id.replace('.', '').toLowerCase() + '.html';

// Link to the full IB data booklet (a Google Drive share link, set to "Anyone with the link").
// Used by the "Σ Equations" panel and the Resources page. Leave empty until there is a link.
// Never put the PDF itself in this website folder: it is copyrighted and this folder is public.
window.DATA_BOOKLET_URL = 'https://drive.google.com/open?id=1vtP7efHOuywaeqp1YeYcqorHjxl5r49-&usp=drive_fs';
// The annotated 2028 data booklet (first exams 2028), shared with school accounts. Used in the same places as DATA_BOOKLET_URL.
window.DATA_BOOKLET_2028_URL = 'https://drive.google.com/file/d/1qBKKdonH8niolrCUezJUjftQBiIURMZ3/view';

// Clean exam copies of the IB data booklet on Google Drive (school accounts only): 2025 for exams 2025–2027, 2028 for exams from 2028.
// Used by the main menu (Exams) and the two cards on the Resources page (data-exam-booklet="2025" / "2028").
window.EXAM_BOOKLETS = {
  '2025': 'https://drive.google.com/file/d/1JAMZvLZ6jOCbfV-qsI-xjOiwIaSBrtVc/view',
  '2028': 'https://drive.google.com/file/d/1SBA-hKsf5pci06hpLMzFkdgo0ddntw6b/view',
};

// Data-booklet equations for each topic, shown in the "Σ Equations" panel.
// Written from the 2025 IB Physics data booklet (same symbols), updated from the 2028 data booklet (first exams 2028);
// the labels are ours. Add a topic here when its notes page is written. Backslashes are doubled inside JS strings.
// Each equation is [label, TeX, HL?, '2028'?]: a third item `true` marks it HL only; a fourth item '2028' marks it as new
// in the 2028 data booklet (shown with a "New for 2028" tag). An equation the booklet merely rewrote is simply updated, with no tag.
window.DATA_BOOKLET = {
  'A.1': {
    equations: [
      ['Displacement from the average velocity', 's = \\frac{u + v}{2}\\,t'],
      ['Velocity after time t', 'v = u + at'],
      ['Displacement after time t', 's = ut + \\tfrac{1}{2}at^2'],
      ['Linking velocity and displacement (no t)', 'v^2 = u^2 + 2as'],
    ],
    note: 'These four equations only apply when the acceleration is constant. $s$ = displacement, $u$ = initial velocity, $v$ = final velocity, $a$ = acceleration, $t$ = time.',
    constants: ['g'],
  },
  'A.2': {
    equations: [
      ['Static friction (maximum is μ<sub>s</sub>F<sub>N</sub>)', 'F_f \\le \\mu_s F_N'],
      ['Dynamic friction', 'F_f = \\mu_d F_N'],
      ["Hooke's law (elastic restoring force)", 'F_H = -kx'],
      ["Viscous drag on a small sphere (Stokes' law)", 'F_d = 6\\pi\\eta r v'],
      ['Buoyancy', 'F_b = \\rho V g'],
      ['Weight', 'F_g = mg'],
      ['Momentum', 'p = mv'],
      ['Impulse', 'J = F\\Delta t'],
      ["Newton's second law", 'F = ma = \\frac{\\Delta p}{\\Delta t}'],
      ['Centripetal acceleration', 'a = \\frac{v^2}{r} = \\omega^2 r = \\frac{4\\pi^2 r}{T^2}'],
      ['Speed in circular motion', 'v = \\frac{2\\pi r}{T} = \\omega r'],
    ],
    constants: ['g'],
  },
  'A.3': {
    equations: [
      ['Work done by a constant force', 'W = Fs\\cos\\theta'],
      ['Kinetic energy', 'E_k = \\tfrac{1}{2}mv^2 = \\frac{p^2}{2m}'],
      ['Change in gravitational potential energy (near the Earth)', '\\Delta E_p = mg\\Delta h'],
      ['Elastic potential energy', 'E_H = \\tfrac{1}{2}k(\\Delta x)^2'],
      ['Power', 'P = \\frac{\\Delta W}{\\Delta t} = Fv'],
      ['Efficiency (energy)', '\\eta = \\frac{\\text{useful work out}}{\\text{total work in}}'],
      ['Efficiency (power)', '\\eta = \\frac{\\text{useful power out}}{\\text{total power in}}'],
    ],
    note: '$\\theta$ is the angle between the force and the displacement. 1 kWh = 3.6 MJ.',
    constants: ['g'],
  },
  'A.4': {
    equations: [
      ['Torque', '\\tau = Fr\\sin\\theta', true],
      ['Angular displacement (constant α)', '\\Delta\\theta = \\frac{\\omega_f + \\omega_i}{2}\\,t', true],
      ['Final angular velocity', '\\omega_f = \\omega_i + \\alpha t', true],
      ['Angular displacement after time t', '\\Delta\\theta = \\omega_i t + \\tfrac{1}{2}\\alpha t^2', true],
      ['Linking ω and Δθ (no t)', '\\omega_f^2 = \\omega_i^2 + 2\\alpha\\Delta\\theta', true],
      ['Moment of inertia (point masses)', 'I = \\sum mr^2', true],
      ["Newton's second law for rotation", '\\tau = I\\alpha', true],
      ['Angular momentum', 'L = I\\omega', true],
      ['Angular impulse', '\\Delta L = \\tau\\Delta t = \\Delta(I\\omega)', true],
      ['Rotational kinetic energy', 'E_k = \\tfrac{1}{2}I\\omega^2 = \\frac{L^2}{2I}', true],
    ],
    note: 'All of A.4 is HL. Angles in radians. Moments of inertia of particular shapes (disc, sphere, rod…) are given in the question when needed.',
    constants: ['g'],
  },
  'A.5': {
    equations: [
      ['Galilean transformation', "x' = x - vt \\qquad t' = t", true],
      ['Galilean velocity addition', "u' = u - v", true],
      ['Lorentz factor', '\\gamma = \\frac{1}{\\sqrt{1 - \\frac{v^2}{c^2}}}', true],
      ['Lorentz transformation (position)', "x' = \\gamma(x - vt)", true],
      ['Lorentz transformation (time)', "t' = \\gamma\\left(t - \\frac{vx}{c^2}\\right)", true],
      ['Relativistic velocity addition', "u' = \\frac{u - v}{1 - \\frac{uv}{c^2}}", true],
      ['Space-time interval (invariant)', '(\\Delta s)^2 = (c\\Delta t)^2 - (\\Delta x)^2', true],
      ['Time dilation', '\\Delta t = \\gamma\\,\\Delta t_0', true],
      ['Length contraction', 'L = \\frac{L_0}{\\gamma}', true],
      ['World line angle on a space-time diagram', '\\tan\\theta = \\frac{v}{c}', true],
    ],
    note: 'All of A.5 is HL. $\\Delta t_0$ is the proper time (both events at the same place); $L_0$ is the proper length (measured at rest). The Lorentz equations also hold for intervals: $\\Delta x\' = \\gamma(\\Delta x - v\\Delta t)$.',
    constants: ['c'],
  },
  'B.1': {
    equations: [
      ['Density', '\\rho = \\frac{m}{V}'],
      ['Average kinetic energy of a particle', '\\overline{E}_k = \\tfrac{3}{2}k_B T'],
      ['Specific heat capacity', 'Q = mc\\Delta T'],
      ['Specific latent heat', 'Q = mL'],
      ['Rate of thermal energy transfer by conduction', '\\frac{\\Delta Q}{\\Delta t} = -kA\\frac{\\Delta T}{\\Delta x}'],
      ['Stefan–Boltzmann law (luminosity)', 'L = \\sigma A T^4'],
      ['Apparent brightness', 'b = \\frac{L}{4\\pi d^2}'],
      ['Intensity (power per unit area)', 'I = \\frac{P}{A}', false, '2028'],
      ["Wien's displacement law", '\\lambda_{\\max} T = 2.9 \\times 10^{-3}\\ \\text{m K}'],
    ],
    note: 'New for 2028: $\\overline{E}_k = \\tfrac{3}{2}k_BT$ is for an ideal monatomic gas; luminosity means radiated power; apparent brightness is the intensity of the light received. Always use kelvin in $\\overline{E}_k$, $L = \\sigma AT^4$ and Wien\'s law: $T/\\text{K} = \\theta/{}^\\circ\\text{C} + 273$. A temperature <em>change</em> $\\Delta T$ is the same in K and °C. The minus sign in the conduction equation just shows that energy flows towards the colder side.',
    constants: ['kB', 'sigma'],
  },
  'B.2': {
    equations: [
      ['Emissivity', 'e = \\frac{\\text{power radiated per unit area}}{\\sigma T^4}'],
      ['Albedo', '\\alpha = \\frac{\\text{total scattered power}}{\\text{total incident power}}'],
      ['Power radiated (from the emissivity)', 'P = e\\sigma AT^4'],
      ['Mean incoming solar intensity over the Earth', '\\frac{S}{4}'],
      ['Stefan–Boltzmann law (from B.1)', 'L = \\sigma AT^4'],
    ],
    note: 'Energy balance per square metre: $(1 - \\alpha)\\frac{S}{4} = e\\sigma T^4$. Only the first two equations are printed under B.2 in the data booklet; the others follow from them. Temperatures in kelvin.',
    constants: ['S', 'sigma'],
  },
  'B.3': {
    equations: [
      ['Pressure', 'P = \\frac{F}{A}'],
      ['Amount of substance', 'n = \\frac{N}{N_A}'],
      ['Fixed amount of gas', '\\frac{PV}{T} = \\text{constant}'],
      ['Ideal gas equation', 'PV = nRT = Nk_BT'],
      ['Pressure from molecular motion', 'P = \\tfrac{1}{3}\\rho v_{\\text{rms}}^2'],
      ['Internal energy of an ideal monatomic gas', 'U = \\tfrac{3}{2}Nk_BT = \\tfrac{3}{2}nRT'],
    ],
    note: '$v_{\\text{rms}}^2$ is the mean of the squared speeds. Temperatures in kelvin, volumes in $\\text{m}^3$ ($1\\ \\text{litre} = 10^{-3}\\ \\text{m}^3$). Use $R$ with moles and $k_B$ with numbers of molecules.',
    constants: ['NA', 'R', 'kB'],
  },
  'B.4': {
    equations: [
      ['First law of thermodynamics', 'Q = \\Delta U + W', true],
      ['Work done by a gas (constant pressure)', 'W = P\\Delta V', true],
      ['Change in internal energy (monatomic ideal gas)', '\\Delta U = \\tfrac{3}{2}nR\\Delta T = \\tfrac{3}{2}Nk_B\\Delta T', true],
      ['Entropy change', '\\Delta S = \\frac{\\Delta Q}{T}', true],
      ['Entropy from microstates', 'S = k_B\\ln\\Omega', true],
      ['Adiabatic change (monatomic ideal gas)', 'PV^{\\frac{5}{3}} = \\text{constant}', true],
      ['Efficiency', '\\eta = \\frac{\\text{useful work}}{\\text{input energy}}', true],
      ['Carnot efficiency', '\\eta_{\\text{Carnot}} = 1 - \\frac{T_c}{T_h}', true],
    ],
    note: 'All of B.4 is HL. $Q$ is energy supplied <em>to</em> the gas; $W$ is work done <em>by</em> the gas (negative for a compression). Work done is the area under a p–V graph; the net work in a cycle is the area enclosed. Temperatures in kelvin.',
    constants: ['R', 'kB'],
  },
  'B.5': {
    equations: [
      ['Current', 'I = \\frac{\\Delta q}{\\Delta t}'],
      ['Potential difference', 'V = \\frac{W}{q}'],
      ['Resistance', 'R = \\frac{V}{I}'],
      ['Resistivity', '\\rho = \\frac{RA}{L}'],
      ['Electrical power', 'P = IV = I^2R = \\frac{V^2}{R}'],
      ['Series: current and p.d.', 'I = I_1 = I_2 = \\ldots \\quad V = V_1 + V_2 + \\ldots'],
      ['Series: resistance', 'R_s = R_1 + R_2 + \\ldots'],
      ['Parallel: current and p.d.', 'I = I_1 + I_2 + \\ldots \\quad V = V_1 = V_2 = \\ldots'],
      ['Parallel: resistance', '\\frac{1}{R_p} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\ldots'],
      ['Emf and internal resistance', '\\varepsilon = I(R + r)'],
    ],
    note: 'Potential divider (not in the booklet): $V_{\\text{out}} = V_{\\text{in}}\\frac{R_2}{R_1 + R_2}$. Terminal p.d.: $V = \\varepsilon - Ir$. Ideal ammeters have zero resistance; ideal voltmeters have infinite resistance.',
    constants: ['e'],
  },
  'D.1': {
    equations: [
      ["Newton's law of gravitation", 'F = G\\frac{m_1m_2}{r^2}'],
      ['Gravitational field strength', 'g = \\frac{F}{m} = G\\frac{M}{r^2}'],
      ['Gravitational potential energy', 'E_p = -\\frac{Gm_1m_2}{r}', true],
      ['Gravitational potential', 'V_g = -\\frac{GM}{r}', true],
      ['Field strength and potential gradient', 'g = -\\frac{\\Delta V_g}{\\Delta r}', true],
      ['Work done moving a mass', 'W = m\\Delta V_g', true],
      ['Escape speed', 'v_{\\text{esc}} = \\sqrt{\\frac{2GM}{r}}', true],
      ['Orbital speed', 'v_{\\text{orbital}} = \\sqrt{\\frac{GM}{r}}', true],
    ],
    note: 'Measure $r$ from the centre of the mass. Kepler\'s third law, $T^2 = \\frac{4\\pi^2}{GM}r^3$, is not in the booklet: derive it from $\\frac{GMm}{r^2} = \\frac{mv^2}{r}$. HL: orbital energy $E = -\\frac{GMm}{2r}$.',
    constants: ['G', 'g'],
  },
  'D.2': {
    equations: [
      ["Coulomb's law", 'F = k\\frac{q_1q_2}{r^2}, \\quad k = \\frac{1}{4\\pi\\varepsilon_0}'],
      ['Electric field strength', 'E = \\frac{F}{q}'],
      ['Uniform field between parallel plates', 'E = \\frac{V}{d}'],
      ['Electric potential energy', 'E_p = k\\frac{q_1q_2}{r}', true],
      ['Electric potential', 'V_e = \\frac{kQ}{r}', true],
      ['Field strength and potential gradient', 'E = -\\frac{\\Delta V_e}{\\Delta r}', true],
      ['Work done moving a charge', 'W = q\\Delta V_e', true],
    ],
    note: 'Field from a point charge: $E = \\frac{kQ}{r^2}$. In a material, replace $\\varepsilon_0$ by its permittivity $\\varepsilon$. $1\\ \\text{eV} = 1.60 \\times 10^{-19}$ J.',
    constants: ['k', 'eps0', 'e'],
  },
  'D.3': {
    equations: [
      ['Force on a moving charge', 'F = qvB\\sin\\theta'],
      ['Force on a current-carrying conductor', 'F = BIL\\sin\\theta'],
      ['Magnetic field strength of a long straight wire', 'B = \\frac{\\mu_0 I}{2\\pi r}', false, '2028'],
      ['Force per unit length between parallel wires', '\\frac{F}{L} = \\mu_0\\frac{I_1I_2}{2\\pi r}'],
    ],
    note: 'Not in the booklet but derived from it: radius in a magnetic field $r = \\frac{mv}{qB}$; velocity selector $v = \\frac{E}{B}$; accelerating through a p.d. $\\frac{1}{2}mv^2 = qV$.',
    constants: ['e', 'me', 'mp', 'mu0'],
  },
  'D.4': {
    equations: [
      ['Magnetic flux', '\\Phi = BA\\cos\\theta', true],
      ["Faraday's law of induction", '\\varepsilon = -N\\frac{\\Delta\\Phi}{\\Delta t}', true],
      ['Emf induced in a moving straight conductor', '\\varepsilon = BvL', true],
    ],
    note: 'All of D.4 is HL. θ is the angle between B and the normal to the area. The minus sign is Lenz\'s law: the induced emf opposes the change of flux.',
  },
  'E.1': {
    equations: [
      ['Photon energy', 'E = hf'],
      ['Nuclear radius', 'R = R_0A^{1/3}', true],
      ['Energy levels of hydrogen (Bohr model)', 'E = -\\frac{13.6}{n^2}\\ \\text{eV}', true],
      ['Quantization of angular momentum', 'mvr = \\frac{nh}{2\\pi}', true],
    ],
    note: 'Also $c = f\\lambda$, so $E = \\frac{hc}{\\lambda}$. Photon energy equals the difference between two energy levels. $1\\ \\text{eV} = 1.60 \\times 10^{-19}$ J. HL closest approach (not in the booklet): $d = \\frac{k(2e)(Ze)}{E_k}$.',
    constants: ['h', 'c', 'e', 'k', 'me', 'u', 'R0'],
  },
  'E.2': {
    equations: [
      ['Photoelectric equation', 'E_{\\max} = hf - \\Phi', true],
      ['de Broglie wavelength', '\\lambda = \\frac{h}{p}', true],
      ['Compton shift', '\\Delta\\lambda = \\lambda_f - \\lambda_i = \\frac{h}{m_ec}(1 - \\cos\\theta)', true],
    ],
    note: 'All of E.2 is HL. Threshold frequency $f_0 = \\frac{\\Phi}{h}$. Stopping voltage: $eV_s = E_{\\max}$. For a particle accelerated through p.d. $V$: $p = \\sqrt{2meV}$. First diffraction minimum: $\\sin\\theta \\approx \\frac{\\lambda}{D}$.',
    constants: ['h', 'c', 'e', 'me'],
  },
  'E.3': {
    equations: [
      ['Mass–energy equivalence', 'E = mc^2'],
      ['Radioactive decay law', 'N = N_0e^{-\\lambda t}', true],
      ['Activity', 'A = \\lambda N = \\lambda N_0e^{-\\lambda t}', true],
      ['Half-life and decay constant', 'T_{1/2} = \\frac{\\ln 2}{\\lambda}', true],
    ],
    note: '$1\\ \\text{u} = 931.5\\ \\text{MeV}\\,c^{-2}$, so mass defect in u × 931.5 gives the binding energy in MeV. After $n$ half-lives the fraction left is $(\\frac{1}{2})^n$. Subtract background before halving a count rate.',
    constants: ['c', 'u', 'mp', 'mn', 'me', 'e'],
  },
  'E.4': {
    equations: [
      ['Mass–energy equivalence', 'E = mc^2'],
    ],
    note: 'Energy released $= \\Delta m\\,c^2$, where $\\Delta m$ = mass before − mass after (include every neutron). With masses in u, multiply $\\Delta m$ by 931.5 to get MeV. Power = energy per fission × fissions per second; efficiency = electrical ÷ thermal power.',
    constants: ['c', 'u', 'mn', 'e'],
  },
  'E.5': {
    equations: [
      ['Parallax distance', 'd\\,(\\text{parsec}) = \\frac{1}{p\\,(\\text{arc-second})}'],
      ['Stefan–Boltzmann law (luminosity)', 'L = \\sigma AT^4'],
      ['Apparent brightness', 'b = \\frac{L}{4\\pi d^2}'],
      ["Wien's displacement law", '\\lambda_{\\max} T = 2.9 \\times 10^{-3}\\ \\text{m K}'],
      ['Mass–energy equivalence', 'E = mc^2'],
    ],
    note: 'For a sphere $A = 4\\pi R^2$, so $R = \\sqrt{\\frac{L}{4\\pi\\sigma T^4}}$. Comparing with the Sun: $\\frac{R}{R_\\odot} = \\sqrt{\\frac{L}{L_\\odot}}\\left(\\frac{T_\\odot}{T}\\right)^2$. Use kelvin.',
    constants: ['sigma', 'c', 'u', 'au', 'ly', 'pc'],
  },
  // A third item `true` marks an equation as HL only (shown with an HL tag).
  'C.1': {
    equations: [
      ['Defining equation of SHM', 'a = -\\omega^2 x'],
      ['Period, frequency and angular frequency', 'T = \\frac{1}{f} = \\frac{2\\pi}{\\omega}'],
      ['Period of a mass–spring system', 'T = 2\\pi\\sqrt{\\frac{m}{k}}'],
      ['Period of a simple pendulum', 'T = 2\\pi\\sqrt{\\frac{l}{g}}'],
      ['Displacement', 'x = x_0\\sin(\\omega t + \\phi)', true],
      ['Velocity', 'v = \\omega x_0\\cos(\\omega t + \\phi)', true],
      ['Velocity at displacement x', 'v = \\pm\\,\\omega\\sqrt{x_0^2 - x^2}', true],
      ['Total energy', 'E_T = \\tfrac{1}{2}m\\omega^2 x_0^2', true],
      ['Potential energy', 'E_p = \\tfrac{1}{2}m\\omega^2 x^2', true],
    ],
    note: 'Use radians for $\\omega t + \\phi$.',
    constants: ['g'],
  },
  'C.2': {
    equations: [
      ['Wave speed', 'v = f\\lambda = \\frac{\\lambda}{T}'],
    ],
    note: 'Visible light: about 400 nm (violet) to 700 nm (red). The data booklet shows the wavelength range of each part of the EM spectrum.',
    constants: ['c'],
  },
  'C.4': {
    equations: [
      ['Wave speed (from C.2)', 'v = f\\lambda'],
    ],
    note: 'The data booklet has <strong>no</strong> standing-wave formulas. Work them out from a sketch: a whole number of half-wavelengths fits when both ends are the same (both nodes or both antinodes), and an odd number of quarter-wavelengths fits when one end is a node and the other an antinode.',
  },
  'C.5': {
    equations: [
      ['Doppler effect for light (v ≪ c)', '\\frac{\\Delta f}{f} = \\frac{\\Delta\\lambda}{\\lambda} \\approx \\frac{v}{c}'],
      ['Moving source (sound)', "f' = f\\left(\\frac{v}{v \\pm u_s}\\right)", true],
      ['Moving observer (sound)', "f' = f\\left(\\frac{v \\pm u_o}{v}\\right)", true],
    ],
    note: 'For light, $v$ is the relative speed of source and observer. For sound (HL), $v$ is the wave speed and $u_s$, $u_o$ are the speeds of the source and observer. Choose the sign that makes $f\'$ higher when they approach and lower when they separate.',
    constants: ['c'],
  },
  'C.3': {
    equations: [
      ["Snell's law", '\\frac{n_1}{n_2} = \\frac{\\sin\\theta_2}{\\sin\\theta_1} = \\frac{v_2}{v_1}'],
      ['Constructive interference', '\\text{path difference} = n\\lambda'],
      ['Destructive interference', '\\text{path difference} = \\left(n + \\tfrac{1}{2}\\right)\\lambda'],
      ["Young's double slit (fringe spacing)", 's = \\frac{\\lambda D}{d}'],
      ['Single slit: first minimum (θ in radians)', '\\theta = \\frac{\\lambda}{b}', true],
      ['Diffraction grating / multiple slits', 'n\\lambda = d\\sin\\theta', true],
    ],
    note: 'Angles are measured from the normal. $d$ = slit separation, $D$ = slit-to-screen distance, $b$ = slit width.',
    constants: ['c'],
  },
};
// The data booklet's "Mathematical equations" and "Uncertainties" sections (not tied to one topic), shown in the Σ panel as
// "Maths and uncertainties" and opened by default on the Skills page. Checked against the 2028 booklet, pages 2–3.
window.DATA_BOOKLET_MATHS = {
  title: 'Maths and uncertainties',
  equations: [
    ['Area of a triangle', 'A = \\tfrac{1}{2}(bh)'],
    ['Area of a circle', 'A = \\pi r^2'],
    ['Circumference of a circle', 'C = 2\\pi r'],
    ['Volume of a cuboid', 'V = lwh'],
    ['Volume of a cylinder', 'V = \\pi r^2 h'],
    ['Volume of a prism', 'V = Ah'],
    ['Volume of a sphere', 'V = \\tfrac{4}{3}\\pi r^3'],
    ['Surface area of a sphere', 'A = 4\\pi r^2', false, '2028'],
    ['Area of the curved surface of a cylinder', 'A = 2\\pi rh'],
    ['Components of a vector A at angle θ to the horizontal', 'A_H = A\\cos\\theta \\qquad A_V = A\\sin\\theta'],
    ['Trigonometric relationships', '\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta} \\qquad \\sin^2\\theta + \\cos^2\\theta = 1'],
    ['Percentage change', '\\frac{\\text{final value} - \\text{initial value}}{\\text{initial value}} \\times 100\\%', false, '2028'],
    ['Percentage difference', '\\frac{\\text{difference}}{\\left(\\frac{\\text{final value} + \\text{initial value}}{2}\\right)} \\times 100\\%', false, '2028'],
    ['Percentage error', '\\frac{\\text{measured value} - \\text{actual value}}{\\text{actual value}} \\times 100\\%', false, '2028'],
    ['Percentage uncertainty', '\\frac{\\text{absolute uncertainty}}{\\text{measured value}} \\times 100\\%', false, '2028'],
    ['Uncertainty: sum or difference, y = a ± b', '\\Delta y = \\Delta a + \\Delta b'],
    ['Uncertainty: product or quotient, y = ab/c', '\\frac{\\Delta y}{y} = \\frac{\\Delta a}{a} + \\frac{\\Delta b}{b} + \\frac{\\Delta c}{c}'],
    ['Uncertainty: power, y = aⁿ', '\\frac{\\Delta y}{y} = \\left|n\\frac{\\Delta a}{a}\\right|'],
  ],
  note: 'The four percentage equations are new in the 2028 data booklet, so that every exam uses the same definitions. More on these: the <a href="SKILLS_LINK">Skills page</a>.',
};

// Fundamental constants from the data booklet (add more as topics need them; check each value against the PDF).
window.CONSTANTS = {
  g: ["Acceleration of free fall (Earth's surface)", 'g = 9.8\\ \\text{m s}^{-2}'],
  c: ['Speed of light in a vacuum', 'c = 3.00 \\times 10^{8}\\ \\text{m s}^{-1}'],
  kB: ['Boltzmann constant', 'k_B = 1.38 \\times 10^{-23}\\ \\text{J K}^{-1}'],
  sigma: ['Stefan–Boltzmann constant', '\\sigma = 5.67 \\times 10^{-8}\\ \\text{W m}^{-2}\\,\\text{K}^{-4}'],
  NA: ['Avogadro constant', 'N_A = 6.02 \\times 10^{23}\\ \\text{mol}^{-1}'],
  R: ['Gas constant', 'R = 8.31\\ \\text{J K}^{-1}\\,\\text{mol}^{-1}'],
  e: ['Elementary charge', 'e = 1.60 \\times 10^{-19}\\ \\text{C}'],
  S: ['Solar constant', 'S = 1.36 \\times 10^{3}\\ \\text{W m}^{-2}'],
  G: ['Gravitational constant', 'G = 6.67 \\times 10^{-11}\\ \\text{N m}^2\\,\\text{kg}^{-2}'],
  k: ['Coulomb constant', 'k = 8.99 \\times 10^{9}\\ \\text{N m}^2\\,\\text{C}^{-2}'],
  eps0: ['Permittivity of free space', '\\varepsilon_0 = 8.85 \\times 10^{-12}\\ \\text{C}^2\\,\\text{N}^{-1}\\,\\text{m}^{-2}'],
  mu0: ['Permeability of free space', '\\mu_0 = 4\\pi \\times 10^{-7}\\ \\text{T m A}^{-1}'],
  me: ['Electron rest mass', 'm_e = 9.110 \\times 10^{-31}\\ \\text{kg}'],
  mp: ['Proton rest mass', 'm_p = 1.673 \\times 10^{-27}\\ \\text{kg}'],
  mn: ['Neutron rest mass', 'm_n = 1.675 \\times 10^{-27}\\ \\text{kg}'],
  h: ['Planck constant', 'h = 6.63 \\times 10^{-34}\\ \\text{J s}'],
  u: ['Unified atomic mass unit', '1\\ \\text{u} = 1.661 \\times 10^{-27}\\ \\text{kg} = 931.5\\ \\text{MeV}\\,c^{-2}'],
  R0: ['Fermi radius', 'R_0 = 1.20 \\times 10^{-15}\\ \\text{m}'],
  au: ['Astronomical unit', '1\\ \\text{AU} = 1.50 \\times 10^{11}\\ \\text{m}'],
  ly: ['Light year', '1\\ \\text{ly} = 9.46 \\times 10^{15}\\ \\text{m}'],
  pc: ['Parsec', '1\\ \\text{pc} = 3.26\\ \\text{ly}'],
};

// Keep a number and its unit together on one line ("13 s", "$t = 13$ s", "$u = 24$ $\text{m s}^{-1}$"):
// swaps the space between them for a non-breaking space. Runs on the page text before MathJax draws the equations,
// so it never changes anything inside $...$. Call window.glueUnits(element) on content added later (the question bank does).
window.glueUnits = (function () {
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻';
  const UNIT = `(?:kWh|mol|rad|min|MeV|keV|GeV|eV|[kMGmμµnp]?(?:m|s|g|N|J|W|Hz|V|A|C|Ω|Pa|T|Wb|F)|kg|°C|K|h|u|pc|ly|AU|dB|L|mL|%)`;
  const NBSP = ' ';
  // number (or closing bracket), space, unit, then any further unit parts that carry a power ("m s⁻¹", "J kg⁻¹ K⁻¹")
  const plain = new RegExp(`([\\d${SUP})]) (${UNIT}[${SUP}]*(?: ${UNIT}[${SUP}]+)*)(?![A-Za-zΩ°µμ])`, 'g');
  const unitStart = new RegExp(`^ (${UNIT}[${SUP}]*)(?![A-Za-zΩ°µμ])`);
  const unitEnd = new RegExp(` (${UNIT})$`);
  const mathUnit = /^\$\\(?:text|mathrm)\{/;
  const MATH = /(\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\])+\$)/;
  const gluePlain = (s) => s.replace(plain, (m, n, u) => n + NBSP + u.replace(/ /g, NBSP)).replace(/(\d) ± (?=\d)/g, `$1${NBSP}±${NBSP}`);

  // A non-breaking space next to an equation doesn't stop the browser breaking the line there, so:
  // "$u = 24$ $\text{m s}^{-1}$" becomes one equation, "$u = 24\ \text{m s}^{-1}$" (MathJax keeps 24 and its unit together),
  // and "24 $\text{m s}^{-1}$" is marked (START...END) to go inside a <span class="nobr">.
  const START = '';
  const END = '';
  function fix(text) {
    const parts = text.split(MATH); // even items: ordinary text; odd items: $...$ maths
    if (parts.length === 1) return gluePlain(text);
    for (let i = 1; i + 2 < parts.length; i += 2) {
      while (i + 2 < parts.length && !parts[i].startsWith('$$') && parts[i + 1] === ' ' && mathUnit.test(parts[i + 2])) {
        parts[i] = parts[i].slice(0, -1) + '\\ ' + parts[i + 2].slice(1);
        parts.splice(i + 1, 2);
      }
    }
    for (let i = 0; i < parts.length; i += 2) {
      let t = parts[i];
      const before = parts[i - 1];
      const after = parts[i + 1];
      if (before && !before.startsWith('$$') && /[\d})]\$$/.test(before)) t = t.replace(unitStart, NBSP + '$1'); // $t = 13$ s
      if (after && after.startsWith('$^')) t = t.replace(unitEnd, NBSP + '$1'); // 1000 kg m$^{-3}$
      t = gluePlain(t);
      if (after && mathUnit.test(after) && /[+\-−]?[\d.,]*\d $/.test(t)) {     // 24 $\text{m s}^{-1}$
        t = t.replace(/([+\-−]?[\d.,]*\d) $/, START + '$1 ');
        parts[i + 1] = after + END;
      }
      parts[i] = t;
    }
    return parts.join('');
  }

  return function glueUnits(rootEl) {
    if (!rootEl) return;
    const skip = 'script, style, textarea, .answer-box, code, pre, svg, mjx-container, .MathJax';
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (/\d/.test(n.nodeValue) && !n.parentElement.closest(skip) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const v = fix(n.nodeValue);
      if (v === n.nodeValue) return;
      if (!v.includes(START)) { n.nodeValue = v; return; }
      // Split the text around each marked number-and-unit and put that piece in a no-wrap span.
      const frag = document.createDocumentFragment();
      v.split(new RegExp(`(${START}[^${END}]*${END})`)).forEach((piece) => {
        if (!piece) return;
        if (piece.startsWith(START)) {
          const span = document.createElement('span');
          span.className = 'nobr';
          span.textContent = piece.slice(1, -1);
          frag.appendChild(span);
        } else frag.appendChild(document.createTextNode(piece));
      });
      n.replaceWith(frag);
    });
  };
})();

(function () {
  const body = document.body;
  const root = body.dataset.root || '';
  const section = body.dataset.section || '';
  const hlTag = '<span class="tag hl">HL only</span>';
  const hlExtraTag = '<span class="tag hl">+ HL extra</span>';

  // ----- "Skip to content" link: hidden until a keyboard user presses Tab -----
  const mainEl = document.querySelector('main');
  if (mainEl) {
    if (!mainEl.id) mainEl.id = 'main';
    const skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = '#' + mainEl.id;
    skip.textContent = 'Skip to content';
    body.prepend(skip);
  }

  // ----- Header and menu -----
  // Seven groups, each a link to its hub page plus a short dropdown of the pages inside it.
  // "sections" = the <body data-section> values that belong to the group (for the orange current-page underline).
  // A dropdown item is [label, href] (href relative to the site root), or [label, href, true] to open in a new tab
  // (Google Drive). An empty href shows the label greyed out as "coming soon".
  const groups = [
    { key: 'notes', label: 'Notes', href: 'themes/index.html', sections: ['themes', 'skills'], items: [
      ...SYLLABUS.map((t) => [`Theme ${t.id}: ${t.title}`, `themes/${t.id.toLowerCase()}.html`]),
      ['Physics skills', 'skills.html'],
    ] },
    { key: 'practise', label: 'Practise', href: 'questions.html', sections: ['questions', 'games', 'think', 'tok'], items: [
      ['Question bank', 'questions.html'],
      ['Review games', 'games.html'],
      ['Concept challenges and big questions', 'think/index.html'],
    ] },
    { key: 'exams', label: 'Exams', href: 'exam-technique.html', sections: ['exam'], items: [
      ['Exam tips', 'exam-technique.html'],
      ['Data booklet 2025 (exam copy)', EXAM_BOOKLETS['2025'], true],
      ['Data booklet 2028 (exam copy)', EXAM_BOOKLETS['2028'], true],
    ] },
    { key: 'experimental', label: 'Experimental', href: 'experimental/index.html', sections: ['experimental', 'ee'], items: [
      ['Practicals', 'experimental/practicals.html'],
      ['Collaborative Sciences Project', 'experimental/csp.html'],
      ['Internal assessment', 'experimental/ia.html'],
      ['IA builder', 'experimental/ia-builder.html'],
      ['Diagram maker', 'experimental/diagram-maker.html'],
      ['Graph maker', 'experimental/graph-maker.html'],
      ['Extended essay', 'ee/index.html'],
    ] },
    { key: 'resources', label: 'Resources', href: 'resources.html', sections: ['resources', 'news'], items: [
      ['Lesson slides', 'resources.html'],
      ['Annotated data booklet 2025', DATA_BOOKLET_URL, true],
      ['Annotated data booklet 2028', DATA_BOOKLET_2028_URL, true],
      ['Videos', 'resources/youtube.html'],
      ['Software and tools', 'resources/apps.html'],
      ['Simulations', 'resources/simulations.html'],
      ['Animations', 'animations/index.html'],
      ['Science news', 'news.html'],
    ] },
    { key: 'teachers', label: 'For teachers', href: 'teachers/index.html', sections: ['teachers'], items: [
      ['Lesson slide generator', 'teachers/slides.html'],
      ['Revision sheet builder', 'teachers/worksheets.html'],
    ] },
    { key: 'about', label: 'About', href: 'about.html', sections: ['about'], items: [
      ['About me', 'about.html'],
      ['Contact', 'about.html#contact'],
      ['Copyright and permission', 'about.html#copyright'],
    ] },
  ];
  // True when a link points at this page ("themes/index.html" and "themes/" are the same page; #links don't count)
  const samePage = (href) => {
    const u = new URL(href, location.href);
    const strip = (p) => p.replace(/index\.html$/, '');
    return !u.hash && u.origin === location.origin && strip(u.pathname) === strip(location.pathname);
  };
  const subLink = ([label, href, newTab]) => {
    if (!href) return `<li><span class="nav-soon">${label} (coming soon)</span></li>`;
    const url = /^https?:/.test(href) ? href : root + href;
    if (newTab) return `<li><a href="${url}" target="_blank" rel="noopener">${label} <span aria-hidden="true">↗</span><span class="visually-hidden"> (opens in a new tab)</span></a></li>`;
    return `<li><a href="${url}"${samePage(url) ? ' aria-current="page"' : ''}>${label}</a></li>`;
  };
  const header = document.getElementById('site-header');
  if (header) {
    header.className = 'site-header';
    header.innerHTML = `
      <div class="inner">
        <a class="brand" href="${root}index.html"><svg class="xyz-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 14V3M12 14L22 17M12 14L3 20"/><circle cx="12" cy="14" r="2.6"/></svg>Mr Silkstone's <span>Physics</span></a>
        <div class="header-tools">
          <a class="search-link" href="${root}search.html"${section === 'search' ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><span>Search</span></a>
          <button class="menu-btn" aria-expanded="false" aria-controls="site-nav">Menu</button>
        </div>
        <nav class="site-nav" id="site-nav" aria-label="Main">
          <ul class="nav-top">${groups.map((g) => {
            // The group holding this page gets the orange underline: aria-current "page" on its hub page, "true" on the pages inside it
            const current = g.sections.includes(section) ? (samePage(root + g.href) ? 'page' : 'true') : '';
            return `
            <li class="nav-group">
              <div class="nav-head"><a class="nav-label" href="${root}${g.href}"${current ? ` aria-current="${current}"` : ''}>${g.label}</a><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-${g.key}"><span class="visually-hidden">${g.label}: more pages</span><svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg></button></div>
              <ul class="nav-sub" id="nav-${g.key}">${g.items.map(subLink).join('')}</ul>
            </li>`;
          }).join('')}
          </ul>
        </nav>
      </div>`;
    const btn = header.querySelector('.menu-btn');
    const nav = header.querySelector('.site-nav');
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
      if (!open) closeAll();
    });

    // Dropdowns on wide screens. In the phone menu (Menu button) every group is shown with its links underneath,
    // and the small ▾ buttons are hidden, so none of this is needed there.
    const groupsEl = [...nav.querySelectorAll('.nav-group')];
    const labelOf = (li) => li.querySelector('.nav-label');
    const toggleOf = (li) => li.querySelector('.nav-toggle');
    const linksOf = (li) => [...li.querySelectorAll('.nav-sub a')];
    const setOpen = (li, open) => {
      li.classList.toggle('open', open);
      toggleOf(li).setAttribute('aria-expanded', open);
    };
    function closeAll(except) { groupsEl.forEach((li) => { if (li !== except) setOpen(li, false); }); }
    const openAndFocus = (li, which) => {
      closeAll(li);
      setOpen(li, true);
      const links = linksOf(li);
      if (links.length) links[which === 'last' ? links.length - 1 : 0].focus();
    };
    const phoneMenu = () => getComputedStyle(btn).display !== 'none';
    let hoverTimer;
    groupsEl.forEach((li, i) => {
      const label = labelOf(li);
      const toggle = toggleOf(li);
      // Click or tap the ▾ (or Enter/Space on it) to open or close; the label itself is an ordinary link to the hub page.
      toggle.addEventListener('click', () => {
        const open = !li.classList.contains('open');
        closeAll(li);
        setOpen(li, open);
      });
      // Mouse hover opens the dropdown; a short delay before closing lets the pointer reach it.
      li.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || phoneMenu()) return;
        clearTimeout(hoverTimer);
        closeAll(li);
        setOpen(li, true);
      });
      li.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'mouse' || phoneMenu()) return;
        hoverTimer = setTimeout(() => { if (!li.contains(document.activeElement)) setOpen(li, false); }, 250);
      });
      // Close when the keyboard focus leaves the group.
      li.addEventListener('focusout', (e) => {
        if (!li.contains(e.relatedTarget)) setOpen(li, false);
      });
      li.addEventListener('keydown', (e) => {
        if (phoneMenu()) return; // the phone menu is a plain list: Tab moves through it
        const links = linksOf(li);
        const el = document.activeElement;
        const inSub = links.includes(el);
        const k = e.key;
        if (k === 'Escape') {
          if (!li.classList.contains('open')) return;
          setOpen(li, false);
          toggle.focus();
        } else if (k === 'ArrowDown' || k === 'ArrowUp') {
          if (!inSub) openAndFocus(li, k === 'ArrowUp' ? 'last' : 'first');
          else links[(links.indexOf(el) + (k === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
        } else if ((k === 'Home' || k === 'End') && inSub) {
          links[k === 'Home' ? 0 : links.length - 1].focus();
        } else if (k === 'ArrowRight' && el === label) {
          toggle.focus();
        } else if (k === 'ArrowLeft' && el === toggle) {
          label.focus();
        } else if (k === 'ArrowRight' || k === 'ArrowLeft') {
          // Move to the next or previous group's label
          setOpen(li, false);
          const j = (i + (k === 'ArrowRight' ? 1 : -1) + groupsEl.length) % groupsEl.length;
          labelOf(groupsEl[j]).focus();
        } else if (k === ' ' && el === label) {
          openAndFocus(li, 'first'); // Space on a label opens its dropdown; Enter still follows the link
        } else return;
        e.preventDefault();
      });
    });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target)) closeAll(); });
  }

  // ----- Footer -----
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.innerHTML = `<div class="inner">A study guide for IB Diploma Programme Physics students.
      This site is not produced or endorsed by the International Baccalaureate Organization.
      <span class="copyright">© 2026 Mr Silkstone. All rights reserved. Please <a href="${root}about.html#contact">ask me</a> before copying or reproducing anything from this site. <a href="${root}about.html#copyright">More</a></span></div>`;
  }

  // ----- List of all themes: <div data-theme-list></div> -----
  document.querySelectorAll('[data-theme-list]').forEach((el) => {
    el.innerHTML = `<ul class="card-grid">${SYLLABUS.map((t) => `
      <li><a class="card" data-theme="${t.id}" href="${root}themes/${t.id.toLowerCase()}.html">
        <h3>Theme ${t.id}: ${t.title}</h3>
        <p>${t.topics.map((s) => s.id).join(' · ')}</p>
      </a></li>`).join('')}</ul>`;
  });

  // ----- Subtopics of one theme: <div data-topic-list="A"></div> -----
  document.querySelectorAll('[data-topic-list]').forEach((el) => {
    const theme = SYLLABUS.find((t) => t.id === el.dataset.topicList);
    if (!theme) return;
    el.innerHTML = `<ul class="card-grid">${theme.topics.map((s) => `
      <li><a class="card" data-theme="${theme.id}" href="${root}themes/${topicFile(s.id)}">
        <h3><span class="code">${s.id}</span>${s.title} ${s.hl ? hlTag : s.hlExtra ? hlExtraTag : ''}</h3>
      </a></li>`).join('')}</ul>`;
  });

  // ----- Previous / next links on subtopic pages: <body data-topic="A.1"> + <nav id="topic-nav"> -----
  const topicNav = document.getElementById('topic-nav');
  if (topicNav && body.dataset.topic) {
    const all = SYLLABUS.flatMap((t) => t.topics);
    const i = all.findIndex((s) => s.id === body.dataset.topic);
    const prev = all[i - 1];
    const next = all[i + 1];
    topicNav.className = 'topic-nav';
    topicNav.innerHTML =
      (prev ? `<a class="card" href="${topicFile(prev.id)}">← ${prev.id} ${prev.title}</a>` : '<span></span>') +
      (next ? `<a class="card next" href="${topicFile(next.id)}">${next.id} ${next.title} →</a>` : '');
  }

  // ----- "Joke of the day" box on the home page: <section id="joke">, jokes from js/jokes.js -----
  const jokeBox = document.getElementById('joke');
  if (jokeBox && window.JOKES && JOKES.length) {
    const q = jokeBox.querySelector('.joke-q');
    const a = jokeBox.querySelector('.joke-a');
    const reveal = jokeBox.querySelector('.joke-reveal');
    let current = -1;
    // Remember the last joke shown (on this device only), so a refresh never repeats it.
    try {
      const last = localStorage.getItem('lastJoke');
      if (last !== null) current = Number(last);
    } catch (e) { /* storage blocked: that's fine */ }
    function showJoke() {
      let i;
      do { i = Math.floor(Math.random() * JOKES.length); } while (JOKES.length > 1 && i === current);
      current = i;
      try { localStorage.setItem('lastJoke', i); } catch (e) { /* ignore */ }
      q.textContent = JOKES[i].q;
      a.textContent = JOKES[i].a;
      a.hidden = true;
      reveal.hidden = false;
      reveal.setAttribute('aria-expanded', 'false');
    }
    reveal.addEventListener('click', () => {
      a.hidden = false;
      reveal.hidden = true;
      reveal.setAttribute('aria-expanded', 'true');
      a.focus();
    });
    jokeBox.querySelector('.joke-next').addEventListener('click', showJoke);
    a.tabIndex = -1;
    showJoke();
    jokeBox.hidden = false;
  }

  // ----- Data booklet card on the Resources page uses DATA_BOOKLET_URL -----
  const bookletCard = document.querySelector('#data-booklet a');
  if (bookletCard) {
    if (DATA_BOOKLET_URL) {
      bookletCard.href = DATA_BOOKLET_URL;
    } else {
      bookletCard.removeAttribute('href');
      bookletCard.removeAttribute('target');
    }
  }
  const booklet2028Card = document.querySelector('#data-booklet-2028 a');
  if (booklet2028Card) booklet2028Card.href = DATA_BOOKLET_2028_URL;
  document.querySelectorAll('a[data-exam-booklet]').forEach((a) => { a.href = EXAM_BOOKLETS[a.dataset.examBooklet]; });

  // ----- Resources page: "Show slides" loads a Google Drive viewer only when pressed -----
  document.querySelectorAll('button[data-slides]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = document.getElementById(btn.getAttribute('aria-controls'));
      if (!box) return;
      if (!box.firstElementChild) {
        const frame = document.createElement('iframe');
        frame.src = 'https://drive.google.com/file/d/' + btn.dataset.slides + '/preview';
        frame.title = 'Slides: ' + btn.dataset.title;
        frame.allowFullscreen = true;
        box.appendChild(frame);
      }
      const show = box.hidden;
      box.hidden = !show;
      btn.setAttribute('aria-expanded', String(show));
      btn.textContent = show ? 'Hide slides' : 'Show slides';
    });
  });

  // ----- Topic pages: "Run simulation" loads an embedded simulation (e.g. PhET) only when pressed -----
  document.querySelectorAll('button[data-sim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = document.getElementById(btn.getAttribute('aria-controls'));
      if (!box) return;
      if (!box.firstElementChild) {
        const frame = document.createElement('iframe');
        frame.src = btn.dataset.sim;
        frame.title = 'Simulation: ' + btn.dataset.title;
        frame.allowFullscreen = true;
        box.appendChild(frame);
      }
      const show = box.hidden;
      box.hidden = !show;
      btn.setAttribute('aria-expanded', String(show));
      btn.textContent = show ? 'Hide simulation' : 'Run simulation';
    });
  });

  // ----- About page: contact form, sent to Formspree without leaving the page -----
  // (Without JavaScript the form still works: it posts to Formspree, which shows its own thank-you page.)
  document.querySelectorAll('form[data-formspree]').forEach((form) => {
    const status = form.querySelector('.contact-status');
    const button = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      button.disabled = true;
      status.className = 'contact-status';
      status.textContent = 'Sending…';
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('status ' + res.status);
        form.reset();
        status.classList.add('ok');
        status.textContent = 'Thank you: your message has been sent. I will reply by email.';
      } catch (err) {
        status.classList.add('error');
        status.textContent = 'Sorry, the message could not be sent. Please check your connection and try again in a moment.';
      } finally {
        button.disabled = false;
      }
    });
  });

  // ----- "Back to previous page" button at the bottom of every page -----
  let cameFromSite = false;
  try {
    const ref = new URL(document.referrer);
    // A different query counts as a different page (e.g. the concept challenges' theme lists, concepts.html?theme=B).
    cameFromSite = ref.origin === location.origin && ref.pathname + ref.search !== location.pathname + location.search;
  } catch (e) { /* no referrer: opened from a bookmark, a typed address or another site */ }
  const main = document.querySelector('main');
  if (main && section !== 'home') { // never on the home page
    // Where to go if the student didn't arrive from another page of this site.
    let fallbackHref = root + 'index.html';
    let fallbackLabel = 'home page';
    if (body.dataset.topic) {
      const theme = body.dataset.topic.charAt(0);
      fallbackHref = `${root}themes/${theme.toLowerCase()}.html`;
      fallbackLabel = `Theme ${theme}`;
    } else if (section === 'themes' && !/themes\/(index\.html)?$/.test(location.pathname)) {
      fallbackHref = root + 'themes/index.html';
      fallbackLabel = 'all themes';
    } else if (section === 'think' && /concepts\.html$/.test(location.pathname) && location.search) {
      fallbackHref = location.pathname; // a theme's or topic's list of concept challenges: back to the theme cards
      fallbackLabel = 'all themes';
    } else if (section === 'think' && !/think\/(index\.html)?$/.test(location.pathname)) {
      fallbackHref = root + 'think/index.html';
      fallbackLabel = 'Think deeper';
    }
    const back = document.createElement('p');
    back.className = 'page-back';
    back.innerHTML = cameFromSite
      ? `<a class="button secondary" href="${document.referrer}">← Back to previous page</a>`
      : `<a class="button secondary" href="${fallbackHref}">← Back to ${fallbackLabel}</a>`;
    if (cameFromSite) {
      // The browser's own "back" returns to the same scroll position on the previous page.
      back.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); history.back(); });
    }
    main.appendChild(back);
  }

  // In-page links (e.g. the contents list) jump without adding a history step,
  // so "Back to previous page" leaves the page instead of just scrolling up it.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    const target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    openAround(target);
    target.scrollIntoView();
    history.replaceState(null, '', '#' + id);
    // Move the keyboard focus too, so Tab carries on from the section the student jumped to.
    if (!target.matches('a[href], button, input, select, textarea, summary') && !target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });

  // Numbers and their units stay on one line (see window.glueUnits above). Done before MathJax draws the page.
  if (mainEl) glueUnits(mainEl);

  // ----- "Knowledge and science" box: starts partly shown, fading out, with a "Show more" button below -----
  // The heading is a button too. (Without JavaScript the box simply stays open.)
  const tokBoxes = [...document.querySelectorAll('section.tok')];
  tokBoxes.forEach((box, i) => {
    const h = box.querySelector(':scope > h2');
    if (!h) return;
    const inner = document.createElement('div');
    inner.className = 'tok-body';
    inner.id = 'tok-body' + (i ? '-' + i : '');
    while (h.nextSibling) inner.appendChild(h.nextSibling);
    box.appendChild(inner);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tok-toggle';
    btn.setAttribute('aria-controls', inner.id);
    btn.innerHTML = `<span class="tok-toggle-title">${h.innerHTML}</span>`;
    h.replaceChildren(btn);
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'tok-more-btn';
    more.setAttribute('aria-controls', inner.id);
    box.appendChild(more);
    let isOpen = false;
    const set = (open) => {
      isOpen = open;
      box.classList.toggle('closed', !open);
      btn.setAttribute('aria-expanded', String(open));
      more.setAttribute('aria-expanded', String(open));
      more.innerHTML = open ? 'Show less <span aria-hidden="true">▴</span>' : 'Show more <span aria-hidden="true">▾</span>';
    };
    btn.addEventListener('click', () => set(!isOpen));
    more.addEventListener('click', () => {
      set(!isOpen);
      if (!isOpen) box.scrollIntoView({ block: 'nearest' });
    });
    inner.addEventListener('click', () => { if (!isOpen) set(true); }); // tapping the faded text opens it too
    inner.addEventListener('focusin', () => { if (!isOpen) set(true); }); // so keyboard users never tab into hidden text
    box.openBox = () => set(true);
    set(false);
  });
  // ----- "Think deeper" line at the end of a topic page's Knowledge and science box -----
  // Counts this topic's items in think/*.json and links to them (shown only when there are some).
  if (body.dataset.topic && tokBoxes.length) addThinkLinks(body.dataset.topic, tokBoxes[0]);
  else if (section === 'skills' && tokBoxes.length) addThinkLinks('Skills', tokBoxes[0]); // the Skills page's challenges
  function addThinkLinks(topic, box) {
    const sets = [
      ['concepts', 'concept challenge', 'concept challenges'],
      ['big-questions', 'big question', 'big questions'],
    ];
    Promise.all(sets.map(([f]) => fetch(`${root}think/${f}.json`).then((r) => (r.ok ? r.json() : [])).catch(() => [])))
      .then((lists) => {
        const links = lists.map((list, i) => {
          const n = list.filter((it) => it.topic === topic || (it.topics || []).includes(topic)).length;
          const [f, one, many] = sets[i];
          return n ? `<a href="${root}think/${f}.html?topic=${topic}">${n} ${n === 1 ? one : many}</a>` : '';
        }).filter(Boolean);
        if (!links.length) return;
        const p = document.createElement('p');
        p.className = 'tok-more';
        p.innerHTML = `Think deeper on ${topic === 'Skills' ? 'these skills' : topic}: ${links.join(' · ')}`;
        (box.querySelector('.tok-body') || box).appendChild(p);
      });
  }
  // ----- Famous scientists: a box in the section of the topic page that their work fits best -----
  // Data: scientists.json, keyed by subtopic ("place" = the id of that section's <h2>). Plan: docs/FAMOUS_SCIENTISTS_PLAN.md.
  // The revision sheet builder (js/teachers.js) reads the same file.
  if (body.dataset.topic && mainEl) addScientists(body.dataset.topic);
  function addScientists(topic) {
    fetch(`${root}scientists.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((all) => {
      for (const s of all[topic] || []) {
        const h = document.getElementById(s.place);
        if (!h || h.tagName !== 'H2') continue; // the checker reports an unknown place
        // The section runs until the next <h2> (or a block that holds one, such as the HL banner or HL zone).
        let end = h.nextElementSibling;
        while (end && end.tagName !== 'H2' && !end.querySelector('h2') && !end.matches('.part-banner, .hl-end')) end = end.nextElementSibling;
        // The section's linking questions stay at its very end, after the box.
        let before = end;
        let prev = end ? end.previousElementSibling : h.parentNode.lastElementChild;
        while (prev && prev !== h && prev.matches('p.link-q')) { before = prev; prev = prev.previousElementSibling; }
        // An HL tag only on an SL+HL page (on an HL-only page everything is HL).
        const hlOnly = (window.SYLLABUS || []).flatMap((t) => t.topics).some((t) => t.id === topic && t.hl);
        const box = scientistBox(s, s.level === 'HL' && !hlOnly ? ' <span class="tag hl">HL</span>' : '');
        h.parentNode.insertBefore(box, before); // the text has no maths, so MathJax doesn't need to run again
      }
    });
  }
  function scientistBox(s, hlTag) {
    const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const c = s.credit || {};
    const licence = c.licenceUrl ? `<a href="${esc(c.licenceUrl)}" target="_blank" rel="noopener">${esc(c.licence)}</a>` : esc(c.licence);
    const box = document.createElement('aside');
    box.className = 'scientist';
    box.id = 'scientist-' + s.id;
    box.setAttribute('aria-label', 'Famous scientist: ' + s.name);
    box.innerHTML = `<div class="scientist-head">
        <img class="scientist-pic" src="${esc(root + s.image)}" alt="${esc(s.alt)}" loading="lazy">
        <div class="scientist-intro">
          <p class="scientist-kicker">Famous scientist${hlTag}</p>
          <h3>${esc(s.name)}</h3>
          <p class="scientist-meta">${esc(s.years)} · ${esc(s.origin)}</p>
          <p class="scientist-caption">${s.caption}</p>
        </div>
      </div>
      <details class="scientist-more"><summary>What ${esc(s.short || s.name)} achieved</summary>${s.achievements}</details>
      <p class="credit">Picture: ${esc(c.author)}, <a href="${esc(c.file)}" target="_blank" rel="noopener">Wikimedia Commons</a>, ${licence}. Resized.</p>`;
    return box;
  }

  // A link (or the address) pointing inside a closed box opens it first.
  function openAround(el) {
    const box = el.closest && el.closest('section.tok');
    if (box && box.openBox) box.openBox();
  }
  if (location.hash) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) openAround(t);
  }

  // ----- "↑ Contents" button: appears once the contents list has scrolled off the top of the screen -----
  const toc = mainEl && mainEl.querySelector('nav.toc');
  if (toc && 'IntersectionObserver' in window) {
    if (!toc.id) toc.id = 'contents';
    const tocBtn = document.createElement('a');
    tocBtn.className = 'toc-fab';
    tocBtn.href = '#' + toc.id;
    tocBtn.innerHTML = '<span aria-hidden="true">↑</span> Contents';
    tocBtn.setAttribute('aria-label', 'Back to the contents list');
    tocBtn.hidden = true;
    body.appendChild(tocBtn);
    new IntersectionObserver(([entry]) => {
      tocBtn.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
    }).observe(toc);
  }

  // ----- "Try it first": worked examples can hide their solutions so students attempt them first -----
  // Topic pages and pages with <body data-try-first>. Each .worked box is: h3, the question <p> (plus any diagram),
  // then the solution. Solutions start hidden (teacher's decision, November 2026); a student who picks
  // "Always show solutions" has that remembered on this device, so later pages start the same way.
  if (body.dataset.topic || body.dataset.tryFirst !== undefined) setUpTryFirst();

  function setUpTryFirst() {
    const examples = [];
    document.querySelectorAll('main .worked').forEach((box, i) => {
      // An optional <p class="hint"> (anywhere in the box) gets its own "Show hint" button.
      const hint = box.querySelector(':scope > .hint');
      if (hint) hint.remove();
      // Use every node, not just elements, so a bare $$…$$ line in the solution is hidden too.
      const kids = [...box.childNodes];
      const blank = (k) => k.nodeType === Node.COMMENT_NODE || (k.nodeType === Node.TEXT_NODE && !k.textContent.trim());
      const q = kids.findIndex((k) => k.nodeName === 'P');
      if (q < 0) return;
      let s = q + 1;
      while (kids[s] && (kids[s].nodeName === 'FIGURE' || blank(kids[s]))) s++;
      const solParts = kids.slice(s);
      if (solParts.every(blank)) return; // a short demonstration with no separate question: nothing to hide
      const sol = document.createElement('div');
      sol.className = 'worked-sol';
      sol.id = 'worked-sol-' + (i + 1);
      kids[s - 1].after(sol);
      solParts.forEach((k) => sol.appendChild(k));
      const bar = document.createElement('div');
      bar.className = 'try-bar';
      sol.before(bar);
      if (hint) { hint.id = 'worked-hint-' + (i + 1); bar.after(hint); }
      examples.push({ sol, bar, hint, shown: true, hintShown: false });
    });
    if (!examples.length) return;

    let tryFirst = true;
    try { tryFirst = localStorage.getItem('tryFirst') !== '0'; } catch (e) { /* storage blocked */ }

    function render(ex) {
      ex.sol.hidden = !ex.shown;
      if (ex.hint) ex.hint.hidden = !(tryFirst && ex.hintShown);
      if (!tryFirst) {
        ex.bar.innerHTML = '<button type="button" class="try-btn" data-act="mode-on">Try it first</button><span class="try-note">hides the solutions to worked examples</span>';
      } else if (!ex.shown) {
        const hintBtn = ex.hint ? `<button type="button" class="try-btn" data-act="hint" aria-controls="${ex.hint.id}" aria-expanded="${ex.hintShown}">${ex.hintShown ? 'Hide hint' : 'Show hint'}</button>` : '';
        ex.bar.innerHTML = `<span class="try-note">Have a go first, then check.</span>${hintBtn}<button type="button" class="try-btn primary" data-act="show" aria-controls="${ex.sol.id}" aria-expanded="false">Show solution</button><button type="button" class="link-btn try-off" data-act="mode-off">Always show solutions</button>`;
      } else {
        ex.bar.innerHTML = `<button type="button" class="try-btn" data-act="hide" aria-controls="${ex.sol.id}" aria-expanded="true">Hide solution</button><button type="button" class="link-btn try-off" data-act="mode-off">Always show solutions</button>`;
      }
    }
    function setMode(on, anchor) {
      // Keep the clicked example where it is on screen, even though boxes above it open or close.
      const before = anchor.getBoundingClientRect().top;
      tryFirst = on;
      try { if (on) localStorage.removeItem('tryFirst'); else localStorage.setItem('tryFirst', '0'); } catch (e) { /* ignore */ }
      examples.forEach((ex) => { ex.shown = !on; ex.hintShown = false; render(ex); });
      window.scrollBy(0, anchor.getBoundingClientRect().top - before);
    }
    examples.forEach((ex) => {
      ex.shown = !tryFirst;
      render(ex);
      ex.bar.addEventListener('click', (e) => {
        const act = e.target.closest('button') && e.target.closest('button').dataset.act;
        if (!act) return;
        if (act === 'mode-on' || act === 'mode-off') { setMode(act === 'mode-on', ex.bar); ex.bar.querySelector('button').focus(); return; }
        if (act === 'hint') { ex.hintShown = !ex.hintShown; render(ex); ex.bar.querySelector('[data-act="hint"]').focus(); return; }
        ex.shown = act === 'show';
        render(ex);
        ex.bar.querySelector('button').focus();
      });
    });
  }

  // ----- "Σ Equations" button and panel (topic pages and the question bank) -----
  // The question bank tells the panel which topic is showing by calling window.setEquationTopic('A.2').
  const usesMathJax = !!document.querySelector('script[src*="mathjax"]');
  // A page can also open the panel on the maths section: <body data-eq-topic="MATHS"> (the Skills page).
  if (usesMathJax && (body.dataset.topic || body.dataset.eqTopic || section === 'questions')) buildEquationPanel();

  function buildEquationPanel() {
    const allTopics = SYLLABUS.flatMap((t) => t.topics);
    const withData = allTopics.filter((s) => DATA_BOOKLET[s.id]);
    let currentTopic = body.dataset.topic || body.dataset.eqTopic || '';
    const MATHS = window.DATA_BOOKLET_MATHS;
    const newTag = ' <span class="tag y2028">New for 2028</span>';

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'eq-fab';
    fab.setAttribute('aria-controls', 'eq-panel');
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<span aria-hidden="true">Σ</span> Equations';

    const panel = document.createElement('aside');
    panel.className = 'eq-panel';
    panel.id = 'eq-panel';
    panel.hidden = true;
    panel.setAttribute('aria-label', 'Data booklet equations');
    panel.innerHTML = `
      <div class="eq-head">
        <strong>Data booklet equations</strong>
        <button type="button" class="eq-close" aria-label="Close equations">×</button>
      </div>
      <label class="eq-pick">Topic
        <select>${MATHS ? `<option value="MATHS">${MATHS.title}</option>` : ''}${withData.map((s) => `<option value="${s.id}">${s.id} ${s.title}</option>`).join('')}</select>
      </label>
      <div class="eq-body" aria-live="polite"></div>
      <p class="eq-foot">${DATA_BOOKLET_URL
        ? `Open the annotated data booklet: <a href="${DATA_BOOKLET_URL}" target="_blank" rel="noopener">2025 ↗</a> · <a href="${DATA_BOOKLET_2028_URL}" target="_blank" rel="noopener">2028 ↗</a>`
        : '<span class="eq-note">A link to the full data booklet is coming soon.</span>'}</p>`;
    document.body.append(fab, panel);
    body.classList.add('has-eq');

    const select = panel.querySelector('select');
    const out = panel.querySelector('.eq-body');

    function render() {
      const d = currentTopic === 'MATHS' ? MATHS : DATA_BOOKLET[currentTopic];
      const info = allTopics.find((s) => s.id === currentTopic);
      if (window.MathJax && MathJax.typesetClear) MathJax.typesetClear([out]);
      if (!d) {
        out.innerHTML = `<p class="eq-note">${info ? `Equations for ${info.id} ${info.title} haven't been added yet.` : 'Choose a topic.'}
          Pick another topic above, or open the full data booklet.</p>`;
        select.selectedIndex = -1;
      } else {
        select.value = currentTopic;
        out.innerHTML = d.equations.map(([label, tex, hl, mark]) =>
          `<div class="eq-item"><div class="eq-label">${label}${hl ? ' <span class="tag hl">HL</span>' : ''}${mark === '2028' ? newTag : ''}</div>$$${tex}$$</div>`).join('') +
          (d.note ? `<p class="eq-note">${d.note.replace('SKILLS_LINK', (body.dataset.root || '') + 'skills.html')}</p>` : '') +
          (d.constants && d.constants.length ? `<h4>Constants</h4>` + d.constants.filter((c) => CONSTANTS[c]).map((c) =>
            `<div class="eq-item"><div class="eq-label">${CONSTANTS[c][0]}</div>$$${CONSTANTS[c][1]}$$</div>`).join('') : '');
      }
      if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([out]).catch(console.error);
    }
    function open() {
      panel.hidden = false;
      fab.setAttribute('aria-expanded', 'true');
      render();
      panel.querySelector('.eq-close').focus();
    }
    function close() {
      panel.hidden = true;
      fab.setAttribute('aria-expanded', 'false');
      fab.focus();
    }

    fab.addEventListener('click', () => (panel.hidden ? open() : close()));
    panel.querySelector('.eq-close').addEventListener('click', close);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(); });
    select.addEventListener('change', () => { currentTopic = select.value; render(); });

    window.setEquationTopic = (id) => {
      if (id === currentTopic) return;
      currentTopic = id;
      if (!panel.hidden) render();
    };
  }
})();

// Tables that are too wide for the screen (usually on phones) switch to a stacked layout:
// one block per row, with each cell labelled by its column heading.
(function () {
  function label(table) {
    if (table.dataset.labelled) return;
    const rows = [...table.rows];
    const head = rows.find((r) => r.cells.length && [...r.cells].every((c) => c.tagName === 'TH'));
    if (!head) return;
    const names = [...head.cells].map((c) => c.textContent.trim());
    head.classList.add('stack-head');
    rows.forEach((r) => { if (r !== head) [...r.cells].forEach((c, i) => { if (names[i]) c.dataset.label = names[i]; }); });
    table.dataset.labelled = '1';
  }
  function check() {
    document.querySelectorAll('main table.notes').forEach((t) => {
      t.classList.remove('stacked');
      const box = t.parentElement;
      if (t.scrollWidth > box.clientWidth + 2) { label(t); t.classList.add('stacked'); }
    });
  }
  function start() {
    check();
    if (window.MathJax && MathJax.startup && MathJax.startup.promise) MathJax.startup.promise.then(check);
    let timer;
    window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(check, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
