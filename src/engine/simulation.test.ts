import { describe, it, expect, vi } from 'vitest';
import { SimulationEngine, initialZones } from '../../simulation';

// Simple mock for Socket.io Server
const mockIo = {
  emit: vi.fn(),
} as any;

describe('SimulationEngine', () => {
  it('correctly initializes with default zones', () => {
    const engine = new SimulationEngine(mockIo);
    const zones = engine.getZones();
    expect(zones.gateNorth.capacity).toBe(initialZones.gateNorth.capacity);
  });

  it('triggers halftime rush correctly', () => {
    const engine = new SimulationEngine(mockIo);
    engine.triggerHalftime();
    const zones = engine.getZones();
    expect(zones.gateNorth.capacity).toBeGreaterThanOrEqual(80);
    expect(mockIo.emit).toHaveBeenCalledWith('venueUpdate', expect.any(Object));
  });

  it('triggers exit surge correctly', () => {
    const engine = new SimulationEngine(mockIo);
    engine.triggerExitSurge();
    const zones = engine.getZones();
    expect(zones.gateWest.capacity).toBeGreaterThanOrEqual(90);
    expect(mockIo.emit).toHaveBeenCalledWith('newAlert', expect.objectContaining({
      message: 'Post-match exit surge!'
    }));
  });

  it('resets to initial state', () => {
    const engine = new SimulationEngine(mockIo);
    engine.triggerHalftime();
    engine.reset();
    const zones = engine.getZones();
    expect(zones.gateNorth.capacity).toBe(initialZones.gateNorth.capacity);
  });
});
