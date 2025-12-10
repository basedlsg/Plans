
import { CityConfig } from "./types";

// User provided API Key
export const GOOGLE_API_KEY = "AIzaSyD7JLZ7gt4bE5i87zcycGJS2_Nvfv1VNwI";

export const SUPPORTED_CITIES: CityConfig[] = [
  {
    id: 'london',
    name: 'London',
    country: 'UK',
    emoji: '🇬🇧',
    areas: ["Shoreditch", "Soho", "Mayfair", "Covent Garden", "South Bank", "Notting Hill", "Camden"],
    promptContext: "Expert in London neighborhoods, tube logistics, and British culture.",
    timezone: "Europe/London",
    fact: "It is illegal to die in the Houses of Parliament.",
    samplePrompts: ["Brunch in Notting Hill...", "Late night jazz in Soho...", "Sunday roast near the river...", "Museums then high tea..."]
  },
  {
    id: 'nyc',
    name: 'New York City',
    country: 'USA',
    emoji: '🇺🇸',
    areas: ["Manhattan", "Brooklyn", "Williamsburg", "SoHo", "West Village", "Central Park"],
    promptContext: "Expert in NYC boroughs, subway navigation, and fast-paced city lifestyle.",
    timezone: "America/New_York",
    fact: "Honking your car horn is actually illegal in NYC (unless it's an emergency).",
    samplePrompts: ["Bagels in Brooklyn...", "Gallery hopping in Chelsea...", "Pizza tour in the West Village...", "Sunset walk on the High Line..."]
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    emoji: '🇫🇷',
    areas: ["Le Marais", "Montmartre", "Saint-Germain", "Latin Quarter", "Champs-Élysées"],
    promptContext: "Expert in Parisian arrondissements, Metro, cafe culture, and art history.",
    timezone: "Europe/Paris",
    fact: "The Eiffel Tower can be 15 cm taller during the summer due to thermal expansion.",
    samplePrompts: ["Croissants in Le Marais...", "Romantic dinner near the Eiffel Tower...", "Vintage shopping in Montmartre...", "Wine tasting in Saint-Germain..."]
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    emoji: '🇯🇵',
    areas: ["Shibuya", "Shinjuku", "Ginza", "Harajuku", "Akihabara", "Roppongi"],
    promptContext: "Expert in Tokyo wards, train precision, etiquette, and hidden izakayas.",
    timezone: "Asia/Tokyo",
    fact: "Tokyo has the busiest train station in the world, Shinjuku Station.",
    samplePrompts: ["Sushi breakfast at the market...", "Gaming in Akihabara...", "Fashion walk in Harajuku...", "Hidden bars in Golden Gai..."]
  },
  {
    id: 'rome',
    name: 'Rome',
    country: 'Italy',
    emoji: '🇮🇹',
    areas: ["Trastevere", "Centro Storico", "Monti", "Prati", "Testaccio"],
    promptContext: "Expert in Roman history, piazzas, authentic trattorias, and walking routes.",
    timezone: "Europe/Rome",
    fact: "Rome has more fountains than any other city on Earth.",
    samplePrompts: ["Pasta making class...", "Gelato tour in Trastevere...", "Sunset at the Colosseum...", "Espresso hopping in Monti..."]
  },
  {
    id: 'dubai',
    name: 'Dubai',
    country: 'UAE',
    emoji: '🇦🇪',
    areas: ["Downtown Dubai", "Palm Jumeirah", "Dubai Marina", "Jumeirah", "Deira"],
    promptContext: "Expert in Dubai luxury, malls, beach clubs, and transport logistics.",
    timezone: "Asia/Dubai",
    fact: "The police force in Dubai uses supercars like Ferraris and Lamborghinis.",
    samplePrompts: ["High tea at Burj Khalifa...", "Desert safari adventure...", "Shopping at Dubai Mall...", "Beach day on the Palm..."]
  },
  {
    id: 'la',
    name: 'Los Angeles',
    country: 'USA',
    emoji: '🌴',
    areas: ["Santa Monica", "Hollywood", "Venice Beach", "Beverly Hills", "Silver Lake", "Downtown LA"],
    promptContext: "Expert in LA traffic patterns, driving distances, celebrity spots, and diverse food scene.",
    timezone: "America/Los_Angeles",
    fact: "The Hollywood sign originally said 'HOLLYWOODLAND'.",
    samplePrompts: ["Hike to the Hollywood sign...", "Tacos in Silver Lake...", "Surfing in Venice...", "Rooftop drinks in WeHo..."]
  },
  {
    id: 'barcelona',
    name: 'Barcelona',
    country: 'Spain',
    emoji: '🇪🇸',
    areas: ["Gothic Quarter", "El Born", "Eixample", "Gràcia", "Barceloneta"],
    promptContext: "Expert in Gaudí architecture, tapas culture, beach vibes, and walkable routes.",
    timezone: "Europe/Madrid",
    fact: "The Sagrada Família has been under construction for longer than the Pyramids took to build.",
    samplePrompts: ["Tapas crawl in El Born...", "Gaudí architecture tour...", "Beachside paella...", "Churros in the Gothic Quarter..."]
  },
  {
    id: 'singapore',
    name: 'Singapore',
    country: 'Singapore',
    emoji: '🇸🇬',
    areas: ["Marina Bay", "Chinatown", "Tiong Bahru", "Orchard Road", "Little India", "Sentosa"],
    promptContext: "Expert in Singapore hawker centers, MRT efficiency, green spaces, and cultural mix.",
    timezone: "Asia/Singapore",
    fact: "Singapore is one of only three surviving city-states in the world.",
    samplePrompts: ["Hawker center food tour...", "Gardens by the Bay at night...", "Shopping on Orchard Road...", "Cocktails at Marina Bay..."]
  },
  {
    id: 'sydney',
    name: 'Sydney',
    country: 'Australia',
    emoji: '🇦🇺',
    areas: ["Circular Quay", "Bondi", "Surry Hills", "Darling Harbour", "The Rocks", "Newtown"],
    promptContext: "Expert in Sydney harbor lifestyle, beaches, coffee culture, and ferries.",
    timezone: "Australia/Sydney",
    fact: "The Sydney Opera House roof tiles are actually self-cleaning.",
    samplePrompts: ["Bondi to Coogee coastal walk...", "Ferry to Manly...", "Brunch in Surry Hills...", "Climb the Harbour Bridge..."]
  }
];
