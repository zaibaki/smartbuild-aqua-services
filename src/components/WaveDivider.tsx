import React from 'react';

/**
 * Smooth organic curved water wave divider echoing the airy sky-blue & white section transitions.
 */
export const WaveDivider: React.FC<{
  fill?: string;
  bg?: string;
  flip?: boolean;
}> = ({ fill = '#FFFFFF', bg = 'transparent', flip = false }) => (
  <div
    className={`w-full overflow-hidden leading-none select-none pointer-events-none ${
      flip ? 'rotate-180' : ''
    }`}
    style={{ backgroundColor: bg }}
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 1440 86"
      fill="none"
      preserveAspectRatio="none"
      className="w-full h-11 sm:h-16 lg:h-20 block"
    >
      <path
        d="M0 44C240 88 480 88 720 46C960 4 1200 4 1440 44V86H0V44Z"
        fill={fill}
      />
    </svg>
  </div>
);
