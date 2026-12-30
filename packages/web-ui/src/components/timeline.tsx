import type { ReactNode } from "react";

// ── Root ────────────────────────────────────────────────────────────
export interface TimelineRootProps {
  children: ReactNode;
  className?: string;
}

function Root({ children, className }: TimelineRootProps) {
  return (
    <div
      data-slot="timeline"
      className={className}
      style={{ position: "relative", paddingLeft: "1.75rem" }}
    >
      {/* Vertical line */}
      <div
        style={{
          position: "absolute",
          left: "7px",
          top: "0.5rem",
          bottom: 0,
          width: "2px",
          background: "linear-gradient(to bottom, #ef4444, #a855f7, #3b82f6, transparent)",
        }}
      />
      {children}
    </div>
  );
}

// ── Item ────────────────────────────────────────────────────────────
export interface TimelineItemProps {
  children: ReactNode;
  dotColor: string;
  className?: string;
  /** Anchor target, so other pages can deep-link to a specific entry. */
  id?: string;
}

function Item({ children, dotColor, className, id }: TimelineItemProps) {
  return (
    <div
      data-slot="timeline-item"
      id={id}
      className={className}
      style={{ marginBottom: "2.25rem", position: "relative", scrollMarginTop: "6rem" }}
    >
      {/* Timeline dot */}
      <div
        style={{
          position: "absolute",
          left: "-1.75rem",
          top: "0.25rem",
          width: "1rem",
          height: "1rem",
          borderRadius: "9999px",
          backgroundColor: dotColor,
          border: "3px solid var(--background-color, #fff)",
          boxShadow: `0 0 12px ${dotColor}66`,
        }}
      />
      {children}
    </div>
  );
}

// ── Role ────────────────────────────────────────────────────────────
export interface TimelineRoleProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

function Role({ children, color, className }: TimelineRoleProps) {
  return (
    <h3
      data-slot="timeline-role"
      className={className}
      style={{
        fontSize: "1.125rem",
        fontWeight: 800,
        marginBottom: "0.125rem",
        color: color ?? undefined,
      }}
    >
      {children}
    </h3>
  );
}

// ── Badge ───────────────────────────────────────────────────────────
export interface TimelineBadgeProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

/**
 * Small qualifier next to the role — employment type, "Current", and the like.
 * Overlapping entries in a timeline read as a data error unless the overlap is
 * labelled, so this is what makes a contractor gig alongside a full-time role
 * legible as intentional.
 */
function Badge({ children, color, className }: TimelineBadgeProps) {
  const tone = color ?? "var(--timeline-text-secondary, #9ca3af)";
  return (
    <span
      data-slot="timeline-badge"
      className={className}
      style={{
        display: "inline-block",
        fontSize: "10px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        padding: "0.125rem 0.5rem",
        borderRadius: "9999px",
        border: `1px solid ${tone}`,
        color: tone,
        lineHeight: 1.4,
      }}
    >
      {children}
    </span>
  );
}

// ── Company + Period ────────────────────────────────────────────────
export interface TimelineCompanyProps {
  company: string;
  period: string;
  className?: string;
}

function Company({ company, period, className }: TimelineCompanyProps) {
  return (
    <div
      data-slot="timeline-company"
      className={className}
      style={{
        fontSize: "13px",
        color: "var(--timeline-text-secondary, #9ca3af)",
        fontWeight: 600,
        marginBottom: "0.125rem",
      }}
    >
      at <span style={{ color: "var(--timeline-text-emphasis, #374151)" }}>{company}</span> ·{" "}
      {period}
    </div>
  );
}

// ── Subtitle ────────────────────────────────────────────────────────
export interface TimelineSubtitleProps {
  children: ReactNode;
  className?: string;
}

function Subtitle({ children, className }: TimelineSubtitleProps) {
  return (
    <div
      data-slot="timeline-subtitle"
      className={className}
      style={{
        fontSize: "11px",
        color: "var(--timeline-text-muted, #6b7280)",
        fontStyle: "italic",
        marginBottom: "0.375rem",
      }}
    >
      {children}
    </div>
  );
}

// ── Description ─────────────────────────────────────────────────────
export interface TimelineDescriptionProps {
  children: ReactNode;
  className?: string;
}

function Description({ children, className }: TimelineDescriptionProps) {
  return (
    <p
      data-slot="timeline-description"
      className={className}
      style={{
        fontSize: "13px",
        color: "var(--timeline-text-body, #4b5563)",
        lineHeight: 1.625,
        margin: "0.5rem 0",
      }}
    >
      {children}
    </p>
  );
}

// ── Highlights ──────────────────────────────────────────────────────
export interface TimelineHighlightsProps {
  items: string[];
  className?: string;
}

function Highlights({ items, className }: TimelineHighlightsProps) {
  if (items.length === 0) return null;
  return (
    <div data-slot="timeline-highlights" className={className} style={{ margin: "0.5rem 0" }}>
      <div
        style={{
          fontSize: "0.75rem",
          fontWeight: 700,
          color: "var(--timeline-text-emphasis, #374151)",
          marginBottom: "0.375rem",
        }}
      >
        Key Contributions
      </div>
      <ul
        style={{
          listStyleType: "disc",
          listStylePosition: "outside",
          marginLeft: "1rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.25rem",
        }}
      >
        {items.map((item, i) => (
          <li
            key={i}
            style={{
              fontSize: "12px",
              color: "var(--timeline-text-body, #4b5563)",
              lineHeight: 1.625,
            }}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ── Technologies ────────────────────────────────────────────────────
export interface TimelineTechnologiesProps {
  children: ReactNode;
  className?: string;
}

function Technologies({ children, className }: TimelineTechnologiesProps) {
  return (
    <div data-slot="timeline-technologies" className={className}>
      <div
        style={{
          fontSize: "0.75rem",
          fontWeight: 700,
          color: "var(--timeline-text-emphasis, #374151)",
          marginBottom: "0.5rem",
        }}
      >
        Technologies Used
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>{children}</div>
    </div>
  );
}

// ── Compound export ─────────────────────────────────────────────────
export const Timeline = Object.assign(Root, {
  Item,
  Role,
  Badge,
  Company,
  Subtitle,
  Description,
  Highlights,
  Technologies,
});
