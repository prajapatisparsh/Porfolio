import { Experience } from "@/components/Experience";
import { personSchema } from "@/lib/schema";
import { bootScript } from "@/lib/boot";
import { contact } from "@/content/site";

export default function Page() {
  return (
    <>
      {/* rel="me": this site and these profiles are the same person (React puts these links in <head>) */}
      {contact.links.filter((l) => l.href.startsWith("http")).map((l) => <link key={l.href} rel="me" href={l.href} />)}
      {/* "<" escaped so the JSON can never close the script tag */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema()).replace(/</g, "\\u003c") }} />
      <Experience />
      {/* without JavaScript nothing would ever remove the loader: hide it, the page underneath is plain HTML */}
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.ldr{display:none}</style>" }} />
      {/* after the page's HTML: the WebGL check, the hall's assets and the loader start here, before React loads (src/lib/boot.ts) */}
      <script dangerouslySetInnerHTML={{ __html: bootScript() }} />
    </>
  );
}
