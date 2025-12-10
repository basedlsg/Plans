import React from 'react';
import { Memory } from '../types';
import { MapPin, Calendar } from 'lucide-react';

interface MemoriesGalleryProps {
  memories: Memory[];
  onGoPlan: () => void;
}

export const MemoriesGallery: React.FC<MemoriesGalleryProps> = ({ memories, onGoPlan }) => {
  if (memories.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">📸</span>
        </div>
        <h2 className="font-serif text-3xl font-bold text-slate-900 mb-3">No Memories Yet</h2>
        <p className="text-slate-500 mb-8 max-w-md mx-auto">
            Plan a trip and upload photos of the venues you visit to build your personal travel keepsake gallery.
        </p>
        <button 
            onClick={onGoPlan}
            className="bg-brand-cyan text-white font-bold py-3 px-8 rounded-full hover:bg-brand-cyan/90 transition-colors shadow-lg shadow-cyan-500/20"
        >
            Start Planning
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in pb-20">
       <div className="text-center mb-12">
          <h2 className="font-serif text-4xl font-bold text-slate-900">Your Travel Journal</h2>
          <p className="text-slate-500 mt-2">A collection of moments from your generated itineraries.</p>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {memories.map((memory) => (
             <div key={memory.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden group hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="h-64 overflow-hidden relative">
                    <img 
                        src={memory.imageUrl} 
                        alt={memory.venueName} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                    <div className="absolute bottom-4 left-4 text-white">
                        <h3 className="font-bold text-lg">{memory.venueName}</h3>
                        <div className="flex items-center gap-1 text-sm text-slate-200">
                            <MapPin size={12} /> {memory.area}
                        </div>
                    </div>
                </div>
                <div className="p-4 flex justify-between items-center bg-slate-50/50">
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-medium uppercase tracking-wider">
                        <Calendar size={12} /> {memory.date}
                    </div>
                </div>
             </div>
          ))}
       </div>
       
       <div className="mt-12 text-center">
          <button 
            onClick={onGoPlan}
            className="text-brand-cyan font-bold hover:underline decoration-2 underline-offset-4"
          >
            + Plan another day
          </button>
       </div>
    </div>
  );
};