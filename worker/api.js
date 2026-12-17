import { publicContent } from "../shared/content.js";
import { validateContent } from "./validation.js";
const json = (body, status = 200, headers = {}) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
const digest = async (value) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))
    ),
    (b) => b.toString(16).padStart(2, "0")
  ).join("");
const cookie = (value, age = 28800) =>
  `portfolio_session=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${age}`;
async function session(request, env) {
  const token = request.headers
    .get("Cookie")
    ?.split(";")
    .map((x) => x.trim())
    .find((x) => x.startsWith("portfolio_session="))
    ?.slice(18);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const hash = await digest(token);
  const row = await env.DB.prepare(
    "SELECT token_hash FROM sessions WHERE token_hash=? AND expires_at>?"
  )
    .bind(hash, Date.now())
    .first();
  return row ? hash : null;
}
async function body(request) {
  if (!request.headers.get("Content-Type")?.startsWith("application/json"))
    throw new Error("Expected JSON");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  let size = 0;
  const chunks = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 250000) {
      await reader.cancel();
      throw new Error("Content exceeds 250 KB");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
export default {
  async fetch(request, env) {
    const { pathname, origin } = new URL(request.url);
    if (pathname !== "/resume.pdf" && pathname != "/api" && !pathname.startsWith("/api/"))
      return env.ASSETS.fetch(request);
    if (pathname === "/api/health" && request.method === "GET")
      return json({ status: "ok" });
    if (!env.DB)
      return json({ error: "Content database is not configured" }, 503);
    try {
      if (
        !["GET", "HEAD"].includes(request.method) &&
        request.headers.get("Origin") !== origin
      )
        return json({ error: "Invalid request origin" }, 403);
      if (pathname === "/api/admin/login" && request.method === "POST") {
        if (!env.ADMIN_PASSWORD)
          return json({ error: "Admin sign-in is not configured" }, 503);
        const ip = await digest(
          request.headers.get("CF-Connecting-IP") || "local"
        );
        const now = Date.now();
        const attempt = await env.DB.prepare(
          "INSERT INTO login_attempts(ip_hash,attempts,reset_at) VALUES (?,1,?) ON CONFLICT(ip_hash) DO UPDATE SET attempts=CASE WHEN reset_at<? THEN 1 ELSE attempts+1 END, reset_at=CASE WHEN reset_at<? THEN excluded.reset_at ELSE reset_at END RETURNING attempts"
        )
          .bind(ip, now + 900000, now, now)
          .first();
        if (attempt.attempts > 10)
          return json(
            { error: "Too many sign-in attempts. Try again in 15 minutes." },
            429,
            { "Retry-After": "900" }
          );
        let input;
        try {
          input = await body(request);
        } catch {
          return json({ error: "Invalid sign-in request" }, 400);
        }
        const actual = await digest(
          typeof input?.password === "string" ? input.password : ""
        );
        const expected = await digest(env.ADMIN_PASSWORD);
        let difference = 0;
        for (let i = 0; i < actual.length; i++)
          difference |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
        if (difference) return json({ error: "Incorrect password" }, 401);
        const token = Array.from(
          crypto.getRandomValues(new Uint8Array(32)),
          (b) => b.toString(16).padStart(2, "0")
        ).join("");
        await env.DB.batch([
          env.DB.prepare("DELETE FROM sessions WHERE expires_at<=?").bind(now),
          env.DB.prepare(
            "DELETE FROM login_attempts WHERE reset_at<=? OR ip_hash=?"
          ).bind(now, ip),
          env.DB.prepare(
            "INSERT INTO sessions(token_hash,expires_at) VALUES (?,?)"
          ).bind(await digest(token), now + 28800000),
        ]);
        return json({ ok: true }, 200, { "Set-Cookie": cookie(token) });
      }
      if (pathname.startsWith("/api/admin/")) {
        const hash = await session(request, env);
        if (!hash) return json({ error: "Please sign in" }, 401);
        if (pathname === "/api/admin/content" && request.method === "GET") {
          const row=await env.DB.prepare("SELECT data,revision,updated_at FROM portfolio WHERE id=1").first();
          return json({content:JSON.parse(row.data),revision:row.revision,updated_at:row.updated_at});
        }
        if (pathname === "/api/admin/session" && request.method === "GET")
          return json({ ok: true });
        if (pathname === "/api/admin/logout" && request.method === "POST") {
          await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?")
            .bind(hash)
            .run();
          return json({ ok: true }, 200, { "Set-Cookie": cookie("", 0) });
        }
        if (pathname === "/api/admin/upload-resume" && request.method === "POST") {
          const contentType = request.headers.get("Content-Type") || "";
          if (!contentType.includes("multipart/form-data"))
            return json({ error: "Expected multipart/form-data" }, 400);
          const formData = await request.formData();
          const file = formData.get("file");
          if (!file || typeof file === "string")
            return json({ error: "No file provided" }, 400);
          if (file.size > 5 * 1024 * 1024)
            return json({ error: "File too large. Maximum 5 MB." }, 400);
          if (!file.type.includes("pdf"))
            return json({ error: "Only PDF files are accepted." }, 400);
          const buffer = await file.arrayBuffer();
          const bytes = new Uint8Array(buffer);
          if (new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-")
            return json({ error: "The uploaded file is not a valid PDF." }, 400);
          let binary = "";
          const chunk = 8192;
          for (let i = 0; i < bytes.length; i += chunk) {
            binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
          }
          const base64 = btoa(binary);
          const filename = file.name.replace(/[^a-zA-Z0-9.\-_ ]/g, "");
          await env.DB.prepare(
            "INSERT OR REPLACE INTO resume_file(id, filename, data, updated_at) VALUES (1, ?, ?, CURRENT_TIMESTAMP)"
          ).bind(filename, base64).run();
          return json({ ok: true, filename, url: "/api/resume.pdf" });
        }
        if (pathname === "/api/admin/content" && request.method === "PUT") {
          let input, content;
          try {
            input = await body(request);
            content = validateContent(input.content);
            if (!Number.isSafeInteger(input.revision))
              throw new Error("Invalid revision");
          } catch (error) {
            return json({ error: error.message }, 400);
          }
          const row = await env.DB.prepare(
            "UPDATE portfolio SET data=?,revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE id=1 AND revision=? RETURNING revision,updated_at"
          )
            .bind(JSON.stringify(content), input.revision)
            .first();
          if (!row)
            return json(
              {
                error:
                  "Content changed in another session. Reload before publishing.",
              },
              409
            );
          return json({ content, ...row });
        }
        return json({ error: "Not found" }, 404);
      }
      if (["/resume.pdf", "/api/resume.pdf"].includes(pathname)) {
        if (![ "GET", "HEAD" ].includes(request.method))
          return json({ error: "Method not allowed" }, 405, { Allow: "GET, HEAD" });
        const row = await env.DB.prepare("SELECT filename, data FROM resume_file WHERE id=1").first();
        if (!row) return new Response("No resume uploaded", { status: 404 });
        const binary = atob(row.data);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return new Response(request.method === "HEAD" ? null : bytes.buffer, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `inline; filename="${row.filename}"`,
            "Cache-Control": "no-store",
          },
        });
      }
      if (["/api/content", "/api/projects"].includes(pathname)) {
        if (request.method !== "GET")
          return json({ error: "Method not allowed" }, 405, { Allow: "GET" });
        const row = await env.DB.prepare(
          "SELECT data,revision,updated_at FROM portfolio WHERE id=1"
        ).first();
        if (!row) return json({ error: "Content is not initialized" }, 503);
        const content = publicContent(JSON.parse(row.data));
        if (pathname === "/api/content")
          return json({
            content,
            revision: row.revision,
            updated_at: row.updated_at,
          });
        return json(
          content.projects.map((p) => ({
            id: p.id,
            title: p.title,
            subtitle: p.description,
            language: p.technologies,
            codeLink: p.codeLink,
            viewLink: p.viewLink,
            mainImage: {
              asset: { url: p.imageUrl || "/project-placeholder.svg" },
              alt: p.title,
            },
          }))
        );
      }
      return json({ error: "Not found" }, 404);
    } catch (error) {
      console.error("Portfolio API failure", error.message);
      return json(
        { error: "Unable to complete the request. Please try again." },
        500
      );
    }
  },
};
