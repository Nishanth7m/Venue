import { Server } from 'socket.io';

export interface Zone {
  name: string;
  type: 'gate' | 'food' | 'restroom' | 'seating';
  capacity: number;
}

export const initialZones: Record<string, Zone> = {
  gateNorth: { name: "Gate North", type: "gate", capacity: 20 },
  gateSouth: { name: "Gate South", type: "gate", capacity: 25 },
  gateEast: { name: "Gate East", type: "gate", capacity: 15 },
  gateWest: { name: "Gate West", type: "gate", capacity: 30 },
  foodF1: { name: "Food Stall F1", type: "food", capacity: 40 },
  foodF2: { name: "Food Stall F2", type: "food", capacity: 35 },
  foodF3: { name: "Food Stall F3", type: "food", capacity: 50 },
  foodF4: { name: "Food Stall F4", type: "food", capacity: 45 },
  restR1: { name: "Restroom R1", type: "restroom", capacity: 30 },
  restR2: { name: "Restroom R2", type: "restroom", capacity: 25 },
  sectionA: { name: "Section A", type: "seating", capacity: 60 },
  sectionB: { name: "Section B", type: "seating", capacity: 65 },
};

export class SimulationEngine {
  private zones: Record<string, Zone> = { ...initialZones };
  private alertedZones: Set<string> = new Set();
  private matchSeconds: number = 2040; // Start at 34:00 (approx match time in prompt)
  private io: Server;
  private interval: NodeJS.Timeout | null = null;
  private matchInterval: NodeJS.Timeout | null = null;

  constructor(io: Server) {
    this.io = io;
  }

  start() {
    // Flustuate every 5 seconds
    this.interval = setInterval(() => {
      this.fluctuate();
      this.io.emit('venueUpdate', this.zones);
    }, 5000);

    // Match clock every second
    this.matchInterval = setInterval(() => {
      this.matchSeconds++;
      const minute = Math.floor(this.matchSeconds / 60);
      const second = this.matchSeconds % 60;
      this.io.emit('matchUpdate', { minute, second, totalSeconds: this.matchSeconds });

      // Special events
      if (minute === 45 && second === 0) {
        this.triggerHalftime();
      }
      if (minute === 90 && second === 0) {
        this.triggerExitSurge();
      }
    }, 1000);
  }

  private fluctuate() {
    Object.keys(this.zones).forEach(key => {
      const change = Math.floor(Math.random() * 11) - 5; // ±5%
      let newCapacity = this.zones[key].capacity + change;
      newCapacity = Math.max(10, Math.min(95, newCapacity));
      this.zones[key].capacity = newCapacity;

      if (newCapacity > 80 && !this.alertedZones.has(key)) {
        this.alertedZones.add(key);
        this.io.emit('newAlert', {
          zone: this.zones[key].name,
          level: newCapacity,
          type: 'danger',
          timestamp: new Date().toLocaleTimeString()
        });
      } else if (newCapacity < 75) {
        this.alertedZones.delete(key);
      }
    });
  }

  triggerHalftime() {
    Object.keys(this.zones).forEach(key => {
      const zone = this.zones[key];
      if (zone.type === 'gate') zone.capacity = 80 + Math.random() * 10;
      if (zone.type === 'food') zone.capacity = 75 + Math.random() * 10;
    });
    this.io.emit('venueUpdate', this.zones);
    this.io.emit('newAlert', { zone: 'Global', type: 'warning', message: 'Halftime rush detected!', timestamp: new Date().toLocaleTimeString() });
  }

  triggerQueues() {
    Object.keys(this.zones).forEach(key => {
      const zone = this.zones[key];
      if (zone.type === 'food') zone.capacity = 85 + Math.random() * 10;
    });
    this.io.emit('venueUpdate', this.zones);
    this.io.emit('triggerGame', { target: 'F3' });
  }

  triggerExitSurge() {
    Object.keys(this.zones).forEach(key => {
      const zone = this.zones[key];
      if (zone.type === 'gate') zone.capacity = 90 + Math.random() * 5;
    });
    this.io.emit('venueUpdate', this.zones);
    this.io.emit('newAlert', { zone: 'All Gates', type: 'danger', message: 'Post-match exit surge!', timestamp: new Date().toLocaleTimeString() });
  }

  reset() {
    this.zones = JSON.parse(JSON.stringify(initialZones));
    this.io.emit('venueUpdate', this.zones);
  }

  getZones() {
    return this.zones;
  }

  getMatchTime() {
    return {
      minute: Math.floor(this.matchSeconds / 60),
      second: this.matchSeconds % 60,
      totalSeconds: this.matchSeconds
    };
  }
}
