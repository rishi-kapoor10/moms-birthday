interface BirthdayCakeProps {
  litCandles: boolean[];
  breathLevel: number;
  allExtinguished: boolean;
  onExtinguishOne: (index: number) => void;
}

const CANDLE_POSITIONS = [84, 118, 152, 186, 220];

export function BirthdayCake({
  litCandles,
  breathLevel,
  allExtinguished,
  onExtinguishOne,
}: BirthdayCakeProps) {
  const litCount = litCandles.filter(Boolean).length;
  const glowIntensity = allExtinguished ? 0 : 0.25 + (litCount / litCandles.length) * 0.55;
  const swayDeg = Math.min(18, breathLevel * 22);

  return (
    <div className="relative mx-auto flex w-full max-w-[340px] flex-col items-center select-none sm:max-w-[380px]">
      {/* Warm ambient candlelight aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 left-1/2 h-56 w-72 -translate-x-1/2 rounded-full transition-opacity duration-1000"
        style={{
          opacity: glowIntensity,
          background:
            'radial-gradient(circle, rgba(255,214,132,0.52) 0%, rgba(231,199,195,0.24) 48%, transparent 74%)',
          filter: 'blur(12px)',
        }}
      />

      <svg
        viewBox="0 0 304 280"
        className={`relative z-10 h-auto w-full transition-transform duration-700 ${
          allExtinguished ? 'scale-[1.02]' : ''
        }`}
        role="img"
        aria-label={
          allExtinguished
            ? 'A birthday cake with extinguished candles and rising smoke wisps'
            : `A layered birthday cake with ${litCount} lit candles`
        }
      >
        <defs>
          <linearGradient id="cake-sponge-top" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAF2E6" />
            <stop offset="100%" stopColor="#EEDAC4" />
          </linearGradient>
          <linearGradient id="cake-sponge-bottom" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5E7D7" />
            <stop offset="100%" stopColor="#E5CBB0" />
          </linearGradient>
          <linearGradient id="cake-stand" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E7DCCB" />
            <stop offset="50%" stopColor="#FAF6EF" />
            <stop offset="100%" stopColor="#DFD0BC" />
          </linearGradient>
          <radialGradient id="flame-outer" cx="50%" cy="65%" r="55%">
            <stop offset="0%" stopColor="#FFF7D6" />
            <stop offset="55%" stopColor="#F6B84C" />
            <stop offset="100%" stopColor="#E37A3A" stopOpacity="0.15" />
          </radialGradient>
        </defs>

        {/* Soft ground shadow */}
        <ellipse cx="152" cy="260" rx="108" ry="11" fill="rgba(81, 64, 56, 0.1)" />

        {/* Porcelain pedestal stand */}
        <path
          d="M116 254 C122 246, 134 242, 138 228 L166 228 C170 242, 182 246, 188 254 Z"
          fill="url(#cake-stand)"
          stroke="#C6A66B"
          strokeWidth="0.9"
          strokeOpacity="0.45"
        />
        <ellipse
          cx="152"
          cy="226"
          rx="108"
          ry="13"
          fill="url(#cake-stand)"
          stroke="#C6A66B"
          strokeWidth="1"
          strokeOpacity="0.5"
        />

        {/* Delicate botanical leaves resting on the plate */}
        <g opacity="0.85">
          <ellipse cx="64" cy="222" rx="10" ry="4" transform="rotate(-18 64 222)" fill="#9AA88D" />
          <ellipse cx="75" cy="225" rx="8" ry="3.5" transform="rotate(14 75 225)" fill="#859678" />
          <circle cx="70" cy="220" r="4" fill="#C98F8C" />
          <ellipse cx="238" cy="223" rx="10" ry="4" transform="rotate(20 238 223)" fill="#9AA88D" />
          <circle cx="231" cy="221" r="3.8" fill="#E7C7C3" />
        </g>

        {/* Lower Tier */}
        <rect
          x="62"
          y="162"
          width="180"
          height="62"
          rx="12"
          fill="url(#cake-sponge-bottom)"
          stroke="#D7BBA0"
          strokeWidth="1"
        />
        {/* Rose jam filling stripe */}
        <rect x="64" y="191" width="176" height="6" rx="3" fill="#C98F8C" fillOpacity="0.48" />
        {/* Lower icing drip scallops */}
        <path
          d="M62 170 Q73 185 84 170 Q95 186 106 170 Q117 183 128 170 Q139 187 150 170 Q161 184 172 170 Q183 186 194 170 Q205 184 216 170 Q229 185 242 170 L242 162 L62 162 Z"
          fill="#FFFDF9"
        />
        {/* Gold pearls along lower base */}
        {[78, 98, 118, 138, 158, 178, 198, 218].map((px) => (
          <circle key={px} cx={px} cy="220" r="2.6" fill="#C6A66B" fillOpacity="0.72" />
        ))}

        {/* Upper Tier */}
        <rect
          x="82"
          y="108"
          width="140"
          height="56"
          rx="11"
          fill="url(#cake-sponge-top)"
          stroke="#DCC2A9"
          strokeWidth="1"
        />
        {/* Top cream cap & gentle drips */}
        <path
          d="M82 117 Q94 132 106 117 Q118 130 130 117 Q142 133 154 117 Q166 129 178 117 Q190 132 202 117 Q212 128 222 117 L222 108 L82 108 Z"
          fill="#FFFDF9"
        />

        {/* Delicate berries & rosebuds on upper tier */}
        <circle cx="96" cy="107" r="4.5" fill="#C98F8C" />
        <circle cx="105" cy="108" r="3.6" fill="#E7C7C3" />
        <circle cx="204" cy="107" r="4.5" fill="#C98F8C" />
        <circle cx="195" cy="108" r="3.4" fill="#C6A66B" fillOpacity="0.8" />
        <circle cx="152" cy="140" r="2.2" fill="#C98F8C" fillOpacity="0.65" />
        <circle cx="122" cy="144" r="1.8" fill="#C6A66B" fillOpacity="0.7" />
        <circle cx="182" cy="144" r="1.8" fill="#C6A66B" fillOpacity="0.7" />

        {/* Five Tapered Candles */}
        {CANDLE_POSITIONS.map((cx, idx) => {
          const isLit = litCandles[idx];
          const candleHeight = idx === 2 ? 42 : idx % 2 === 0 ? 36 : 39;
          const topY = 108 - candleHeight;

          return (
            <g
              key={cx}
              className={isLit ? 'cursor-pointer' : 'cursor-default'}
              onClick={() => isLit && onExtinguishOne(idx)}
            >
              {/* Invisible generous hit target */}
              <rect x={cx - 14} y={topY - 34} width="28" height={candleHeight + 36} fill="transparent" />

              {/* Candle body */}
              <rect
                x={cx - 4.5}
                y={topY}
                width="9"
                height={candleHeight}
                rx="3"
                fill={idx % 2 === 0 ? '#FAF6EF' : '#F3DFDC'}
                stroke="#C6A66B"
                strokeWidth="0.7"
                strokeOpacity="0.55"
              />
              {/* Delicate spiral stripe */}
              <path
                d={`M${cx - 4} ${topY + 10} L${cx + 4} ${topY + 16} M${cx - 4} ${topY + 22} L${
                  cx + 4
                } ${topY + 28}`}
                stroke="#C98F8C"
                strokeWidth="1.2"
                strokeOpacity="0.55"
              />

              {/* Wick */}
              <line
                x1={cx}
                y1={topY}
                x2={cx}
                y2={topY - 6}
                stroke="#514038"
                strokeWidth="1.4"
                strokeLinecap="round"
              />

              {/* Animated Flame when lit */}
              {isLit ? (
                <g
                  style={{
                    transform: `rotate(${swayDeg}deg) scale(${Math.max(0.7, 1 - breathLevel * 0.28)})`,
                    transformOrigin: `${cx}px ${topY - 6}px`,
                    transition: 'transform 120ms ease-out',
                  }}
                >
                  <circle
                    cx={cx}
                    cy={topY - 17}
                    r="16"
                    fill="rgba(255, 206, 118, 0.24)"
                    className="animate-soft-glow"
                  />
                  <g className="animate-candle-flame" style={{ transformOrigin: `${cx}px ${topY - 6}px` }}>
                    <path
                      d={`M${cx} ${topY - 30} C${cx + 7} ${topY - 20}, ${cx + 7.5} ${topY - 10}, ${cx} ${
                        topY - 6
                      } C${cx - 7.5} ${topY - 10}, ${cx - 7} ${topY - 20}, ${cx} ${topY - 30} Z`}
                      fill="url(#flame-outer)"
                    />
                    <path
                      d={`M${cx} ${topY - 22} C${cx + 3.2} ${topY - 16}, ${cx + 3.2} ${topY - 10}, ${cx} ${
                        topY - 7.5
                      } C${cx - 3.2} ${topY - 10}, ${cx - 3.2} ${topY - 16}, ${cx} ${topY - 22} Z`}
                      fill="#FFFDF5"
                    />
                  </g>
                </g>
              ) : (
                /* Rising smoke wisp when extinguished */
                <g className="animate-smoke-rise" style={{ transformOrigin: `${cx}px ${topY - 8}px` }}>
                  <path
                    d={`M${cx} ${topY - 8} Q${cx - 5} ${topY - 18}, ${cx + 2} ${topY - 28} Q${cx + 6} ${
                      topY - 36
                    }, ${cx - 2} ${topY - 46}`}
                    fill="none"
                    stroke="rgba(117, 97, 86, 0.45)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
