import React, { useState, useEffect } from 'react';
import { Vehicle, MarketValueResult } from '../types';
import { getVehicleMarketValue } from '../services/geminiService';
import { DollarSign, TrendingUp, TrendingDown, Minus, Loader2, Building2, MapPin, Phone } from 'lucide-react';

interface Props {
  vehicle: Vehicle;
}

const SellCar: React.FC<Props> = ({ vehicle }) => {
  const [loading, setLoading] = useState(true);
  const [valuation, setValuation] = useState<MarketValueResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchValuation = async () => {
      setLoading(true);
      try {
        const data = await getVehicleMarketValue(vehicle);
        setValuation(data);
      } catch (err) {
        console.error(err);
        setError("Could not retrieve market data.");
      } finally {
        setLoading(false);
      }
    };
    fetchValuation();
  }, [vehicle]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-dark-bg p-8">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-white">Analyzing Market...</h2>
        <p className="text-slate-400 text-sm text-center">Checking sales data and local dealership inventory for your area.</p>
      </div>
    );
  }

  if (error || !valuation) {
    return (
      <div className="h-full bg-dark-bg p-8 flex items-center justify-center text-center">
        <p className="text-red-400">{error || "Data unavailable"}</p>
      </div>
    );
  }

  return (
    <div className="h-full bg-dark-bg p-4 overflow-y-auto no-scrollbar pb-24">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-green-500" /> Sell Your Car
        </h1>
        <p className="text-slate-400 text-sm mt-1">{vehicle.year} {vehicle.make} {vehicle.model}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 mb-6">
        {/* Trade In */}
        <div className="bg-slate-800/50 border border-slate-700 p-5 rounded-2xl">
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Estimated Trade-In Value</h3>
            <p className="text-3xl font-bold text-white">{valuation.trade_in_value}</p>
        </div>

        {/* Private Party */}
        <div className="bg-slate-800/50 border border-slate-700 p-5 rounded-2xl">
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Private Party Value</h3>
            <p className="text-3xl font-bold text-white">{valuation.private_party_value}</p>
        </div>

        {/* Trend */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 border border-slate-700 p-5 rounded-2xl flex items-center justify-between">
            <div>
                 <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Market Trend</h3>
                 <p className="text-lg font-bold text-white">{valuation.market_trend} in your area</p>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                valuation.market_trend === 'Up' ? 'bg-green-500/20 text-green-500' :
                valuation.market_trend === 'Down' ? 'bg-red-500/20 text-red-500' : 'bg-slate-700 text-slate-400'
            }`}>
                {valuation.market_trend === 'Up' ? <TrendingUp className="w-6 h-6" /> :
                 valuation.market_trend === 'Down' ? <TrendingDown className="w-6 h-6" /> : <Minus className="w-6 h-6" />}
            </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-brand-500" /> Local Dealerships
        </h2>
        <p className="text-xs text-slate-500">Based on your location: {vehicle.zipCode || 'Unknown'}</p>
        
        {valuation.dealerships.map((dealer, idx) => (
            <div key={idx} className="bg-dark-card border border-slate-700 rounded-xl p-4">
                <h3 className="font-bold text-white">{dealer.name}</h3>
                <div className="flex items-center gap-2 text-slate-400 text-sm mt-2">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>{dealer.location}</span>
                </div>
                {dealer.phone && (
                     <div className="flex items-center gap-2 text-brand-400 text-sm mt-2">
                        <Phone className="w-4 h-4 shrink-0" />
                        <span>{dealer.phone}</span>
                    </div>
                )}
                <button className="w-full mt-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm font-medium hover:bg-slate-700 transition-colors">
                    Contact Dealer
                </button>
            </div>
        ))}
      </div>
    </div>
  );
};

export default SellCar;