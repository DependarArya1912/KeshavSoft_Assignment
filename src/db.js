// Data layer: all storage goes through @keshavsoft/kschema (JSON files in /data).
import { kschema } from "@keshavsoft/kschema";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DataPath = process.env.DATA_PATH ? path.resolve(process.env.DATA_PATH) : path.join(root, "data");
fs.mkdirSync(DataPath, { recursive: true });
kschema.loadConfig({ DataPath, SchemaPath: path.join(root, "schema") });
const appointments = kschema.table("appointments");
const counters = kschema.table("counters");
export const STATUSES = ["Waiting", "Called", "Completed"];
// kschema 1.18.1 update/delete look rows up by a literal `pk` field (not the schema's
// primary key), so every row stores pk = id, and updates send the full row.
const COUNTER_ID = 1;
const nextNumber = () => {
    let row = counters.query.findByPk(COUNTER_ID);
    if (!row)
        row = counters.mutate.insertAsIs({ id: COUNTER_ID, pk: COUNTER_ID, last: 0 });
    return Math.max(row.last, ...listAppointments().map(a => Number(a.id)), 0) + 1;
};
export const listAppointments = () => appointments.query.findAll();
export const register = (name, mobile) => {
    const n = nextNumber();
    const record = {
        id: n, pk: n, token: String(n).padStart(3, "0"),
        name: String(name || "").trim(), mobile: String(mobile || "").trim(),
        status: "Waiting", createdAt: new Date().toISOString()
    };
    const saved = appointments.mutate.insertWithChecks(record); // validates name/mobile first
    const counter = counters.query.findByPk(COUNTER_ID);
    counters.mutate.updateWithChecks(COUNTER_ID, { ...counter, last: n });
    return saved;
};
export const setStatus = (id, status) => {
    if (!STATUSES.includes(status))
        throw new Error("status must be one of " + STATUSES.join(", "));
    const row = appointments.query.findByPk(Number(id));
    if (!row)
        throw new Error("appointment not found");
    if (status === "Called" && listAppointments().some(a => a.status === "Called" && a.id !== row.id))
        throw new Error("Complete the current patient before calling another.");
    const next = { ...row, status };
    if (status === "Called" && row.status !== "Called")
        next.calledAt = new Date().toISOString();
    return appointments.mutate.updateWithChecks(row.id, next);
};
// The display shows the most recently called appointment, with its latest status.
export const currentAppointment = () => listAppointments().filter(a => a.calledAt && a.status !== "Waiting").sort((a, b) => Number(b.status === "Called") - Number(a.status === "Called") || b.calledAt.localeCompare(a.calledAt))[0] || null;
// Keep the counter intact so deleted tokens are never reused.
export function deleteAppointment(id) {
    const row = appointments.query.findByPk(Number(id));
    if (!row)
        throw new Error("Appointment not found");
    if (row.status === "Called")
        throw new Error("Complete the active appointment before deleting it.");
    appointments.mutate.deleteWithChecks(row.id);
    return row;
}
