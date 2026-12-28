// Podgląd nowej strony: "$FREEBUFF_BUN" run 2/serve.ts -> http://127.0.0.1:4175
const base = import.meta.dir;

Bun.serve({
  port: 4175,
  hostname: "127.0.0.1",
  async fetch(req) {
    const u = new URL(req.url);
    let p = decodeURIComponent(u.pathname);
    if (p.endsWith("/")) p += "index.html";
    let f = Bun.file(base + p);
    if (!(await f.exists())) {
      const asHtml = Bun.file(base + p + ".html");
      const asIdx = Bun.file(base + p + "/index.html");
      if (await asHtml.exists()) f = asHtml;
      else if (await asIdx.exists()) return Response.redirect(u.pathname + "/" + u.search, 301);
    }
    return new Response(f);
  },
});
console.log("strona: http://127.0.0.1:4175/");
