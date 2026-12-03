import { detectWebGL2 } from "./webgl";
import { workerSource } from "./loaderPaint";
import { HALL_TEXTURES, HALL_FONT, BITMAP_OPTIONS } from "./hallAssets";

// An inline script placed right after the page's HTML (page.tsx). It runs as soon as the HTML is parsed, before any of
// the page's JavaScript has downloaded, and does three things that used to wait for React:
//   1. the WebGL2 check (result in window.__gl2). No GPU: the loader is hidden at once and the poster shows.
//   2. defines window.__hallFetch, which fetches and decodes the hall's textures and font (window.__tex). Experience.tsx
//      calls it when the page's own JavaScript has arrived, next to the request for the 3D code, so the two download
//      together; starting at HTML parse instead would slow the page's own JavaScript on slow connections. Each texture
//      that arrives moves the loader's counter on within the "3d engine" stage (0.10 to 0.28), so it never sits still.
//   3. starts the loader's painter in a worker on the loader's canvas, so the mark and the counter are on screen from
//      the first paint (window.__ldrBoot); the Loader component adopts it after hydration.
// Everything is optional: if any step fails, the components do it themselves later, as before.
const lit = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");

export function bootScript(): string {
  return `(function(){try{
var w=window,d=document,q=new URLSearchParams(location.search);
var ok=w.__gl2=(${detectWebGL2.toString()})(q.get("gl")==="force");
if(q.get("shot")||q.get("sections")==="1"||q.get("vignettes")==="1")return;
if(!ok){var st=d.createElement("style");st.textContent=".ldr{display:none}";d.head.appendChild(st);return;}
w.__hallFetch=function(){if(w.__tex||!w.fetch||!w.createImageBitmap)return;var o=${lit(BITMAP_OPTIONS)};w.__tex={};
var L=${lit(HALL_TEXTURES)},n=0;L.forEach(function(u){var p=w.__tex[u]=fetch(u,{priority:"low"}).then(function(r){if(!r.ok)throw new Error(u+" "+r.status);return r.blob();}).then(function(b){return createImageBitmap(b,o);});
p.then(function(){n++;if(w.__ldr)w.__ldr(0.1+0.18*n/L.length,"3d engine");},function(){});});
fetch(${lit(HALL_FONT)},{priority:"low"}).catch(function(){});};
var c=d.querySelector(".ldr canvas");
if(c&&c.transferControlToOffscreen&&w.Worker){
var dpr=Math.min(2,w.devicePixelRatio||1),url=URL.createObjectURL(new Blob([${lit(workerSource())}],{type:"text/javascript"})),wk=new Worker(url),off=c.transferControlToOffscreen();
wk.postMessage({canvas:off,reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,w:c.clientWidth,h:c.clientHeight,dpr:dpr},[off]);
w.__ldrBoot={canvas:c,worker:wk,url:url,dpr:dpr};
w.__ldr=function(p,l){wk.postMessage({progress:true,p:p,label:l});};
}
}catch(e){}})();`;
}
