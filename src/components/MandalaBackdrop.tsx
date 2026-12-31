const MANDALA_SRC = '/assets/aistudio/background_mandala_design_ef06d189.png';

export function MandalaBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
    >
      {/* Top-right delicate mandala */}
      <img
        src={MANDALA_SRC}
        alt=""
        className="absolute -top-16 -right-20 w-[260px] h-[260px] lg:w-[340px] lg:h-[340px] opacity-[0.14] mix-blend-multiply object-contain"
      />
      {/* Mid-left delicate mandala */}
      <img
        src={MANDALA_SRC}
        alt=""
        className="absolute top-[30%] -left-28 w-[270px] h-[270px] lg:w-[360px] lg:h-[360px] opacity-[0.12] mix-blend-multiply object-contain"
      />
      {/* Bottom-right delicate mandala */}
      <img
        src={MANDALA_SRC}
        alt=""
        className="absolute -bottom-20 -right-16 w-[280px] h-[280px] lg:w-[360px] lg:h-[360px] opacity-[0.14] mix-blend-multiply object-contain"
      />
    </div>
  );
}

export function SheetMandalaAccent() {
  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden rounded-t-[28px] lg:rounded-[28px] select-none">
      <img
        src={MANDALA_SRC}
        alt=""
        className="absolute -top-10 -right-10 w-[190px] h-[190px] opacity-[0.11] mix-blend-multiply object-contain"
      />
      <img
        src={MANDALA_SRC}
        alt=""
        className="absolute -bottom-14 -left-14 w-[190px] h-[190px] opacity-[0.1] mix-blend-multiply object-contain"
      />
    </div>
  );
}
