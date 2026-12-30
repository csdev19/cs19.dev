export interface DropdownItem {
  key: string;
  label: string;
}

export interface DropdownButtonProps {
  label: string;
  disabled?: boolean;
  items: DropdownItem[];
  onItemClick: (key: string) => void;
  open: boolean;
  onToggle: () => void;
  className?: string;
}

function DropdownButton({
  label,
  disabled,
  items,
  onItemClick,
  open,
  onToggle,
  className,
}: DropdownButtonProps) {
  return (
    <div
      data-slot="dropdown-button"
      style={{ position: "relative", display: "inline-block" }}
      className={className}
    >
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        style={{
          background:
            "var(--brand-gradient, linear-gradient(55.58deg, #ff338f 9.41%, #f6ae13 87.82%))",
          color: "#fff",
          padding: "1rem 2.5rem",
          margin: "0.75rem 0",
          borderRadius: "0.75rem",
          fontSize: "1.25rem",
          fontWeight: 600,
          letterSpacing: "0.05em",
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.5 : 1,
          border: "none",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          transition: "transform 0.3s ease, box-shadow 0.3s ease",
          boxShadow: "0 4px 15px rgba(233, 30, 99, 0.3)",
        }}
        onMouseEnter={(e) => {
          if (!disabled) e.currentTarget.style.transform = "scale(1.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
        }}
      >
        {label}
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            zIndex: 50,
            marginTop: "0.25rem",
            width: "100%",
            borderRadius: "0.75rem",
            overflow: "hidden",
            boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
            backgroundColor: "var(--brand-deep-navy, #000e1f)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          {items.map(({ key, label: itemLabel }) => (
            <button
              key={key}
              type="button"
              onClick={() => onItemClick(key)}
              style={{
                width: "100%",
                padding: "0.75rem 1rem",
                textAlign: "left",
                color: "rgba(255,255,255,0.9)",
                backgroundColor: "transparent",
                border: "none",
                cursor: "pointer",
                fontSize: "1.125rem",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              {itemLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export { DropdownButton };
