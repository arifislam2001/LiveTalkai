interface AddaLogoProps {
  size?: number;
  className?: string;
}

/** নীল ব্যাজের ভেতরে চ্যাট-বাবলের আকারে "A" */
export function AddaLogo({ size = 28, className = "" }: AddaLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="9" fill="#2563eb" />
      <path
        d="M16 7.5c-5 0-9 3.4-9 7.6 0 2.1 1 4 2.7 5.4-.2 1.3-.8 2.5-1.7 3.5 2-.1 3.7-.8 5-1.9.7.2 1.3.2 2 .2 5 0 9-3.4 9-7.6S21 7.5 16 7.5Z"
        fill="white"
      />
      <path
        d="M12.6 18.2 16 11.2l3.4 7M13.8 16h4.4"
        fill="none"
        stroke="#2563eb"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}