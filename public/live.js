// KeshavSoft routes incoming messages to the corresponding UI action.
function connectLive(display) {
    const events = new EventTarget();
    let delay = 500;
    async function connect() {
        try {
            const { bindWs } = await import('/bindings/index.js');
            const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
            const socket = new WebSocket(`${protocol}//${location.host}/live${display ? '?view=display' : ''}`);
            const emit = (type, payload) => events.dispatchEvent(new MessageEvent(type, { data: JSON.stringify(payload.data) }));
            bindWs(socket, [
                { event: 'open', action: 'opened' },
                { event: 'message', type: 'state', action: 'state' },
                { event: 'message', type: 'called', action: 'called' },
                { event: 'close', action: 'closed' },
                { event: 'error', action: 'failed' }
            ], {
                opened: () => { delay = 500; },
                state: payload => emit('state', payload),
                called: payload => emit('called', payload),
                closed: () => retry(),
                failed: () => socket.close()
            });
        }
        catch (error) {
            console.error('Live connection:', error);
            retry();
        }
    }
    function retry() {
        events.onerror?.();
        setTimeout(connect, delay);
        delay = Math.min(delay * 2, 5000);
    }
    connect();
    return events;
}
