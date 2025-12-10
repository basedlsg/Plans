
export interface Venue {
  name: string;
  description: string;
  area: string;
  type: 'food' | 'activity' | 'culture' | 'shopping' | 'travel';
  rating?: string;
  address?: string;
}

export interface ItineraryItem {
  id: string;
  time: string;
  venue: Venue;
  travelTimeNext?: string;
  travelMethod?: 'WALK' | 'TRANSIT' | 'DRIVE'; 
  alternatives: Venue[];
  weatherNote?: string;
}

export interface ItineraryResult {
  title: string;
  summary: string;
  items: ItineraryItem[];
}

export interface CityConfig {
  id: string;
  name: string;
  country: string;
  emoji: string;
  areas: string[];
  promptContext: string;
  timezone: string;
  fact: string;
  samplePrompts: string[];
}

export interface PlannerFormData {
  city: CityConfig;
  date: string;
  time: string;
  prompt: string;
  isWeatherAware: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  joinedDate: string;
}

export interface Memory {
  id: string;
  userId: string;
  venueName: string;
  area: string;
  date: string;
  imageUrl: string;
  note?: string;
}
