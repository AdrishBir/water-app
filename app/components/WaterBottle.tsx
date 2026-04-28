"use client";

interface WaterBottleProps {
  fillPercent: number; // 0 to 100
  isFull: boolean;
}

export default function WaterBottle({ fillPercent, isFull }: WaterBottleProps) {
  const clampedFill = Math.min(100, Math.max(0, fillPercent));

  // The bottle interior height in SVG units (the fillable region)
  const bottleInteriorHeight = 200;
  const bottleInteriorY = 60; // top of the interior (below the cap)

  // How many SVG units of water to show
  const waterHeight = (clampedFill / 100) * bottleInteriorHeight;
  const waterY = bottleInteriorY + bottleInteriorHeight - waterHeight;

  // Wave animation offset
  const waterColor = isFull ? "#38bdf8" : "#7dd3fc";
  const waveColor = isFull ? "#0ea5e9" : "#38bdf8";

  return (
    <div className="flex items-center justify-center">
      <svg
        viewBox="0 0 120 300"
        width="160"
        height="360"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: "drop-shadow(0 8px 24px rgba(56,189,248,0.25))" }}
        aria-label={`Water bottle ${Math.round(clampedFill)}% full`}
      >
        {/* Defs: clip path for the bottle interior + wave animation */}
        <defs>
          <clipPath id="bottleClip">
            {/* Matches the bottle shape: tapered top, rectangular body, rounded bottom */}
            <path d="M38,55 L82,55 L100,260 Q100,270 60,270 Q20,270 20,260 Z" />
          </clipPath>

          <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={waveColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor={waterColor} stopOpacity="1" />
          </linearGradient>

          <linearGradient id="bottleShine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="white" stopOpacity="0.15" />
            <stop offset="40%" stopColor="white" stopOpacity="0.35" />
            <stop offset="100%" stopColor="white" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Bottle cap */}
        <rect x="42" y="30" width="36" height="10" rx="4" fill="#bae6fd" stroke="#7dd3fc" strokeWidth="1.5" />
        <rect x="38" y="40" width="44" height="16" rx="5" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="1.5" />

        {/* Bottle body outline */}
        <path
          d="M38,55 L82,55 L100,260 Q100,270 60,270 Q20,270 20,260 Z"
          fill="#f0f9ff"
          stroke="#bae6fd"
          strokeWidth="2.5"
        />

        {/* Water fill (clipped to bottle shape) */}
        <g clipPath="url(#bottleClip)">
          {/* Static water base */}
          <rect
            x="0"
            y={waterY}
            width="120"
            height={waterHeight + 20}
            fill="url(#waterGrad)"
          />

          {/* Wave on top of the water */}
          {clampedFill > 0 && clampedFill < 100 && (
            <g>
              <path
                fill={waveColor}
                opacity="0.6"
              >
                <animate
                  attributeName="d"
                  dur="2.5s"
                  repeatCount="indefinite"
                  values={`
                    M0,${waterY} Q15,${waterY - 6} 30,${waterY} Q45,${waterY + 6} 60,${waterY} Q75,${waterY - 6} 90,${waterY} Q105,${waterY + 6} 120,${waterY} L120,${waterY + 20} L0,${waterY + 20} Z;
                    M0,${waterY} Q15,${waterY + 6} 30,${waterY} Q45,${waterY - 6} 60,${waterY} Q75,${waterY + 6} 90,${waterY} Q105,${waterY - 6} 120,${waterY} L120,${waterY + 20} L0,${waterY + 20} Z;
                    M0,${waterY} Q15,${waterY - 6} 30,${waterY} Q45,${waterY + 6} 60,${waterY} Q75,${waterY - 6} 90,${waterY} Q105,${waterY + 6} 120,${waterY} L120,${waterY + 20} L0,${waterY + 20} Z
                  `}
                />
              </path>
            </g>
          )}

          {/* Full-bottle sparkle bubbles */}
          {isFull && (
            <>
              <circle cx="40" cy="220" r="3" fill="white" opacity="0.5">
                <animate attributeName="cy" from="260" to="80" dur="2.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0.5;0" dur="2.2s" repeatCount="indefinite" />
              </circle>
              <circle cx="65" cy="200" r="2" fill="white" opacity="0.4">
                <animate attributeName="cy" from="260" to="90" dur="1.8s" repeatCount="indefinite" begin="0.5s" />
                <animate attributeName="opacity" values="0;0.4;0" dur="1.8s" repeatCount="indefinite" begin="0.5s" />
              </circle>
              <circle cx="55" cy="180" r="2.5" fill="white" opacity="0.45">
                <animate attributeName="cy" from="260" to="85" dur="2.6s" repeatCount="indefinite" begin="1s" />
                <animate attributeName="opacity" values="0;0.45;0" dur="2.6s" repeatCount="indefinite" begin="1s" />
              </circle>
            </>
          )}
        </g>

        {/* Bottle shine overlay */}
        <path
          d="M38,55 L82,55 L100,260 Q100,270 60,270 Q20,270 20,260 Z"
          fill="url(#bottleShine)"
          pointerEvents="none"
        />

        {/* Bottle outline on top */}
        <path
          d="M38,55 L82,55 L100,260 Q100,270 60,270 Q20,270 20,260 Z"
          fill="none"
          stroke="#7dd3fc"
          strokeWidth="2.5"
        />

        {/* Percentage label */}
        <text
          x="60"
          y="168"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="16"
          fontWeight="700"
          fill={clampedFill > 45 ? "white" : "#0ea5e9"}
          style={{ fontFamily: "system-ui, sans-serif" }}
        >
          {Math.round(clampedFill)}%
        </text>
      </svg>
    </div>
  );
}
