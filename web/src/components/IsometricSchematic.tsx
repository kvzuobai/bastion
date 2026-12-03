import React from 'react';

interface IsometricSchematicProps {
  network: string;
  blockHeight: string;
  isPaused: boolean;
  roleCount: number;
  pendingOps: number;
  minDelaySec: number;
  vaultGnot: string;
}

export const IsometricSchematic: React.FC<IsometricSchematicProps> = ({
  network,
  blockHeight,
  isPaused,
  roleCount,
  pendingOps,
  minDelaySec,
  vaultGnot,
}) => {
  const breakerColor = isPaused ? '#ef4444' : '#22c55e';
  const breakerStroke = isPaused ? '#f87171' : '#34d399';
  const timelockActive = pendingOps > 0;

  return (
    <div className="schematic-wrap" aria-label="Bastion Gno.land Isometric Security Architecture">
      <svg viewBox="0 0 640 380" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="isoDots" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.8" fill="#252932" />
          </pattern>
          <linearGradient id="slabTop" x1="160" y1="120" x2="480" y2="270" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1b1e25" />
            <stop offset="100%" stopColor="#111318" />
          </linearGradient>
          <linearGradient id="slabLeft" x1="160" y1="200" x2="320" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#12141a" />
            <stop offset="100%" stopColor="#090a0d" />
          </linearGradient>
          <linearGradient id="slabRight" x1="320" y1="200" x2="480" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0e1015" />
            <stop offset="100%" stopColor="#07080a" />
          </linearGradient>
          <linearGradient id="accentBox" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff6b2b" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ff6b2b" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="greenBox" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22c55e" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {/* Subtle technical dot grid */}
        <rect width="640" height="380" fill="url(#isoDots)" opacity="0.65" />

        {/* === LOWER BASE LAYER: GNO.LAND ONYX-1 VM === */}
        <g opacity="0.9">
          <polygon points="320,210 475,288 320,360 165,288" fill="#0d0f14" stroke="#262a33" strokeWidth="1.2" />
          <polygon points="165,288 320,360 320,372 165,300" fill="#090a0e" stroke="#22262f" strokeWidth="1" />
          <polygon points="475,288 320,360 320,372 475,300" fill="#07080b" stroke="#22262f" strokeWidth="1" />
          <text
            x="224"
            y="328"
            fill="#525866"
            fontSize="10"
            fontFamily="IBM Plex Mono, monospace"
            letterSpacing="1.4"
            transform="rotate(24 224 328)"
          >
            GNO.LAND // {network.toUpperCase()} #{blockHeight}
          </text>
        </g>

        {/* === CONNECTION TRACES TO SATELLITE NODES === */}
        {/* Left-top: EOA / Adena */}
        <path d="M120 208 L188 242" stroke="#2e333e" strokeWidth="1.5" />
        <path d="M120 208 L188 242" stroke="#ff6b2b" strokeWidth="1.5" strokeDasharray="5 7" className="pulse-line" />
        {/* Left-bottom: p/.../bastion */}
        <path d="M150 302 L212 271" stroke="#2e333e" strokeWidth="1.5" />
        <path d="M150 302 L212 271" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="4 8" className="pulse-line" />
        {/* Right: r/.../bastion_vault */}
        <path d="M454 242 L516 273" stroke="#2e333e" strokeWidth="1.5" />
        <path d="M454 242 L516 273" stroke="#ff6b2b" strokeWidth="1.5" strokeDasharray="5 7" className="pulse-line" />

        {/* === MAIN PLATFORM: BASTION GUARD CORE === */}
        <g>
          {/* Platform shadow */}
          <polygon points="320,148 478,226 320,304 162,226" fill="#000" opacity="0.45" />
          {/* Top face */}
          <polygon points="320,126 472,202 320,278 168,202" fill="url(#slabTop)" stroke="#323744" strokeWidth="1.4" />
          {/* Left face */}
          <polygon points="168,202 320,278 320,296 168,220" fill="url(#slabLeft)" stroke="#272b35" strokeWidth="1.2" />
          {/* Right face */}
          <polygon points="472,202 320,278 320,296 472,220" fill="url(#slabRight)" stroke="#272b35" strokeWidth="1.2" />

          {/* Internal PCB crosshairs on main slab */}
          <line x1="244" y1="164" x2="396" y2="240" stroke="#232730" strokeWidth="1" />
          <line x1="396" y1="164" x2="244" y2="240" stroke="#232730" strokeWidth="1" />
          <circle cx="192" cy="202" r="2.2" fill="#e6edf3" />
        </g>

        {/* === 4 ISOMETRIC SECURITY MODULES ON PLATFORM === */}

        {/* 1. TOP MODULE: RBAC & HIERARCHY */}
        <g transform="translate(320, 126)">
          <polygon points="0,-24 46,-1 0,22 -46,-1" fill="#171a21" stroke="#3b4150" strokeWidth="1.2" />
          <polygon points="-46,-1 0,22 0,36 -46,13" fill="#101217" stroke="#2a2f3a" strokeWidth="1" />
          <polygon points="46,-1 0,22 0,36 46,13" fill="#0c0e12" stroke="#2a2f3a" strokeWidth="1" />
          <circle cx="30" cy="-1" r="2.2" fill="#22c55e" />
          <text x="0" y="3" textAnchor="middle" fill="#e6edf3" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
            RBAC ({roleCount})
          </text>
        </g>

        {/* 2. LEFT MODULE: CROSSING POLICY */}
        <g transform="translate(244, 174)">
          <polygon points="0,-24 46,-1 0,22 -46,-1" fill="#171a21" stroke="#3b4150" strokeWidth="1.2" />
          <polygon points="-46,-1 0,22 0,36 -46,13" fill="#101217" stroke="#2a2f3a" strokeWidth="1" />
          <polygon points="46,-1 0,22 0,36 46,13" fill="#0c0e12" stroke="#2a2f3a" strokeWidth="1" />
          <circle cx="-30" cy="-1" r="2.2" fill="#22c55e" />
          <text x="0" y="3" textAnchor="middle" fill="#e6edf3" fontSize="9" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
            USER_ONLY
          </text>
        </g>

        {/* 3. RIGHT MODULE: TIMELOCK M-OF-N (HIGHLIGHTED ORANGE WIREFRAME) */}
        <g transform="translate(396, 174)">
          <polygon
            points="0,-28 48,-4 0,20 -48,-4"
            fill={timelockActive ? 'url(#accentBox)' : '#171a21'}
            stroke={timelockActive ? '#ff6b2b' : '#3b4150'}
            strokeWidth="1.5"
          />
          <polygon
            points="-48,-4 0,20 0,36 -48,12"
            fill={timelockActive ? 'rgba(255,107,43,0.12)' : '#101217'}
            stroke={timelockActive ? '#c2410c' : '#2a2f3a'}
            strokeWidth="1.2"
          />
          <polygon
            points="48,-4 0,20 0,36 48,12"
            fill={timelockActive ? 'rgba(255,107,43,0.08)' : '#0c0e12'}
            stroke={timelockActive ? '#9a3412' : '#2a2f3a'}
            strokeWidth="1.2"
          />
          <circle cx="32" cy="-4" r="2.4" fill="#ff6b2b" />
          <text x="0" y="0" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            TIMELOCK
          </text>
        </g>

        {/* 4. CENTER CORE: CIRCUIT BREAKER & BASTION EMBLEM */}
        <g transform="translate(320, 206)">
          <polygon
            points="0,-24 44,-2 0,20 -44,-2"
            fill={isPaused ? 'rgba(239,68,68,0.22)' : 'url(#greenBox)'}
            stroke={breakerStroke}
            strokeWidth="1.6"
          />
          <polygon points="-44,-2 0,20 0,32 -44,10" fill="#0d1117" stroke={breakerColor} strokeWidth="1.1" />
          <polygon points="44,-2 0,20 0,32 44,10" fill="#090c10" stroke={breakerColor} strokeWidth="1.1" />
          <text x="0" y="2" textAnchor="middle" fill={breakerStroke} fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {isPaused ? 'PAUSED' : 'ACTIVE'}
          </text>
        </g>

        {/* === SATELLITE NODES === */}
        {/* Left-top satellite: ADENA / EOA */}
        <g transform="translate(92, 194)">
          <polygon points="0,-20 42,1 0,22 -42,1" fill="#14171d" stroke="#2d323d" strokeWidth="1.2" />
          <polygon points="-42,1 0,22 0,34 -42,13" fill="#0d0f14" stroke="#242832" strokeWidth="1" />
          <polygon points="42,1 0,22 0,34 42,13" fill="#090b0f" stroke="#242832" strokeWidth="1" />
          <text x="0" y="4" textAnchor="middle" fill="#9ca3af" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            EOA / ADENA
          </text>
        </g>

        {/* Left-bottom satellite: p/.../bastion */}
        <g transform="translate(122, 312)">
          <polygon points="0,-18 38,1 0,20 -38,1" fill="#14171d" stroke="#2d323d" strokeWidth="1.2" />
          <polygon points="-38,1 0,20 0,30 -38,11" fill="#0d0f14" stroke="#242832" strokeWidth="1" />
          <polygon points="38,1 0,20 0,30 38,11" fill="#090b0f" stroke="#242832" strokeWidth="1" />
          <text x="0" y="4" textAnchor="middle" fill="#9ca3af" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            p/bastion
          </text>
        </g>

        {/* Right satellite: r/.../bastion_vault */}
        <g transform="translate(544, 286)">
          <polygon points="0,-22 46,1 0,24 -46,1" fill="#14171d" stroke="#363c4a" strokeWidth="1.2" />
          <polygon points="-46,1 0,24 0,36 -46,13" fill="#0d0f14" stroke="#252a34" strokeWidth="1" />
          <polygon points="46,1 0,24 0,36 46,13" fill="#090b0f" stroke="#252a34" strokeWidth="1" />
          <text x="0" y="-1" textAnchor="middle" fill="#e6edf3" fontSize="8.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
            VAULT REALM
          </text>
          <text x="0" y="10" textAnchor="middle" fill="#22c55e" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            {vaultGnot} GNOT
          </text>
        </g>

        {/* === TECHNICAL CALLOUT (TOP RIGHT) === */}
        <g>
          <polyline points="424,154 462,110 512,110" stroke="#ff6b2b" strokeWidth="1.2" fill="none" />
          <circle cx="424" cy="154" r="2.8" fill="#ff6b2b" />
          <text x="520" y="106" fill="#ff6b2b" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            ⚡ {minDelaySec}s delay
          </text>
          <text x="520" y="122" fill="#8b949e" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            {pendingOps} queued op{pendingOps === 1 ? '' : 's'}
          </text>
        </g>
      </svg>
    </div>
  );
};
