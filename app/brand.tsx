import Link from "next/link";

export function Mark() {
  return (
    <svg viewBox="0 0 72 68" fill="currentColor" aria-hidden="true">
      <path d="M15 5Q16 4 18 4H65Q68 4 66 6.5L56 18Q55 19 53 19H6Q3 19 5 16.5Z" />
      <path d="M35 23H55L37 44Q36 45 34 45H15L33 24Q34 23 35 23Z" />
      <path d="M16 50Q17 49 19 49H66Q69 49 67 51.5L57 63Q56 64 54 64H7Q4 64 6 61.5Z" />
    </svg>
  );
}

export function Brand() {
  return (
    <Link href="/#home" className="brand">
      <Mark />
      Zenuly
    </Link>
  );
}
