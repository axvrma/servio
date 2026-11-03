export function Brand({ small = false }: { small?: boolean }) {
  return (
    <span className={`brand ${small ? 'brand-small' : ''}`}>
      <svg className="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M5 10.5 11 16l-6 5.5M15 20h5l3-9 3 9h3"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        servio<span className="brand-period">.</span>
      </span>
    </span>
  );
}
