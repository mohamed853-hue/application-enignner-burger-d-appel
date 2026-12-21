interface IconProps {
  className?: string;
}

/**
 * Illustrated Classic Engineer Burger with warm sesame bun, melted cheddar & crisp lettuce.
 */
export function FlyingBurgerSvg({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Top toasted sesame bun */}
      <path
        d="M12 29C12 17 21 11 32 11C43 11 52 17 52 29C52 30.8 50.6 32 48.8 32H15.2C13.4 32 12 30.8 12 29Z"
        fill="#F6B032"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M18 23C20 18.5 25 15.5 31 15.5"
        stroke="#FFE29B"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Sesame seeds */}
      <ellipse cx="24" cy="19" rx="2.2" ry="1.2" transform="rotate(-18 24 19)" fill="#FFF4D2" />
      <ellipse cx="34" cy="17.5" rx="2.2" ry="1.2" transform="rotate(14 34 17.5)" fill="#FFF4D2" />
      <ellipse cx="42" cy="22" rx="2.2" ry="1.2" transform="rotate(24 42 22)" fill="#FFF4D2" />
      <ellipse cx="29" cy="24.5" rx="2.2" ry="1.2" transform="rotate(-8 29 24.5)" fill="#FFF4D2" />
      {/* Wavy crisp lettuce */}
      <path
        d="M10 35C13 32 17 32 20 35C23 38 27 38 30 35C33 32 37 32 40 35C43 38 47 38 50 35C52 33 54 33 55 35C55.5 36.2 54.5 38 53 38H11C9.5 38 8.8 36.2 10 35Z"
        fill="#4CAF50"
        stroke="#1E1B18"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Melted cheddar cheese */}
      <path
        d="M12 37.5H52L46 43.5L39 39L32 44.5L24 39L18 43L12 37.5Z"
        fill="#FFD028"
        stroke="#1E1B18"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Juicy grilled patty */}
      <rect
        x="11"
        y="40.5"
        width="42"
        height="7.5"
        rx="3.75"
        fill="#6F391D"
        stroke="#1E1B18"
        strokeWidth="2.8"
      />
      {/* Bottom bun */}
      <path
        d="M13 48H51C51 52.5 47.5 55.5 43 55.5H21C16.5 55.5 13 52.5 13 48Z"
        fill="#EAA228"
        stroke="#1E1B18"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Illustrated Crispy Submarine Sandwich with cheese, tomato & lettuce.
 */
export function FlyingSandwichSvg({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 68 54" fill="none" className={className} aria-hidden="true">
      {/* Bottom bread */}
      <path
        d="M8 31C8 39 14 44 22 44H46C54 44 60 39 60 31H8Z"
        fill="#E59C2A"
        stroke="#1E1B18"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Tomato slices */}
      <rect x="13" y="25.5" width="17" height="5" rx="2.5" fill="#E53935" stroke="#1E1B18" strokeWidth="2.2" />
      <rect x="38" y="25.5" width="17" height="5" rx="2.5" fill="#E53935" stroke="#1E1B18" strokeWidth="2.2" />
      {/* Cheese triangles */}
      <path d="M22 25L34 32L46 25H22Z" fill="#FFD028" stroke="#1E1B18" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Wavy lettuce */}
      <path
        d="M7 26C11 22.5 16 22.5 20 26C24 29 29 29 33 26C37 22.5 42 22.5 46 26C50 29 55 29 61 25"
        stroke="#4CAF50"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      {/* Top toasted baguette */}
      <path
        d="M7 23C7 14 16 9 34 9C52 9 61 14 61 23C61 24.5 59.5 25.5 58 25.5H10C8.5 25.5 7 24.5 7 23Z"
        fill="#F8B93B"
        stroke="#1E1B18"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Baguette score marks */}
      <path d="M20 14L24 19.5" stroke="#C87E11" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M32 13L36 18.5" stroke="#C87E11" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M44 14L48 19.5" stroke="#C87E11" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Illustrated Golden Fries Box in Engineer Burger palette.
 */
export function FlyingFriesSvg({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 58 64" fill="none" className={className} aria-hidden="true">
      {/* Golden fries sticking up */}
      <rect x="13" y="13" width="6.5" height="24" rx="2" transform="rotate(-11 13 13)" fill="#FFD54F" stroke="#1E1B18" strokeWidth="2.4" />
      <rect x="21" y="9" width="6.5" height="26" rx="2" transform="rotate(-3 21 9)" fill="#FFB800" stroke="#1E1B18" strokeWidth="2.4" />
      <rect x="29" y="8" width="6.5" height="27" rx="2" transform="rotate(4 29 8)" fill="#FFE071" stroke="#1E1B18" strokeWidth="2.4" />
      <rect x="37" y="12" width="6.5" height="24" rx="2" transform="rotate(12 37 12)" fill="#FFB800" stroke="#1E1B18" strokeWidth="2.4" />
      {/* Classic carton box */}
      <path
        d="M11 28C17 31 23 32.5 29 32.5C35 32.5 41 31 47 28L43 53C42.5 55 40.8 56.5 38.8 56.5H19.2C17.2 56.5 15.5 55 15 53L11 28Z"
        fill="#D84315"
        stroke="#1E1B18"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Brand emblem circle */}
      <circle cx="29" cy="43.5" r="6.5" fill="#FFB800" stroke="#1E1B18" strokeWidth="2.2" />
      <circle cx="29" cy="43.5" r="2.2" fill="#1E1B18" />
    </svg>
  );
}

/**
 * Illustrated Soda Drink Cup with amber straw.
 */
export function FlyingSodaSvg({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 54 64" fill="none" className={className} aria-hidden="true">
      {/* Bent straw */}
      <path
        d="M27 21V11L36 6"
        stroke="#FFB800"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27 21V11L36 6"
        stroke="#1E1B18"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1 0"
      />
      {/* Cup body */}
      <path
        d="M14 23H40L36.5 54C36.2 56 34.5 57.5 32.5 57.5H21.5C19.5 57.5 17.8 56 17.5 54L14 23Z"
        fill="#FFF6DC"
        stroke="#1E1B18"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Golden stripe */}
      <path d="M16 36H38L37 44H17L16 36Z" fill="#FFB800" />
      <path d="M15.8 36H38.2M16.8 44H37.2" stroke="#1E1B18" strokeWidth="2" />
      {/* Dome lid */}
      <path
        d="M11.5 23C11.5 18 18 16 27 16C36 16 42.5 18 42.5 23H11.5Z"
        fill="#FFFFFF"
        stroke="#1E1B18"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
