
const audioElement = id => document.getElementById(id);

let ctx = null;
let master = null;
let sound = true;
let pending = null;
let voiceTimer = null;
let activeId = null;

const speech = window.speechSynthesis;
const digits = [
    'zero', 'one', 'two', 'three', 'four',
    'five', 'six', 'seven', 'eight', 'nine'
];

function audioStatus() {
    audioElement('audioHint').textContent =
        sound && ctx?.state !== 'running'
            ? 'Sound may require a click to activate.'
            : '';
}

function stopAudio() {
    clearTimeout(voiceTimer);
    speech?.cancel();

    if (master) {
        master.gain.value = 0;
    }
}

async function activate() {
    if (!sound) return;

    try {
        if (!ctx) {
            const Audio = window.AudioContext ||
                window.webkitAudioContext;

            ctx = new Audio();
            ctx.onstatechange = audioStatus;
        }

        await ctx.resume();
        audioStatus();

        if (pending && sound && pending.id === activeId) {
            const patient = pending;
            pending = null;
            announce(patient);
        }
    } catch {
        audioElement('audioHint').textContent =
            'Audio unavailable or blocked by browser.';
    }
}

function playChime() {
    master?.disconnect();

    master = ctx.createGain();
    master.connect(ctx.destination);

    for (const [index, frequency] of [660, 880].entries()) {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        const time = ctx.currentTime + index * 0.32;

        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.001, time);
        gain.gain.linearRampToValueAtTime(0.16, time + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.45);

        oscillator.connect(gain).connect(master);

        oscillator.start(time);
        oscillator.stop(time + 0.46);
    }
}

function speakPatient(patient) {
    if (
        !sound ||
        patient.id !== activeId ||
        !speech ||
        !window.SpeechSynthesisUtterance
    ) return;

    const token = patient.token.replace(
        /\d/g,
        digit => digits[Number(digit)] + ' '
    );

    const message = new SpeechSynthesisUtterance(
        `Token number ${token}. ${patient.name}, please proceed to the doctor's cabin.`
    );

    message.lang = 'en-IN';
    message.rate = 0.9;

    speech.speak(message);
}

function announce(patient) {
    if (!sound || patient.id !== activeId) return;

    if (!ctx || ctx.state !== 'running') {
        pending = patient;
        activate();
        return;
    }

    pending = null;
    stopAudio();
    playChime();

    voiceTimer = setTimeout(
        () => speakPatient(patient),
        850
    );
}

audioElement('sound').onclick = () => {
    sound = !sound;
    pending = null;

    audioElement('sound').textContent =
        sound ? 'Disable sound' : 'Enable sound';

    audioElement('sound').setAttribute(
        'aria-pressed',
        String(sound)
    );

    if (sound) {
        activate();
    } else {
        stopAudio();
        audioStatus();
    }
};

for (const event of ['pointerdown', 'keydown']) {
    document.addEventListener(event, e => {
        if (e.target !== audioElement('sound')) {
            activate();
        }
    });
}

activate();
