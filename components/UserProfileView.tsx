
import React from 'react';
import { UserProfile, Memory } from '../types';
import { LogOut, MapPin, Calendar, Image as ImageIcon } from 'lucide-react';

interface UserProfileViewProps {
  user: UserProfile;
  memories: Memory[];
  onLogout: () => void;
}

export const UserProfileView: React.FC<UserProfileViewProps> = ({ user, memories, onLogout }) => {
  const uniqueAreas = new Set(memories.map(m => m.area)).size;
  
  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Profile Card */}
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/50 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-brand-cyan to-blue-500 opacity-10" />
        
        <div className="relative">
          <div className="w-24 h-24 bg-white rounded-full shadow-lg mx-auto mb-4 flex items-center justify-center text-5xl border-4 border-white">
            {user.avatar}
          </div>
          
          <h2 className="font-serif text-3xl font-bold text-slate-900 mb-2">{user.name}</h2>
          <p className="text-slate-500 mb-6 font-medium">{user.bio || "Urban Explorer"}</p>
          
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 mb-8">
             <Calendar size={12} /> Joined {user.joinedDate}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-8">
            <div className="text-center">
              <div className="text-3xl font-black text-slate-900 mb-1">{memories.length}</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Memories</div>
            </div>
            <div className="text-center border-l border-slate-100">
              <div className="text-3xl font-black text-slate-900 mb-1">{uniqueAreas}</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Areas</div>
            </div>
            <div className="text-center border-l border-slate-100">
              <div className="text-3xl font-black text-slate-900 mb-1">London</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">City</div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 text-center">
        <button 
          onClick={onLogout}
          className="inline-flex items-center gap-2 text-red-500 font-bold text-sm bg-red-50 px-5 py-2.5 rounded-full hover:bg-red-100 transition-colors"
        >
          <LogOut size={16} /> Switch Profile
        </button>
      </div>
    </div>
  );
};
