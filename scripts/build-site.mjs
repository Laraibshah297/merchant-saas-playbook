import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, "site");
const skip = new Set(["node_modules", "site", ".git"]);

function walk(dir) {
  let files = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files = files.concat(walk(p));
    else if (e.name.endsWith(".md")) files.push(p);
  }
  return files;
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, t, h) =>
      `<a href="${h.replace(/\.md(#.*)?$/, ".html$1")}">${t}</a>`
    );
}

function md(src) {
  const lines = src.split(/\r?\n/);
  let html = "";
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (l.startsWith("```")) {
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      html += `<pre><code>${esc(buf.join("\n"))}</code></pre>`;
    } else if (/^#{1,4} /.test(l)) {
      const n = l.match(/^#+/)[0].length;
      html += `<h${n}>${inline(l.replace(/^#+ /, ""))}</h${n}>`;
      i++;
    } else if (l.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(2).map(cells);
      html += "<table><thead><tr>" + head.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>" +
        body.map((r) => "<tr>" + r.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>").join("") + "</tbody></table>";
    } else if (/^\s*[-*] /.test(l) || /^\d+\. /.test(l)) {
      const ordered = /^\d+\. /.test(l);
      const items = [];
      while (i < lines.length && (/^\s*[-*] /.test(lines[i]) || /^\d+\. /.test(lines[i]))) {
        items.push(lines[i++].replace(/^\s*([-*]|\d+\.) /, ""));
      }
      const tag = ordered ? "ol" : "ul";
      html += `<${tag}>` + items.map((t) => `<li>${inline(t)}</li>`).join("") + `</${tag}>`;
    } else if (l.trim() === "") {
      i++;
    } else {
      const buf = [];
      while (i < lines.length && lines[i].trim() !== "" && !/^(#|```|\||\s*[-*] |\d+\. )/.test(lines[i])) buf.push(lines[i++]);
      html += `<p>${inline(buf.join(" "))}</p>`;
    }
  }
  return html;
}

const css = `body{font:16px/1.65 Georgia,serif;max-width:860px;margin:40px auto;padding:0 20px;color:#161615;background:#f7f6f2}
h1,h2,h3{font-family:system-ui,sans-serif;letter-spacing:-.01em}a{color:#166534}
pre{background:#fff;border:1px solid #e4e1d8;padding:14px;overflow:auto;border-radius:8px;font-size:13px}
code{font-family:ui-monospace,monospace;font-size:.9em}table{border-collapse:collapse;width:100%;margin:16px 0;font:14px system-ui}
th,td{border:1px solid #e4e1d8;padding:8px;text-align:left;vertical-align:top}th{background:#efece6}
nav{font:14px system-ui;margin-bottom:24px}`;

fs.rmSync(out, { recursive: true, force: true });
const pages = [];
for (const f of walk(root)) {
  const rel = path.relative(root, f);
  const target = path.join(out, rel.replace(/\.md$/, ".html"));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const title = (fs.readFileSync(f, "utf8").match(/^# (.+)/m) || [null, rel])[1];
  const depth = rel.split(path.sep).length - 1;
  const home = "../".repeat(depth) + "index.html";
  fs.writeFileSync(target, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${css}</style><nav><a href="${home}">Home</a></nav>${md(fs.readFileSync(f, "utf8"))}`);
  pages.push({ rel: rel.replace(/\.md$/, ".html").split(path.sep).join("/"), title });
}
const idx = pages.map((p) => `<li><a href="${p.rel}">${esc(p.title)}</a> <small>${p.rel}</small></li>`).join("");
fs.writeFileSync(path.join(out, "index.html"), `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Merchant SaaS Playbook</title><style>${css}</style><h1>Merchant SaaS Playbook</h1><p>Research, PRDs and master prompts for four Shopify micro-SaaS ideas.</p><ul>${idx}</ul>`);
console.log(`Built ${pages.length} pages`);
