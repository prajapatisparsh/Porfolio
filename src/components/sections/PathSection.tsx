import { path, profile } from "@/content/site";
import { Headline, Kicker, Vignette } from "./ui";

export function PathSection() {
  return (
    <section id="path" className="sx-section" aria-labelledby="path-h">
      <div className="sx-wrap">
        <div className="pt-head">
          <Kicker>Path</Kicker>
          <Headline id="path-h" lines={["Textbooks, satellites,", "production."]} />
          <p className="sx-lede" data-reveal>{profile.summary}</p>
        </div>
        <div className="pt-track" data-signal>
          <div className="pt-wire" aria-hidden="true">
            <span className="pt-wire-lit" data-signal-lit />
          </div>
          <ol className="pt-items">
            {path.map((p) => (
              <li key={p.org} className="pt-item" data-node data-current={!!p.current}>
                <span className="pt-node" aria-hidden="true" />
                <p className="pt-when mono">{p.when}</p>
                <h3 className="pt-org">{p.org}</h3>
                <p className="pt-title">{p.title}</p>
                <p className="pt-detail">{p.detail}</p>
                {p.metric && <p className="pt-metric">{p.metric}</p>}
                {p.vignette && <Vignette name={p.vignette} className="pt-vig" />}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
