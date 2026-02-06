import React, { useEffect, useState } from 'react';
import { Vehicle, RepairShopResult } from '../types';
import { generateCarImage, getLocalMechanics, getMaintenanceSchedule } from '../services/geminiService';
import GarageSetup from './GarageSetup';
import { Calendar, Hash, Loader2, Gauge, Car as CarIcon, Layers, Wrench, AlertTriangle, Droplet, RotateCcw, Plus, Trash2, MapPin, Star, Phone, Clock, CheckCircle, ChevronDown, Check } from 'lucide-react';

interface Props {
  vehicle: Vehicle;
  vehicles: Vehicle[];
  onSelectVehicle: (id: string) => void;
  onUpdateVehicle: (vehicle: Vehicle) => void;
  onAddVehicle: (vehicle: Vehicle) => void;
  onRemoveVehicle: (id: string) => void;
}

const MyCar: React.FC<Props> = ({ vehicle, vehicles, onSelectVehicle, onUpdateVehicle, onAddVehicle, onRemoveVehicle }) => {
  const [loadingImage, setLoadingImage] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
  const [isAddingCar, setIsAddingCar] = useState(false);
  const [shops, setShops] = useState<RepairShopResult[]>([]);
  const [loadingShops, setLoadingShops] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isVehicleMenuOpen, setIsVehicleMenuOpen] = useState(false);
  
  const [recommendedMaintenance, setRecommendedMaintenance] = useState<any[]>([]);
  const [loadingMaintenance, setLoadingMaintenance] = useState(false);

  useEffect(() => {
    // Generate image if not present
    const fetchImage = async () => {
      if (!vehicle.imageUrl && !isAddingCar) {
        setLoadingImage(true);
        try {
          const imageUrl = await generateCarImage(vehicle);
          onUpdateVehicle({ ...vehicle, imageUrl });
        } catch (error) {
          console.error("Failed to generate car image", error);
        } finally {
          setLoadingImage(false);
        }
      }
    };

    fetchImage();
  }, [vehicle, isAddingCar]);

  useEffect(() => {
      // Fetch shops
      const fetchShops = async () => {
          if (vehicle.zipCode) {
              setLoadingShops(true);
              try {
                  const results = await getLocalMechanics(vehicle.zipCode);
                  setShops(results);
              } catch (e) {
                  console.error(e);
              } finally {
                  setLoadingShops(false);
              }
          }
      };
      
      const fetchMaintenance = async () => {
          setLoadingMaintenance(true);
          try {
              const schedule = await getMaintenanceSchedule(vehicle);
              setRecommendedMaintenance(schedule);
          } catch(e) {
              console.error(e);
          } finally {
              setLoadingMaintenance(false);
          }
      }

      fetchShops();
      fetchMaintenance();
  }, [vehicle.zipCode, vehicle.mileage]);

  if (isAddingCar) {
    return (
      <GarageSetup 
        onComplete={(v) => {
          onAddVehicle(v);
          setIsAddingCar(false);
        }} 
        onCancel={() => setIsAddingCar(false)}
      />
    );
  }

  const ServiceItem = ({ title, date, miles, status, type }: any) => (
    <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4 flex gap-4 hover:border-brand-500/30 transition-colors">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
            status === 'completed' ? 'bg-green-900/20 text-green-500' : 
            status === 'overdue' ? 'bg-red-900/20 text-red-500' : 'bg-brand-900/20 text-brand-500'
        }`}>
            {type === 'oil' ? <Droplet className="w-5 h-5" /> :
             type === 'tires' ? <RotateCcw className="w-5 h-5" /> :
             type === 'check' ? <CheckCircle className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
        </div>
        <div className="flex-1">
            <div className="flex justify-between items-start">
                <h4 className="font-bold text-white text-sm">{title}</h4>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    status === 'completed' ? 'bg-green-500/10 text-green-400' :
                    status === 'overdue' ? 'bg-red-500/10 text-red-400' : 'bg-brand-500/10 text-brand-400'
                }`}>{status.toUpperCase()}</span>
            </div>
            <p className="text-slate-400 text-xs mt-1">{date}</p>
            <p className="text-slate-500 text-xs mt-0.5">{miles}</p>
        </div>
    </div>
  );

  if (showDeleteConfirm) {
      return (
          <div className="h-full flex flex-col items-center justify-center p-8 bg-dark-bg text-center">
              <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center mb-6">
                  <Trash2 className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Remove Vehicle?</h2>
              <p className="text-slate-400 mb-8">Are you sure you want to remove the <span className="text-white">{vehicle.year} {vehicle.make} {vehicle.model}</span> from your garage? This action cannot be undone.</p>
              
              <div className="flex gap-4 w-full">
                  <button 
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 py-3 bg-slate-800 text-white rounded-xl font-bold"
                  >
                      Cancel
                  </button>
                  <button 
                    onClick={() => onRemoveVehicle(vehicle.id)}
                    className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-500"
                  >
                      Remove
                  </button>
              </div>
          </div>
      )
  }

  return (
    <div className="p-4 space-y-6 animate-fade-in pb-24 overflow-y-auto h-full no-scrollbar relative">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">My Garage</h1>
        <button 
          onClick={() => setIsAddingCar(true)}
          className="bg-slate-800 hover:bg-slate-700 text-brand-400 p-2 rounded-xl transition-colors flex items-center gap-2 text-xs font-bold border border-slate-700"
        >
          <Plus className="w-4 h-4" /> Add Car
        </button>
      </div>

      {/* Vehicle Switcher */}
      {vehicles.length > 0 && (
          <div className="relative z-20">
              <button 
                onClick={() => setIsVehicleMenuOpen(!isVehicleMenuOpen)}
                className="w-full bg-slate-800/50 border border-slate-700 p-3 rounded-xl flex items-center justify-between hover:bg-slate-800 transition-colors"
              >
                  <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-900/50 flex items-center justify-center border border-brand-500/20">
                          <CarIcon className="w-4 h-4 text-brand-500" />
                      </div>
                      <div className="text-left">
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Viewing</p>
                          <p className="text-sm font-bold text-white">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                      </div>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isVehicleMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isVehicleMenuOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-30">
                      {vehicles.map(v => (
                          <button
                            key={v.id}
                            onClick={() => {
                                onSelectVehicle(v.id);
                                setIsVehicleMenuOpen(false);
                            }}
                            className={`w-full p-3 flex items-center justify-between hover:bg-slate-700/50 transition-colors border-b border-slate-700/50 last:border-0 ${
                                v.id === vehicle.id ? 'bg-brand-900/10' : ''
                            }`}
                          >
                              <div className="text-left">
                                  <p className={`text-sm font-bold ${v.id === vehicle.id ? 'text-brand-400' : 'text-slate-200'}`}>
                                      {v.year} {v.make} {v.model}
                                  </p>
                                  <p className="text-xs text-slate-500">{v.trim}</p>
                              </div>
                              {v.id === vehicle.id && <Check className="w-4 h-4 text-brand-500" />}
                          </button>
                      ))}
                      <button 
                        onClick={() => {
                            setIsAddingCar(true);
                            setIsVehicleMenuOpen(false);
                        }}
                        className="w-full p-3 flex items-center gap-2 text-brand-400 text-xs font-bold hover:bg-slate-700/50 bg-slate-900/50"
                      >
                          <Plus className="w-4 h-4" /> Add New Car
                      </button>
                  </div>
              )}
          </div>
      )}
      
      {/* Car Image Card */}
      <div className="bg-dark-card rounded-2xl overflow-hidden border border-slate-700 shadow-xl relative min-h-[200px] group">
          {vehicle.imageUrl ? (
            <div className="relative">
                <img 
                    src={vehicle.imageUrl} 
                    alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`} 
                    className="w-full h-56 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-bg/90 to-transparent" />
                <div className="absolute bottom-4 left-4">
                     <h2 className="text-2xl font-bold text-white">{vehicle.make} {vehicle.model}</h2>
                     <p className="text-brand-400 font-mono text-sm">{vehicle.year} • {vehicle.trim || 'Standard Trim'}</p>
                </div>
            </div>
          ) : (
            <div className="w-full h-56 bg-slate-800 flex flex-col items-center justify-center text-slate-500">
               {loadingImage ? (
                   <>
                    <Loader2 className="w-8 h-8 animate-spin text-brand-500 mb-2" />
                    <span className="text-xs">Generating vehicle render...</span>
                   </>
               ) : (
                   <div className="flex flex-col items-center">
                       <CarIcon className="w-12 h-12 mb-2 opacity-50" />
                       <span className="text-xs">No image available</span>
                   </div>
               )}
            </div>
          )}
        </div>

        {/* Specs Grid */}
        <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 flex flex-col gap-1">
                <div className="flex items-center gap-2 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <Calendar className="w-3 h-3" /> Year
                </div>
                <span className="text-base text-white font-medium">{vehicle.year}</span>
            </div>

             <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 flex flex-col gap-1">
                <div className="flex items-center gap-2 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <Gauge className="w-3 h-3" /> Mileage
                </div>
                <span className="text-base text-white font-medium">{vehicle.mileage.toLocaleString()} mi</span>
            </div>

            <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 flex flex-col gap-1">
                <div className="flex items-center gap-2 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <Layers className="w-3 h-3" /> Make
                </div>
                <span className="text-base text-white font-medium">{vehicle.make}</span>
            </div>

             <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 flex flex-col gap-1">
                <div className="flex items-center gap-2 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <Hash className="w-3 h-3" /> VIN
                </div>
                <span className="text-base text-white font-medium truncate">{vehicle.vin || 'N/A'}</span>
            </div>
        </div>

        {/* Service Section */}
        <div className="pt-2">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-brand-500" /> Maintenance
                </h3>
            </div>
            
            <div className="flex p-1 bg-slate-800 rounded-xl mb-4">
                <button 
                    onClick={() => setActiveTab('upcoming')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'upcoming' ? 'bg-brand-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                >
                    Recommended
                </button>
                <button 
                    onClick={() => setActiveTab('history')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'history' ? 'bg-brand-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                >
                    Past History
                </button>
            </div>

            <div className="space-y-3">
                {activeTab === 'upcoming' ? (
                    <>
                        {loadingMaintenance ? (
                             <div className="text-center py-4 text-slate-500 text-xs">Analyzing mileage and factory schedules...</div>
                        ) : recommendedMaintenance.length > 0 ? (
                            recommendedMaintenance.map((item, i) => (
                                <ServiceItem 
                                    key={i}
                                    title={item.title} 
                                    type={item.type}
                                    date={`Due: ${item.dueIn}`} 
                                    miles={`Based on ${vehicle.mileage.toLocaleString()} mi`} 
                                    status="upcoming" 
                                />
                            ))
                        ) : (
                            <ServiceItem 
                                title="Standard Service Check" 
                                type="check"
                                date="Due Soon" 
                                miles="Regular Interval" 
                                status="upcoming" 
                            />
                        )}
                        
                        <div className="bg-gradient-to-r from-brand-900/50 to-slate-900 border border-brand-500/30 p-4 rounded-xl flex items-start gap-4 mt-2">
                            <AlertTriangle className="w-6 h-6 text-brand-400 shrink-0 mt-1" />
                            <div>
                                <h4 className="text-white font-bold text-sm">AI Recommendation</h4>
                                <p className="text-xs text-brand-100/70 mt-1 leading-relaxed">
                                    Your vehicle is approaching a major service interval. 
                                    Consider inspecting your timing belt and water pump soon if not recently replaced.
                                </p>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                         <ServiceItem 
                            title="Oil Change" 
                            type="oil"
                            date="Oct 12, 2023" 
                            miles="Recorded at 80,120 mi" 
                            status="completed" 
                        />
                        <ServiceItem 
                            title="Multi-Point Inspection" 
                            type="check"
                            date="Aug 05, 2023" 
                            miles="Recorded at 78,400 mi" 
                            status="completed" 
                        />
                        <ServiceItem 
                            title="Brake Pad Replacement" 
                            type="check"
                            date="Feb 10, 2023" 
                            miles="Recorded at 72,000 mi" 
                            status="completed" 
                        />
                         <div className="text-center mt-2">
                            <button className="text-xs text-slate-500 underline">View Full History</button>
                         </div>
                    </>
                )}
            </div>
        </div>

        {/* Repair Shops Section */}
        <div className="pt-2">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-3">
                <MapPin className="w-5 h-5 text-brand-500" /> Nearby Repair Shops
            </h3>
            {vehicle.zipCode ? (
                loadingShops ? (
                    <div className="text-center p-4 text-slate-500 text-sm">Finding best mechanics nearby...</div>
                ) : (
                    <div className="space-y-3">
                        {shops.length > 0 ? shops.map((shop, i) => (
                            <div key={i} className="bg-slate-800/40 border border-slate-700 p-4 rounded-xl">
                                <div className="flex justify-between items-start">
                                    <h4 className="font-bold text-white text-sm">{shop.name}</h4>
                                    <div className="flex items-center gap-1 text-xs text-yellow-500 font-bold">
                                        <Star className="w-3 h-3 fill-yellow-500" /> {shop.rating}
                                    </div>
                                </div>
                                <p className="text-xs text-slate-400 mt-1">{shop.address}</p>
                                <div className="flex items-center justify-between mt-3">
                                    <span className="text-[10px] bg-slate-700 text-slate-300 px-2 py-1 rounded">{shop.specialty}</span>
                                    <a href={`tel:${shop.phone}`} className="text-brand-400 text-xs font-bold flex items-center gap-1">
                                        <Phone className="w-3 h-3" /> Call
                                    </a>
                                </div>
                            </div>
                        )) : (
                             <p className="text-slate-500 text-xs">No shops found for zip {vehicle.zipCode}.</p>
                        )}
                    </div>
                )
            ) : (
                <div className="bg-slate-800/40 border border-slate-700 p-4 rounded-xl text-center">
                    <p className="text-slate-500 text-xs">Update vehicle location to see local shops.</p>
                </div>
            )}
        </div>

        <div className="pt-6 mt-4 border-t border-slate-800">
             <button 
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-red-900/30 bg-red-950/10 text-red-500 hover:bg-red-950/20 transition-colors font-medium text-sm"
            >
                <Trash2 className="w-4 h-4" /> Remove Vehicle
            </button>
        </div>
    </div>
  );
};

export default MyCar;