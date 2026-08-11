// Real-time Notification Audio Synthesizer & Sound Engine
// Uses Web Audio API with automatic Context unlocking for instant, crystal-clear sound playback.

let audioCtx = null;

const initAudio = () => {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
};

// Global listener to unlock audio on first user touch/click/keypress
if (typeof window !== 'undefined') {
  const unlock = () => {
    const ctx = initAudio();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  };
  window.addEventListener('click', unlock, { capture: true, once: false });
  window.addEventListener('keydown', unlock, { capture: true, once: false });
  window.addEventListener('touchstart', unlock, { capture: true, once: false });
}

// Silent Audio & OS Notification Engine
export const playWhatsAppNotificationSound = async () => {
  // Silent notifications mode - no audio sound playback
  return;
};

export const triggerSpeechVoiceAlert = (text) => {
  // Silent notifications mode - no speech audio synthesis
  return;
};

export const triggerBrowserNotification = (title, options = {}) => {
  if (typeof window === 'undefined') return;

  const defaultOptions = {
    vibrate: [100, 50, 100],
    requireInteraction: false,
    renotify: true,
    tag: `medicine-reminder-${Date.now()}`,
    icon: '/favicon.svg',
    ...options,
  };

  // Trigger Native OS Device Desktop/Mobile Notification (Windows Action Center)
  if ('Notification' in window) {
    const showNativeOSNotification = async () => {
      const payloadOptions = {
        ...defaultOptions,
        body: options.body || options.message || defaultOptions.body || '',
      };

      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready.catch(() => null);
          if (reg && reg.showNotification) {
            await reg.showNotification(title, payloadOptions);
            return;
          }
        }
      } catch (swErr) {
        console.warn('SW registration notification notice:', swErr);
      }

      try {
        new Notification(title, payloadOptions);
      } catch (e) {
        console.warn('Native OS device notification trigger fallback:', e);
      }
    };

    if (Notification.permission === 'granted') {
      showNativeOSNotification();
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          showNativeOSNotification();
        }
      });
    }
  }
};
