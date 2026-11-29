import { cn } from "./ui";

// A drawn map (streets, parks, route, pins, bus) used until a real map is connected.
// TODO(api): replace with a real map (Leaflet or Google Maps) fed by the shuttle location endpoint, which the contract marks as optional.
function Pin({ x, y, color }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <path d="M0 0 C-12 -16 -16 -28 -16 -34 a16 16 0 1 1 32 0 c0 6 -4 18 -16 34z" fill={color} />
      <circle cy="-34" r="6" fill="#fff" />
    </g>
  );
}

export function MapPreview({ eta, className }) {
  return (
    <div role="img" aria-label="Map showing the shuttle route" className={cn("relative overflow-hidden bg-[#efeadd]", className)}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
        <rect width="400" height="300" fill="#efeadd" />
        <g fill="#cfe5c6">
          <rect x="250" y="18" width="115" height="72" rx="10" />
          <rect x="18" y="205" width="125" height="62" rx="10" />
          <rect x="300" y="140" width="70" height="40" rx="8" />
        </g>
        <g stroke="#fff" strokeWidth="10" strokeLinecap="round" fill="none">
          <path d="M-10 120 L410 90" />
          <path d="M-10 225 L410 255" />
          <path d="M108 -10 L150 310" />
          <path d="M285 -10 L240 310" />
        </g>
        <g stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.9">
          <path d="M-10 40 L410 30" />
          <path d="M-10 175 L410 185" />
          <path d="M200 -10 L195 310" />
          <path d="M350 -10 L370 310" />
        </g>
        <polyline points="95,62 58,150 120,205 215,200 305,258" fill="none" stroke="#2f8f46" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
        <Pin x={95} y={62} color="#2f8f46" />
        <Pin x={305} y={262} color="#f5b400" />
        <circle cx="215" cy="200" r="17" fill="#f5b400" stroke="#fff" strokeWidth="3" />
        <rect x="206" y="192" width="18" height="14" rx="3" fill="#1d3c3e" />
        <rect x="209" y="195" width="12" height="5" fill="#f5b400" />
      </svg>
      {eta && (
        <div className="absolute bottom-[22%] right-[10%] rounded-md bg-[#1d3c3e] px-2.5 py-1 text-center text-white">
          <p className="text-[9px] leading-3">ETA</p>
          <p className="text-[13px] font-bold leading-4">{eta}</p>
        </div>
      )}
    </div>
  );
}
