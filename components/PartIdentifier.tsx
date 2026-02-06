import React, { useState, useRef } from 'react';
import { PartIdentificationResult } from '../types';
import { identifyCarPart, fileToBase64 } from '../services/geminiService';
import { ScanLine, Upload, Loader2, AlertCircle, ShoppingCart, CheckCircle, Search, Camera } from 'lucide-react';

const PartIdentifier: React.FC = () => {
  const [step, setStep] = useState<'input' | 'processing' | 'result'>('input');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [result, setResult] = useState<PartIdentificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setFilePreview(url);
    }
  };

  const handleIdentify = async () => {
    if (!selectedFile) return;

    setStep('processing');
    setError(null);

    try {
      const base64 = await fileToBase64(selectedFile);
      const data = {
          data: base64,
          mimeType: selectedFile.type
      };

      const idResult = await identifyCarPart(data);
      setResult(idResult);
      setStep('result');

    } catch (err) {
      console.error(err);
      setError("Failed to identify part. Ensure the image is clear and try again.");
      setStep('input');
    }
  };

  const reset = () => {
    setStep('input');
    setResult(null);
    setSelectedFile(null);
    setFilePreview(null);
    setError(null);
  };

  if (step === 'input') {
    return (
        <div className="flex flex-col h-full bg-dark-bg p-4 overflow-y-auto no-scrollbar pb-24">
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                    <div className="bg-brand-600 p-2 rounded-lg">
                         <ScanLine className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Part Identifier</h1>
                </div>
                <p className="text-slate-400 text-sm">Take a photo of any car part to identify it instantly.</p>
            </div>

            {error && (
                <div className="mb-6 bg-red-950/30 border border-red-500/50 p-4 rounded-xl flex items-center gap-3">
                    <AlertCircle className="text-red-500 w-5 h-5" />
                    <p className="text-sm text-red-200">{error}</p>
                </div>
            )}

            <div className="flex-1 flex flex-col justify-center gap-6">
                {!filePreview ? (
                     <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-slate-700 hover:border-brand-500 bg-slate-800/50 hover:bg-slate-800 rounded-2xl flex flex-col items-center justify-center p-10 cursor-pointer transition-all h-64 group"
                    >
                        <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mb-4 group-hover:bg-brand-500/20 transition-colors">
                            <Camera className="w-8 h-8 text-slate-400 group-hover:text-brand-500" />
                        </div>
                        <span className="text-slate-300 font-medium">Tap to Take Photo</span>
                        <span className="text-slate-500 text-xs mt-2">or upload from gallery</span>
                    </div>
                ) : (
                    <div className="relative rounded-2xl overflow-hidden border border-brand-500 shadow-2xl">
                        <img src={filePreview} alt="preview" className="w-full h-auto max-h-[60vh] object-contain bg-black" />
                        <button 
                            onClick={() => { setSelectedFile(null); setFilePreview(null); }}
                            className="absolute top-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-xs hover:bg-red-600 transition-colors"
                        >
                            Retake
                        </button>
                    </div>
                )}
                
                <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileSelect}
                />

                <button
                    onClick={handleIdentify}
                    disabled={!selectedFile}
                    className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all ${
                    !selectedFile
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-brand-600 hover:bg-brand-500 text-white shadow-brand-500/20'
                    }`}
                >
                    <Search className="w-5 h-5" /> Identify Part
                </button>
            </div>
        </div>
    );
  }

  if (step === 'processing') {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-dark-bg p-8 text-center">
        <Loader2 className="w-12 h-12 text-brand-500 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Analyzing Image...</h2>
        <p className="text-slate-400 text-sm">Identifying components and retrieving specs.</p>
      </div>
    );
  }

  if (step === 'result' && result) {
    return (
      <div className="flex flex-col h-full bg-dark-bg overflow-y-auto no-scrollbar p-4 pb-24">
        <button onClick={reset} className="self-start text-brand-400 text-sm mb-4 flex items-center gap-1">
             ← Scan Another
        </button>

        <div className="bg-dark-card rounded-2xl border border-slate-700 overflow-hidden shadow-xl mb-6">
            {filePreview && (
                <div className="h-48 w-full bg-black relative">
                     <img src={filePreview} className="w-full h-full object-cover opacity-80" />
                     <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/90 to-transparent">
                         <h2 className="text-2xl font-bold text-white">{result.part_name}</h2>
                     </div>
                </div>
            )}
            <div className="p-5 space-y-4">
                <p className="text-slate-300 leading-relaxed text-sm">{result.description}</p>
                
                <div className="bg-slate-800/50 rounded-xl p-4">
                     <h3 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-orange-500" /> Symptoms of Failure
                     </h3>
                     <ul className="space-y-2">
                        {result.symptoms_of_failure.map((sym, i) => (
                            <li key={i} className="text-slate-400 text-xs flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1 shrink-0" />
                                {sym}
                            </li>
                        ))}
                     </ul>
                </div>

                <div className="bg-slate-800/50 rounded-xl p-4">
                     <h3 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" /> Recommendations
                     </h3>
                     <ul className="space-y-2">
                        {result.repair_recommendations.map((rec, i) => (
                            <li key={i} className="text-slate-400 text-xs flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1 shrink-0" />
                                {rec}
                            </li>
                        ))}
                     </ul>
                </div>

                 <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(result.replacement_query)}`}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-bold py-3.5 rounded-xl transition-colors w-full mt-2"
                >
                    <ShoppingCart className="w-4 h-4" /> Find Replacement
                </a>
            </div>
        </div>
      </div>
    );
  }

  return null;
};

export default PartIdentifier;