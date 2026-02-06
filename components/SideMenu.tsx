import React, { useState } from 'react';
import { Vehicle, AppScreen } from '../types';
import { X, Activity, Car, LogOut, ChevronRight, ScanLine, UserCircle, CheckCircle2, ChevronDown, DollarSign, Plus } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  setScreen: (screen: AppScreen) => void;
  currentScreen: AppScreen;
  vehicles: Vehicle[];
  activeVehicleId: string | null;
  onSelectVehicle: (id: string) => void;
  onLogout: () => void;
}

const SideMenu: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  setScreen, 
  currentScreen, 
  vehicles, 
  activeVehicleId, 
  onSelectVehicle, 
  onLogout 
}) => {
  const [isGarageOpen, setIsGarageOpen] = useState(false);
  
  const menuItems = [
    { id: AppScreen.HOME, label: 'Diagnostic Scanner', icon: Activity },
    { id: AppScreen.PART_IDENTIFIER, label: 'Part Identifier', icon: ScanLine },
    { id: AppScreen.MY_CAR, label: 'My Car', icon: Car },
    { id: AppScreen.SELL_CAR, label: 'Sell My Car', icon: DollarSign },
    { id: AppScreen.ACCOUNT, label: 'Account', icon: UserCircle },
  ];

  const handleNav = (screen: AppScreen) => {
    setScreen(screen);
    onClose();
  };

  const handleAddCar = () => {
    setScreen(AppScreen.ONBOARDING);
    onClose();
  }

  const activeVehicle = vehicles.find(v => v.id === activeVehicleId);

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div 
        className={`fixed top-0 left-0 h-full w-[80%] max-w-xs bg-dark-bg border-r border-slate-800 z-50 transform transition-transform duration-300 ease-in-out shadow-2xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
            <h2 className="text-xl font-bold text-white">Menu</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {/* Garage Section - Dropdown Style */}
            {vehicles.length > 0 && (
              <div className="p-4 border-b border-slate-800">
                <div className="flex items-center justify-between mb-2 px-1">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Garage</h3>
                </div>
                
                <div className="flex flex-col gap-2">
                   {/* Toggle Button */}
                   <button
                      onClick={() => setIsGarageOpen(!isGarageOpen)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all group ${
                          isGarageOpen ? 'bg-slate-800 border-slate-700' : 'bg-slate-800/50 border-transparent hover:bg-slate-800'
                      }`}
                   >
                      <div className="w-8 h-8 rounded-full flex items-center justify-center bg-brand-600 text-white shadow-lg shadow-brand-900/20">
                          <Car className="w-4 h-4" />
                      </div>
                      <div className="text-left flex-1 min-w-0">
                          {activeVehicle ? (
                              <>
                                   <p className="text-sm font-bold truncate text-white">{activeVehicle.make} {activeVehicle.model}</p>
                                   <p className="text-xs text-slate-400 truncate">{activeVehicle.year}</p>
                              </>
                          ) : (
                               <span className="text-sm font-bold text-slate-400">Select Vehicle</span>
                          )}
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isGarageOpen ? 'rotate-180' : ''}`} />
                   </button>

                   {/* Dropdown List */}
                   <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isGarageOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'}`}>
                       <div className="space-y-1 pl-2 border-l-2 border-slate-800 ml-4 mt-1">
                           {vehicles.map(v => {
                               const isActive = v.id === activeVehicleId;
                               return (
                                  <button
                                      key={v.id}
                                      onClick={() => {
                                          onSelectVehicle(v.id);
                                          setIsGarageOpen(false);
                                      }}
                                      className={`w-full flex items-center justify-between p-2 pl-3 rounded-r-lg text-left transition-colors ${
                                          isActive ? 'bg-brand-900/10 text-brand-400 font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                                      }`}
                                  >
                                      <span className="text-sm truncate">{v.year} {v.make} {v.model}</span>
                                      {isActive && <CheckCircle2 className="w-3 h-3 text-brand-500" />}
                                  </button>
                               )
                           })}
                           <button 
                                onClick={handleAddCar}
                                className="w-full flex items-center gap-2 p-2 pl-3 mt-2 text-brand-400 hover:text-brand-300 font-medium text-sm transition-colors"
                           >
                               <Plus className="w-4 h-4" /> Add New Car
                           </button>
                       </div>
                   </div>
                </div>
              </div>
            )}

            {/* Nav Items */}
            <nav className="p-4 space-y-2">
              <h3 className="px-2 mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Tools</h3>
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all ${
                    currentScreen === item.id 
                      ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20' 
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${currentScreen === item.id ? 'text-white' : 'text-slate-500'}`} />
                  <span className="font-medium">{item.label}</span>
                  {currentScreen === item.id && <ChevronRight className="w-4 h-4 ml-auto opacity-50" />}
                </button>
              ))}
            </nav>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/20">
             <button
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="w-full flex items-center gap-3 p-4 text-slate-400 hover:text-red-400 hover:bg-red-950/20 rounded-xl transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Sign Out</span>
              </button>
             <p className="text-xs text-center text-slate-700 mt-4 pb-2">AutoFix AI v1.0.0</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default SideMenu;