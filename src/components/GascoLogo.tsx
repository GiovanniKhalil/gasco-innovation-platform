/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface GascoLogoProps {
  className?: string;
  showText?: boolean;
  lightOnly?: boolean;
}

export const GascoLogo: React.FC<GascoLogoProps> = ({ 
  className = "h-16 w-auto", 
  showText = true,
  lightOnly = false
}) => {
  return (
    <svg 
      viewBox="0 0 340 130" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* Metallic silver gradients for the pipeline outer border */}
        <linearGradient id="metalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8A8A8A" />
          <stop offset="15%" stopColor="#E5E5E5" />
          <stop offset="50%" stopColor="#666666" />
          <stop offset="85%" stopColor="#F0F0F0" />
          <stop offset="100%" stopColor="#3A3A3A" />
        </linearGradient>

        {/* Pipeline shiny highlight */}
        <linearGradient id="pipeHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
        </linearGradient>

        {/* Deep blue gradient for the inside capsule */}
        <linearGradient id="gascoBlueGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0A2A54" />
          <stop offset="50%" stopColor="#1E4D8C" />
          <stop offset="100%" stopColor="#081E3B" />
        </linearGradient>

        {/* Vibrant official green gradient for the G */}
        <linearGradient id="gascoGreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8DC63F" />
          <stop offset="50%" stopColor="#009639" />
          <stop offset="100%" stopColor="#006837" />
        </linearGradient>

        {/* Drop shadow for 3D realism */}
        <filter id="logoShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="1" dy="2" stdDeviation="2" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* Top Text: Egyptian Natural Gas Co. */}
      {showText && (
        <text
          x="195"
          y="20"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="bold"
          fontSize="15"
          letterSpacing="0.2"
          className={lightOnly ? "fill-[#002D62]" : "fill-[#002D62] dark:fill-slate-100"}
        >
          Egyptian Natural Gas Co.
        </text>
      )}

      {/* MAIN CONTAINER WITH SHADOW */}
      <g filter="url(#logoShadow)">
        {/* 1. Metallic Pipe Outline */}
        <rect 
          x="75" 
          y="28" 
          width="240" 
          height="74" 
          rx="37" 
          stroke="url(#metalGrad)" 
          strokeWidth="7" 
          fill="none" 
        />

        {/* 2. Pipe joint flange collars (separate top and bottom, exactly like official logo) */}
        {/* Top flange collar */}
        <rect x="282" y="22" width="10" height="18" rx="2" fill="url(#metalGrad)" stroke="#3A3A3A" strokeWidth="0.5" />
        <circle cx="287" cy="26" r="1.5" fill="#EEEEEE" />
        <circle cx="287" cy="36" r="1.5" fill="#EEEEEE" />

        {/* Bottom flange collar */}
        <rect x="282" y="90" width="10" height="18" rx="2" fill="url(#metalGrad)" stroke="#3A3A3A" strokeWidth="0.5" />
        <circle cx="287" cy="94" r="1.5" fill="#EEEEEE" />
        <circle cx="287" cy="104" r="1.5" fill="#EEEEEE" />

        {/* 3. Inner Blue Capsule */}
        <rect 
          x="80" 
          y="33" 
          width="230" 
          height="64" 
          rx="32" 
          fill="url(#gascoBlueGrad)" 
        />

        {/* Shiny highlight overlay inside capsule */}
        <rect 
          x="80" 
          y="33" 
          width="230" 
          height="32" 
          fill="url(#pipeHighlight)" 
          opacity="0.15"
          style={{ mixBlendMode: 'overlay' }}
        />

        {/* 4. GASCO "ASCO" Text inside Blue Pipe */}
        <text
          x="195"
          y="77"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="bold"
          fontSize="44"
          letterSpacing="4"
          fill="#FFFFFF"
          stroke="#001C3E"
          strokeWidth="1.5"
          style={{ filter: "drop-shadow(2px 3px 2px rgba(0,0,0,0.45))" }}
        >
          ASCO
        </text>

        {/* 5. The giant green G, overlapping the left of the capsule */}
        <path 
          d="M 106 39.7 A 44 44 0 1 0 106 90.3 L 106 65 L 72 65 L 72 78 L 89.7 78 A 24 24 0 1 1 89.7 51.2 Z" 
          fill="url(#gascoGreenGrad)" 
          stroke="#004D28"
          strokeWidth="1.5"
          style={{ filter: "drop-shadow(2px 2px 2px rgba(0,0,0,0.3))" }}
        />
      </g>

      {/* Bottom Text: الشركة المصرية للغازات الطبيعية */}
      {showText && (
        <text
          x="195"
          y="122"
          textAnchor="middle"
          fontFamily="'Simplified Arabic', 'Traditional Arabic', 'Noto Naskh Arabic', serif"
          fontWeight="bold"
          fontSize="17"
          letterSpacing="0.2"
          className={lightOnly ? "fill-[#002D62]" : "fill-[#002D62] dark:fill-slate-100"}
        >
          الشركة المصرية للغازات الطبيعية
        </text>
      )}
    </svg>
  );
};
