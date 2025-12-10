
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PlannerFormData, ItineraryResult, ItineraryItem, Venue, CityConfig } from "../types";
import { GOOGLE_API_KEY } from "../constants";

// Define the schema for the structured output we need from Gemini
const venueSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "The EXACT real-world name of the venue. DO NOT use generic names like 'Explore Soho'." },
    description: { type: Type.STRING, description: "Short attractive description (max 100 chars)" },
    area: { type: Type.STRING, description: "Neighborhood name" },
    type: { type: Type.STRING, enum: ["food", "activity", "culture", "shopping", "travel"] },
    rating: { type: Type.STRING, description: "Estimated rating e.g. 4.8/5" },
  },
  required: ["name", "description", "area", "type"]
};

const itineraryItemSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING, description: "Unique ID for this step (e.g. step-1)" },
    time: { type: Type.STRING, description: "Start time formatted as HH:MM (24h) or HH:MM AM/PM" },
    venue: venueSchema,
    travelTimeNext: { type: Type.STRING, description: "Estimated travel time to next location" },
    travelMethod: { 
      type: Type.STRING, 
      enum: ["WALK", "TRANSIT", "DRIVE"], 
      description: "Recommended mode of transport to the next venue. Use WALK for short distances, TRANSIT for city travel, DRIVE for long distance/LA." 
    },
    alternatives: { 
      type: Type.ARRAY, 
      items: venueSchema,
      description: "2 alternative venues nearby."
    },
    weatherNote: { type: Type.STRING, description: "A specific weather tip if weather aware is on" }
  },
  required: ["id", "time", "venue", "alternatives"]
};

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A catchy title for this day plan" },
    summary: { type: Type.STRING, description: "A brief 1-sentence summary of the vibe" },
    items: { 
      type: Type.ARRAY, 
      items: itineraryItemSchema 
    }
  },
  required: ["title", "summary", "items"]
};

// --- REAL VERIFICATION LOGIC ---

interface VerificationResult {
  exists: boolean;
  officialName?: string;
  rating?: string;
  formattedAddress?: string;
  placeId?: string;
}

// Helper to call Places API
const fetchPlaceFromGoogle = async (query: string): Promise<VerificationResult> => {
   if (!GOOGLE_API_KEY) return { exists: true };

   const url = `https://places.googleapis.com/v1/places:searchText`;
   try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_API_KEY,
        'X-Goog-FieldMask': 'places.displayName,places.rating,places.userRatingCount,places.formattedAddress,places.id' 
      },
      body: JSON.stringify({
        textQuery: query,
        maxResultCount: 1
      })
    });

    if (!response.ok) return { exists: false };

    const data = await response.json();
    
    if (data.places && data.places.length > 0) {
      const place = data.places[0];
      
      // STRICT CHECK: The place MUST have a formatted address to be considered valid for navigation.
      // This filters out generic regions or vague results.
      if (!place.formattedAddress) {
          console.log(`Rejected venue '${place.displayName?.text}' because it lacks an address.`);
          return { exists: false };
      }

      return {
        exists: true,
        officialName: place.displayName?.text,
        rating: place.rating ? `${place.rating}/5 (${place.userRatingCount})` : undefined,
        formattedAddress: place.formattedAddress,
        placeId: place.id
      };
    } else {
      return { exists: false };
    }
  } catch (e) {
    console.error("API Error:", e);
    return { exists: false };
  }
}

const verifyVenueExists = async (venueName: string, area: string, cityName: string): Promise<VerificationResult> => {
  const query = `${venueName} in ${area}, ${cityName}`;
  return await fetchPlaceFromGoogle(query);
};

// Helper to detect generic/lazy AI responses
const isGenericName = (name: string) => {
  const lower = name.toLowerCase();
  return lower.startsWith("explore ") || 
         lower.startsWith("discover ") || 
         lower.startsWith("walk around") ||
         lower.startsWith("visit ") ||
         lower.startsWith("tour of") ||
         lower.includes("city center") ||
         lower.includes("city centre") ||
         lower.includes("downtown");
};

