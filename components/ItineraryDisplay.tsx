
import React, { useState, useRef } from 'react';
import { ItineraryResult, Venue, Memory, CityConfig } from '../types';
import { MapPin, Star, ArrowRight, Cloud, Navigation, Calendar, Sparkles, Camera, FileDown, Footprints, Bus, Car, Plus, ExternalLink } from 'lucide-react';
import { GOOGLE_API_KEY } from '../constants';

interface ItineraryDisplayProps {
  result: ItineraryResult;
  onReset: () => void;
  onExtend: () => void;
  date: string;
  city: CityConfig;
  isExtending: boolean;
  onSaveMemory: (venueName: string, area: string, imageUrl: string) => void;
  savedMemories: Memory[];
  isAuthenticated: boolean;
  onRequireAuth: () => void;
}

export const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ 
  result, onReset, onExtend, date, city, isExtending, onSaveMemory, savedMemories, isAuthenticated, onRequireAuth
}) => {
  // Allow users to swap alternatives locally without re-fetching
  const [selectedVenues, setSelectedVenues] = useState<{ [key: string]: Venue }>({});
  const itineraryRef = useRef<HTMLDivElement>(null);

  const handleSwap = (itemId: string, newVenue: Venue) => {
    setSelectedVenues(prev => ({ ...prev, [itemId]: newVenue }));
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>, venue: Venue) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onSaveMemory(venue.name, venue.area, base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraClick = (e: React.MouseEvent) => {
      if (!isAuthenticated) {
          e.preventDefault();
          onRequireAuth();
      }
  };

  const downloadICS = () => {
    let icsContent = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Day Planner//EN\n";
    
    result.items.forEach((item) => {
      const activeVenue = selectedVenues[item.id] || item.venue;
      
      const timeMatch = item.time.match(/(\d+):(\d+)/);
      if (!timeMatch) return;
      
      let hours = parseInt(timeMatch[1]);
      const minutes = parseInt(timeMatch[2]);
      
      if (item.time.toUpperCase().includes('PM') && hours < 12) hours += 12;
      
      const start = new Date(date);
      start.setHours(hours, minutes, 0);
      
      const end = new Date(start);
      end.setHours(start.getHours() + 1);
      
      const formatDate = (d: Date) => {
        return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      };
      
      icsContent += "BEGIN:VEVENT\n";
      icsContent += `SUMMARY:${activeVenue.name}\n`;
      icsContent += `DTSTART:${formatDate(start)}\n`;
      icsContent += `DTEND:${formatDate(end)}\n`;
      icsContent += `DESCRIPTION:${activeVenue.description} (${activeVenue.type})\n`;
      icsContent += `LOCATION:${activeVenue.address || activeVenue.name}, ${city.name}\n`;
      icsContent += "END:VEVENT\n";
    });
    
    icsContent += "END:VCALENDAR";
    
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${city.name.toLowerCase()}-day-plan.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = async () => {
    // @ts-ignore
    if (!window.jspdf || !window.html2canvas) {
      alert("PDF generation libraries are loading. Please try again in a moment.");
      return;
    }
    
    if (itineraryRef.current) {
      const element = itineraryRef.current;
      // @ts-ignore
      const canvas = await window.html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      
      // @ts-ignore
      const pdf = new window.jspdf.jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${result.title.replace(/\s+/g, '_')}_Itinerary.pdf`);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in pb-32 relative z-10" ref={itineraryRef}>
      
      {/* Receipt Style Header */}
      <div className="mb-20 text-center relative">
        <div className="bg-white p-8 pt-12 shadow-2xl relative mx-auto max-w-sm border-t-4 border-slate-900 rotate-1 hover:rotate-0 transition-transform duration-500">
            
            <div className="flex flex-col items-center space-y-5 font-mono">
                <div className="w-16 h-16 rounded-full border-2 border-slate-900 flex items-center justify-center text-4xl font-serif font-bold mb-2 text-slate-900 bg-white">
                    {city.name.charAt(0)}
                </div>
                <div className="text-center space-y-2 border-b-2 border-slate-900 w-full pb-6">
                    <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900">{result.title}</h2>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{date} • {city.name.toUpperCase()}</p>
                </div>
                
                <p className="text-sm text-slate-600 leading-relaxed font-serif italic text-center py-2 px-2">
                    "{result.summary}"
                </p>
                
                <div className="w-full pt-4 border-t border-dashed border-slate-300 flex justify-between text-xs font-bold uppercase text-slate-400">
                    <span>Sequence</span>
                    <span>{result.items.length} Stops</span>
                </div>
            </div>

            {/* Zig Zag Bottom */}
            <div className="absolute left-0 bottom-[-10px] w-full h-[10px] bg-repeat-x bg-[length:20px_10px] [background-image:linear-gradient(45deg,transparent_33.333%,#fff_33.333%,#fff_66.667%,transparent_66.667%),linear-gradient(-45deg,transparent_33.333%,#fff_33.333%,#fff_66.667%,transparent_66.667%)] [background-size:20px_20px] [background-position:0_0]"></div>
        </div>

        <div className="flex justify-center gap-3 mt-10 no-print">
             <button 
              onClick={downloadICS}
              className="flex items-center gap-2 text-xs font-bold text-slate-600 transition-colors border border-slate-200 rounded-full px-5 py-2.5 hover:bg-slate-50 bg-white"
            >
              <Calendar size={14} /> Add to Calendar
            </button>
            <button 
              onClick={exportPDF}
              className="flex items-center gap-2 text-xs font-bold text-brand-cyan transition-colors border border-brand-cyan/20 rounded-full px-5 py-2.5 hover:bg-brand-cyan/5 bg-white"
            >
              <FileDown size={14} /> Save PDF
            </button>
        </div>
      </div>

      <div className="relative ml-0 md:ml-4 space-y-0">
        {result.items.map((item, index) => {
          const activeVenue = selectedVenues[item.id] || item.venue;
          const userMemory = savedMemories.find(m => m.venueName === activeVenue.name);

          // Determine connection line style
          let lineStyle = "border-l-2 border-slate-200";
          if (index < result.items.length - 1) {
              if (item.travelMethod === 'TRANSIT') lineStyle = "border-l-[2px] border-brand-cyan";
              else if (item.travelMethod === 'DRIVE') lineStyle = "border-l-[2px] border-dashed border-slate-400";
              else if (item.travelMethod === 'WALK') lineStyle = "border-l-[2px] border-dotted border-slate-300";
          }

          return (
            <div key={item.id} className="relative pb-16 last:pb-0 group">
              
              {/* The Vertical Timeline Line */}
              {index !== result.items.length - 1 && (
                <div className={`absolute left-[0px] top-6 bottom-0 ${lineStyle} transition-all z-0 ml-[3px]`} />
              )}

              {/* Time Marker */}
              <div className="absolute -left-[5.5rem] top-6 w-16 text-right">
                <div className="font-serif font-black text-xl text-slate-900 leading-none">
                  {item.time.split(' ')[0]}
                </div>
                <div className="text-[9px] font-bold uppercase text-slate-400 tracking-widest mt-1">
                  {item.time.split(' ')[1]}
                </div>
              </div>

              {/* Timeline Dot */}
              <div className={`
                 absolute left-[-2px] top-7 w-3.5 h-3.5 rounded-full border-[3px] bg-white z-10 transition-colors
                 ${index === 0 ? 'border-brand-cyan' : 'border-slate-800 group-hover:border-brand-cyan'}
              `}></div>

              {/* Content Card */}
              <div className="ml-8 relative bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all">
                
                {/* Meta Header */}
                <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-brand-cyan px-2 py-0.5 bg-brand-cyan/5 rounded">
                            {activeVenue.area}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border border-slate-100 px-2 py-0.5 rounded">
                            {activeVenue.type}
                        </span>
                    </div>
                    
                    {activeVenue.rating && (
                         <span className="flex items-center gap-1 text-[11px] font-bold text-slate-900 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
                            <Star size={10} className="fill-slate-900" /> {activeVenue.rating}
                        </span>
                    )}
                </div>

                {/* Main Title */}
                <h3 className="font-serif text-3xl font-black text-slate-900 leading-tight mb-2">
                    {activeVenue.name}
                </h3>

                {/* Address Row (New) */}
                {activeVenue.address && (
                    <div className="flex items-start gap-2 mb-5 text-xs font-medium text-slate-500 max-w-md">
                        <MapPin size={12} className="shrink-0 text-brand-cyan mt-0.5" />
                        <span className="">{activeVenue.address}</span>
                    </div>
                )}

                {/* Description */}
                <p className="text-slate-600 font-serif leading-relaxed mb-6 text-[15px]">
                    {activeVenue.description}
                </p>

                {/* Actions Bar */}
                <div className="flex items-center justify-between pt-5 border-t border-slate-50">
                    
                    {/* Camera Action */}
                     <label 
                        className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-700 transition-colors cursor-pointer group/btn"
                        onClick={handleCameraClick}
                     >
                        {userMemory ? <Sparkles size={14} className="text-yellow-400 fill-yellow-400" /> : <Camera size={14} />}
                        <span className="group-hover/btn:underline decoration-brand-cyan underline-offset-4">{userMemory ? 'Memory Saved' : 'Add Photo'}</span>
                        <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={(e) => handlePhotoUpload(e, activeVenue)}
                            disabled={!isAuthenticated}
                        />
                    </label>

                    {/* Weather Note */}
                    {item.weatherNote && (
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-sky-500 uppercase tracking-wide">
                            <Cloud size={12} />
                            {item.weatherNote}
                        </div>
                    )}
                </div>
                
                {/* User Uploaded Memory Preview (If exists) */}
                {userMemory && (
                    <div className="mt-5 relative w-full h-48 rounded-lg overflow-hidden border border-slate-100 shadow-sm">
                        <img src={userMemory.imageUrl} alt="Memory" className="w-full h-full object-cover" />
                        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/60 to-transparent p-3">
                             <span className="text-white text-xs font-bold">{userMemory.date}</span>
                        </div>
                    </div>
                )}

                {/* Alternatives Chips */}
                {item.alternatives.length > 0 && (
                    <div className="mt-6 flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase text-slate-300 tracking-wider mr-1">Alternates:</span>
                        {item.alternatives.map((alt, i) => (
                        <button 
                            key={i}
                            onClick={() => handleSwap(item.id, alt)}
                            className={`
                                text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all
                                ${activeVenue.name === alt.name 
                                    ? 'bg-slate-800 text-white border-slate-800' 
                                    : 'text-slate-500 border-slate-100 hover:border-slate-300 bg-white'}
                            `}
                        >
                            {alt.name}
                        </button>
                        ))}
                    </div>
                )}

              </div>
              
              {/* Travel Time Connector Text */}
              {item.travelTimeNext && (
                <div className="ml-8 mt-6 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-white py-1 pr-2 w-fit rounded-full pl-2">
                    {item.travelMethod === 'WALK' && <Footprints size={12} />}
                    {item.travelMethod === 'TRANSIT' && <Bus size={12} />}
                    {item.travelMethod === 'DRIVE' && <Car size={12} />}
                    {!item.travelMethod && <Navigation size={12} />}
                    <span>{item.travelTimeNext}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      <div className="mt-20 text-center space-y-4 no-print">
         {isExtending ? (
            <div className="animate-pulse flex flex-col items-center text-brand-cyan">
                <Sparkles size={32} className="mb-2" />
                <span className="font-bold">Planning the rest of your day...</span>
            </div>
         ) : (
            <>
                 <button 
                    onClick={onExtend}
                    className="inline-flex items-center gap-2 bg-white text-brand-cyan border-2 border-brand-cyan/20 px-8 py-4 rounded-full font-bold text-lg hover:bg-brand-cyan/5 hover:scale-105 transition-all shadow-lg shadow-cyan-500/10"
                 >
                    <Sparkles size={20} /> Complete the Day
                 </button>
                 
                 <div className="block">
                    <button 
                        onClick={onReset}
                        className="text-slate-400 text-sm hover:text-slate-600 font-medium"
                    >
                        Start Over
                    </button>
                 </div>
            </>
         )}
      </div>
    </div>
  );
};
