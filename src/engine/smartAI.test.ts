import { describe, it, expect } from 'vitest';
import { predictCrowdIssues, VenueState, getSmartRoute, generateAlert } from './smartAI';

describe('smartAI Prediction Engine', () => {
  const mockZones = {
    'gate1': { name: 'G1', type: 'gate', capacity: 30 },
    'food1': { name: 'F1', type: 'food', capacity: 90 },
    'restroom1': { name: 'R1', type: 'restroom', capacity: 85 }
  };

  const mockState: VenueState = {
    zones: mockZones,
    matchMinute: 20,
    isHalftime: false,
    isFullTime: false
  };

  it('detects food stall overcrowding', () => {
    const predictions = predictCrowdIssues(mockState);
    const foodIssue = predictions.find(p => p.zone === 'F1');
    expect(foodIssue).toBeDefined();
    expect(foodIssue?.issue).toContain('Concession');
  });

  it('detects restroom overcrowding', () => {
    const predictions = predictCrowdIssues(mockState);
    const rrIssue = predictions.find(p => p.zone === 'R1');
    expect(rrIssue).toBeDefined();
    expect(rrIssue?.recommendation).toContain('Direct fans to R4');
  });

  it('detects exit surge near full time', () => {
    const surgeState = { ...mockState, matchMinute: 88 };
    const predictions = predictCrowdIssues(surgeState);
    expect(predictions.some(p => p.zone === 'All Exits')).toBe(true);
  });

  it('returns nominal status when everything is clear', () => {
    const clearState: VenueState = {
      zones: { 'g1': { name: 'G1', type: 'gate', capacity: 10 } },
      matchMinute: 10,
      isHalftime: false,
      isFullTime: false
    };
    const predictions = predictCrowdIssues(clearState);
    expect(predictions[0].issue).toBe('All zones operating within normal parameters.');
  });

  describe('Routing logic', () => {
    it('suggests alternate route when target is crowded', () => {
      const capacities = { 'Gate North': 90 };
      const route = getSmartRoute('Section A', 'Gate North', capacities);
      expect(route).toContain('Avoid Gate North');
    });

    it('returns friendly route when clear', () => {
      const capacities = { 'Gate North': 20 };
      const route = getSmartRoute('Section A', 'Gate North', capacities);
      expect(route).not.toContain('Avoid');
    });
  });

  describe('Alert generation', () => {
    it('returns halftime alert', () => {
      const alert = generateAlert('F3', 80, 50);
      expect(alert).toContain('Halftime rush');
    });

    it('returns surge alert post-match', () => {
      const alert = generateAlert('Gate E', 85, 95);
      expect(alert).toContain('Post-match exit surge');
    });
  });
});
