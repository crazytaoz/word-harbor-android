(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.Test65ListeningGate=factory();
})(typeof window==='undefined'?null:window,function(){
 'use strict';
// One prompt transport gate; it owns neither the answer nor storage.
function createListeningGate(createTransport) {
  let phase = 'awaiting-request';
  let active = null;
  let muted = false;

  function setPhase(next) {
    const old = active;
    active = null; // Invalidate before stop; stop may synchronously emit signals.
    phase = next;
    if (old && old.transport) {
      try { old.transport.stop(); } catch (_) { /* A stopped run never becomes eligible. */ }
    }
  }

  function audible(transport) {
    return transport.muted === false && Number.isFinite(transport.volume) && transport.volume > 0;
  }

  function fail(run, reason = 'unavailable') {
    if (active === run) setPhase(reason);
  }

  function onSignal(run, type) {
    if (run !== active || !run.transport) return;
    const transport = run.transport;
    if (type === 'error' || type === 'abort' || type === 'emptied' || type === 'seeking') {
      fail(run);
    } else if (type === 'volumechange' && !audible(transport)) {
      fail(run);
    } else if (type === 'pause' && transport.ended !== true) {
      fail(run, 'interrupted');
    } else if (type === 'playing') {
      if (!audible(transport) || transport.seeking || transport.ended) {
        fail(run);
      } else if (transport.paused === false) {
        run.played = true;
        phase = 'playing';
      }
    } else if (type === 'ended' && transport.ended === true) {
      if (run.played && !muted && audible(transport) && !transport.seeking) {
        setPhase('heard');
      } else {
        fail(run);
      }
    }
  }

  // Future adapter must invoke synchronously from a real replay/listen control.
  // Never call from rendering, a new-question callback, unresolved user gesture or error retry.
  function requestPlayback() {
    if (phase === 'disposed' || muted) return;
    setPhase('starting');
    const run = {transport: null, played: false};
    active = run;
    try {
      // Each request gets an isolated transport and its own signal closure.
      run.transport = createTransport(type => onSignal(run, type));
      if (!run.transport || !audible(run.transport) || run.transport.seeking || run.transport.ended) {
        fail(run);
        return;
      }
      const result = run.transport.play();
      // Must not infer start or completion from fulfillment. Rejection is neutral unavailable.
      if (result && typeof result.then === 'function') Promise.resolve(result).catch(() => fail(run));
    } catch (_) {
      fail(run);
    }
  }

  function stop() {
    if (phase !== 'disposed') setPhase(muted ? 'muted' : 'interrupted');
  }

  function setMuted(value) {
    if (phase === 'disposed' || (value === true) === muted) return;
    muted = value === true;
    setPhase(muted ? 'muted' : 'awaiting-request');
  }

  function dispose() {
    if (phase !== 'disposed') setPhase('disposed');
  }

  return Object.freeze({
    requestPlayback, stop, setMuted, dispose,
    status: () => phase,
    optionsEnabled: () => phase === 'heard'
  });
}

return Object.freeze({createListeningGate});
});
