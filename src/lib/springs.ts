import type { SpringOptions } from 'framer-motion';

export const springs = {
  heavy: { stiffness: 100, damping: 20, mass: 1 } as SpringOptions,
  snappy: { stiffness: 300, damping: 30, mass: 0.8 } as SpringOptions,
  gentle: { stiffness: 50, damping: 15, mass: 1.2 } as SpringOptions,
  aura: { stiffness: 0.07, damping: 0.85 },
  auraSettings: { stiffness: 0.03, damping: 0.85 },
};

export const transitions = {
  fast: { duration: 0.15 },
  normal: { duration: 0.3 },
  slow: { duration: 0.5 },
};
