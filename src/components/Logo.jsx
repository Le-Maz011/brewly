export default function Logo() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" focusable="false">
          <rect width="40" height="40" rx="12" fill="currentColor" />
          <path
            d="M12.5 17.5h14v6.2a6.5 6.5 0 0 1-6.5 6.5h-1a6.5 6.5 0 0 1-6.5-6.5v-6.2Z"
            fill="#F6F0E6"
          />
          <path
            d="M26.5 19.3h2.1a3.1 3.1 0 0 1 0 6.2h-2.1"
            fill="none"
            stroke="#F6F0E6"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M15.4 9.6c-1.4 1.9 1.4 2.7 0 4.5M20 9c-1.4 1.9 1.4 2.7 0 4.5M24.6 9.6c-1.4 1.9 1.4 2.7 0 4.5"
            fill="none"
            stroke="#E8B45A"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="brand-word">
        Brewly<span className="brand-dot">.</span>
      </span>
    </span>
  );
}
