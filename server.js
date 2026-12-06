// Sanda Referee server: zero dependencies. Node 18+.  Run: node server.js
const http = require("http"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 3000;
const SEATS = ["j1", "j2", "j3", "j4", "j5", "rec"];
const ROLES = ["chief", "j1", "j2", "j3", "j4", "j5", "rec", "board"];
const rooms = new Map(); // code -> {state, token, clients:Set, touched}

function room(code) {
  if (!rooms.has(code)) {
    if (rooms.size >= 500) return null;
    rooms.set(code, { state: null, token: "", clients: new Set(), seats: {}, touched: Date.now() });
  }
  const r = rooms.get(code); r.touched = Date.now(); return r;
}
const send = (res, ev, data) => res.write("event: " + ev + "\ndata: " + JSON.stringify(data) + "\n\n");
const presence = r => [...new Set([...r.clients].map(c => c.role))];
const broadcast = (r, ev, data) => r.clients.forEach(c => send(c.res, ev, data));
const body = req => new Promise((ok, no) => {
  let b = ""; req.on("data", d => { b += d; if (b.length > 65536) { req.destroy(); no(); } });
  req.on("end", () => { try { ok(JSON.parse(b || "{}")); } catch (e) { no(e); } });
});
const reply = (res, code, obj) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj || {})); };

http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x"), ring = (u.searchParams.get("ring") || "").toUpperCase();
  const okRing = /^[A-Z0-9]{4}$/.test(ring);

  if (u.pathname === "/health") return reply(res, 200, { ok: true, rooms: rooms.size });

  if (u.pathname === "/events") {
    const role = u.searchParams.get("role");
    if (!okRing || !ROLES.includes(role)) return reply(res, 400, { error: "bad ring or role" });
    const dev = String(u.searchParams.get("dev") || "").slice(0, 40);
    const r = role === "chief" ? room(ring) : rooms.get(ring);
    if (!r) return reply(res, 404, { error: "notfound" });
    if (r.clients.size >= 60) return reply(res, 503, { error: "full" });
    if (SEATS.includes(role)) {
      const now = Date.now(), sd = r.seats[role], live = [...r.clients].some(c => c.role === role);
      if (sd && sd.dev !== dev && (live || now - sd.seen < 90000)) return reply(res, 403, { error: "taken" });
      r.seats[role] = { dev, seen: now };
    }
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive", "X-Accel-Buffering": "no" });
    res.write("retry: 2000\n\n");
    const c = { res, role, dev }; r.clients.add(c);
    send(res, "state", r.state); broadcast(r, "presence", presence(r));
    const ka = setInterval(() => res.write(": ping\n\n"), 20000);
    req.on("close", () => { clearInterval(ka); r.clients.delete(c); if (r.seats[role] && r.seats[role].dev === dev) r.seats[role].seen = Date.now(); broadcast(r, "presence", presence(r)); });
    return;
  }

  if (u.pathname === "/api/check") { return reply(res, rooms.has(ring) && okRing ? 200 : 404); }

  if (u.pathname === "/api/seat" && req.method === "POST") {
    const r = okRing && rooms.get(ring); if (!r) return reply(res, 404, { error: "notfound" });
    let x; try { x = await body(req); } catch (e) { return reply(res, 400); }
    const dev = String(x.dev || "").slice(0, 40); if (!dev) return reply(res, 400);
    const now = Date.now();
    for (const s of Object.keys(r.seats)) {
      if ([...r.clients].some(c => c.role === s)) r.seats[s].seen = now;
      else if (now - r.seats[s].seen > 90000) delete r.seats[s];
    }
    const pool = x.role === "rec" ? ["rec"] : ["j1", "j2", "j3", "j4", "j5"];
    let mine = pool.find(s => r.seats[s] && r.seats[s].dev === dev);
    if (!mine) { mine = pool.find(s => !r.seats[s]); if (!mine) return reply(res, 409, { error: "full" }); }
    r.seats[mine] = { dev, seen: now };
    return reply(res, 200, { seat: mine });
  }

  if (u.pathname === "/api/release" && req.method === "POST") {
    const r = rooms.get(ring), seat = u.searchParams.get("seat");
    if (!r || !SEATS.includes(seat) || String(req.headers["x-token"] || "") !== r.token) return reply(res, 403);
    delete r.seats[seat]; return reply(res, 200);
  }

  if (u.pathname === "/api/state" && req.method === "POST") {
    if (!okRing) return reply(res, 400);
    const r = room(ring); if (!r) return reply(res, 503);
    let s; try { s = await body(req); } catch (e) { return reply(res, 400); }
    const tok = String(req.headers["x-token"] || "");
    const chiefOn = [...r.clients].some(c => c.role === "chief");
    if (r.token && r.token !== tok && chiefOn) return reply(res, 403, { error: "ring has another chief" });
    r.token = tok; r.state = s; broadcast(r, "state", s); return reply(res, 200);
  }

  if (u.pathname === "/api/input" && req.method === "POST") {
    const role = u.searchParams.get("role");
    if (!okRing || !["j1", "j2", "j3", "j4", "j5", "rec"].includes(role)) return reply(res, 400);
    const r = rooms.get(ring); if (!r) return reply(res, 404);
    let x; try { x = await body(req); } catch (e) { return reply(res, 400); }
    if (x.join === true) { r.touched = Date.now(); broadcast(r, "input", { id: role, join: true, name: String(x.name || "").slice(0, 24) }); return reply(res, 200); }
    if (x.k !== "r" && x.k !== "b") return reply(res, 400);
    const msg = { id: role, k: x.k, n: Date.now() };
    if (role === "rec") { if (!["warn", "caut", "wd", "ko", "pass", "seq", "fall", "out", "cnt", "clk"].includes(x.type)) return reply(res, 400); msg.type = x.type; if (x.type === "clk") msg.run = x.run === true; }
    else if (x.undo === true) { msg.undo = true; }
    else { if (x.pts !== 1 && x.pts !== 2) return reply(res, 400); msg.pts = x.pts; }
    r.touched = Date.now(); broadcast(r, "input", msg); return reply(res, 200);
  }

  // static files
  let f = u.pathname === "/" ? "/index.html" : u.pathname;
  f = path.join(__dirname, "public", path.normalize(f).replace(/^(\.\.[\/\\])+/, ""));
  if (!f.startsWith(path.join(__dirname, "public"))) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end("Not found"); }
    const t = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg" }[path.extname(f)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": t }); res.end(d);
  });
}).listen(PORT, () => console.log("Sanda referee server on port " + PORT));

setInterval(() => { const n = Date.now(); rooms.forEach((r, k) => { if (!r.clients.size && n - r.touched > 12 * 3600e3) rooms.delete(k); }); }, 600000);
