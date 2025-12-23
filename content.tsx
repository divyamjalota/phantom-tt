import React from 'react';
import { createRoot } from 'react-dom/client';
import { PhantomButton } from './components/PhantomButton';

// Declare chrome to prevent TypeScript error
declare const chrome: any;

console.log('[Phantom] Content script loaded at document_start.');

// 1. Inject the Main World Listener via Script Tag URL
// We try to append to documentElement because body might not exist yet
const injectScript = () => {
  try {
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('inject.js');
    script.onload = () => {
      console.log('[Phantom] Main world script injected.');
      script.remove();
    };
    (document.head || document.documentElement).appendChild(script);
  } catch (e) {
    console.error('[Phantom] Injection failed', e);
  }
};

injectScript();

// 2. Observe DOM to inject Button into Chat
// We need to wait for body to be available
const startObserver = () => {
    if (!document.body) {
        requestAnimationFrame(startObserver);
        return;
    }

    const observer = new MutationObserver(() => {
      const inputContainer = 
        document.querySelector('.input-message-container') || 
        document.querySelector('.Composer') ||
        document.querySelector('.new-message-wrapper');
      
      if (inputContainer) {
        if (document.getElementById('phantom-root')) return;

        console.log('[Phantom] Input container found, injecting button...');

        const wrapper = document.createElement('div');
        wrapper.id = 'phantom-root';
        wrapper.style.display = 'flex';
        wrapper.style.alignItems = 'center';
        wrapper.style.zIndex = '1000';
        wrapper.style.pointerEvents = 'auto';
        wrapper.style.marginRight = '8px'; 

        const sendBtn = inputContainer.querySelector('.btn-send') || inputContainer.querySelector('.send');
        const attachBtn = inputContainer.querySelector('button[title="Attach media"]') || inputContainer.querySelector('.btn-icon.attach-file');

        if (sendBtn) {
            sendBtn.parentNode?.insertBefore(wrapper, sendBtn);
        } else if (attachBtn && attachBtn.nextSibling) {
            attachBtn.parentNode?.insertBefore(wrapper, attachBtn.nextSibling);
        } else {
            inputContainer.insertBefore(wrapper, inputContainer.firstChild);
        }

        try {
            const root = createRoot(wrapper);
            root.render(<PhantomButton />);
            console.log('[Phantom] Button successfully rendered.');
        } catch (e) {
            console.error('[Phantom] Render error:', e);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver);
} else {
    startObserver();
}