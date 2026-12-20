import { useEffect } from "react";

export default function InteractionSounds() {
  useEffect(() => {
    let context;
    let pointerStart;
    let pointerTravel = 0;
    let disposed = false;
    const unlock = event => {
      if (!event.isTrusted || disposed) return;
      if (event.type === "pointerdown") { pointerStart = [event.clientX, event.clientY]; pointerTravel = 0; }
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try {
        if (!context) {
          context = new Audio();

        }
        if (context.state === "suspended") context.resume().catch(() => {});
      } catch { /* Keep interactions available when audio is unsupported. */ }
    };
    const click = async event => {
      const target = event.target instanceof Element ? event.target.closest("a, button, input[type='checkbox'], input[type='radio'], [role='button']") : null;
      if (!target || target.matches(":disabled, [aria-disabled='true']") || !event.isTrusted || document.hidden) return;
      if (event.detail > 0 && pointerTravel > 8) return;
      unlock(event);
      if (context?.state === "suspended") {
        try { await context.resume(); } catch { return; }
      }
      if (disposed) return;
      if (context?.state !== "running") return;
      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(950, now);
      oscillator.frequency.exponentialRampToValueAtTime(420, now + .035);
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(.18, now + .004);
      gain.gain.exponentialRampToValueAtTime(.0001, now + .065);
      oscillator.connect(gain).connect(context.destination);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(now);
      oscillator.stop(now + .07);
    };
    const trackPointer = event => {
      if (pointerStart && event.buttons) pointerTravel = Math.max(pointerTravel, Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]));
    };
    document.addEventListener("pointermove", trackPointer, { passive: true });
    document.addEventListener("pointerdown", unlock, { passive: true });
    document.addEventListener("keydown", unlock);
    // Capture navigation clicks before routing or menu handlers can consume them.
    document.addEventListener("click", click, true);
    return () => {
      disposed = true;
      document.removeEventListener("pointermove", trackPointer);
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
      document.removeEventListener("click", click, true);
      if (context && context.state !== "closed") context.close().catch(() => {});
    };
  }, []);
  return null;
}