// NEW: Self-Healing Mechanism
// If specific verification fails, find the "best" place of that type in that area
const findReplacementVenue = async (type: string, area: string, cityName: string, forceFallback: boolean = false): Promise<VerificationResult> => {
    // Map internal types to Google search terms
    let searchTerm = "";
    
    if (forceFallback) {
         // Ultimate fallback: Just find a popular landmark or cafe to ensure A RESULT exists
         searchTerm = "popular landmark";
    } else {
        switch(type) {
            case "food": searchTerm = "best restaurant"; break;
            case "activity": searchTerm = "top attraction"; break;
            case "culture": searchTerm = "museum or gallery"; break;
            case "shopping": searchTerm = "shopping district"; break;
            case "travel": searchTerm = "central station"; break;
            default: searchTerm = "point of interest";
        }
    }

    // If area is provided, search there. If not (widened search), search the whole city.
    const locationString = area ? `${area}, ${cityName}` : cityName;
    const query = `${searchTerm} in ${locationString}`;
    
    console.log(`Attempting self-healing with query: ${query}`);
    return await fetchPlaceFromGoogle(query);
};

const enrichItineraryWithRealData = async (itinerary: ItineraryResult, city: CityConfig): Promise<ItineraryResult> => {
  const enrichedItems = await Promise.all(itinerary.items.map(async (item) => {
    
    // 1. Initial Check: Is the name generic?
    let mainVerification: VerificationResult = { exists: false };
    
    if (!isGenericName(item.venue.name)) {
        // Try to verify the AI's specific suggestion
        mainVerification = await verifyVenueExists(item.venue.name, item.venue.area, city.name);
    } else {
        console.log(`Generic name detected: '${item.venue.name}'. Skipping direct verification.`);
    }
    
    // 2. If AI hallucinated or gave a generic name, try alternatives provided by AI
    if (!mainVerification.exists) {
      if (!isGenericName(item.venue.name)) {
        console.log(`Main venue '${item.venue.name}' not found. Checking alternatives...`);
        for (const alt of item.alternatives) {
            if (isGenericName(alt.name)) continue;
            const altVerification = await verifyVenueExists(alt.name, alt.area, city.name);
            if (altVerification.exists) {
            item.venue = { 
                ...alt, 
                name: altVerification.officialName || alt.name, 
                rating: altVerification.rating || alt.rating,
                address: altVerification.formattedAddress
            };
            mainVerification = altVerification;
            break;
            }
        }
      }
    }

    // 3. SELF-HEALING: If alternatives also fail (or were generic), perform a CATEGORY SEARCH
    if (!mainVerification.exists) {
       console.log(`All specific venues failed for ${item.venue.name}. Triggering Self-Healing.`);
       
       // Attempt 1: Search by category in the specific area
       let replacement = await findReplacementVenue(item.venue.type, item.venue.area, city.name);
       
       // Attempt 2: Widen search to the City if the Area yielded nothing
       if (!replacement.exists) {
           console.log(`Area search failed. Widening search to ${city.name}...`);
           replacement = await findReplacementVenue(item.venue.type, "", city.name);
       }
       
       // Attempt 3: Ultimate Fallback (Popular Landmark in City)
       if (!replacement.exists) {
          console.log("Category search failed. Trying ultimate fallback.");
          replacement = await findReplacementVenue(item.venue.type, "", city.name, true);
       }

       if (replacement.exists && replacement.officialName) {
           // Success: We found a real place
           item.venue.name = replacement.officialName;
           item.venue.rating = replacement.rating || "4.5/5";
           item.venue.address = replacement.formattedAddress;
           item.venue.description = `A verified ${item.venue.type} spot in ${city.name}.`; // Update generic description
           
       } else {
           // Total API Failure (Should be impossible with valid key)
           // Fallback to the first area of the city to ensure no empty/undefined state
           item.venue.name = `${city.areas[0]} Market`; 
           item.venue.address = `${city.areas[0]}, ${city.name}`;
           item.venue.rating = "4.5/5";
       }
    } else {
      // Update with official data from the successful verification
      item.venue.name = mainVerification.officialName || item.venue.name;
      item.venue.address = mainVerification.formattedAddress;
      if (mainVerification.rating) item.venue.rating = mainVerification.rating;
    }

    // 4. Clean up alternatives list - verify them too
    const verifiedAlternatives: Venue[] = [];
    for (const alt of item.alternatives) {
      if (alt.name === item.venue.name || isGenericName(alt.name)) continue;
      const altVer = await verifyVenueExists(alt.name, alt.area, city.name);
      if (altVer.exists) {
        verifiedAlternatives.push({
          ...alt,
          name: altVer.officialName || alt.name,
          rating: altVer.rating || alt.rating,
          address: altVer.formattedAddress
        });
      }
    }
    
    // Ensure at least one alternative exists by searching if list is empty
    if (verifiedAlternatives.length === 0) {
        const backupType = item.venue.type === 'food' ? 'activity' : 'food';
        const backupAlt = await findReplacementVenue(backupType, item.venue.area, city.name);
        
        if (backupAlt.exists && backupAlt.officialName && backupAlt.officialName !== item.venue.name) {
            verifiedAlternatives.push({
                name: backupAlt.officialName,
                description: "A popular alternative option nearby.",
                area: item.venue.area,
                type: backupType,
                rating: backupAlt.rating,
                address: backupAlt.formattedAddress
            });
        }
    }

    item.alternatives = verifiedAlternatives.slice(0, 2);

    return item;
  }));

  return {
    ...itinerary,
    items: enrichedItems
  };
};


