# Appointment Registration and Notification System

A single-doctor queue with a reception desk and a live waiting-room display.

## Run locally

Requires Node.js 20+, npm and Git (for the GitHub dependency).

```sh
npm install
npm start
```

- Doctor desk: http://localhost:3000/
- Waiting room: http://localhost:3000/display

Use fictional patients only. Click the display once if the browser blocks audio.

## Libraries and repository selection

- [KeshavSoft kschema](https://github.com/keshavsoft/kschema), version 1.18.1: schema-driven JSON CRUD, including `deleteWithChecks` and the token counter.
- [KeshavSoft ws-primitive-bindings](https://github.com/keshavsoft/ws-primitive-bindings), installed directly from GitHub because the npm registry returned 404: declarative browser WebSocket event and message routing. The server serves its installed ES modules locally.
- [KeshavSoft kWebSocket](https://github.com/keshavsoft/kWebSocket/blob/main/Projects/KWSServer/EntryFile.js): server reference using `WebSocketServer` from `ws` on an existing HTTP server. [WebSocket](https://github.com/keshavsoft/WebSocket) is another example repository. Neither is installed as an application dependency.
- `ws`: additional server-side transport dependency, as used by kWebSocket. The event-binding library does not implement a WebSocket server.

Organization repository searches for `socket`, `ws`, and `realtime` informed this selection. Native HTML/CSS/JS, Fetch, Web Audio, Speech Synthesis and Fullscreen APIs handle the remaining functionality without external services.

## Architecture

`server.js` serves the pages and REST API, and broadcasts WebSocket state and call events. `src/db.js` owns persistence through kschema; `schema/` defines the tables. `public/doctor.js` manages the doctor workflow using HTTP even when the socket is disconnected. `public/display.js` renders the queue; `audio.js` handles notifications; `live.js` binds and reconnects sockets. CSS and HTML are separate.

A successful mutation writes JSON first, then broadcasts a fresh state. Only a transition into Called broadcasts a notification event; repeated Called requests do not replay audio. New connections receive a snapshot without replaying old audio. Display snapshots omit mobile numbers. This assessment demo has no authentication. Anyone with the URL can access and modify the doctor queue. Use fictional records only; do not use real patient information.

## Deployment

Use a Node.js web service supporting WebSocket upgrades and a writable persistent disk. Configure the build command as `npm ci` after generating and committing the lockfile locally with `npm install`. Start command: `npm start`. The server binds to `0.0.0.0` and uses the host-provided `PORT`. Set `DATA_PATH` to the mounted persistent directory; run a single instance because JSON storage is local. HTTPS automatically uses secure WebSockets (`wss`). GitHub Pages alone cannot run this backend.

Before submission, verify the public URL, both display tabs, persistence after restart and audio in a real browser. The lockfile could not be generated in the offline build environment; run `npm install` on a connected computer and commit the resulting lockfile. GitHub dependency compatibility must be verified there.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | /api/appointments | List records |
| POST | /api/appointments | Register with name and mobile |
| POST | /api/appointments/:id/status | Update status |
| DELETE | /api/appointments/:id | Delete non-active appointment |
| GET | /api/current | Public current appointment fields |
| WebSocket | /live?view=display | Display state and call events |
| WebSocket | /live | Doctor state and call events |

## Data and debugging

Tokens are numeric strings padded to at least three digits. The counter is not reset on deletion. In kschema 1.18.1, updates/deletes use a literal `pk` field; records store `pk = id` and updates pass the complete row. Runtime JSON is ignored by Git. Start with a fresh data directory for the assessment; old records retain their original token format.

## Verification checklist

- Register fictional patients, reject invalid inputs, restart and verify persistence.
- Delete a waiting patient; verify the next token is not reused. Reject deletion of an active patient.
- Call and complete a patient, then call the next; reject simultaneous active patients.
- Open two display tabs; check live updates, refresh and reconnect.
- Block `/live` in DevTools and verify doctor registration/status changes still work.
- Inspect Network > WS for `/live` and status 101; inspect state and called messages.
- Verify `/api/current` and display messages contain no mobile numbers.
- Test chime, speech, mute, fullscreen and empty states in Chrome.
- Capture both interfaces with fictional records and add screenshots to the repository.

Audio depends on browser autoplay policy and available voices. Use this as a local assessment demo, not a production patient system.
