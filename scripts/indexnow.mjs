// Tell IndexNow search engines (Bing, Yandex, Seznam, Naver, Yep…) that pages changed. Run after a deploy: npm run indexnow
// The key is public by design: search engines verify it by fetching https://sparshprajapati.com/<key>.txt
const KEY = "d2820172d10ac8fad10b62303db92f06";
const HOST = "sparshprajapati.com";
const CASES = ["privacysuraksha", "crm-sql-server-to-postgresql-sync", "link-bell-loan-crm", "ai-tender-bid-intelligence", "ai-factory-multi-agent", "domain-ssl-uptime-monitor"];
const urls = ["/", "/hire", "/work", ...CASES.map((s) => `/work/${s}`), "/guides/dpdp-consent-implementation", "/now", "/uses", "/feed.xml", "/resume.pdf", "/credits", "/llms.txt"].map((p) => `https://${HOST}${p === "/" ? "/" : p}`);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log("IndexNow:", res.status, res.statusText, "-", urls.join(", "));
if (res.status >= 400) { console.log(await res.text()); process.exitCode = 1; }
