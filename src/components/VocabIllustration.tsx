import React from 'react';

interface VocabIllustrationProps {
  iconKey: string;
  className?: string;
}

/**
 * Clean, bespoke storybook SVG illustrations for Urdu vocabulary & game cards.
 * Zero external image dependencies, crisp at every size.
 */
export const VocabIllustration: React.FC<VocabIllustrationProps> = ({
  iconKey,
  className = 'w-16 h-16',
}) => {
  switch (iconKey) {
    case 'mango':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M36 12C43 8 50 11 50 16C44 17 39 16 36 12Z" fill="#15803D" />
          <path d="M35 12C35 8 36 6 38 5" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M35 14C46 14 52 24 49 38C46 50 34 57 23 54C15 52 13 43 17 33C21 22 25 14 35 14Z"
            fill="#F59E0B"
          />
          <path d="M35 14C44 15 49 23 47 34C41 36 33 27 35 14Z" fill="#FB923C" opacity="0.65" />
          <ellipse cx="26" cy="31" rx="3" ry="7" transform="rotate(20 26 31)" fill="#FEF3C7" opacity="0.7" />
        </svg>
      );
    case 'apple':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 16C32 10 35 7 38 6" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M33 13C40 9 46 11 45 16C40 17 36 16 33 13Z" fill="#16A34A" />
          <path
            d="M32 20C25 15 14 20 14 33C14 46 22 56 30 55C31.5 54.8 32.5 54.8 34 55C42 56 50 46 50 33C50 20 39 15 32 20Z"
            fill="#DC2626"
          />
          <ellipse cx="22" cy="30" rx="2.8" ry="6.5" transform="rotate(14 22 30)" fill="#FEE2E2" opacity="0.55" />
        </svg>
      );
    case 'pomegranate':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M26 15L28 9L32 13L36 9L38 15" fill="#B91C1C" />
          <circle cx="32" cy="36" r="20" fill="#DC2626" />
          <circle cx="32" cy="36" r="14" fill="#991B1B" opacity="0.3" />
          <circle cx="26" cy="33" r="2.2" fill="#FECACA" />
          <circle cx="32" cy="30" r="2.2" fill="#FECACA" />
          <circle cx="38" cy="34" r="2.2" fill="#FECACA" />
          <circle cx="29" cy="40" r="2.2" fill="#FECACA" />
          <circle cx="36" cy="41" r="2.2" fill="#FECACA" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M16 26L14 10L28 19Z" fill="#EA580C" />
          <path d="M48 26L50 10L36 19Z" fill="#EA580C" />
          <path d="M18 23L17 14L25 19Z" fill="#FED7AA" />
          <path d="M46 23L47 14L39 19Z" fill="#FED7AA" />
          <ellipse cx="32" cy="36" rx="20" ry="18" fill="#F97316" />
          <circle cx="25" cy="33" r="2.8" fill="#0F172A" />
          <circle cx="39" cy="33" r="2.8" fill="#0F172A" />
          <path d="M29 39L32 42L35 39Z" fill="#9A3412" />
          <path d="M27 44C29 46 31 45 32 43C33 45 35 46 37 44" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
          <path d="M10 36H20M11 41H20M44 36H54M44 41H53" stroke="#7C2D12" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'bird':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M16 46L10 56L22 50Z" fill="#047857" />
          <path d="M22 22C22 14 34 12 40 20C44 26 42 42 30 48C22 51 16 45 18 36C20 29 22 27 22 22Z" fill="#10B981" />
          <path d="M40 20C46 20 50 24 47 28C44 29 41 27 40 24Z" fill="#EF4444" />
          <path d="M24 32C30 30 35 34 32 42C27 44 22 40 24 32Z" fill="#059669" />
          <circle cx="34" cy="21" r="2.2" fill="#0F172A" />
          <path d="M26 26C31 27 36 26 39 24" stroke="#E11D48" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M45 32L56 20V44L45 32Z" fill="#0284C7" />
          <ellipse cx="29" cy="32" rx="19" ry="13" fill="#0EA5E9" />
          <path d="M26 19L34 12L36 20Z" fill="#0369A1" />
          <circle cx="19" cy="29" r="2.5" fill="#FFFFFF" />
          <circle cx="18.5" cy="29" r="1.2" fill="#0F172A" />
          <path d="M29 24C32 28 32 36 29 40M36 25C39 29 39 35 36 39" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'lion':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="33" r="22" fill="#B45309" />
          <circle cx="20" cy="18" r="5" fill="#D97706" />
          <circle cx="44" cy="18" r="5" fill="#D97706" />
          <circle cx="32" cy="34" r="15" fill="#F59E0B" />
          <circle cx="26" cy="31" r="2.4" fill="#0F172A" />
          <circle cx="38" cy="31" r="2.4" fill="#0F172A" />
          <path d="M29 37H35L32 41Z" fill="#78350F" />
          <path d="M27 43C29 45 31 44 32 42C33 44 35 45 37 43" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="20" cy="25" rx="12" ry="10" fill="#EC4899" />
          <ellipse cx="44" cy="25" rx="12" ry="10" fill="#EC4899" />
          <ellipse cx="22" cy="41" rx="9" ry="8" fill="#F59E0B" />
          <ellipse cx="42" cy="41" rx="9" ry="8" fill="#F59E0B" />
          <rect x="30" y="18" width="4" height="30" rx="2" fill="#334155" />
          <path d="M31 19L25 11M33 19L39 11" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M38 12C26 13 17 23 18 35C19 47 30 55 42 53C46 52.3 49 50.6 52 48C42 49 33 42 32 32C31 23 35 16 42 12.4C40.7 12.1 39.3 12 38 12Z"
            fill="#F59E0B"
          />
          <path d="M46 18L47.5 22L51.5 23.5L47.5 25L46 29L44.5 25L40.5 23.5L44.5 22L46 18Z" fill="#FBBF24" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="14" fill="#F59E0B" />
          <g stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round">
            <path d="M32 8V13M32 51V56M8 32H13M51 32H56M15 15L19 19M45 45L49 49M49 15L45 19M19 45L15 49" />
          </g>
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M32 10L38.5 23.5L53 25.5L42.5 35.8L45 50.2L32 43.3L19 50.2L21.5 35.8L11 25.5L25.5 23.5L32 10Z"
            fill="#F59E0B"
          />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 36V56" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 46C39 42 44 45 43 49C38 50 35 49 32 46Z" fill="#16A34A" />
          <circle cx="32" cy="18" r="8" fill="#E11D48" />
          <circle cx="22" cy="26" r="8" fill="#F43F5E" />
          <circle cx="42" cy="26" r="8" fill="#F43F5E" />
          <circle cx="26" cy="35" r="8" fill="#E11D48" />
          <circle cx="38" cy="35" r="8" fill="#E11D48" />
          <circle cx="32" cy="27" r="6" fill="#FBBF24" />
        </svg>
      );
    case 'rain':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M18 36H47C52 36 55 32 55 28C55 24 51 20 46 20C45 14 39 10 32 10C25 10 19 15 18 22C13 22.5 10 26 10 30C10 33.5 13.5 36 18 36Z"
            fill="#64748B"
          />
          <path d="M22 42L19 52M32 42L29 54M42 42L39 52" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'tree':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="28" y="38" width="8" height="18" rx="2" fill="#92400E" />
          <circle cx="32" cy="24" r="14" fill="#059669" />
          <circle cx="21" cy="32" r="10" fill="#10B981" />
          <circle cx="43" cy="32" r="10" fill="#047857" />
        </svg>
      );
    case 'house':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M10 32L32 12L54 32H10Z" fill="#047857" />
          <rect x="16" y="32" width="32" height="22" rx="2" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="27" y="40" width="10" height="14" rx="1.5" fill="#B45309" />
          <rect x="20" y="36" width="5" height="5" rx="1" fill="#38BDF8" />
          <rect x="39" y="36" width="5" height="5" rx="1" fill="#38BDF8" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M10 18C18 15 26 16 32 20V50C26 46 18 45 10 48V18Z" fill="#047857" />
          <path d="M54 18C46 15 38 16 32 20V50C38 46 46 45 54 48V18Z" fill="#059669" />
          <path d="M15 24H26M15 31H26M38 24H49M38 31H49" stroke="#D1FAE5" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'pen':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M46 12L52 18L24 46L14 50L18 40L46 12Z" fill="#D97706" />
          <path d="M18 40L24 46L14 50L18 40Z" fill="#1E293B" />
          <path d="M41 17L47 23" stroke="#FEF3C7" strokeWidth="2.5" />
        </svg>
      );
    case 'kite':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 8L50 28L32 48L14 28L32 8Z" fill="#0284C7" />
          <path d="M32 8L50 28L32 28V8Z" fill="#F59E0B" />
          <path d="M32 28L32 48L14 28H32Z" fill="#10B981" />
          <path d="M32 48C32 54 38 54 40 58" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cup':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M24 14C24 11 26 10 26 8M32 14C32 11 34 10 34 8M40 14C40 11 42 10 42 8" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M14 24H46V38C46 46 39 52 30 52C21 52 14 46 14 38V24Z" fill="#B45309" />
          <path d="M46 28H51C54 28 56 30 56 33C56 36 54 38 51 38H46" stroke="#B45309" strokeWidth="3.5" />
          <rect x="12" y="52" width="38" height="4" rx="2" fill="#CBD5E1" />
        </svg>
      );
    case 'train':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="12" y="20" width="38" height="24" rx="5" fill="#047857" />
          <rect x="18" y="25" width="10" height="8" rx="1.5" fill="#D1FAE5" />
          <rect x="33" y="25" width="10" height="8" rx="1.5" fill="#D1FAE5" />
          <rect x="40" y="12" width="6" height="8" rx="1" fill="#334155" />
          <circle cx="21" cy="46" r="5" fill="#1E293B" />
          <circle cx="41" cy="46" r="5" fill="#1E293B" />
        </svg>
      );
    case 'tomato':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="36" r="19" fill="#EF4444" />
          <path d="M32 17L26 12M32 17L38 12M32 17V10" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="23" cy="31" rx="3" ry="6" transform="rotate(15 23 31)" fill="#FEE2E2" opacity="0.6" />
        </svg>
      );
    case 'ship':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 12V36" stroke="#475569" strokeWidth="3" />
          <path d="M33 14L48 34H33V14Z" fill="#F59E0B" />
          <path d="M30 18L18 34H30V18Z" fill="#0EA5E9" />
          <path d="M10 38H54L47 50H17L10 38Z" fill="#1E293B" />
        </svg>
      );
    case 'rabbit':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="24" cy="18" rx="5" ry="12" fill="#E2E8F0" />
          <ellipse cx="40" cy="18" rx="5" ry="12" fill="#E2E8F0" />
          <ellipse cx="24" cy="18" rx="2.5" ry="8" fill="#FDA4AF" />
          <ellipse cx="40" cy="18" rx="2.5" ry="8" fill="#FDA4AF" />
          <circle cx="32" cy="38" r="16" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="26" cy="35" r="2.2" fill="#0F172A" />
          <circle cx="38" cy="35" r="2.2" fill="#0F172A" />
          <circle cx="32" cy="40" r="2.2" fill="#F43F5E" />
        </svg>
      );
    case 'drum':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="14" y="20" width="36" height="26" rx="4" fill="#D97706" />
          <ellipse cx="32" cy="20" rx="18" ry="6" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <path d="M18 25L26 44L34 25L42 44L48 25" stroke="#FEF3C7" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'mountain':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M8 50L26 18L44 50H8Z" fill="#047857" />
          <path d="M26 50L40 24L56 50H26Z" fill="#059669" />
          <path d="M26 18L21 27L26 25L31 27L26 18Z" fill="#F8FAFC" />
        </svg>
      );
    case 'glasses':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="20" cy="34" r="11" fill="#E0F2FE" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="44" cy="34" r="11" fill="#E0F2FE" stroke="#0F172A" strokeWidth="3.5" />
          <path d="M31 34H33" stroke="#0F172A" strokeWidth="3.5" />
        </svg>
      );
    case 'balloon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="26" rx="15" ry="18" fill="#E11D48" />
          <path d="M32 44V56" stroke="#64748B" strokeWidth="2" />
          <ellipse cx="26" cy="20" rx="3" ry="6" transform="rotate(15 26 20)" fill="#FFE4E6" opacity="0.6" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M26 12H38M32 8V14" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <rect x="20" y="18" width="24" height="30" rx="6" fill="#F59E0B" />
          <rect x="25" y="23" width="14" height="20" rx="3" fill="#FEF3C7" />
          <rect x="18" y="48" width="28" height="5" rx="2" fill="#334155" />
        </svg>
      );
    case 'orange':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="36" r="19" fill="#F97316" />
          <path d="M32 17C38 11 45 12 45 17C40 19 36 18 32 17Z" fill="#16A34A" />
          <circle cx="24" cy="31" r="2" fill="#FED7AA" />
        </svg>
      );
    case 'elephant':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="17" cy="30" r="10" fill="#94A3B8" />
          <circle cx="47" cy="30" r="10" fill="#94A3B8" />
          <circle cx="32" cy="32" r="15" fill="#64748B" />
          <path d="M32 36V48C32 51 36 52 38 49" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
          <circle cx="26" cy="29" r="2.2" fill="#0F172A" />
          <circle cx="38" cy="29" r="2.2" fill="#0F172A" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="20" fill="#10B981" />
          <path d="M32 18L36 28L46 32L36 36L32 46L28 36L18 32L28 28L32 18Z" fill="#FFFFFF" />
        </svg>
      );
  }
};
