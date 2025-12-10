
import React, { useEffect, useState } from 'react';
import { PlannerFormData } from '../types';
import { Calendar, Clock, CloudRain, MapPin } from 'lucide-react';
import { SUPPORTED_CITIES } from '../constants';

interface PlannerInputProps {
  formData: PlannerFormData;
  setFormData: React.Dispatch<React.SetStateAction<PlannerFormData>>;
  onSubmit: () => void;
  isLoading: boolean;
}

export const PlannerInput: React.FC<PlannerInputProps> = ({ formData, setFormData, onSubmit, isLoading }) => {
  
  const [placeholder, setPlaceholder] = useState("");
  const [promptIndex, setPromptIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Typewriter Effect
  useEffect(() => {
    const currentPrompts = formData.city.samplePrompts || ["Brunch in town...", "Dinner and a movie..."];
    const currentPrompt = currentPrompts[promptIndex % currentPrompts.length];
    
    const typeSpeed = isDeleting ? 30 : 60;
    const pauseEnd = 2000;

    const timer = setTimeout(() => {
      if (!isDeleting && charIndex < currentPrompt.length) {
        // Typing
        setPlaceholder(currentPrompt.substring(0, charIndex + 1));
        setCharIndex(charIndex + 1);
      } else if (isDeleting && charIndex > 0) {
        // Deleting
        setPlaceholder(currentPrompt.substring(0, charIndex - 1));
        setCharIndex(charIndex - 1);
      } else if (!isDeleting && charIndex === currentPrompt.length) {
        // Finished typing, wait before delete
        setTimeout(() => setIsDeleting(true), pauseEnd);
      } else if (isDeleting && charIndex === 0) {
        // Finished deleting, move to next
        setIsDeleting(false);
        setPromptIndex(prev => prev + 1);
      }
    }, typeSpeed);

    return () => clearTimeout(timer);
  }, [charIndex, isDeleting, promptIndex, formData.city]);

  // Reset typewriter when city changes
  useEffect(() => {
    setPlaceholder("");
    setCharIndex(0);
    setIsDeleting(false);
    setPromptIndex(0);
  }, [formData.city]);

  const handleChange = (field: keyof PlannerFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-6 animate-fade-in-up relative z-10">
      <div className="text-center mb-10">
        <h1 className="font-serif text-7xl font-black tracking-tight text-slate-900 mb-4">Plan</h1>
        <p className="text-brand-cyan font-medium text-lg">
          Enter your activities, locations and time...
        </p>
      </div>

      {/* City Selection */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm transition-shadow hover:shadow-md">
        <label className="block text-lg font-bold text-slate-900 mb-3">City</label>
        <div className="grid grid-cols-2 gap-2">
          <div className="relative col-span-2 mb-2">
             <select 
                value={formData.city.id}
                onChange={(e) => {
                    const city = SUPPORTED_CITIES.find(c => c.id === e.target.value);
                    if(city) handleChange('city', city);
                }}
                className="w-full text-lg font-semibold text-slate-700 bg-slate-50 border-none rounded-xl py-3 px-4 pl-12 focus:ring-2 focus:ring-brand-cyan focus:outline-none appearance-none cursor-pointer"
             >
                {SUPPORTED_CITIES.map(city => (
                    <option key={city.id} value={city.id}>
                        {city.emoji} {city.name}, {city.country}
                    </option>
                ))}
             </select>
             <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={20} />
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-2 px-1">
            Currently planning for: <span className="font-bold text-brand-cyan">{formData.city.name}</span>
        </p>
      </div>

      {/* Date Input */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm transition-shadow hover:shadow-md">
        <label className="block text-lg font-bold text-slate-900 mb-3">Date</label>
        <div className="relative">
          <input
            type="date"
            value={formData.date}
            onChange={(e) => handleChange('date', e.target.value)}
            className="w-full text-lg font-semibold text-slate-700 bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-brand-cyan focus:outline-none appearance-none"
          />
          <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={20} />
        </div>
      </div>

      {/* Time Input */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm transition-shadow hover:shadow-md">
        <label className="block text-lg font-bold text-slate-900 mb-3">Time</label>
        <div className="relative">
          <input
            type="time"
            value={formData.time}
            onChange={(e) => handleChange('time', e.target.value)}
            className="w-full text-lg font-semibold text-slate-700 bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-brand-cyan focus:outline-none"
          />
          <Clock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={20} />
        </div>
      </div>

      {/* Plans Text Area */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm transition-shadow hover:shadow-md">
        <label className="block text-lg font-bold text-slate-900 mb-3">Your Plans</label>
        <textarea
          value={formData.prompt}
          onChange={(e) => handleChange('prompt', e.target.value)}
          placeholder={placeholder}
          className="w-full h-32 text-lg text-slate-600 placeholder:text-slate-300 bg-slate-50 border-none rounded-xl p-4 resize-none focus:ring-2 focus:ring-brand-cyan focus:outline-none transition-all"
        />
        <div className="flex items-start gap-2 mt-3 text-xs text-slate-500 font-medium">
          <span className="text-yellow-500 mt-0.5">💡</span>
          <p>Tip: Be specific for better results, or leave blank for a surprise itinerary starting from the city center!</p>
        </div>
      </div>

      {/* Weather Aware Toggle Card */}
      <div 
        onClick={() => handleChange('isWeatherAware', !formData.isWeatherAware)}
        className={`
          relative overflow-hidden rounded-2xl p-5 cursor-pointer transition-all duration-300 border
          ${formData.isWeatherAware 
            ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white shadow-lg shadow-cyan-500/20' 
            : 'bg-white border-slate-200 text-slate-900 shadow-sm hover:shadow-md'
          }
        `}
      >
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-4">
            <CloudRain className={`${formData.isWeatherAware ? 'text-white' : 'text-slate-400'}`} size={28} />
            <div>
              <h3 className="text-lg font-bold leading-tight">Weather Aware</h3>
              <p className={`text-sm mt-1 ${formData.isWeatherAware ? 'text-cyan-50' : 'text-slate-500'}`}>
                Get weather-smart venue recommendations
              </p>
            </div>
          </div>
          <div className={`
            w-6 h-6 rounded-full border-2 flex items-center justify-center
            ${formData.isWeatherAware ? 'border-white' : 'border-slate-300'}
          `}>
            {formData.isWeatherAware && <div className="w-3 h-3 bg-white rounded-full" />}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        onClick={onSubmit}
        disabled={isLoading}
        className={`
          w-full py-4 rounded-2xl text-white font-bold text-lg shadow-xl shadow-cyan-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98]
          ${isLoading ? 'bg-slate-300 cursor-not-allowed' : 'bg-[#16BBE5] hover:bg-[#14AACE]'}
        `}
      >
         Create {formData.city.name} Plan
      </button>
    </div>
  );
};
