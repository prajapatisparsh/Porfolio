"use client";
import { privacy } from "@/content/site";
import { ConsentDemo, ConsentSignals, useConsent } from "./ConsentDemo";
import { LedgerDemo } from "./LedgerDemo";
import { PiiScan } from "./PiiScan";
import { PiiLens } from "./PiiLens";
import { Ground } from "./Ground";
import { ExtLink, Headline, Kicker, Stats, Vignette } from "./ui";

export function PrivacySection() {
  const consent = useConsent();
  return (
    <section id="privacysuraksha" className="sx-section" aria-labelledby="ps-h">
      <Ground id="privacysuraksha" />
      <div className="sx-wrap">
        <div className="ps-hero">
          <div className="ps-copy">
            <Kicker>{privacy.kicker}</Kicker>
            <Headline id="ps-h" lines={privacy.headline} />
            <dl className="cs-tldr" data-reveal>
              {privacy.tldr.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
            </dl>
            <p className="sx-lede" data-reveal>{privacy.lede}</p>
          </div>
          <div className="ps-demo" data-reveal>
            <ConsentDemo {...consent} />
          </div>
          <div className="ps-facts">
            <Stats items={privacy.stats} label="PrivacySuraksha in numbers" />
            <div className="ps-facts-side" data-reveal>
              <p className="ps-visit">
                <ExtLink href={privacy.url}>privacysuraksha.com</ExtLink>
                <span className="sx-meta">Live</span>
                <a className="sx-case" href="/work/privacysuraksha">Case study <span aria-hidden="true">→</span></a>
              </p>
            </div>
          </div>
        </div>

        <div className="ps-widget">
          <Vignette name="widget" />
          <div className="ps-widget-copy" data-reveal>
            <h3 className="sx-h3">The widget</h3>
            <p className="sx-body">{privacy.widget}</p>
          </div>
          <div data-reveal className="ps-widget-sig">
            <ConsentSignals decision={consent.decision} />
          </div>
        </div>

        <div className="ps-row">
          <div className="ps-row-copy" data-reveal>
            <div>
              <h3 className="sx-h3">{privacy.pii.title}</h3>
              <p className="sx-body">{privacy.pii.body}</p>
            </div>
            <PiiLens />
          </div>
          <div data-reveal>
            <PiiScan />
          </div>
        </div>

        <div className="ps-row ps-ledger">
          <div className="ps-row-copy">
            <div className="ps-ledger-copy" data-reveal>
              <h3 className="sx-h3">{privacy.ledger.title}</h3>
              {privacy.ledger.body.map((p) => (
                <p key={p} className="sx-body">{p}</p>
              ))}
            </div>
            <Vignette name="hashblock" />
          </div>
          <div data-reveal>
            <LedgerDemo />
          </div>
        </div>

        <div className="ps-scope">
          <div data-reveal>
            <h3 className="sx-h3">{privacy.scope.title}</h3>
            <p className="sx-body">{privacy.scope.data}</p>
          </div>
          <dl className="ps-apps" data-reveal>
            {privacy.scope.apps.map((a) => (
              <div key={a.name}>
                <dt className="mono">{a.name}</dt>
                <dd>{a.detail}</dd>
              </div>
            ))}
          </dl>
          <div data-reveal className="ps-modules">
            <p className="sx-meta">Governance modules</p>
            <ul>
              {privacy.scope.modules.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
