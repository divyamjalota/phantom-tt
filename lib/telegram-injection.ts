// Self-executing script for the Main World (compiles to dist/inject.js)

(function mainWorldInit() {
  if ((window as any).PHANTOM_LISTENER_ACTIVE) return;
  (window as any).PHANTOM_LISTENER_ACTIVE = true;

  const log = (msg: string, data?: any) => console.log(`%c[Phantom] ${msg}`, 'color: #8774e1; font-weight: bold;', data || '');
  
  log('Initializing Phantom Injector v59 (Permanent Toggle)...');

  const workers = new Set<Worker>();
  const ports = new Set<MessagePort>();
  const requestMap = new Map<string, { ttl: number, chat: any, requestLastId: number }>();
  
  // State
  let isPhantomEnabled = false;
  let globalTtl = 5; // Default

  // --- Hook Transports ---
  const OriginalWorker = window.Worker;
  window.Worker = function(scriptURL: string | URL, options?: WorkerOptions) {
      const worker = new OriginalWorker(scriptURL, options);
      workers.add(worker);
      worker.addEventListener('message', (e) => handleGlobalResponse(e));
      const originalPost = worker.postMessage;
      worker.postMessage = function(...args: any[]) {
          monitorSendMessage(args[0]);
          return originalPost.apply(this, args as [any, any]);
      };
      return worker;
  } as any;
  window.Worker.prototype = OriginalWorker.prototype;

  const OriginalPortPost = MessagePort.prototype.postMessage;
  MessagePort.prototype.postMessage = function(...args: any[]) {
      if (!ports.has(this)) {
          ports.add(this);
          this.addEventListener('message', (e) => handleGlobalResponse(e));
      }
      monitorSendMessage(args[0]);
      return OriginalPortPost.apply(this, args as [any, any]);
  };

  const OriginalSharedWorker = window.SharedWorker;
  window.SharedWorker = function(scriptURL: string | URL, options?: string | WorkerOptions) {
      const shared = new OriginalSharedWorker(scriptURL, options);
      const port = shared.port;
      ports.add(port);
      port.addEventListener('message', (e) => handleGlobalResponse(e));
      return shared;
  } as any;
  window.SharedWorker.prototype = OriginalSharedWorker.prototype;


  // --- Logic ---

  function monitorSendMessage(message: any) {
      try {
          if (message && message.payloads && Array.isArray(message.payloads)) {
              for (const payload of message.payloads) {
                  if (payload.type === 'callMethod' && payload.name === 'sendMessage') {
                      
                      // Check Global Enabled Flag
                      if (isPhantomEnabled && globalTtl > 0) {
                          const msgArgs = payload.args[0];
                          
                          // Ignore text-only messages if you want? 
                          // Or delete everything?
                          // Let's assume we delete EVERYTHING sent while mode is ON.
                          // Or check for attachment? 
                          // User said "sending every photo".
                          // But "phantom mode" usually implies everything.
                          // Let's stick to EVERYTHING for consistency, or check msgArgs.attachment check?
                          // For now: EVERYTHING.
                          
                          let reqLastId = 0;
                          if (msgArgs.lastMessageId) reqLastId = msgArgs.lastMessageId;
                          else if (msgArgs.chat && msgArgs.chat.lastMessageId) reqLastId = msgArgs.chat.lastMessageId;

                          log(`[Phantom] Tracking sendMessage (ID: ${payload.messageId}). ReqLastId: ${reqLastId}`);
                          
                          const chatClone = JSON.parse(JSON.stringify(msgArgs.chat));
                          requestMap.set(payload.messageId, { 
                              ttl: globalTtl, 
                              chat: chatClone,
                              requestLastId: reqLastId
                          });
                      }
                  }
              }
          }
      } catch (e) { }
  }

  function handleGlobalResponse(e: MessageEvent) {
      try {
          const data = e.data;
          if (data && data.payloads) {
              for (const payload of data.payloads) {
                  if (payload.messageId && requestMap.has(payload.messageId)) {
                      const rd = requestMap.get(payload.messageId)!;
                      requestMap.delete(payload.messageId);

                      let callbackId: number | null = null;
                      let isExact = false;

                      if (payload.result && payload.result.updates) {
                          const updates = payload.result.updates;
                          const newMsg = updates.find((u: any) => u._ === 'updateNewMessage' || u._ === 'updateNewChannelMessage');
                          if (newMsg && newMsg.message) {
                              callbackId = newMsg.message.id;
                              isExact = true;
                          }
                      }
                      
                      if (!callbackId && payload.type === 'methodCallback' && payload.callbackArgs) {
                          const msgStr = payload.callbackArgs[1];
                          if (typeof msgStr === 'string' && msgStr.startsWith('msg')) {
                              const parts = msgStr.split('-');
                              if (parts.length > 1) {
                                  callbackId = parseInt(parts[1].split('.')[0], 10);
                              }
                          }
                      }

                      if (isExact && callbackId) {
                          log(`[Phantom] Exact match: ${callbackId}`);
                          broadcastDelete(rd.chat, [callbackId], rd.ttl);
                      } else {
                          const cbBase = callbackId || 0;
                          const reqBase = rd.requestLastId || 0;
                          const baseId = Math.max(cbBase, reqBase);
                          
                          log(`[Phantom] Smart Base: ${baseId} (Req: ${reqBase}, CB: ${cbBase})`);
                          
                          let targets = [];
                          for (let i = 1; i <= 50; i++) {
                              targets.push(baseId + i);
                          }
                          if (baseId < 5) targets.push(1, 2, 3);
                          
                          broadcastDelete(rd.chat, targets, rd.ttl);
                      }
                  }
              }
          }
      } catch (e) { }
  }

  function broadcastDelete(chat: any, messageIds: number[], ttl: number) {
      setTimeout(() => {
          log(`[Phantom] EXECUTING DELETE for ${messageIds.length} IDs`);
          
          const maxId = Math.max(...messageIds);
          chat.lastMessageId = maxId;
          chat.lastReadOutboxMessageId = maxId;
          chat.lastReadInboxMessageId = maxId;

          const deletePayload = {
              type: 'callMethod',
              name: 'deleteMessages',
              messageId: `phantom_del_${Date.now()}`,
              args: [{
                  chat: chat,
                  messageIds: messageIds,
                  shouldDeleteForAll: true
              }],
              withCallback: true
          };

          const container = { payloads: [deletePayload] };

          workers.forEach(w => w.postMessage(container));
          ports.forEach(p => p.postMessage(container));
          
      }, ttl * 1000);
  }

  // Handle Toggle Events
  window.addEventListener('PHANTOM_TOGGLE', (e: any) => {
      isPhantomEnabled = e.detail.enabled;
      globalTtl = e.detail.ttl;
      log(`[Phantom] State Updated: Enabled=${isPhantomEnabled}, TTL=${globalTtl}`);
  });
  
  log('Injector v59 Ready.');
})();