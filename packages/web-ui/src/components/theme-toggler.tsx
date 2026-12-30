export interface ThemeTogglerProps {
  checked: boolean;
  onChange: () => void;
  className?: string;
}

function SunIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
      />
    </svg>
  );
}

export function ThemeToggler({ checked, onChange, className }: ThemeTogglerProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={checked ? "Switch to light mode" : "Switch to dark mode"}
      data-slot="theme-toggler"
      onClick={onChange}
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.5rem",
        background: "none",
        border: "none",
        cursor: "pointer",
        padding: 0,
      }}
    >
      {/* Sun icon */}
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "28px",
          height: "28px",
          borderRadius: "9999px",
          transition: "opacity 0.3s, background-color 0.3s, color 0.3s, box-shadow 0.3s",
          opacity: checked ? 0.4 : 1,
          backgroundColor: checked ? "transparent" : "var(--brand-yellow, #f6ae13)",
          color: checked ? "var(--brand-off-white, #f2f2f7)" : "#fff",
          boxShadow: checked ? "none" : "0 0 20px var(--brand-yellow, #f6ae13)",
        }}
      >
        <SunIcon />
      </span>

      {/* Track */}
      <span
        style={{
          position: "relative",
          display: "inline-block",
          width: "3rem",
          height: "1.75rem",
          borderRadius: "9999px",
          transition: "background-color 0.3s",
          backgroundColor: checked ? "#fff" : "#4b5563",
          flexShrink: 0,
        }}
      >
        {/* Thumb */}
        <span
          style={{
            position: "absolute",
            left: "0.25rem",
            top: "50%",
            transform: `translateY(-50%) translateX(${checked ? "1.25rem" : "0"})`,
            width: "1.25rem",
            height: "1.25rem",
            borderRadius: "9999px",
            transition: "transform 0.3s, background-color 0.3s",
            backgroundColor: checked
              ? "var(--brand-violet, #6d28d9)"
              : "var(--brand-yellow, #f6ae13)",
          }}
        />
      </span>

      {/* Moon icon */}
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "28px",
          height: "28px",
          borderRadius: "9999px",
          transition: "opacity 0.3s, background-color 0.3s, color 0.3s, box-shadow 0.3s",
          opacity: checked ? 1 : 0.4,
          backgroundColor: checked ? "var(--brand-violet, #6d28d9)" : "transparent",
          color: checked ? "#fff" : "var(--brand-navy, #001226)",
          boxShadow: checked ? "0 0 20px var(--brand-violet, #6d28d9)" : "none",
        }}
      >
        <MoonIcon />
      </span>
    </button>
  );
}
