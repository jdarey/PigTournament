// Lokalny podgląd: "$FREEBUFF_BUN" run serve.ts
//   http://127.0.0.1:4173  -> overlay (studio.html, index.html)
//   http://127.0.0.1:4174  -> strona (docs/index.html)
const root = import.meta.dir;

function handler(base: string) {
  return (req: Request) => {
    const url = new URL(req.url);
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith("/")) p += "index.html";
    return new Response(Bun.file(base + p));
  };
}

Bun.serve({ port: 4173, hostname: "127.0.0.1", fetch: handler(root + "/overlay") });
Bun.serve({ port: 4174, hostname: "127.0.0.1", fetch: handler(root + "/docs") });
Bun.serve({ port: 4175, hostname: "127.0.0.1", fetch: handler(root + "/2") });
console.log("overlay: http://127.0.0.1:4173/studio.html  |  strona: http://127.0.0.1:4174/  |  nowa strona: http://127.0.0.1:4175/");
