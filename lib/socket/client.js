let socketPromise = null;

export async function getSocketClient() {
  if (typeof window === 'undefined') {
    return null;
  }

  if (!socketPromise) {
    socketPromise = (async () => {
      try {
        const dynamicImport = new Function('moduleName', 'return import(moduleName);');
        const { io } = await dynamicImport('socket.io-client');
        return io({ path: '/socket.io', transports: ['websocket', 'polling'] });
      } catch (error) {
        console.warn('Socket.io client unavailable. Falling back to polling.', error?.message || error);
        return null;
      }
    })();
  }

  return socketPromise;
}

