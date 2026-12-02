// Live strip that appears once the hall is behind you: real numbers about this page, and the
// sections as file tabs. Values are filled in by fx.ts; the markup is complete without it.

const BUILD = process.env.NEXT_PUBLIC_BUILD || "local";

export const TABS = [
  { id: "privacysuraksha", file: "privacysuraksha.case" },
  { id: "crm", file: "crm.case" },
  { id: "work", file: "work.idx" },
  { id: "path", file: "path.log" },
  { id: "stack", file: "stack.map" },
  { id: "contact", file: "contact.sh" },
] as const;

export function Telemetry() {
  return (
    <div className="tm" data-tm data-on="false">
      <div className="tm-strip mono">
        <span className="tm-v" aria-hidden="true">GGN <b data-tm-clock>--:--:--</b><span className="tm-z"> IST</span></span>
        <span className="tm-v" aria-hidden="true">FPS <b data-tm-fps>--</b></span>
        <span className="tm-v" aria-hidden="true">LCP <b data-tm-lcp>--</b></span>
        <span className="tm-v tm-root" aria-hidden="true">ROOT <b data-tm-root>--------</b></span>
        <span className="tm-v tm-build">
          BUILD{" "}
          {BUILD === "local" ? <b>local</b> : (
            <a href={`https://github.com/prajapatisparsh/Porfolio/commit/${BUILD}`} target="_blank" rel="noopener noreferrer" aria-label={`Build ${BUILD}, view this commit on GitHub (opens in a new tab)`}><b>{BUILD}</b></a>
          )}
        </span>
        <span className="tm-v tm-read" aria-hidden="true">READ <b data-tm-read>0%</b></span>
      </div>
      <nav className="tm-tabs mono" aria-label="Sections">
        {TABS.map((t, i) => (
          <a key={t.id} href={`#${t.id}`} data-tab={t.id}>
            <span className="tm-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            {t.file}
          </a>
        ))}
      </nav>
    </div>
  );
}
