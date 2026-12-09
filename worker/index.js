import { DurableObject } from "cloudflare:workers";
import api from "./api.js";
import { upgradeContent } from "../shared/content.js";
import defaults from "../shared/default-content.json";
export class PortfolioStore extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    sql.exec(
      "CREATE TABLE IF NOT EXISTS portfolio (id INTEGER PRIMARY KEY CHECK(id=1),data TEXT NOT NULL,revision INTEGER NOT NULL DEFAULT 1,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)"
    );
    sql.exec(
      "CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY,expires_at INTEGER NOT NULL)"
    );
    sql.exec(
      "CREATE TABLE IF NOT EXISTS login_attempts (ip_hash TEXT PRIMARY KEY,attempts INTEGER NOT NULL,reset_at INTEGER NOT NULL)"
    );
    sql.exec(
      "CREATE TABLE IF NOT EXISTS resume_file (id INTEGER PRIMARY KEY CHECK(id=1), filename TEXT NOT NULL, data TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)"
    );
    sql.exec(
      "INSERT OR IGNORE INTO portfolio(id,data) VALUES (1,?)",
      JSON.stringify(defaults)
    );
    const stored = sql.exec("SELECT data FROM portfolio WHERE id=1").toArray()[0];
    const current = JSON.parse(stored.data);
    if (current.schemaVersion !== 3) {
      sql.exec("UPDATE portfolio SET data=?,revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE id=1",JSON.stringify(upgradeContent(current, defaults)));
    }
    this.db = {
      prepare(query) {
        let params = [];
        return {
          bind(...values) {
            params = values;
            return this;
          },
          first() {
            return sql.exec(query, ...params).toArray()[0] || null;
          },
          run() {
            return sql.exec(query, ...params).toArray();
          },
        };
      },
      batch(statements) {
        return ctx.storage.transactionSync(() =>
          statements.map((s) => s.run())
        );
      },
    };
  }
  fetch(request) {
    return api.fetch(request, { ...this.env, DB: this.db });
  }
}
export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/api/health" && request.method === "GET")
      return Response.json(
        { status: "ok" },
        { headers: { "Cache-Control": "no-store" } }
      );
    if (path === "/resume.pdf")
      return env.CONTENT.getByName("portfolio").fetch(request);
    if (path === "/api" || path.startsWith("/api/"))
      return env.CONTENT.getByName("portfolio").fetch(request);
    return env.ASSETS.fetch(request);
  },
};
