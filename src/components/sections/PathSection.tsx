import { path, profile } from "@/content/site";
import { Headline, Kicker, Vignette } from "./ui";
import { Ground } from "./Ground";

// The summary search engines and assistants quote, word for word; each word is its own span so it can fill in as you read.
const WORDS = profile.summary.split(" ");

export function PathSection() {
  return (
    <section id="path" className="sx-section" aria-labelledby="path-h">
      <Ground id="path" />
      <div className="sx-wrap">
        <div className="pt-head">
          <Kicker>Path</Kicker>
          <Headline id="path-h" lines={["Textbooks, satellites,", "production."]} />
          <p className="pt-summary" data-words>
            {WORDS.map((w, i) => (
              <span key={i} className="w">{w}{i < WORDS.length - 1 ? " " : ""}</span>
            ))}
          </p>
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
                {p.detail && <p className="pt-detail">{p.detail}</p>}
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
