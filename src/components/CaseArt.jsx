/* Abstract illustrations for the case studies. Deliberately data-free:
   no names, numbers or anything lifted from a real client system. */

function Dashboard({ color }) {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" className="art__svg">
      {/* sidebar */}
      <g stroke={color} strokeWidth="1" fill="none" opacity="0.55">
        <rect x="16" y="16" width="64" height="268" />
        {[40, 58, 76, 94, 112].map((y) => <line key={y} x1="28" y1={y} x2={y === 58 ? 70 : 62} y2={y} />)}
      </g>
      <rect x="22" y="52" width="52" height="12" fill={color} opacity="0.22" />
      {/* stat tiles */}
      <g stroke={color} strokeWidth="1" fill="none" opacity="0.7">
        <rect x="92" y="16" width="92" height="56" />
        <rect x="192" y="16" width="92" height="56" />
        <rect x="292" y="16" width="92" height="56" />
      </g>
      <g fill={color} opacity="0.85">
        <rect x="104" y="48" width="40" height="8" className="art-grow" />
        <rect x="204" y="48" width="56" height="8" className="art-grow" style={{ animationDelay: "120ms" }} />
        <rect x="304" y="48" width="30" height="8" className="art-grow" style={{ animationDelay: "240ms" }} />
      </g>
      {/* chart */}
      <rect x="92" y="82" width="292" height="104" stroke={color} strokeWidth="1" fill="none" opacity="0.7" />
      <polyline className="art-draw" points="104,166 136,150 168,156 200,128 232,136 264,112 296,122 328,98 372,106"
        stroke={color} strokeWidth="1.5" fill="none" />
      {/* list rows with a flagged row */}
      <g stroke={color} strokeWidth="1" opacity="0.5">
        {[204, 226, 248, 270].map((y) => <line key={y} x1="92" y1={y} x2="384" y2={y} />)}
      </g>
      <g fill={color} opacity="0.55">
        {[212, 234, 256].map((y) => <rect key={y} x="100" y={y} width={y === 234 ? 120 : 90} height="5" />)}
      </g>
      <circle cx="372" cy="236" r="4" fill="#c85a3f" className="art-pulse" />
    </svg>
  );
}

function Editorial({ color }) {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" className="art__svg">
      {/* masthead */}
      <line x1="32" y1="34" x2="368" y2="34" stroke={color} strokeWidth="1" opacity="0.5" />
      <rect x="32" y="14" width="96" height="10" fill={color} opacity="0.7" />
      {/* lead story */}
      <rect x="32" y="50" width="210" height="130" stroke={color} strokeWidth="1" fill="none" opacity="0.7" />
      <g stroke={color} strokeWidth="1" opacity="0.55">
        <line x1="32" y1="198" x2="230" y2="198" />
        <line x1="32" y1="212" x2="200" y2="212" />
        <line x1="32" y1="226" x2="216" y2="226" />
      </g>
      {/* disclosure banner */}
      <rect x="32" y="244" width="150" height="16" fill={color} opacity="0.16" />
      <circle cx="42" cy="252" r="3" fill={color} />
      {/* sidebar stories */}
      <g stroke={color} strokeWidth="1" fill="none" opacity="0.6">
        <rect x="258" y="50" width="110" height="52" />
        <rect x="258" y="114" width="110" height="52" />
        <rect x="258" y="178" width="110" height="52" />
      </g>
      {/* pipeline ticks: draft → check → sign-off */}
      <g className="art-steps">
        {[0, 1, 2].map((i) => (
          <g key={i} style={{ animationDelay: `${i * 180}ms` }}>
            <circle cx={276 + i * 38} cy="262" r="6" fill="none" stroke={color} />
            <circle cx={276 + i * 38} cy="262" r="2.5" fill={i === 2 ? "#c85a3f" : color} />
          </g>
        ))}
        <line x1="282" y1="262" x2="308" y2="262" stroke={color} opacity="0.5" />
        <line x1="320" y1="262" x2="346" y2="262" stroke={color} opacity="0.5" />
      </g>
    </svg>
  );
}

export default function CaseArt({ variant, color, tone, name, className = "" }) {
  return (
    <div className={`art ${className}`} style={{ background: tone, viewTransitionName: name }} aria-hidden="true">
      <div className="art__grid" />
      {variant === "dashboard" ? <Dashboard color={color} /> : <Editorial color={color} />}
    </div>
  );
}
