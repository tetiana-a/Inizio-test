import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { CONTENT_SECURITY_POLICY, createApp } from "../src/app.js";
import { CZ } from "./helpers.js";

describe("Content-Security-Policy", () => {
  it("Express posílá CSP", async () => {
    const app = createApp({ provider: null, locale: CZ, rateLimitPerIp: false });
    const res = await request(app).get("/api/health");
    expect(res.headers["content-security-policy"]).toBe(CONTENT_SECURITY_POLICY);
  });

  it("vercel.json má stejnou CSP", () => {
    const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));
    const csp = vercel.headers[0].headers.find((h: { key: string }) => h.key === "Content-Security-Policy");
    expect(csp.value).toBe(CONTENT_SECURITY_POLICY);
  });

  it("hash inline skriptu v index.html odpovídá", () => {
    const html = readFileSync("public/index.html", "utf8");
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1] ?? "");
    for (const s of scripts) {
      const hash = `'sha256-${createHash("sha256").update(s).digest("base64")}'`;
      expect(CONTENT_SECURITY_POLICY).toContain(hash);
    }
  });
});
