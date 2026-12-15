export interface VisitAtmosphere {
  code: string;
  note: string;
  driftSpeed: number;
  fireflyDensity: number;
}

const VISIT_ATMOSPHERES: readonly VisitAtmosphere[] = [
  {
    code: '01 · TANADA',
    note: 'Still water on terraced stone — build systems that outlast noise.',
    driftSpeed: 0.28,
    fireflyDensity: 1.15,
  },
  {
    code: '02 · KOMOREBI',
    note: 'Cedar shade & late coffee — steady craft beats sprint theater.',
    driftSpeed: 0.42,
    fireflyDensity: 0.9,
  },
  {
    code: '03 · FUMIKIRI',
    note: 'Last local train past quiet pines — simple architecture, clear signals.',
    driftSpeed: 0.36,
    fireflyDensity: 1.05,
  },
  {
    code: '04 · YAKISUGI',
    note: 'Charred timber & matte ink — care in the details nobody inspects.',
    driftSpeed: 0.31,
    fireflyDensity: 0.95,
  },
  {
    code: '05 · HOTARU',
    note: 'Fireflies over a backwater bend — quiet focus, shipped end-to-end.',
    driftSpeed: 0.48,
    fireflyDensity: 1.25,
  },
  {
    code: '06 · ENGAWA',
    note: 'Rain on timber eaves — unhurried mind, reliable APIs.',
    driftSpeed: 0.33,
    fireflyDensity: 1.0,
  },
  {
    code: '07 · YOZORA',
    note: 'Solo night ride on empty roads — low-ego engineering, high ownership.',
    driftSpeed: 0.39,
    fireflyDensity: 1.1,
  },
];

let cachedVisitAtmosphere: VisitAtmosphere | null = null;

/**
 * Picks one subtle ambient note at random once per browser visit (deterministic on SSR).
 */
export function getVisitAtmosphere(): VisitAtmosphere {
  if (typeof window === 'undefined') {
    return VISIT_ATMOSPHERES[0];
  }
  if (!cachedVisitAtmosphere) {
    const idx = Math.floor(Math.random() * VISIT_ATMOSPHERES.length);
    cachedVisitAtmosphere = VISIT_ATMOSPHERES[idx] ?? VISIT_ATMOSPHERES[0];
  }
  return cachedVisitAtmosphere;
}
