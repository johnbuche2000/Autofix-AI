import React, { useState } from 'react';
import { Vehicle } from '../types';
import { Car, Scan, ArrowRight, Check, Keyboard, Camera, MapPin } from 'lucide-react';

interface Props {
  onComplete: (vehicle: Vehicle) => void;
  onCancel?: () => void;
}

const GarageSetup: React.FC<Props> = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState<'method' | 'manual' | 'scan'>('method');
  const [vehicleData, setVehicleData] = useState<Partial<Vehicle>>({
    year: '', make: '', model: '', trim: '', mileage: 0, zipCode: ''
  });
  const [manualVin, setManualVin] = useState('');
  const [zipCode, setZipCode] = useState('');

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (vehicleData.year && vehicleData.make && vehicleData.model && vehicleData.zipCode) {
      onComplete({
        id: Date.now().toString(),
        year: vehicleData.year,
        make: vehicleData.make,
        model: vehicleData.model,
        trim: vehicleData.trim,
        mileage: Number(vehicleData.mileage) || 0,
        zipCode: vehicleData.zipCode,
      });
    }
  };

  const handleVinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Use local zipCode state if vehicleData.zipCode is empty, or enforce zipCode state
    const finalZip = zipCode || vehicleData.zipCode;

    if (!manualVin || !finalZip) {
        alert("Please ensure Zip Code is entered.");
        return;
    }
    
    // Simulate VIN decoding
    setTimeout(() => {
         const mockVehicle: Vehicle = {
            id: Date.now().toString(),
            vin: manualVin.toUpperCase(),
            year: "2022",
            make: "Toyota",
            model: "Camry",
            trim: "SE",
            mileage: 12000,
            zipCode: finalZip
        }
        onComplete(mockVehicle);
    }, 1000);
  }

  const simulateScan = () => {
    const finalZip = zipCode || vehicleData.zipCode;

    if (!finalZip) {
        alert("Please enter your Zip Code on the previous screen.");
        setStep('method');
        return;
    }

    setTimeout(() => {
        const mockVehicle: Vehicle = {
            id: Date.now().toString(),
            vin: "1HGCM56683L03423",
            year: "2019",
            make: "Honda",
            model: "Civic",
            trim: "EX",
            mileage: 45000,
            zipCode: finalZip
        }
        onComplete(mockVehicle);
    }, 1500);
  };

  const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setZipCode(val);
      setVehicleData(prev => ({ ...prev, zipCode: val }));
  };

  const validateAndSetStep = (nextStep: 'manual' | 'scan') => {
      if (!zipCode && !vehicleData.zipCode) {
          alert("Please enter your Zip Code first.");
          return;
      }
      setStep(nextStep);
  }

  return (
    <div className="flex flex-col h-full p-6 animate-fade-in max-w-md mx-auto w-full bg-dark-bg">
      <div className="mb-8 text-center">
        <div className="w-16 h-16 bg-brand-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-900/50">
          <Car className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white">Setup Your Garage</h1>
        <p className="text-slate-400 mt-2 text-sm">Add your vehicle to get personalized AI diagnostics.</p>
      </div>

      {step === 'method' && (
        <div className="space-y-4">
           {/* Zip Code moved here */}
           <div className="space-y-1 mb-6">
               <label className="text-xs text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3"/> Zip Code (for local services)</label>
               <input
                    type="text"
                    placeholder="e.g. 90210"
                    maxLength={5}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-brand-500"
                    value={zipCode}
                    onChange={handleZipChange}
                />
           </div>

          <button
            onClick={() => validateAndSetStep('scan')}
            className="w-full flex items-center gap-4 p-5 bg-dark-card border border-slate-700 rounded-xl hover:border-brand-500 transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center group-hover:bg-brand-900/50 transition-colors">
              <Scan className="w-6 h-6 text-brand-500" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-white">Scan VIN</h3>
              <p className="text-xs text-slate-400">Camera Scan or Manual VIN</p>
            </div>
            <ArrowRight className="ml-auto w-5 h-5 text-slate-500" />
          </button>

          <button
            onClick={() => validateAndSetStep('manual')}
            className="w-full flex items-center gap-4 p-5 bg-dark-card border border-slate-700 rounded-xl hover:border-brand-500 transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center group-hover:bg-brand-900/50 transition-colors">
              <Keyboard className="w-6 h-6 text-brand-500" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-white">Manual Details</h3>
              <p className="text-xs text-slate-400">Enter Year, Make, Model</p>
            </div>
            <ArrowRight className="ml-auto w-5 h-5 text-slate-500" />
          </button>
          
          {onCancel && (
             <button onClick={onCancel} className="w-full text-slate-500 text-sm py-2 mt-4">Cancel</button>
          )}
        </div>
      )}

      {step === 'scan' && (
        <div className="flex flex-col flex-1">
           <div className="text-center mb-6">
                <h3 className="text-white font-bold">Scan VIN Barcode</h3>
                <p className="text-xs text-slate-400">Use camera to auto-detect specs</p>
           </div>
           
           {/* Camera Simulation Area */}
           <div className="relative mb-8">
               <div className="w-full h-32 border-2 border-dashed rounded-xl flex items-center justify-center relative overflow-hidden transition-colors group cursor-pointer border-brand-500 bg-black/20" onClick={simulateScan}>
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-500/20 to-transparent w-full h-full animate-pulse pointer-events-none block" />
                  <div className="flex flex-col items-center gap-2">
                       <Camera className="w-8 h-8 text-brand-500" />
                       <p className="font-mono text-xs text-brand-500">
                           Tap to Simulate Scan
                       </p>
                  </div>
               </div>
           </div>

           <div className="relative flex items-center justify-center mb-8">
               <div className="h-px bg-slate-800 w-full" />
               <span className="absolute bg-dark-bg px-2 text-slate-500 text-xs">OR ENTER MANUALLY</span>
           </div>

           <form onSubmit={handleVinSubmit} className="space-y-4">
                <div className="space-y-1">
                    <label className="text-xs text-slate-400">Vehicle Identification Number (VIN)</label>
                    <input
                        type="text"
                        placeholder="1HG..."
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-brand-500 font-mono uppercase"
                        value={manualVin}
                        onChange={(e) => setManualVin(e.target.value)}
                    />
                </div>
                <button
                    type="submit"
                    disabled={!manualVin}
                    className={`w-full bg-slate-700 text-white font-bold py-3 rounded-xl transition-colors ${manualVin ? 'bg-brand-600 hover:bg-brand-500' : 'opacity-50 cursor-not-allowed'}`}
                >
                    Decode VIN
                </button>
           </form>

           <div className="mt-auto">
                <button onClick={() => setStep('method')} className="w-full text-slate-400 text-sm py-2">Back</button>
           </div>
        </div>
      )}

      {step === 'manual' && (
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400">Year</label>
              <input
                type="number"
                placeholder="2015"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-brand-500"
                value={vehicleData.year}
                onChange={(e) => setVehicleData({ ...vehicleData, year: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400">Make</label>
              <input
                type="text"
                placeholder="Ford"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-brand-500"
                value={vehicleData.make}
                onChange={(e) => setVehicleData({ ...vehicleData, make: e.target.value })}
                required
              />
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="text-xs text-slate-400">Model</label>
            <input
              type="text"
              placeholder="F-150"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-brand-500"
              value={vehicleData.model}
              onChange={(e) => setVehicleData({ ...vehicleData, model: e.target.value })}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400">Trim (Optional)</label>
            <input
              type="text"
              placeholder="XLT SuperCrew"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-brand-500"
              value={vehicleData.trim}
              onChange={(e) => setVehicleData({ ...vehicleData, trim: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400">Mileage</label>
            <input
              type="number"
              placeholder="85000"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-brand-500"
              value={vehicleData.mileage}
              onChange={(e) => setVehicleData({ ...vehicleData, mileage: Number(e.target.value) })}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-4 rounded-xl mt-6 flex items-center justify-center gap-2 transition-colors"
          >
            Add Vehicle <Check className="w-5 h-5" />
          </button>
          
          <button
            type="button"
            onClick={() => setStep('method')}
            className="w-full text-slate-500 text-sm py-2"
          >
            Back
          </button>
        </form>
      )}
    </div>
  );
};

export default GarageSetup;