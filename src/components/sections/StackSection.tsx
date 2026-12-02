import { languages, security, stack, tooling } from "@/content/site";
import { Headline, Kicker } from "./ui";
import { Ground } from "./Ground";

export function StackSection() {
  return (
    <section id="stack" className="sx-section" aria-labelledby="stack-h">
      <Ground id="stack" />
      <div className="sx-wrap">
        <div className="st-head">
          <div>
            <Kicker>Stack</Kicker>
            <Headline id="stack-h" lines={["Grouped by", "where it runs."]} />
          </div>
          <p className="sx-lede st-lede" data-reveal>
            Read it like a request: screen, edge, services, data. Security cuts through all of it.
            <span className="st-langs mono">Languages: {languages.join(", ")}</span>
          </p>
        </div>

        <div className="st-diagram">
          <div className="st-run" data-run>
          <p className="st-req mono" aria-hidden="true"><span className="st-req-dot" />GET /consent/cs_0142 <span data-run-at>→ 200 OK · 84 ms</span></p>
          <span className="st-wire" aria-hidden="true"><span className="st-pk" data-run-pk /></span>
          <ul className="st-layers">
            {stack.map((l) => (
              <li key={l.layer} className="st-layer" data-reveal data-run-layer>
                <div className="st-layer-name">
                  <h3>{l.layer}</h3>
                  <p className="sx-meta">{l.note}</p>
                </div>
                <ul className="st-items">
                  {l.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          </div>
          <div className="st-sec" data-reveal>
            <div className="st-layer-name">
              <h3>{security.layer}</h3>
              <p className="sx-meta">{security.note}</p>
            </div>
            <ul className="st-items st-items-col">
              {security.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
          <div className="st-tooling" data-reveal>
            <div className="st-layer-name">
              <h3>{tooling.layer}</h3>
              <p className="sx-meta">Under all of it</p>
            </div>
            <ul className="st-items">
              {tooling.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