export const generateItinerary = async (data: PlannerFormData, autoFill: boolean = false): Promise<ItineraryResult> => {
  
  if (!GOOGLE_API_KEY) throw new Error("API Key missing");

  const ai = new GoogleGenAI({ apiKey: GOOGLE_API_KEY });

  // Determine the strategy based on whether we are "completing" a day or generating fresh
  let scopeInstruction = "";
  if (autoFill) {
    scopeInstruction = `
    **MODE: COMPLETE THE DAY (AUTO-FILL)**
    - The user has a specific seed idea or existing plan.
    - Your goal is to EXPAND this into a full, comprehensive day itinerary (Start Time until Evening).
    - FILL ALL GAPS around the requested activities with logical, high-quality suggestions.
    `;
  } else {
    scopeInstruction = `
    **MODE: STRICT REQUEST ADHERENCE**
    - **Single Activity**: If the user asks for ONE thing, generate ONLY that item.
    - **Multi-Step**: If the user asks for a sequence, generate those specific items.
    - **Full Day**: ONLY generate a full day itinerary if explicitly asked.
    `;
  }

  const systemInstruction = `
    You are the "${data.city.name} Day Planner".
    
    YOUR EXPERTISE:
    ${data.city.promptContext}
    
    *** CRITICAL: REALISM PROTOCOL ***
    1. You will suggest venues that correspond to REAL PHYSICAL LOCATIONS.
    2. **NEVER use generic names** like "Explore Soho", "Visit a Cafe", "Walk around", "City Center". 
    3. **ALWAYS provide a specific business name** or landmark name (e.g. "The Breakfast Club", "Big Ben", "Tate Modern").
    4. A verification layer runs after your response. If you invent a place, it will be rejected.
    5. **Hidden Gems**: You may suggest lesser-known places, but they must be real businesses.

    CORE OBJECTIVE:
    Convert natural language requests into structured ${data.city.name} itineraries.

    ${scopeInstruction}

    LOGISTICS & RULES:
    1. **Routing**: Optimize routing to minimize travel time.
    2. **Weather**: If Weather Aware is ON, prioritize indoor/cozy venues for rainy forecasts.
    3. **Structure**: Provide a linear timeline.
    4. **Transport**: Explicitly choose the best travel method (WALK, TRANSIT, DRIVE) between venues based on the city.
    
    Format the 'time' field clearly (e.g. "10:00 AM").
  `;

  const userPrompt = `
    Plan details:
    City: ${data.city.name}
    Date: ${data.date}
    Start Time: ${data.time}
    Request: "${data.prompt || `Surprise me with a local's favorite day in ${data.city.name}`}"
    Weather Aware Mode: ${data.isWeatherAware ? "ON" : "OFF"}
    ${autoFill ? "INSTRUCTION: Take this request and build a FULL DAY itinerary around it." : ""}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, 
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '');
    const initialResult = JSON.parse(cleanText) as ItineraryResult;

    // PERFORM REAL VERIFICATION LOOKUP & SELF-HEALING
    const verifiedResult = await enrichItineraryWithRealData(initialResult, data.city);
    
    return verifiedResult;

  } catch (error) {
    console.error("Gemini Planning Error:", error);
    throw error;
  }
};
