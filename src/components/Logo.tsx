import React from 'react';

interface LogoProps {
  variant?: 'default' | 'white';
  showTagline?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'default',
  showTagline = false,
  className = '',
}) => {
  const isWhite = variant === 'white';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none group ${className}`}>
      <div className="relative flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
        <svg
          width="36"
          height="36"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={isWhite ? 'logoDropWhite' : 'logoDropBlue'}
              x1="12"
              y1="6"
              x2="52"
              y2="58"
              gradientUnits="userSpaceOnUse"
            >
              {isWhite ? (
                <>
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#DBEAFE" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#2B7BFF" />
                  <stop offset="55%" stopColor="#145BE8" />
                  <stop offset="100%" stopColor="#0A3EC2" />
                </>
              )}
            </linearGradient>
          </defs>
          <path
            d="M32 4.5C32 4.5 11.5 25.2 11.5 39.2C11.5 50.6 20.7 59.5 32 59.5C43.3 59.5 52.5 50.6 52.5 39.2C52.5 25.2 32 4.5 32 4.5Z"
            fill={`url(#${isWhite ? 'logoDropWhite' : 'logoDropBlue'})`}
          />
          <path
            d="M32 16.5L36.2 28.5H27.8L32 16.5Z"
            fill={isWhite ? '#145BE8' : '#FFFFFF'}
          />
          <rect
            x="30.3"
            y="27.5"
            width="3.4"
            height="8.2"
            rx="1.7"
            fill={isWhite ? '#145BE8' : '#FFFFFF'}
          />
          <path
            d="M19.5 39.8C23.5 35.2 27.6 35.2 32 39.8C36.4 44.4 40.5 44.4 44.5 39.8"
            stroke={isWhite ? '#145BE8' : '#7DD3FC'}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M22.5 47.2C25.8 44.2 28.8 44.2 32 47.2C35.2 50.2 38.2 50.2 41.5 47.2"
            stroke={isWhite ? '#2563EB' : '#FFFFFF'}
            strokeOpacity={isWhite ? '0.65' : '0.78'}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-0.5 font-display font-bold text-[19px] sm:text-[20px] tracking-[-0.03em]">
          <span className={isWhite ? 'text-white' : 'text-[#0F172A]'}>Smartbuild</span>
          <span className={isWhite ? 'text-[#BAE6FD]' : 'text-[#145BE8]'}>Aqua.</span>
        </div>
        {showTagline && (
          <span
            className={`font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] mt-1 ${
              isWhite ? 'text-blue-100/80' : 'text-slate-500'
            }`}
          >
            Borehole &amp; Water Engineering
          </span>
        )}
      </div>
    </div>
  );
};
