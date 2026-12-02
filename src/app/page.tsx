import { Experience } from "@/components/Experience";
import { personSchema } from "@/lib/schema";

export default function Page() {
  return (
    <>
      {/* "<" escaped so the JSON can never close the script tag */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema()).replace(/</g, "\\u003c") }} />
      <Experience />
    </>
  );
}
