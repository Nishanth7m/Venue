import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [zones, setZones] = useState<any>(null);
  const [matchTime, setMatchTime] = useState({ minute: 0, second: 0, totalSeconds: 0 });
  const [alerts, setAlerts] = useState<any[]>([]);
  const [gameTrigger, setGameTrigger] = useState<any>(null);

  useEffect(() => {
    // In AI Studio, the socket points to the same origin
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Socket connected');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    newSocket.on('venueUpdate', (data) => {
      setZones(data);
    });

    newSocket.on('matchUpdate', (data) => {
      setMatchTime(data);
    });

    newSocket.on('newAlert', (alert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 10));
    });

    newSocket.on('triggerGame', (data) => {
      setGameTrigger(data);
    });

    // Cleanup on unmount
    return () => {
      newSocket.close();
    };
  }, []);

  const triggerReset = useCallback(() => {
    fetch('/api/demo/reset', { method: 'POST' });
  }, []);

  return {
    socket,
    isConnected,
    zones,
    matchTime,
    alerts,
    gameTrigger,
    triggerReset
  };
}
