/**
 * After `vite build`, render the homepage to dist/client/index.html for Netlify static hosting.
 */
import { createServer } from "node:http";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientDir = path.join(root, "dist", "client");
const serverEntry = path.join(root, "dist", "server", "index.js");
const port = 41741;

async function copyPublicAssets() {
  const publicDir = path.join(root, "public");
  for (const file of ["_redirects", "favicon.svg"]) {
    try {
      await copyFile(path.join(publicDir, file), path.join(clientDir, file));
    } catch {
      /* optional */
    }
  }
}

function sendNodeResponse(res, webRes) {
  res.writeHead(webRes.status, Object.fromEntries(webRes.headers.entries()));
  if (webRes.body) {
    const reader = webRes.body.getReader();
    const pump = async () => {
      const { done, value } = await reader.read();
      if (done) {
        res.end();
        return;
      }
      res.write(value);
      await pump();
    };
    return pump();
  }
  res.end();
}

async function main() {
  const mod = await import(pathToFileURL(serverEntry).href);
  const handler = mod.default;

  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (value) headers.set(key, Array.isArray(value) ? value.join(", ") : value);
      }
      const request = new Request(url, { method: req.method, headers });
      const response = await handler.fetch(request, {}, {});
      await sendNodeResponse(res, response);
    } catch (err) {
      console.error(err);
      res.writeHead(500);
      res.end("Static generation failed");
    }
  });

  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));

  const html = await fetch(`http://127.0.0.1:${port}/`).then((r) => {
    if (!r.ok) throw new Error(`SSR returned ${r.status}`);
    return r.text();
  });

  server.close();

  await mkdir(clientDir, { recursive: true });
  await writeFile(path.join(clientDir, "index.html"), html, "utf8");
  await copyPublicAssets();

  console.log("[netlify] Wrote dist/client/index.html");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
