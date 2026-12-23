import assert from "node:assert/strict";
import test from "node:test";
import { once } from "node:events";
import { createAppServer } from "../server.js";

test("serves only public assets with correct types and handles unsupported requests", async (t) => {
  const server = createAppServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections();
  }));
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const [path, contentType] of [
    ["/", "text/html"], ["/styles.css", "text/css"],
    ["/app.js", "text/javascript"], ["/calculator.js", "text/javascript"],
    ["/favicon.svg", "image/svg+xml"],
  ]) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 200);
    assert.ok(response.headers.get("content-type").startsWith(contentType));
    assert.match(response.headers.get("content-security-policy"), /connect-src 'none'/);
    assert.ok((await response.text()).length > 0);
  }
  for (const path of ["/README.md", "/package.json", "/.git/config", "/missing"]) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 404);
  }
  const head = await fetch(base, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
  const post = await fetch(base, { method: "POST" });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get("allow"), "GET, HEAD");
});
