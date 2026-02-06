import React from 'react';
import { Vehicle } from '../types';
import { Droplet, RotateCcw, Activity, Calendar, Battery } from 'lucide-react';

interface Props {
  vehicle: Vehicle;
}

const MaintenanceDashboard: React.FC<Props> = ({ vehicle }) => {
  const currentMileage = vehicle.mileage;

  // Mock calculation logic
  const getNextService = (interval: number, lastService: number) => {
    const next = lastService + interval;
    const remaining = next - currentMileage;
    return { next, remaining };
  };

  // Assume last service was 4000 miles ago for demo purposes
  const oilChange = getNextService(5000, currentMileage - 4000); 
  const tireRotation = getNextService(7500, currentMileage - 6000);
  const brakeCheck = getNextService(15000, currentMileage - 8000);

  const StatusBadge = ({ remaining }: { remaining: number }) => {
    if (remaining < 500) return <span className="text-xs font-bold text-red-500 bg-red-950/30 px-2 py-1 rounded">Due Soon</span>;
    if (remaining < 1500) return <span className="text-xs font-bold text-yellow-500 bg-yellow-950/30 px-2 py-1 rounded">Upcoming</span>;
    return <span className="text-xs font-bold text-green-500 bg-green-950/30 px-2 py-1 rounded">Good</span>;
  };

  return (
    <div className="p-4 space-y-6 animate-fade-in pb-24">
      <div className="bg-gradient-to-br from-brand-900 to-slate-900 rounded-2xl p-6 shadow-xl border-b border-slate-700">
        <h2 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Current Vehicle</h2>
        <h1 className="text-2xl font-bold text-white mb-1">{vehicle.year} {vehicle.make} {vehicle.model}</h1>
        <p className="text-brand-400 font-mono text-lg">{currentMileage.toLocaleString()} mi</p>
      </div>

      <div>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-brand-500" />
          Scheduled Maintenance
        </h3>
        
        <div className="space-y-3">
          {/* Oil Change */}
          <div className="bg-dark-card border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                <Droplet className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">Oil Change</h4>
                <p className="text-xs text-slate-500">Every 5,000 miles</p>
              </div>
            </div>
            <div className="text-right">
              <StatusBadge remaining={oilChange.remaining} />
              <p className="text-xs text-slate-400 mt-1">{oilChange.remaining} mi left</p>
            </div>
          </div>

          {/* Tire Rotation */}
          <div className="bg-dark-card border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                <RotateCcw className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">Tire Rotation</h4>
                <p className="text-xs text-slate-500">Every 7,500 miles</p>
              </div>
            </div>
            <div className="text-right">
              <StatusBadge remaining={tireRotation.remaining} />
              <p className="text-xs text-slate-400 mt-1">{tireRotation.remaining} mi left</p>
            </div>
          </div>

           {/* Brake Inspection */}
           <div className="bg-dark-card border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                <Battery className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">System Check</h4>
                <p className="text-xs text-slate-500">Every 15,000 miles</p>
              </div>
            </div>
            <div className="text-right">
              <StatusBadge remaining={brakeCheck.remaining} />
              <p className="text-xs text-slate-400 mt-1">{brakeCheck.remaining} mi left</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-brand-900/20 border border-brand-900/50 rounded-xl p-4 mt-6">
        <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-brand-500 mt-0.5" />
            <div>
                <h4 className="font-bold text-brand-100 text-sm">Pro Tip</h4>
                <p className="text-xs text-brand-200/70 mt-1">Based on your mileage, consider checking your air filter and cabin filter for optimal performance.</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceDashboard;