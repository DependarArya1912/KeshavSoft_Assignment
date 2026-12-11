const $ = id => document.getElementById(id);
$('fullscreen').onclick = async () => {
    try {
        if (document.fullscreenElement)
            await document.exitFullscreen();
        else
            await document.documentElement.requestFullscreen();
    }
    catch (e) {
        $('fullscreen').textContent = 'Fullscreen unavailable';
    }
};
document.addEventListener('fullscreenchange', () => $('fullscreen').textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen');
function show({ current, appointments }) {
    const waiting = appointments.filter(p => p.status === 'Waiting').sort((a, b) => a.id - b.id);
    const active = current?.status === 'Called';
    const newId = active ? current.id : null;
    if (newId !== activeId) {
        pending = null;
        stopAudio();
        activeId = newId;
    }
    const preview = !active && waiting.length > 0;
    const patient = active ? current : preview ? waiting[0] : current;
    $('label').textContent = active ? 'NOW CALLING' : preview ? 'UP NEXT' : patient ? 'LAST APPOINTMENT' : 'WAITING FOR APPOINTMENTS';
    $('token').textContent = patient?.token || 'Token Number';
    $('name').textContent = patient?.name || 'Patient Name';
    $('token').classList.toggle('placeholder', !patient);
    $('name').classList.toggle('placeholder', !patient);
    $('status').className = active ? 'Called' : '';
    $('status').textContent = active ? "Called · Please proceed to the doctor's cabin" : preview ? 'Waiting · Please remain seated' : patient ? 'Completed · Waiting for the next call' : 'No appointments registered yet';
    const queue = waiting.slice(preview ? 1 : 0, preview ? 4 : 3);
    $('upcoming').replaceChildren();
    queue.forEach((patient, index) => {
        const row = document.createElement('div');
        row.className = 'entry';

        const token = document.createElement('strong');
        token.textContent = patient.token;

        const name = document.createElement('span');
        name.textContent = patient.name;

        const status = document.createElement('small');
        status.textContent = !preview && index === 0 ? 'Up next' : 'Waiting';

        row.append(token, name, status);
        $('upcoming').append(row);
    });
    $('empty').textContent = preview ? 'No additional patients waiting' : 'No patients waiting';
    $('empty').hidden = queue.length > 0;
}
const es = connectLive(true);
es.addEventListener('state', e => { show(JSON.parse(e.data)); $('connection').textContent = '● Live'; });
es.addEventListener('called', e => announce(JSON.parse(e.data)));
es.onerror = () => $('connection').textContent = 'Disconnected · reconnecting';
