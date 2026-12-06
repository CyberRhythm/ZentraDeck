import React from 'react';

interface QuantumIconProps {
  className?: string;
  active?: boolean;
}

// Custom ZentraDeck Post-Quantum emblem: hexagonal crystal lattice + quantum orbital arcs + core node
export const QuantumIcon: React.FC<QuantumIconProps> = ({ className = 'h-4 w-4', active = true }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={active ? "zd-pq-grad-on" : "zd-pq-grad-off"} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={active ? '#c084fc' : '#fbbf24'} />
        <stop offset="50%" stopColor={active ? '#38bdf8' : '#f59e0b'} />
        <stop offset="100%" stopColor={active ? '#34d399' : '#d97706'} />
      </linearGradient>
    </defs>
    {/* Outer lattice hexagon shield */}
    <path
      d="M12 2.2L20 6.7V15.5C20 18.8 16.5 21.1 12 22.3C7.5 21.1 4 18.8 4 15.5V6.7L12 2.2Z"
      stroke={active ? "url(#zd-pq-grad-on)" : "url(#zd-pq-grad-off)"}
      strokeWidth="1.6"
      strokeLinejoin="round"
      fill={active ? 'rgba(168,85,247,0.14)' : 'rgba(245,158,11,0.08)'}
    />
    {/* Dual tilted quantum orbital ellipses */}
    <ellipse
      cx="12"
      cy="12"
      rx="6.2"
      ry="2.6"
      transform="rotate(32 12 12)"
      stroke={active ? "url(#zd-pq-grad-on)" : "url(#zd-pq-grad-off)"}
      strokeWidth="1.25"
      strokeOpacity="0.9"
    />
    <ellipse
      cx="12"
      cy="12"
      rx="6.2"
      ry="2.6"
      transform="rotate(-32 12 12)"
      stroke={active ? "url(#zd-pq-grad-on)" : "url(#zd-pq-grad-off)"}
      strokeWidth="1.25"
      strokeOpacity="0.9"
    />
    {/* Lattice core crystal */}
    <polygon
      points="12,9.2 14.4,12 12,14.8 9.6,12"
      fill={active ? "url(#zd-pq-grad-on)" : "url(#zd-pq-grad-off)"}
    />
    {/* Orbital quantum vertices */}
    <circle cx="17.2" cy="8.8" r="1.15" fill={active ? '#38bdf8' : '#fbbf24'} />
    <circle cx="6.8" cy="15.2" r="1.15" fill={active ? '#c084fc' : '#f59e0b'} />
  </svg>
);

export default QuantumIcon;
