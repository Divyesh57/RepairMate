import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export const useSocket = () => {
  const [socket, setSocket] = useState(null);
  const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

  useEffect(() => {
    if (USE_MOCK) {

      const mockSocket = {
        on: () => {},
        off: () => {},
        emit: () => {},
        disconnect: () => {},
      };
      setSocket(mockSocket);
      return;
    }

    const socketInstance = io(import.meta.env.VITE_SOCKET_URL, {
      transports: ['websocket'],
    });

    socketInstance.on('connect', () => {
      console.log('Connected to server');
    });

    socketInstance.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [USE_MOCK]);

  return socket;
};