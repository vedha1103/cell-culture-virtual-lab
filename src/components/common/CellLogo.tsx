interface CellLogoProps {
  className?: string;
}

/**
 * Custom mammalian cell emblem logo: plasma membrane, cytoplasm,
 * nucleus, nucleolus, and organelles in clinical Dark Ink Blue.
 */
export function CellLogo({ className = 'w-9 h-9' }: CellLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Mammalian Cell Logo"
    >
      {/* Outer organic cell membrane */}
      <path
        d="M32 6C45.5 6 56 14.8 57.5 28.5C59 42.2 49.5 56 33.5 57.5C17.5 59 6.5 47.8 6.5 32.5C6.5 17.2 18.5 6 32 6Z"
        fill="#EEF3F8"
        stroke="#0F2A4A"
        strokeWidth="3"
      />
      {/* Subtle inner membrane */}
      <path
        d="M32 10.5C43.2 10.5 52 17.8 53.2 29C54.4 40.2 46.5 51.5 33.2 52.8C20 54 11 45 11 32.5C11 20 20.8 10.5 32 10.5Z"
        stroke="#1E4E79"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.45"
      />
      {/* Endoplasmic reticulum / organelles */}
      <path
        d="M17.5 27C19 21 24 17 29.5 16.5"
        stroke="#0F2A4A"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.6"
      />
      <ellipse cx="45" cy="23" rx="3.8" ry="2.1" transform="rotate(-28 45 23)" fill="#1E4E79" opacity="0.7" />
      <ellipse cx="20" cy="42" rx="3.4" ry="1.9" transform="rotate(24 20 42)" fill="#1E4E79" opacity="0.7" />
      <circle cx="43.5" cy="42.5" r="2.2" fill="#0F2A4A" opacity="0.5" />
      {/* Nucleus */}
      <circle cx="32" cy="32" r="10.5" fill="#0F2A4A" />
      <circle cx="32" cy="32" r="10.5" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.65" />
      {/* Nucleolus */}
      <circle cx="34" cy="30" r="3.6" fill="#FFFFFF" opacity="0.92" />
    </svg>
  );
}
