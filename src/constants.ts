import { MapPin, Utensils, Bath, LogOut } from 'lucide-react';

export const QUICK_ACTIONS = [
  { id: 'seat', label: 'My Seat', icon: MapPin, color: 'text-accent-blue', bg: 'bg-accent-blue/10' },
  { id: 'food', label: 'Find Food', icon: Utensils, color: 'text-accent-amber', bg: 'bg-accent-amber/10' },
  { id: 'restroom', label: 'Restroom', icon: Bath, color: 'text-accent-purple', bg: 'bg-accent-purple/10' },
  { id: 'exit', label: 'Exit Route', icon: LogOut, color: 'text-accent-red', bg: 'bg-accent-red/10' },
];

export const VENUE_INFO = {
  name: 'Wankhede Stadium',
  location: 'Mumbai, India',
  capacity: 33000,
  teams: ['Mumbai Indians', 'Chennai Super Kings'],
};

export const REWARDS = [
  { id: 'coke_regular', name: 'Regular Coke', cost: 150, category: 'Beverage' },
  { id: 'popcorn_large', name: 'Large Popcorn', cost: 350, category: 'Snacks' },
  { id: 'mi_cap', name: 'MI Official Cap', cost: 1200, category: 'Merchandise' },
];

export const ZONE_COORDS: Record<string, string> = {
  gateNorth: "200 50",
  gateSouth: "200 450",
  gateEast: "350 250",
  gateWest: "50 250",
  foodF1: "150 100",
  foodF2: "250 100",
  foodF3: "150 400",
  foodF4: "250 400",
  restR1: "80 250",
  restR2: "320 250",
  sectionA: "200 130",
  sectionB: "310 250",
};
