"use client";

const RING_COUNT = 14;
const MOBILE_RING_COUNT = 10;

export function SpiralSpine() {
  return (
    <>
      {/* Desktop Vertical Spiral Spine (14 3D metallic rings + punched holes + crease shadow) */}
      <div
        aria-hidden="true"
        className="hidden lg:flex flex-col justify-between items-center w-11 shrink-0 py-7 bg-gradient-to-r from-[#DFD5BC] via-[#BFA98B]/80 to-[#DFD5BC] border-x border-[#B4A68D]/70 relative z-20 select-none"
      >
        {/* Center inner crease shadow */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[4px] bg-gradient-to-b from-transparent via-[#4A3D2C]/40 to-transparent" />

        {Array.from({ length: RING_COUNT }).map((_, index) => (
          <div
            key={index}
            className="relative flex items-center justify-center w-full h-6"
          >
            {/* Left page punched paper hole */}
            <span className="absolute -left-2.5 w-3 h-3 rounded-full bg-[#433A30] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)] ring-1 ring-[#D4C8B4]" />
            {/* Right page punched paper hole */}
            <span className="absolute -right-2.5 w-3 h-3 rounded-full bg-[#433A30] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)] ring-1 ring-[#D4C8B4]" />

            {/* 3D Metallic Twin-Wire Spiral Ring */}
            <div className="relative z-10 w-12 h-3 rounded-full bg-gradient-to-b from-[#F5F3EE] via-[#837D73] to-[#342F2A] shadow-[0_3px_5px_rgba(38,35,31,0.46)] border border-[#585148]/65 flex items-center justify-center">
              <div className="w-9 h-[2px] rounded-full bg-white/65 -translate-y-[2px]" />
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Horizontal Bound Seam */}
      <div
        aria-hidden="true"
        className="flex lg:hidden items-center justify-around w-full h-9 px-4 bg-gradient-to-b from-[#DFD5BC] via-[#C1B197] to-[#DFD5BC] border-y border-[#B4A68D]/75 relative z-20 select-none"
      >
        {Array.from({ length: MOBILE_RING_COUNT }).map((_, index) => (
          <div
            key={index}
            className="relative flex flex-col items-center justify-center h-full"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#433A30] shadow-inner -mb-1" />
            <div className="w-2.5 h-7 rounded-full bg-gradient-to-r from-[#F5F3EE] via-[#837D73] to-[#342F2A] shadow-sm border border-[#585148]/50 z-10" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#433A30] shadow-inner -mt-1" />
          </div>
        ))}
      </div>
    </>
  );
}
