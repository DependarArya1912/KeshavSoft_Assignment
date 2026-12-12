const $ = id => document.getElementById(id);
let patients = [], busy = false, online = false;
const statuses = ['Waiting', 'Called', 'Completed'];
const post = async (url, body) => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await r.json();
    if (!r.ok)
        throw Error(data.error);
    return data;
};
const nextPatient = () => patients.filter(p => p.status === 'Waiting').sort((a, b) => a.id - b.id)[0];

function updatePrompt() {
    const p = nextPatient();

    $('nextText').textContent = p
        ? `Call ${p.token} · ${p.name} next?`
        : 'No patients are waiting.';

    $('later').textContent = p ? 'Not now' : 'OK';

    $('callNext').hidden = !p;
    $('callNext').disabled =
        busy || patients.some(a => a.status === 'Called');
}
function render() {
    for (const s of statuses)
        $(s).textContent = patients.filter(p => p.status === s).length;
    const filter = $('filter').value;
    const query = $('search').value.trim().toLowerCase();
    const filteredPatients = patients.filter(patient =>
        filter === 'All statuses' || patient.status === filter
    );
    const matchingPatients = filteredPatients.filter(patient => {
        const fields = [patient.name, patient.token, patient.mobile];
        return fields.some(value => String(value).toLowerCase().includes(query));
    });
    // Called first, then waiting in token order, then completed.
    const priority = { Called: 0, Waiting: 1, Completed: 2 };
    const list = matchingPatients.sort((a, b) =>
        priority[a.status] - priority[b.status] || a.id - b.id
    );
    $('rows').replaceChildren();
    for (const p of list) {
        const tr = document.createElement('tr');
        for (const value of [p.token, p.name, p.mobile]) {
            const td = tr.insertCell();
            td.textContent = value;
        }
        const tag = document.createElement('span');
        tag.className = 'tag ' + p.status;
        tag.textContent = p.status;
        tr.insertCell().append(tag);
        const cell = tr.insertCell();
        const actions = document.createElement('div');
        actions.className = 'actions';
        cell.append(actions);
        if (p.status !== 'Completed') {
            const b = document.createElement('button');
            b.textContent = p.status === 'Called' ? 'Complete' : 'Call';
            b.disabled = busy || (p.status === 'Waiting' && patients.some(a => a.status === 'Called'));
            b.onclick = () => change(p, p.status === 'Called' ? 'Completed' : 'Called');
            actions.append(b);
        }
        const select = document.createElement('select');
        select.setAttribute('aria-label', 'Correct status for ' + p.token);
        for (const s of statuses) {
            const o = new Option(s, s);
            select.add(o);
        }
        select.value = p.status;
        select.disabled = busy;
        select.onchange = () => change(p, select.value);
        actions.append(select);
        if (p.status !== 'Called') {
            const remove = document.createElement('button');
            remove.className = 'secondary';
            remove.textContent = 'Delete';
            remove.disabled = busy;
            remove.onclick = () => openDeleteDialog(p);
            actions.append(remove);
        }
        $('rows').append(tr);
    }
    if (!list.length) {
        const tr = $('rows').insertRow();
        const td = tr.insertCell();
        td.colSpan = 5;
        td.textContent = 'No appointments to display.';
    }
    $('register').disabled = busy;
    updatePrompt();
}
async function refresh() {
    const r = await fetch('/api/appointments');
    if (!r.ok)
        throw Error('Could not refresh queue');
    patients = await r.json();
    render();
}
async function change(p, status) {
    if (busy)
        return;
    busy = true;
    $('message').textContent = '';
    render();
    try {
        await post(`/api/appointments/${p.id}/status`, { status });
        await refresh();
        if (status === 'Completed' && p.status === 'Called') {
            updatePrompt();
            $('nextDialog').showModal();
        }
    }
    catch (e) {
        $('message').textContent = e.message;
    }
    finally {
        busy = false;
        render();
    }
}
$('form').onsubmit = async (e) => {
    e.preventDefault();
    if (busy)
        return;
    busy = true;
    $('message').textContent = '';
    render();
    try {
        const p = await post('/api/appointments', { name: $('name').value, mobile: $('mobile').value });
        $('slipToken').textContent = p.token;
        $('slipName').textContent = p.name;
        $('slipMobile').textContent = p.mobile;
        $('form').reset();
        $('slip').showModal();
        await refresh();
    }
    catch (e) {
        $('message').textContent = e.message;
    }
    finally {
        busy = false;
        render();
    }
};
$('filter').onchange = render;
$('search').oninput = render;
$('closeSlip').onclick = () => $('slip').close();
$('print').onclick = () => window.print();
$('later').onclick = () => $('nextDialog').close();
$('callNext').onclick = () => {
    const p = nextPatient();
    $('nextDialog').close();
    if (p)
        change(p, 'Called');
};
const es = connectLive(false);
es.addEventListener('state', e => { patients = JSON.parse(e.data).appointments; online = true; $('connection').textContent = '● Live connection'; render(); });
es.onerror = () => { online = false; $('connection').textContent = 'Disconnected · reconnecting'; render(); };
render();
let selectedPatient = null;
function openDeleteDialog(p) {
    selectedPatient = p;
    $('deleteText').textContent = `This will permanently remove appointment ${p.token} — ${p.name} from the queue.`;
    $('deleteDialog').showModal();
}
$('cancelDelete').onclick = () => $('deleteDialog').close();
$('confirmDelete').onclick = () => {
    const patient = selectedPatient;
    $('deleteDialog').close();
    if (patient)
        deletePatient(patient);
};
$('deleteDialog').addEventListener('close', () => { selectedPatient = null; });
async function deletePatient(p) {
    if (busy)
        return;
    busy = true;
    render();
    try {
        const response = await fetch(`/api/appointments/${p.id}`, { method: 'DELETE' });
        const result = await response.json();
        if (!response.ok)
            throw Error(result.error);
        await refresh();
    }
    catch (error) {
        $('message').textContent = error.message;
    }
    finally {
        busy = false;
        render();
    }
}
refresh().catch(error => $('message').textContent = error.message);
setInterval(() => {
    if (!online && !busy)
        refresh().catch(error => $('message').textContent = error.message);
}, 5000);
