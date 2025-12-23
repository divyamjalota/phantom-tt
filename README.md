# Telegram Phantom Extension

A Chrome Extension for **Telegram Web A** that adds a "Phantom Mode" for disappearing messages.

## Features

*   **Phantom Mode Toggle:** Enable a persistent "Disappearing Mode" directly from the chat interface.
*   **Auto-Delete:** Automatically deletes messages (photos, text, etc.) for everyone after a set time (TTL).
*   **Stealth Integration:** Injects seamlessly into the Telegram Web A interface using a custom React root.
*   **Advanced Worker Interception:** Uses sophisticated techniques to intercept Telegram's internal Web Workers and MessagePorts to execute API commands (like `deleteMessages`) programmatically, bypassing the need for official API keys.

## Technical Highlights

*   **Reverse Engineering:** Logic to intercept and decode Telegram's internal `postMessage` RPC protocol.
*   **Shotgun & Nuke Logic:** Robust heuristics to identify and delete the correct message ID despite server-side lag and callback offsets.
*   **Global Worker Hooks:** Captures `Worker`, `SharedWorker`, and `MessagePort` instances to ensure command delivery across all connection types.

## Installation & Development

### Prerequisites
*   Node.js (v16+)
*   npm

### Build Instructions

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Build the Extension:**
    ```bash
    npm run build
    ```
    This will create a `dist` folder containing the compiled extension.

3.  **Load into Chrome/Edge:**
    *   Open `chrome://extensions`
    *   Enable **Developer Mode** (top right).
    *   Click **Load unpacked**.
    *   Select the `dist` folder from this project.

### Usage

1.  Open [Telegram Web A](https://web.telegram.org/a/).
2.  Open any chat.
3.  Click the **Ghost Icon** near the message input area.
4.  Toggle **Phantom Mode** ON.
5.  Set your desired timer (e.g., 5s).
6.  Send a message. It will automatically be deleted for everyone after the timer expires.

## Structure

*   `content.tsx`: Content script that injects the main world script and mounts the UI.
*   `lib/telegram-injection.ts`: The core logic script injected into the main page context to intercept Workers.
*   `components/PhantomButton.tsx`: The React UI for the toggle button and settings.
*   `manifest.json`: Chrome Extension configuration (V3).