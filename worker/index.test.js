import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import api from "./api.js";
import { validateContent } from "./validation.js";
const defaults = JSON.parse(
  readFileSync(new URL("../shared/default-content.json", import.meta.url))
);
function setup() {
  const sql = new DatabaseSync(":memory:");
  sql.exec(
    "CREATE TABLE portfolio(id INTEGER PRIMARY KEY,data TEXT,revision INTEGER DEFAULT 1,updated_at TEXT DEFAULT CURRENT_TIMESTAMP); CREATE TABLE sessions(token_hash TEXT PRIMARY KEY,expires_at INTEGER); CREATE TABLE login_attempts(ip_hash TEXT PRIMARY KEY,attempts INTEGER,reset_at INTEGER);"
  );
  sql
    .prepare("INSERT INTO portfolio(id,data) VALUES(1,?)")
    .run(JSON.stringify(defaults));
  const DB = {
    prepare(query) {
      let params = [];
      return {
        bind(...p) {
          params = p;
          return this;
        },
        first() {
          return sql.prepare(query).get(...params) || null;
        },
        run() {
          return sql.prepare(query).run(...params);
        },
      };
    },
    batch(statements) {
      sql.exec("BEGIN");
      try {
        const result = statements.map((s) => s.run());
        sql.exec("COMMIT");
        return result;
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
  };
  const env = {
    DB,
    ADMIN_PASSWORD: "test-password-only",
    ASSETS: { fetch: () => new Response("app") },
  };
  const req = (
    path,
    method = "GET",
    body,
    token,
    origin = "https://portfolio.test"
  ) =>
    new Request("https://portfolio.test" + path, {
      method,
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        ...(token ? { Cookie: token } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  return { env, req, sql };
}
test("public content is available but unauthorized writes and cross-site login are rejected", async () => {
  const { env, req } = setup();
  assert.equal((await api.fetch(req("/api/content"), env)).status, 200);
  assert.equal(
    (await api.fetch(req("/api/admin/content", "PUT", {}), env)).status,
    401
  );
  assert.equal(
    (
      await api.fetch(
        req(
          "/api/admin/login",
          "POST",
          { password: env.ADMIN_PASSWORD },
          null,
          "https://evil.test"
        ),
        env
      )
    ).status,
    403
  );
});
test("login, publish, public data, revision conflict, logout and revoked session", async () => {
  const { env, req } = setup();
  const login = await api.fetch(
    req("/api/admin/login", "POST", { password: env.ADMIN_PASSWORD }),
    env
  );
  assert.equal(login.status, 200);
  const cookie = login.headers.get("Set-Cookie");
  assert.match(cookie, /HttpOnly; Secure; SameSite=Strict/);
  const token = cookie.split(";")[0];
  assert.equal(
    (await api.fetch(req("/api/admin/session", "GET", undefined, token), env))
      .status,
    200
  );
  const content = structuredClone(defaults);
  content.about.name = "Updated name";
  content.posts = [];
  content.projects = [
    {
      id: "one",
      title: "My project",
      description: "Description",
      technologies: "React",
      imageUrl: "",
      codeLink: "",
      viewLink: "https://example.com",
    },
  ];
  const save = await api.fetch(
    req("/api/admin/content", "PUT", { content, revision: 1 }, token),
    env
  );
  assert.equal(save.status, 200);
  assert.equal((await save.json()).revision, 2);
  const publicData = await (await api.fetch(req("/api/content"), env)).json();
  assert.equal(publicData.content.about.name, "Updated name");
  const projects = await (await api.fetch(req("/api/projects"), env)).json();
  assert.equal(projects[0].title, "My project");
  assert.equal(projects[0].mainImage.asset.url, "/project-placeholder.svg");
  assert.equal(
    (
      await api.fetch(
        req("/api/admin/content", "PUT", { content, revision: 1 }, token),
        env
      )
    ).status,
    409
  );
  assert.equal(
    (await api.fetch(req("/api/admin/logout", "POST", {}, token), env)).status,
    200
  );
  assert.equal(
    (await api.fetch(req("/api/admin/session", "GET", undefined, token), env))
      .status,
    401
  );
});
test("expired and forged sessions are rejected", async () => {
  const { env, req, sql } = setup();
  const login = await api.fetch(
    req("/api/admin/login", "POST", { password: env.ADMIN_PASSWORD }),
    env
  );
  const cookie = login.headers.get("Set-Cookie").split(";")[0];
  sql.prepare("UPDATE sessions SET expires_at=0").run();
  assert.equal(
    (await api.fetch(req("/api/admin/session", "GET", undefined, cookie), env))
      .status,
    401
  );
  assert.equal(
    (
      await api.fetch(
        req(
          "/api/admin/session",
          "GET",
          undefined,
          "portfolio_session=" + "a".repeat(64)
        ),
        env
      )
    ).status,
    401
  );
});
test("login rate limiting persists in storage", async () => {
  const { env, req } = setup();
  for (let i = 0; i < 10; i++)
    assert.equal(
      (
        await api.fetch(
          req("/api/admin/login", "POST", { password: "wrong" }),
          env
        )
      ).status,
      401
    );
  assert.equal(
    (
      await api.fetch(
        req("/api/admin/login", "POST", { password: "wrong" }),
        env
      )
    ).status,
    429
  );
});
test("validation rejects unsafe links, duplicates, malformed dates, oversized text", () => {
  assert.equal(validateContent(defaults).skills.length, 12);
  for (const bad of [
    "javascript:alert(1)",
    "//evil.test",
    "/\\evil.test",
    "http://example.com",
  ]) {
    const c = structuredClone(defaults);
    c.about.resumeUrl = bad;
    assert.throws(() => validateContent(c));
  }
  const c = structuredClone(defaults);
  c.skills.push(c.skills[0]);
  assert.throws(() => validateContent(c), /Duplicate/);
  const d = structuredClone(defaults);
  d.experience[0].startDate = "2026-99";
  assert.throws(() => validateContent(d));
  const e = structuredClone(defaults);
  e.about.bio = "x".repeat(10001);
  assert.throws(() => validateContent(e));
});
test("invalid published content does not overwrite saved data", async () => {
  const { env, req } = setup();
  const login = await api.fetch(
    req("/api/admin/login", "POST", { password: env.ADMIN_PASSWORD }),
    env
  );
  const token = login.headers.get("Set-Cookie").split(";")[0];
  assert.equal(
    (
      await api.fetch(
        req("/api/admin/content", "PUT", { content: {}, revision: 1 }, token),
        env
      )
    ).status,
    400
  );
  assert.equal(
    (await (await api.fetch(req("/api/content"), env)).json()).revision,
    1
  );
});

 test("draft articles stay private and journal validation preserves project associations", async () => {
 const {env,req}=setup();
 const login=await api.fetch(req('/api/admin/login','POST',{password:env.ADMIN_PASSWORD}),env);
 const token=login.headers.get('Set-Cookie').split(';')[0];
 const initial=await (await api.fetch(req('/api/admin/content','GET',undefined,token),env)).json();
 initial.content.posts[0].published=false;
 const saved=await api.fetch(req('/api/admin/content','PUT',{content:initial.content,revision:initial.revision},token),env);
 assert.equal(saved.status,200);
 const visible=await (await api.fetch(req('/api/content'),env)).json();
 assert.equal(visible.content.posts.length,1);
 assert.ok(!JSON.stringify(visible).includes('shopify-yoodule'));
 const privateData=await (await api.fetch(req('/api/admin/content','GET',undefined,token),env)).json();
 assert.equal(privateData.content.posts.length,2);
 for(const change of [{date:'2026-02-31'},{status:'invalid'},{projectId:'missing'},{published:true,body:''}]){
 const c=structuredClone(defaults);Object.assign(c.posts[0],change);assert.throws(()=>validateContent(c));
 }
 });
