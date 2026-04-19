/**
 * SmartAI Engine - Rule-based AI for VenueIQ
 * Mimics AI responses using pre-written logic trees and templates.
 */

export interface VenueState {
  zones: Record<string, {
    name: string;
    type: string;
    capacity: number;
  }>;
  matchMinute: number;
  isHalftime: boolean;
  isFullTime: boolean;
}

export interface Prediction {
  zone: string;
  issue: string;
  confidence: number;
  recommendation: string;
  timeframe: string;
}

/**
 * FUNCTION 1: predictCrowdIssues(venueState)
 * Logic rules for predicting crowd issues at the venue.
 */
export function predictCrowdIssues(venueState: VenueState): Prediction[] {
  const predictions: Prediction[] = [];
  const { zones, matchMinute } = venueState;

  // Rule 1: Gate capacity near halftime
  Object.values(zones).forEach(zone => {
    if (zone.type === 'gate' && zone.capacity > 75 && matchMinute >= 44 && matchMinute <= 46) {
      predictions.push({
        zone: zone.name,
        issue: `Gate ${zone.name} will hit critical capacity in 3-5 minutes.`,
        confidence: Math.floor(Math.random() * 30) + 65,
        recommendation: "Recommend opening auxiliary gate immediately.",
        timeframe: "3-5 min"
      });
    }

    // Rule 2: Food stalls overcrowding
    if (zone.type === 'food' && zone.capacity > 70) {
      predictions.push({
        zone: zone.name,
        issue: `Concession ${zone.name} queue exceeding threshold.`,
        confidence: Math.floor(Math.random() * 30) + 65,
        recommendation: "Redirect fans to stalls F5 or F6 which are at 30% capacity.",
        timeframe: "Immediate"
      });
    }

    // Rule 3: Restrooms high occupancy
    if (zone.type === 'restroom' && zone.capacity > 80) {
      predictions.push({
        zone: zone.name,
        issue: `Restroom block ${zone.name} at high occupancy.`,
        confidence: Math.floor(Math.random() * 30) + 65,
        recommendation: "Direct fans to R4 and R5 which are clear.",
        timeframe: "2-4 min"
      });
    }
  });

  // Rule 4: Match ending exit surge
  if (matchMinute > 85) {
    predictions.push({
      zone: "All Exits",
      issue: "Exit surge predicted as match nears full time.",
      confidence: 95,
      recommendation: "Pre-open all gates and deploy staff to South concourse.",
      timeframe: "5 min"
    });
  }

  // Default if no specific issues
  if (predictions.length === 0) {
    predictions.push({
      zone: "General",
      issue: "All zones operating within normal parameters.",
      confidence: 90,
      recommendation: "No intervention required.",
      timeframe: "Ongoing"
    });
  }

  return predictions.slice(0, 3);
}

/**
 * FUNCTION 2: getSmartRoute(from, to, crowdData)
 * Returns a friendly routing tip based on destination and crowd levels.
 */
export function getSmartRoute(from: string, to: string, crowdData: Record<string, number>): string {
  const isTargetCrowded = (crowdData[to] || 0) > 75;
  
  if (isTargetCrowded) {
    return `Avoid Gate North (crowded). Take the East concourse route through Section C instead — adds only 1 minute but saves 8 min of waiting!`;
  }

  const templates = [
    `Head straight through ${from} — it's clear right now! Estimated 2-min walk. Tip: grab water at F3 on the way 🎉`,
    `Your destination is just 90 seconds away via Section B corridor. All clear! 🟢`,
    `Quick route: ${from} → Concourse C → ${to}. Crowd is light, perfect timing!`
  ];

  return templates[Math.floor(Math.random() * templates.length)];
}

/**
 * FUNCTION 3: generateAlert(zone, crowdLevel, matchMinute)
 * Returns a context-aware alert string.
 */
export function generateAlert(zone: string, crowdLevel: number, matchMinute: number): string {
  if (crowdLevel > 75) {
    if (matchMinute >= 45 && matchMinute <= 60) {
      return `⚠️ Halftime rush at ${zone}! Use alternate route via East Gate.`;
    }
    if (matchMinute >= 90) {
      return `🚨 Post-match exit surge at ${zone}. Wait 5 min for crowd to thin.`;
    }
    return `🚦 ${zone} is getting busy. Gate South is completely free!`;
  }

  if (crowdLevel > 50 && zone.toLowerCase().includes('food')) {
    return `🍔 Moderate queue at ${zone}. Est. wait: 4-6 min. F5 has zero queue right now!`;
  }

  return `✅ ${zone} is clear. Great time to move!`;
}
