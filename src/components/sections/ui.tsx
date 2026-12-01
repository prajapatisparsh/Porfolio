import type { ReactNode } from "react";
import type { Stat } from "@/content/site";

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="sx-kicker" data-reveal>
      <span className="sx-dash" aria-hidden="true" />
      {children}
    </p>
  );
}

/** Headline split by explicit lines; GSAP masks each line on reveal. */
export function Headline({ lines, as: Tag = "h2", id, className = "" }: { lines: string[]; as?: "h2" | "h3"; id?: string; className?: string }) {
  return (
    <Tag id={id} className={`sx-h2 ${className}`} data-split>
      {lines.map((l, i) => (
        <span key={i} className="sx-line">
          {l}
          {i < lines.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}

export function Stats({ items, label }: { items: Stat[]; label: string }) {
  return (
    <dl className="sx-stats" aria-label={label} data-reveal>
      {items.map((s) => (
        <div key={s.caption} className="sx-stat" data-text={s.count === undefined}>
          <dt className="sx-stat-cap">{s.caption}</dt>
          <dd className="sx-stat-val">
            {s.count !== undefined ? (
              <span data-count={s.count} data-decimals={s.decimals ?? 0} data-prefix={s.prefix ?? ""} data-suffix={s.suffix ?? ""}>
                {s.value}
              </span>
            ) : (
              s.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Vignette({ name, className = "" }: { name: string; className?: string }) {
  return <div className={`vignette-slot ${className}`} data-vignette={name} aria-hidden="true" />;
}

export function ExtLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  const external = /^https?:/.test(href);
  return (
    <a href={href} className={`sx-link ${className}`} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
      {external && (
        <svg className="sx-arrow" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2 8 8 2M3.5 2H8v4.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      )}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange?: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className="sx-switch"
      onClick={() => onChange?.(!checked)}
    >
      <span className="sx-switch-knob" />
    </button>
  );
}

/** Small window chrome used by the demos. */
export function StatusDot({ state = "idle" }: { state?: "idle" | "live" | "fail" }) {
  return <span className="sx-status" data-state={state} aria-hidden="true" />;
}

/** Instrument-panel chrome, matching the hall's overlay panel. */
export function Window({ title, children, className = "", label, state, aside }: { title: ReactNode; children: ReactNode; className?: string; label?: string; state?: "idle" | "live" | "fail"; aside?: ReactNode }) {
  return (
    <div className={`sx-window ${className}`} role="group" aria-label={label}>
      <div className="sx-window-bar">
        <StatusDot state={state} />
        <span className="sx-window-title">{title}</span>
        {aside && <span className="sx-window-aside">{aside}</span>}
      </div>
      {children}
    </div>
  );
}
