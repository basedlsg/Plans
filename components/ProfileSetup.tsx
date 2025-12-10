
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { User, Sparkles, ArrowRight, X } from 'lucide-react';

interface ProfileSetupProps {
  onComplete: (profile: UserProfile) => void;
  existingUsers: UserProfile[];
  onSelectUser: (user: UserProfile) => void;
  onCancel: () => void;
}

const AVATAR_OPTIONS = ['🦊', '🐼', '🦁', '🐯', '🐸', '🦄', '🐙', '👩‍🚀', '🕵️‍♀️', '👨‍🎨', '🧘', '🏄'];

export const ProfileSetup: React.FC<ProfileSetupProps> = ({ onComplete, existingUsers, onSelectUser, onCancel }) => {
  const [mode, setMode] = useState<'select' | 'create'>(existingUsers.length > 0 ? 'select' : 'create');
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newProfile: UserProfile = {
      id: Date.now().toString(),
      name,
      bio,
      avatar: selectedAvatar,
      joinedDate: new Date().toISOString().split('T')[0]
    };

    onComplete(newProfile);
  };

  if (mode === 'select') {
    return (
      <div className="w-full max-w-md mx-auto bg-white rounded-3xl p-8 shadow-2xl relative animate-fade-in">
        <button 
            onClick={onCancel}
            className="absolute top-4 right-4 p-2 text-slate-300 hover:text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
        >
            <X size={20} />
        </button>

        <div className="text-center">
          <h2 className="font-serif text-3xl font-bold text-slate-900 mb-6">Welcome Back</h2>
          
          <div className="grid gap-3 mb-8 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
            {existingUsers.map(user => (
              <button
                key={user.id}
                onClick={() => onSelectUser(user)}
                className="flex items-center gap-4 p-3 bg-slate-50 border border-slate-100 rounded-xl hover:shadow-md hover:border-brand-cyan/30 transition-all group text-left"
              >
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform">
                  {user.avatar}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-900 text-base truncate">{user.name}</h3>
                </div>
                <ArrowRight className="text-slate-300 group-hover:text-brand-cyan" size={18} />
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <button 
                onClick={() => setMode('create')}
                className="w-full py-3 border-2 border-slate-100 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors"
            >
                + Create New Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-3xl p-8 shadow-2xl relative animate-fade-in">
       <button 
            onClick={onCancel}
            className="absolute top-4 right-4 p-2 text-slate-300 hover:text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
        >
            <X size={20} />
        </button>

      <div className="text-center mb-6">
        <div className="w-14 h-14 bg-brand-cyan/10 text-brand-cyan rounded-2xl flex items-center justify-center mx-auto mb-3">
          <User size={28} />
        </div>
        <h2 className="font-serif text-2xl font-bold text-slate-900">Create Profile</h2>
        <p className="text-slate-500 text-sm mt-1">Save your itineraries & memories</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Choose Avatar</label>
          <div className="flex flex-wrap gap-2 justify-center bg-slate-50 p-3 rounded-2xl border border-slate-100">
            {AVATAR_OPTIONS.map(emoji => (
              <button
                key={emoji}
                type="button"
                onClick={() => setSelectedAvatar(emoji)}
                className={`
                  w-9 h-9 flex items-center justify-center rounded-full text-lg transition-all
                  ${selectedAvatar === emoji 
                    ? 'bg-white shadow-md scale-110 ring-2 ring-brand-cyan' 
                    : 'hover:bg-slate-200 opacity-60 hover:opacity-100'}
                `}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. London Explorer"
            className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-brand-cyan focus:outline-none font-medium text-slate-900"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Bio (Optional)</label>
          <input
            type="text"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="e.g. Coffee lover"
            className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-brand-cyan focus:outline-none font-medium text-slate-900"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20"
          >
            <Sparkles size={16} className="text-yellow-400" /> Create & Sign In
          </button>
        </div>
        
        {existingUsers.length > 0 && (
             <button 
                type="button"
                onClick={() => setMode('select')}
                className="w-full text-center text-xs text-slate-400 hover:text-slate-600 font-bold uppercase tracking-wider"
             >
                Switch User
             </button>
        )}
      </form>
    </div>
  );
};
