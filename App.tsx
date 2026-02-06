import React, { useState, useEffect } from 'react';
import { User, Vehicle, AppScreen } from './types';
import GarageSetup from './components/GarageSetup';
import DiagnosticScanner from './components/ChatInterface'; 
import MyCar from './components/MyCar';
import PartIdentifier from './components/PartIdentifier';
import SellCar from './components/SellCar';
import Account from './components/Account';
import SideMenu from './components/SideMenu';
import { Wrench, Menu } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>(null);
  
  const [screen, setScreen] = useState<AppScreen>(AppScreen.AUTH);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Derived state
  const activeVehicle = vehicles.find(v => v.id === activeVehicleId) || null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setUser({ id: '1', name: 'Demo User', email: 'demo@autofix.ai' });
    if (vehicles.length > 0) {
      setScreen(AppScreen.HOME);
    } else {
      setScreen(AppScreen.ONBOARDING);
    }
  };

  const handleAddVehicle = (v: Vehicle) => {
    setVehicles(prev => [...prev, v]);
    setActiveVehicleId(v.id);
    // LAND ON MY CAR PAGE AFTER ADDING
    setScreen(AppScreen.MY_CAR);
  };

  const handleUpdateVehicle = (updatedVehicle: Vehicle) => {
    setVehicles(prev => prev.map(v => v.id === updatedVehicle.id ? updatedVehicle : v));
  };

  const handleRemoveVehicle = (id: string) => {
    setVehicles(prev => {
      const remaining = prev.filter(v => v.id !== id);
      // If we removed the active vehicle, switch to another one or go to onboarding
      if (id === activeVehicleId) {
        if (remaining.length > 0) {
          setActiveVehicleId(remaining[0].id);
        } else {
          setActiveVehicleId(null);
          setScreen(AppScreen.ONBOARDING);
        }
      }
      return remaining;
    });
  };

  const handleSelectVehicle = (id: string) => {
    setActiveVehicleId(id);
    setScreen(AppScreen.MY_CAR);
  };

  const handleLogout = () => {
    setScreen(AppScreen.AUTH);
    setVehicles([]);
    setActiveVehicleId(null);
    setUser(null);
  };

  const renderScreen = () => {
    switch (screen) {
      case AppScreen.AUTH:
        return (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-fade-in bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-dark-bg to-dark-bg">
            <div className="w-20 h-20 bg-brand-600 rounded-2xl rotate-3 flex items-center justify-center mb-6 shadow-2xl shadow-brand-500/20">
              <Wrench className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">AutoFix AI</h1>
            <p className="text-slate-400 mb-10 max-w-xs">Your personal AI mechanic. Diagnose sounds, identify parts, and get repair guides instantly.</p>
            
            <button
              onClick={handleLogin}
              className="w-full max-w-xs bg-white text-slate-900 font-bold py-4 rounded-xl flex items-center justify-center gap-3 hover:bg-slate-100 transition-colors mb-4"
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
              Continue with Google
            </button>
             <button
              onClick={handleLogin}
              className="w-full max-w-xs bg-slate-800 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 hover:bg-slate-700 transition-colors border border-slate-700"
            >
              Log In with Email
            </button>
            <p className="text-xs text-slate-500 mt-8">By continuing, you agree to our Terms & Privacy Policy.</p>
          </div>
        );

      case AppScreen.ONBOARDING:
        return <GarageSetup onComplete={handleAddVehicle} />;

      case AppScreen.HOME:
        return activeVehicle ? <DiagnosticScanner vehicle={activeVehicle} /> : <GarageSetup onComplete={handleAddVehicle} />;

      case AppScreen.MY_CAR:
        return activeVehicle ? (
          <MyCar 
            vehicle={activeVehicle} 
            vehicles={vehicles}
            onSelectVehicle={handleSelectVehicle}
            onUpdateVehicle={handleUpdateVehicle} 
            onAddVehicle={handleAddVehicle} 
            onRemoveVehicle={handleRemoveVehicle}
          />
        ) : <GarageSetup onComplete={handleAddVehicle} />;

      case AppScreen.SELL_CAR:
        return activeVehicle ? (
          <SellCar vehicle={activeVehicle} />
        ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <p className="text-slate-400 mb-4">Please select or add a vehicle to sell.</p>
                <button onClick={() => setScreen(AppScreen.ONBOARDING)} className="bg-brand-600 text-white px-6 py-3 rounded-xl font-bold">Add Vehicle</button>
            </div>
        );

      case AppScreen.PART_IDENTIFIER:
        return <PartIdentifier />;
        
      case AppScreen.ACCOUNT:
        return <Account user={user} vehicle={activeVehicle} onLogout={handleLogout} />;
        
      default:
        return null;
    }
  };

  // Check if we should show the global header (Logged in & Setup complete)
  const showHeader = screen === AppScreen.HOME || screen === AppScreen.MY_CAR || screen === AppScreen.PART_IDENTIFIER || screen === AppScreen.SELL_CAR || screen === AppScreen.ACCOUNT;

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-dark-bg text-slate-100 flex flex-col shadow-2xl overflow-hidden relative">
      
      {/* Global Header */}
      {showHeader && (
        <header className="h-16 px-4 border-b border-slate-800 flex items-center justify-between bg-dark-bg z-30 sticky top-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="p-2 -ml-2 hover:bg-slate-800 rounded-full transition-colors text-slate-300"
            >
              <Menu className="w-6 h-6" />
            </button>
            <span className="font-bold text-white">AutoFix AI</span>
          </div>
          {activeVehicle && (
             <div className="text-right">
                <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Current Car</span>
                <span className="text-xs font-mono text-brand-500">{activeVehicle.make} {activeVehicle.model}</span>
             </div>
          )}
        </header>
      )}

      {/* Side Menu Drawer */}
      <SideMenu 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
        setScreen={setScreen}
        currentScreen={screen}
        vehicles={vehicles}
        activeVehicleId={activeVehicleId}
        onSelectVehicle={handleSelectVehicle}
        onLogout={handleLogout}
      />

      <main className="flex-1 overflow-hidden relative">
        {renderScreen()}
      </main>
    </div>
  );
};

export default App;