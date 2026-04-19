import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { SimulationEngine } from './simulation.ts';

import validator from 'validator';

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const simulation = new SimulationEngine(io);
  simulation.start();

  app.use(cors());
  app.use(express.json());

  // Demo Control Endpoints
  app.post('/api/demo/halftime', (req, res) => {
    simulation.triggerHalftime();
    res.json({ success: true, message: 'Halftime rush simulated' });
  });

  app.post('/api/demo/queues', (req, res) => {
    simulation.triggerQueues();
    res.json({ success: true, message: 'Food stall queues simulated' });
  });

  app.post('/api/demo/exit', (req, res) => {
    simulation.triggerExitSurge();
    res.json({ success: true, message: 'Exit surge simulated' });
  });

  app.post('/api/demo/reset', (req, res) => {
    simulation.reset();
    res.json({ success: true, message: 'Simulation reset' });
  });

  app.get('/api/status', (req, res) => {
    res.json({
      zones: simulation.getZones(),
      matchTime: simulation.getMatchTime()
    });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(process.cwd(), 'dist/index.html'));
    });
  }

  const PORT = 3000;
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`VenueIQ server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
