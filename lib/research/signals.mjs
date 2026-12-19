// Technique signals: regular expressions that recognise implementation
// techniques in source code. Used to describe what a studied source does
// (never to store the source itself) by `creative learn` and the research scripts.

export const SIGNALS = {
  'css mask / mask-image': /mask-image|\bmask:|WebkitMask|maskImage/,
  'clip-path': /clip-path|clipPath/,
  'conic gradient': /conic-gradient/,
  'background-clip text': /background-clip:\s*text|bg-clip-text|backgroundClip:\s*['"]text/,
  'spring physics': /type:\s*['"]spring|stiffness|damping|useSpring/,
  'scroll-linked': /useScroll|useTransform|scroll-timeline|animation-timeline|ScrollTrigger|view-timeline/,
  'in-view trigger': /useInView|IntersectionObserver|whileInView/,
  'layout animation': /layoutId|\blayout\b=|AnimatePresence|startViewTransition|view-transition-name/,
  'requestAnimationFrame loop': /requestAnimationFrame/,
  'canvas 2d': /getContext\(\s*['"]2d/,
  'webgl / three / ogl': /WebGLRenderer|getContext\(\s*['"]webgl|from ['"](three|ogl|@react-three)/,
  'svg filter': /feTurbulence|feDisplacementMap|feGaussianBlur|<filter/,
  'variable font axes': /font-variation-settings|fontVariationSettings|['"]wght['"]/,
  'audio analysis': /AnalyserNode|createAnalyser|getUserMedia|getByteFrequencyData/,
  'pointer tracking': /onMouseMove|onPointerMove|pointermove|mousemove/,
  'reduced-motion handling': /prefers-reduced-motion|useReducedMotion|motion-reduce|motion-safe/,
  'visibility pause': /visibilitychange|document\.hidden|IntersectionObserver/,
  'aria attributes': /aria-[a-z]+=|aria-[a-z]+['"]?\s*:/,
  'keyboard handling': /onKeyDown|keydown|onKeyUp|keyup/,
};

export const FAMILIES = [
  ['text effects', /text|type|word|letter|char|typing|scramble|shimmer|gradient-text|blur-in|split/],
  ['backgrounds and fields', /background|grid|dots|particles|aurora|beam|noise|waves|meteor|spotlight|ripple|stars|galaxy|silk|orb/],
  ['cards and surfaces', /card|tilt|glare|border|magic-card|bento|panel|glass/],
  ['buttons and controls', /button|toggle|switch|slider|input|checkbox|tabs|dock|menu/],
  ['scroll and reveal', /scroll|reveal|parallax|marquee|sticky|progress|in-view/],
  ['cursor and pointer', /cursor|pointer|magnet|follow|trail/],
  ['3d and webgl', /3d|globe|sphere|cube|webgl|shader|model/],
  ['numbers and data', /number|counter|ticker|chart|stat|countdown/],
  ['media and images', /image|video|gallery|carousel|avatar|lens|mask/],
  ['layout and navigation', /nav|sidebar|accordion|dialog|drawer|modal|layout/],
];

export const detectSignals = (code) =>
  Object.entries(SIGNALS)
    .filter(([, re]) => re.test(code))
    .map(([k]) => k);
