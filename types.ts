
// @types/chrome is included in package.json, so we don't need to declare it manually.
// We just extend the Window interface.

export {};

declare global {
  interface Window {
    PHANTOM_INJECTED?: boolean;
    PHANTOM_LISTENER_ACTIVE?: boolean;
  }
}

export interface PhantomEventDetail {
    base64: string;
    fileName: string;
    ttl: number;
}

export interface ChromeMessage {
    type: 'INJECT_SCRIPT';
    payload: {
        file: string; 
        ttl: number;
    }
}