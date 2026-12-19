// SPDX-License-Identifier: MIT
// Fixture written for the engine's tests: a pointer-following lens that reveals
// a second image layer through a radial mask.
import { useEffect, useRef } from 'react';
import { motion, useSpring } from 'motion/react';

export function CursorLens({ base, hidden }) {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 300, damping: 30 });
  useEffect(() => {
    const el = ref.current;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      x.set(e.clientX - r.left);
      el.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    el.addEventListener('pointermove', move);
    return () => el.removeEventListener('pointermove', move);
  }, [x]);
  return (
    <div ref={ref} className="lens">
      <img src={base} alt="" />
      <motion.img src={hidden} alt="" style={{ maskImage: 'radial-gradient(circle 120px at var(--x) var(--y), #000 60%, transparent)' }} />
    </div>
  );
}
