import React, { useId } from 'react';

// Small 3D objects drawn as SVG: a face on top of a stack of offset copies that forms its side.
// No images or WebGL, so they stay sharp and cost almost nothing to load.
function Extruded({ shape, side, from, to, depth = 13, children }) {
  const id = useId();
  return (
    <svg viewBox="0 0 136 136" className="h-auto w-full overflow-visible drop-shadow-[0_18px_18px_rgba(14,28,64,0.28)]" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      {Array.from({ length: depth }, (_, index) => (
        <g key={index} transform={`translate(${depth - index} ${depth - index})`} fill={side}>{shape}</g>
      ))}
      <g fill={`url(#${id})`}>{shape}</g>
      {children}
    </svg>
  );
}

const tile = <rect x="8" y="8" width="104" height="104" rx="26" />;

const gearPath = (() => {
  const teeth = 16;
  const points = [];
  for (let index = 0; index < teeth; index += 1) {
    [[-0.34, 46], [-0.2, 55], [0.2, 55], [0.34, 46]].forEach(([offset, radius]) => {
      const angle = ((index + offset) / teeth) * Math.PI * 2;
      points.push(`${(60 + Math.cos(angle) * radius).toFixed(2)} ${(60 + Math.sin(angle) * radius).toFixed(2)}`);
    });
  }
  return `M${points.join('L')}Z`;
})();

const PYTHON_TOP = 'M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09z';
const PYTHON_BOTTOM = 'M21.04 6.11l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z';

export function PythonIcon() {
  return (
    <Extruded shape={tile} side="#b4c9ee" from="#ffffff" to="#e3edff">
      <g transform="translate(24 24) scale(3)" fillRule="evenodd">
        <path d={PYTHON_TOP} fill="#3064e4" />
        <path d={PYTHON_BOTTOM} fill="#e7a83c" />
      </g>
    </Extruded>
  );
}

export function RustIcon() {
  return (
    <Extruded shape={<path d={gearPath} strokeLinejoin="round" />} side="#a9701b" from="#f5c466" to="#e7a83c">
      <circle cx="60" cy="60" r="35" fill="#fff6e3" />
      <text x="60" y="76" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="46" fill="#0a0a0a">R</text>
    </Extruded>
  );
}

export function LlmIcon() {
  return (
    <Extruded shape={<path d="M34 14h54a26 26 0 0 1 26 26v28a26 26 0 0 1-26 26H58l-22 20V94h-2A26 26 0 0 1 8 68V40a26 26 0 0 1 26-26Z" />} side="#3b319c" from="#8f86f2" to="#6458df">
      <text x="61" y="65" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="32" fill="#fff">LLM</text>
    </Extruded>
  );
}

export function ChartIcon() {
  return (
    <Extruded shape={tile} side="#3e7fd0" from="#a9cbf7" to="#5397f0">
      <g fill="#fff">
        <rect x="30" y="64" width="14" height="24" rx="5" />
        <rect x="53" y="48" width="14" height="40" rx="5" />
        <rect x="76" y="30" width="14" height="58" rx="5" />
      </g>
    </Extruded>
  );
}

export function ShieldIcon() {
  return (
    <Extruded shape={<path d="M60 8c13 10 28 14 44 14v34c0 28-17 46-44 58C33 102 16 84 16 56V22c16 0 31-4 44-14Z" />} side="#3d7d69" from="#93d3bf" to="#62b099">
      <path d="m40 60 14 15 27-30" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    </Extruded>
  );
}

export function TerminalIcon() {
  return (
    <Extruded shape={tile} side="#a8647a" from="#f0bccb" to="#d994a8">
      <path d="m34 42 20 18-20 18M64 80h24" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    </Extruded>
  );
}
