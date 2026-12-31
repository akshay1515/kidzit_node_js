export function KidzItMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Outer Deep Olive Moss cradle arc */}
      <path
        d="M14 34C14 43.9411 22.0589 52 32 52C41.9411 52 50 43.9411 50 34"
        stroke="#3B4D14"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Inner Warm Leaf Green cradle arc */}
      <path
        d="M21 33C21 39.0751 25.9249 44 32 44C38.0751 44 43 39.0751 43 33"
        stroke="#6A7E40"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Center sprout stem */}
      <path
        d="M32 31V15"
        stroke="#6A7E40"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <path
        d="M32 22C25 22 21 17 21 13C26 13 31 16 32 22Z"
        stroke="#3B4D14"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Right leaf */}
      <path
        d="M32 19C38 19 42 15 42 11C37 11 33 14 32 19Z"
        stroke="#6A7E40"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Warm amber baby dot */}
      <circle cx="32" cy="34" r="3.5" fill="#E9C46A" />
    </svg>
  );
}
