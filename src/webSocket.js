export function createWebSocketClient(url, options = {}) {
  const {
    protocols,
    onOpen,
    onMessage,
    onError,
    onClose,
  } = options;

  const socket = new WebSocket(url, protocols);

  socket.onopen = (event) => {
    if (onOpen) {
      onOpen(event, socket);
    }
  };

  socket.onmessage = (event) => {
    let payload = event.data;

    if (typeof payload === 'string') {
      try {
        payload = JSON.parse(payload);
      } catch (error) {
        // leave as plain string if the payload is not JSON
      }
    }

    if (onMessage) {
      onMessage(payload, event, socket);
    }
  };

  socket.onerror = (event) => {
    if (onError) {
      onError(event, socket);
    }
  };

  socket.onclose = (event) => {
    if (onClose) {
      onClose(event, socket);
    }
  };

  return socket;
}

export function sendWebSocketData(socket, data) {
  if (!socket) {
    throw new Error('WebSocket instance is required.');
  }

  if (socket.readyState !== WebSocket.OPEN) {
    throw new Error('WebSocket is not connected yet.');
  }

  const payload = typeof data === 'string' ? data : JSON.stringify(data);
  console.log('Sending payload:', payload);
  socket.send(payload);
  return payload;
}

export function closeWebSocket(socket, code = 1000, reason = 'Closed by client') {
  if (!socket) {
    return;
  }

  if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
    socket.close(code, reason);
  }
}

export default {
  createWebSocketClient,
  sendWebSocketData,
  closeWebSocket,
};

