// HTTP REST API and WebSocket notifications.
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { listAppointments, register, setStatus, currentAppointment, deleteAppointment } from "./src/db.js";
const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const PORT = Number(process.env.PORT || 3000);
const publicRow = a => a ? { id: a.id, token: a.token, name: a.name, status: a.status } : null;
const displayState = () => ({ current: publicRow(currentAppointment()), appointments: listAppointments().filter(a => a.status === "Waiting").sort((a, b) => a.id - b.id).slice(0, 4).map(publicRow) });
const state = () => ({ current: currentAppointment(), appointments: listAppointments() });
const payload = (display, event, data) => display ? (event === "state" ? displayState() : publicRow(data)) : data;
const broadcast = (event, data) => {
    for (const socket of wss.clients)
        if (socket.readyState === WebSocket.OPEN)
            socket.send(JSON.stringify({ type: event, data: payload(socket.display, event, data) }));
};
const json = (res, code, body) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(body)); };
const page = (res, file) => { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); res.end(fs.readFileSync(path.join(pub, file))); };
const readBody = req => new Promise((ok, fail) => {
    let s = "";
    req.on("data", c => {
        s += c;
        if (s.length > 10000)
            req.destroy();
    });
    req.on("end", () => {
        try {
            ok(JSON.parse(s || "{}"));
        }
        catch {
            fail(new Error("invalid JSON"));
        }
    });
});
const server = http.createServer(async (req, res) => {
    const url = req.url.split("?")[0];
    try {
        if (req.method === "GET" && url === "/")
            return page(res, "doctor.html");
        if (req.method === "GET" && url.startsWith("/bindings/")) {
            const base = path.resolve(pub, "../node_modules/ws-primitive-bindings/src");
            const file = path.resolve(base, url.slice("/bindings/".length));
            if (!file.startsWith(base + path.sep) || !file.endsWith(".js"))
                return json(res, 404, { error: "not found" });
            res.writeHead(200, { "Content-Type": "application/javascript" });
            return res.end(fs.readFileSync(file));
        }
        if (req.method === "GET" && /^\/(doctor|display|audio|live)\.(js|css)$/.test(url)) {
            res.writeHead(200, { "Content-Type": url.endsWith(".css") ? "text/css" : "application/javascript" });
            return res.end(fs.readFileSync(path.join(pub, url.slice(1))));
        }
        if (req.method === "GET" && url === "/display")
            return page(res, "display.html");
        if (req.method === "GET" && url === "/api/appointments")
            return json(res, 200, listAppointments());
        if (req.method === "GET" && url === "/api/current")
            return json(res, 200, publicRow(currentAppointment()));
        if (req.method === "POST" && url === "/api/appointments") {
            const { name, mobile } = await readBody(req);
            const saved = register(name, mobile);
            broadcast("state", state());
            return json(res, 201, saved);
        }
        const deletion = url.match(/^\/api\/appointments\/(\d+)$/);
        if (req.method === "DELETE" && deletion) {
            deleteAppointment(deletion[1]);
            broadcast("state", state());
            return json(res, 200, { deleted: true });
        }
        const m = url.match(/^\/api\/appointments\/(\d+)\/status$/);
        if (req.method === "POST" && m) {
            const { status } = await readBody(req);
            const previous = listAppointments().find(a => a.id === Number(m[1]));
            const updated = setStatus(m[1], status);
            broadcast("state", state());
            if (status === "Called" && previous?.status !== "Called")
                broadcast("called", updated); // triggers the chime on displays
            return json(res, 200, updated);
        }
        json(res, 404, { error: "not found" });
    }
    catch (e) {
        json(res, 400, { error: e.message.replace(/^Insert failed \[\w+\]: /, "") });
    }
});
const wss = new WebSocketServer({ server, path: "/live", maxPayload: 1024 });
wss.on("connection", (socket, req) => {
    socket.display = new URL(req.url, "http://localhost").searchParams.get("view") === "display";
    socket.on("error", () => socket.terminate());
    socket.send(JSON.stringify({ type: "state", data: socket.display ? displayState() : state() }));
    socket.alive = true;
    socket.on("pong", () => socket.alive = true);
});
setInterval(() => {
    for (const socket of wss.clients) {
        if (!socket.alive) {
            socket.terminate();
            continue;
        }
        socket.alive = false;
        socket.ping();
    }
}, 25000);
server.listen(PORT, "0.0.0.0", () => console.log(`Doctor:  http://localhost:${PORT}/\nDisplay: http://localhost:${PORT}/display`));
