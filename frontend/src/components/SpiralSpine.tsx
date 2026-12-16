"use client";

import type { ThemeMode } from "@/types/journal";

interface SpiralSpineProps {
  themeMode?: ThemeMode;
}

const RING_COUNT = 14;
const MOBILE_RING_COUNT = 10;

export function SpiralSpine({ themeMode = "sage" }: SpiralSpineProps) {
  const isMidnight = themeMode === "midnight";

  const ringClass = isMidnight
    ? "bg-gradient-to-b from-[#F9E7A8] via-[#C9A033] to-[#6E5311] border-[#8A691B]/70"
    : "bg-gradient-to-b from-[#F7F9F8] via-[#A9B4AE] to-[#56625B] border-[#6E7A73]/65";

  const mobileRingClass = isMidnight
    ? "bg-gradient-to-r from-[#F9E7A8] via-[#C9A033] to-[#6E5311] border-[#8A691B]/70"
    : "bg-gradient-to-r from-[#F7F9F8] via-[#A9B4AE] to-[#56625B] border-[#6E7A73]/60";

  return (
    <>
      {/* Desktop Vertical Spiral Spine (14 3D metallic rings + punched holes + crease shadow) */}
      <div
        aria-hidden="true"
        className={`hidden lg:flex flex-col justify-between items-center w-11 shrink-0 py-7 border-x relative z-20 select-none ${
          isMidnight
            ? "bg-gradient-to-r from-[#DED7C8] via-[#C2B497] to-[#DED7C8] border-[#B2A283]/70"
            : "bg-gradient-to-r from-[#E4E8E5] via-[#C7D0C9] to-[#E4E8E5] border-[#B5C0B8]/70"
        }`}
      >
        {/* Center inner crease shadow */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[4px] bg-gradient-to-b from-transparent via-[#313B34]/35 to-transparent" />

        {Array.from({ length: RING_COUNT }).map((_, index) => (
          <div
            key={index}
            className="relative flex items-center justify-center w-full h-6"
          >
            {/* Left page punched paper hole */}
            <span className="absolute -left-2.5 w-3 h-3 rounded-full bg-[#363E38] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)] ring-1 ring-[#CFD7D1]" />
            {/* Right page punched paper hole */}
            <span className="absolute -right-2.5 w-3 h-3 rounded-full bg-[#363E38] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)] ring-1 ring-[#CFD7D1]" />

            {/* 3D Metallic Spiral Ring (Brushed Silver or Gold Wire) */}
            <div
              className={`relative z-10 w-12 h-3 rounded-full shadow-[0_3px_5px_rgba(24,30,26,0.42)] border flex items-center justify-center ${ringClass}`}
            >
              <div className="w-9 h-[2px] rounded-full bg-white/70 -translate-y-[2px]" />
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Horizontal Bound Seam */}
      <div
        aria-hidden="true"
        className={`flex lg:hidden items-center justify-around w-full h-9 px-4 border-y relative z-20 select-none ${
          isMidnight
            ? "bg-gradient-to-b from-[#DED7C8] via-[#C2B497] to-[#DED7C8] border-[#B2A283]/70"
            : "bg-gradient-to-b from-[#E4E8E5] via-[#C7D0C9] to-[#E4E8E5] border-[#B5C0B8]/70"
        }`}
      >
        {Array.from({ length: MOBILE_RING_COUNT }).map((_, index) => (
          <div
            key={index}
            className="relative flex flex-col items-center justify-center h-full"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#363E38] shadow-inner -mb-1" />
            <div
              className={`w-2.5 h-7 rounded-full shadow-sm border z-10 ${mobileRingClass}`}
            />
            <span className="w-2.5 h-2.5 rounded-full bg-[#363E38] shadow-inner -mt-1" />
          </div>
        ))}
      </div>
    </>
  );
}
