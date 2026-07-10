/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { sound } from "../utils/audio";

interface DQBoxProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  id?: string;
  type?: "blue" | "black";
}

export const DQBox: React.FC<DQBoxProps> = ({
  children,
  title,
  className = "",
  id,
  type = "black",
}) => {
  // High Density Design style:
  // - "black" style: High Density slate blue (#1e3a6d) with a thick, robust white border (border-4 border-white/80)
  // - "blue" style: High Density royal navy (#162a4d) with a gorgeous gold border and glow (border-4 border-[#d4af37])
  const baseBg = type === "black" 
    ? "bg-[#1e3a6d] border-4 border-white/80 shadow-[0_4px_12px_rgba(0,0,0,0.4)]" 
    : "bg-[#162a4d] border-4 border-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.25)]";
    
  const innerBorder = "border border-white/10 p-3 rounded-lg";

  return (
    <div
      id={id}
      className={`relative rounded-xl text-white transition-all duration-200 ${baseBg} ${className}`}
      style={{ fontFamily: '"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif' }}
    >
      <div className={`${innerBorder} h-full w-full`}>
        {title && (
          <div className="absolute -top-3.5 left-4 px-2 py-0.5 rounded bg-[#162a4d] text-[#d4af37] text-xs font-bold uppercase tracking-widest border border-[#d4af37]/40 shadow-sm">
            {title}
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

interface DQButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "danger" | "dq";
}

export const DQButton: React.FC<DQButtonProps> = ({
  children,
  variant = "dq",
  className = "",
  onClick,
  ...props
}) => {
  const getStyles = () => {
    switch (variant) {
      case "primary":
        return "bg-blue-600 hover:bg-blue-500 text-white border-2 border-white font-bold py-2 px-4 rounded transition-all";
      case "secondary":
        return "bg-gray-700 hover:bg-gray-600 text-white border-2 border-white/60 font-bold py-2 px-4 rounded transition-all";
      case "danger":
        return "bg-red-700 hover:bg-red-600 text-white border-2 border-white font-bold py-2 px-4 rounded transition-all";
      case "dq":
      default:
        // True retro DQ selection style (black button with pointer cursor emoji or triangle arrow when hovered)
        return "relative bg-black text-white border-2 border-white hover:border-[#d4af37] hover:text-[#d4af37] font-bold py-2 px-6 rounded-md transition-all active:scale-95 flex items-center justify-center gap-2";
    }
  };

  return (
    <button
      onClick={(e) => {
        // Play click sound!
        sound.playClick();
        if (onClick) onClick(e);
      }}
      className={`${getStyles()} cursor-pointer select-none ${className}`}
      {...props}
    >
      {variant === "dq" && (
        <span className="hidden group-hover:inline text-[#d4af37] text-sm animate-pulse">▶</span>
      )}
      {children}
    </button>
  );
};

export const DQBadge: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = "bg-[#d4af37]",
}) => {
  return (
    <span className={`inline-block px-2 py-0.5 text-xs text-black font-bold uppercase tracking-wide rounded ${color}`}>
      {children}
    </span>
  );
};
