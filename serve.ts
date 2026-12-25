// Podgląd nowej strony: "$FREEBUFF_BUN" run 2/serve.ts -> http://127.0.0.1:4175
const base = import.meta.dir;

Bun.serve({
  port: 4175,
  hostname: "127.0.0.1",
  fetch(req) {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (p.endsWith("/")) p += "index.html";
    return new Response(Bun.file(base + p));
  },
});
console.log("strona: http://127.0.0.1:4175/");
