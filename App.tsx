
import React, { useState, useEffect } from 'react';
import { PlannerInput } from './components/PlannerInput';
import { ItineraryDisplay } from './components/ItineraryDisplay';
import { MemoriesGallery } from './components/MemoriesGallery';
import { ProfileSetup } from './components/ProfileSetup';
import { UserProfileView } from './components/UserProfileView';
import { PlannerFormData, ItineraryResult, Memory, UserProfile } from './types';
import { generateItinerary } from './services/geminiService';
import { SUPPORTED_CITIES } from './constants';
import { Compass, Image as ImageIcon, User as UserIcon, LogIn, Map as MapIcon, Globe, Plane } from 'lucide-react';

const App: React.FC = () => {
  // User State
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showAuth, setShowAuth] = useState(false);

  // App Data State
  const [formData, setFormData] = useState<PlannerFormData>({
    city: SUPPORTED_CITIES[0], // Default to London
    date: new Date().toISOString().split('T')[0], 
    time: '09:00',
    prompt: '',
    isWeatherAware: true
  });

  const [activeTab, setActiveTab] = useState<'plan' | 'memories' | 'profile'>('plan');
  const [itinerary, setItinerary] = useState<ItineraryResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExtending, setIsExtending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Memories State
  const [memories, setMemories] = useState<Memory[]>([]);

  // Load initial data
  useEffect(() => {
    try {
      const savedUsers = localStorage.getItem('london_planner_users');
      if (savedUsers) setUsers(JSON.parse(savedUsers));

      const savedMemories = localStorage.getItem('london_planner_memories');
      if (savedMemories) setMemories(JSON.parse(savedMemories));

      const lastUserId = localStorage.getItem('london_planner_active_user');
      if (lastUserId && savedUsers) {
        const parsedUsers = JSON.parse(savedUsers) as UserProfile[];
        const foundUser = parsedUsers.find(u => u.id === lastUserId);
        if (foundUser) setCurrentUser(foundUser);
      }
    } catch (e) {
      console.error("Failed to load local storage data", e);
    }
  }, []);

  const handleCreateUser = (newUser: UserProfile) => {
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('london_planner_users', JSON.stringify(updatedUsers));
    handleSelectUser(newUser);
  };

  const handleSelectUser = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('london_planner_active_user', user.id);
    setShowAuth(false);
    setActiveTab('plan');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('london_planner_active_user');
    setActiveTab('plan');
    setItinerary(null);
  };

  const saveMemory = (venueName: string, area: string, imageUrl: string) => {
    if (!currentUser) {
        setShowAuth(true);
        return;
    }

    const newMemory: Memory = {
        id: Date.now().toString(),
        userId: currentUser.id,
        venueName,
        area,
        imageUrl,
        date: formData.date,
        note: ''
    };
    
    const updated = [newMemory, ...memories];
    setMemories(updated);
    localStorage.setItem('london_planner_memories', JSON.stringify(updated));
  };

  // Handle Tab Switching with Auth Guard
  const handleTabChange = (tab: 'plan' | 'memories' | 'profile') => {
      if ((tab === 'memories' || tab === 'profile') && !currentUser) {
          setShowAuth(true);
          return;
      }
      setActiveTab(tab);
  };

  // Basic submission
  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await generateItinerary(formData, false);
      setItinerary(result);
    } catch (err) {
      setError("Failed to generate itinerary. Please check your API key and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Extend the current plan
  const handleExtend = async () => {
    if (!itinerary) return;
    setIsExtending(true);
    setError(null);
    
    try {
      const result = await generateItinerary(formData, true);
      setItinerary(result);
    } catch (err) {
      setError("Failed to extend the itinerary. Please try again.");
    } finally {
      setIsExtending(false);
    }
  };

  const handleReset = () => {
    setItinerary(null);
    setError(null);
  };

  // Filter memories for current user
  const userMemories = currentUser ? memories.filter(m => m.userId === currentUser.id) : [];

  return (
    <div className="min-h-screen bg-white py-8 px-4 sm:px-6 lg:px-8 font-sans selection:bg-brand-cyan/20 relative overflow-hidden">
      
      {/* Loading Screen Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-brand-cyan z-50 flex flex-col items-center justify-center text-white p-8 animate-fade-in">
           {/* Moving Vector Art (Animated Icons) */}
           <div className="relative w-32 h-32 mb-12">
               <div className="absolute top-0 left-0 animate-bounce delay-100">
                  <Plane size={32} className="opacity-80" />
               </div>
               <div className="absolute top-8 right-4 animate-pulse">
                  <Globe size={48} className="opacity-90" />
               </div>
               <div className="absolute bottom-0 left-8 animate-spin-slow">
                  <Compass size={40} className="opacity-80" />
               </div>
               <div className="absolute bottom-4 right-0 animate-bounce delay-700">
                  <MapIcon size={32} className="opacity-80" />
               </div>
           </div>

           <h2 className="text-4xl font-serif font-bold mb-4 animate-pulse">Planning {formData.city.name}...</h2>
           
           <div className="max-w-md text-center bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="text-xs font-bold uppercase tracking-widest opacity-70 mb-2">Did you know?</div>
              <p className="text-lg font-medium leading-relaxed">
                "{formData.city.fact}"
              </p>
           </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Top Navigation Bar */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-6 mb-10 border-b border-slate-100 pb-6">
           <div className="flex items-center gap-2 cursor-pointer" onClick={() => { handleTabChange('plan'); handleReset(); }}>
              <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-serif font-bold text-xl shadow-lg shadow-slate-900/20">P</div>
              <span className="font-bold text-slate-900 tracking-tight text-xl">Plan</span>
           </div>
           
           <div className="flex items-center gap-4">
             <nav className="flex bg-white rounded-full p-1.5 shadow-sm border border-slate-100">
                <button 
                  onClick={() => handleTabChange('plan')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all
                      ${activeTab === 'plan' ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <Compass size={16} /> Plan
                </button>
                <button 
                  onClick={() => handleTabChange('memories')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all
                      ${activeTab === 'memories' ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <ImageIcon size={16} /> Memories
                </button>
             </nav>

             {/* User Profile Button */}
             {currentUser ? (
                 <button 
                    onClick={() => handleTabChange('profile')}
                    className={`flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full border transition-all
                    ${activeTab === 'profile' ? 'bg-white border-brand-cyan ring-2 ring-brand-cyan/10' : 'bg-white border-slate-200 hover:bg-slate-50'}
                    `}
                >
                    <div className="w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center text-sm">
                    {currentUser.avatar}
                    </div>
                    <span className="text-sm font-bold text-slate-700 hidden sm:block">{currentUser.name}</span>
                </button>
             ) : (
                 <button 
                    onClick={() => setShowAuth(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-full text-sm font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
                 >
                    <LogIn size={14} /> Sign In
                 </button>
             )}
           </div>
        </header>

        <main>
          {/* Auth Modal Overlay */}
          {showAuth && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                  <div className="w-full max-w-md">
                      <ProfileSetup 
                        onComplete={handleCreateUser} 
                        existingUsers={users}
                        onSelectUser={handleSelectUser}
                        onCancel={() => setShowAuth(false)}
                      />
                  </div>
              </div>
          )}

          {activeTab === 'profile' && currentUser && (
             <UserProfileView 
                user={currentUser} 
                memories={userMemories} 
                onLogout={handleLogout} 
             />
          )}
          
          {activeTab === 'memories' && currentUser && (
              <MemoriesGallery memories={userMemories} onGoPlan={() => setActiveTab('plan')} />
          )}

          {activeTab === 'plan' && (
            <>
                {error && (
                    <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-3 animate-fade-in">
                    <span className="text-xl">⚠️</span>
                    <p>{error}</p>
                    </div>
                )}

                {itinerary ? (
                    <ItineraryDisplay 
                    result={itinerary} 
                    onReset={handleReset} 
                    onExtend={handleExtend}
                    date={formData.date}
                    city={formData.city}
                    isExtending={isExtending}
                    onSaveMemory={saveMemory}
                    savedMemories={userMemories}
                    isAuthenticated={!!currentUser}
                    onRequireAuth={() => setShowAuth(true)}
                    />
                ) : (
                    <PlannerInput 
                    formData={formData} 
                    setFormData={setFormData} 
                    onSubmit={handleSubmit}
                    isLoading={isLoading}
                    />
                )}
            </>
          )}
        </main>

        <footer className="mt-20 text-center text-slate-400 text-sm pb-8 relative z-10">
          <p>© {new Date().getFullYear()} Day Planner. AI-Generated Itineraries.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
