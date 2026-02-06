import React, { useState, useRef } from 'react';
import { Vehicle, DiagnosticResult } from '../types';
import { diagnoseVehicleIssue, fileToBase64 } from '../services/geminiService';
import DiagnosticResultCard from './DiagnosticResult';
import { Mic, Image as ImageIcon, Video, Search, Loader2, X, UploadCloud, AlertCircle, Cpu } from 'lucide-react';

interface Props {
  vehicle: Vehicle;
}

const DiagnosticScanner: React.FC<Props> = ({ vehicle }) => {
  const [step, setStep] = useState<'input' | 'processing' | 'result'>('input');
  const [inputText, setInputText] = useState('');
  const [obdCode, setObdCode] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnosticResult | null>(null);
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

  const clearFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleScan = async () => {
    if (!inputText.trim() && !selectedFile && !obdCode.trim()) return;

    setStep('processing');
    setError(null);

    try {
      let mediaData = undefined;
      if (selectedFile) {
        const base64 = await fileToBase64(selectedFile);
        mediaData = {
          data: base64,
          mimeType: selectedFile.type
        };
      }

      // Default prompt if only media/obd is provided
      const queryText = inputText || "Analyze the provided inputs.";

      const diagnosis = await diagnoseVehicleIssue(vehicle, queryText, obdCode, mediaData);
      setResult(diagnosis);
      setStep('result');

    } catch (err) {
      console.error(err);
      setError("Failed to analyze. Please try again or check your internet connection.");
      setStep('input');
    }
  };

  const resetScanner = () => {
    setStep('input');
    setInputText('');
    setObdCode('');
    setResult(null);
    clearFile();
    setError(null);
  };

  // ----------------------------------------------------------------------
  // VIEW: INPUT FORM
  // ----------------------------------------------------------------------
  if (step === 'input') {
    return (
      <div className="flex flex-col h-full bg-dark-bg p-4 overflow-y-auto no-scrollbar pb-24">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white mb-2">New Diagnosis</h1>
          <p className="text-slate-400 text-sm">Describe symptoms, enter OBD codes, or upload media.</p>
        </div>

        {error && (
            <div className="mb-6 bg-red-950/30 border border-red-500/50 p-4 rounded-xl flex items-center gap-3">
                <AlertCircle className="text-red-500 w-5 h-5" />
                <p className="text-sm text-red-200">{error}</p>
            </div>
        )}

        <div className="space-y-6">
          {/* Text Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Symptoms</label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="e.g. Grinding noise when braking, Check engine light on..."
              className="w-full h-24 bg-dark-card border border-slate-700 rounded-xl p-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500 transition-colors resize-none"
            />
          </div>

          {/* OBD Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                <Cpu className="w-3 h-3" /> OBD-II Error Code (Optional)
            </label>
            <input
              type="text"
              value={obdCode}
              onChange={(e) => setObdCode(e.target.value)}
              placeholder="e.g. P0300, P0420"
              className="w-full bg-dark-card border border-slate-700 rounded-xl p-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500 font-mono uppercase"
            />
          </div>

          {/* Media Upload */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Visual/Audio Evidence</label>
            
            {!filePreview ? (
              <div className="grid grid-cols-3 gap-3">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-brand-500 rounded-xl p-4 transition-all h-28 group"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center group-hover:bg-brand-500/20">
                    <ImageIcon className="w-5 h-5 text-brand-500" />
                  </div>
                  <span className="text-xs font-medium text-slate-300">Photo</span>
                </button>

                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-brand-500 rounded-xl p-4 transition-all h-28 group"
                >
                   <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center group-hover:bg-brand-500/20">
                    <Video className="w-5 h-5 text-brand-500" />
                  </div>
                  <span className="text-xs font-medium text-slate-300">Video</span>
                </button>

                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-brand-500 rounded-xl p-4 transition-all h-28 group"
                >
                   <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center group-hover:bg-brand-500/20">
                    <Mic className="w-5 h-5 text-brand-500" />
                  </div>
                  <span className="text-xs font-medium text-slate-300">Audio</span>
                </button>
              </div>
            ) : (
              <div className="relative rounded-xl overflow-hidden border border-brand-500/50 bg-black group">
                {selectedFile?.type.startsWith('image') ? (
                  <img src={filePreview} alt="preview" className="w-full h-48 object-cover opacity-80" />
                ) : (
                  <div className="w-full h-48 flex items-center justify-center bg-slate-900">
                     {selectedFile?.type.startsWith('video') ? <Video className="w-12 h-12 text-slate-500" /> : <Mic className="w-12 h-12 text-slate-500" />}
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                        onClick={clearFile}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all"
                    >
                        Remove
                    </button>
                </div>
              </div>
            )}
            
            <input 
              type="file" 
              ref={fileInputRef}
              className="hidden"
              accept="image/*,video/*,audio/*"
              onChange={handleFileSelect}
            />
          </div>

          <button
            onClick={handleScan}
            disabled={!inputText.trim() && !selectedFile && !obdCode.trim()}
            className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all transform active:scale-95 ${
              !inputText.trim() && !selectedFile && !obdCode.trim()
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-brand-600 hover:bg-brand-500 text-white shadow-brand-500/20'
            }`}
          >
            <Search className="w-5 h-5" /> Run Diagnostics
          </button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // VIEW: PROCESSING
  // ----------------------------------------------------------------------
  if (step === 'processing') {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-dark-bg p-8 text-center">
        <div className="relative mb-8">
           <div className="w-24 h-24 rounded-full border-4 border-slate-800 border-t-brand-500 animate-spin" />
           <div className="absolute inset-0 flex items-center justify-center">
             <Activity className="w-8 h-8 text-brand-500 animate-pulse" />
           </div>
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Analyzing Vehicle Data...</h2>
        <p className="text-slate-400 text-sm max-w-xs mx-auto">
          Our AI is processing your input against thousands of repair logs and schematics.
        </p>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // VIEW: RESULTS
  // ----------------------------------------------------------------------
  if (step === 'result' && result) {
    return (
      <div className="flex flex-col h-full bg-dark-bg overflow-y-auto no-scrollbar">
        <div className="p-4 pb-24">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">Diagnostic Results</h2>
                <button 
                    onClick={resetScanner}
                    className="text-xs text-brand-400 font-medium hover:text-brand-300"
                >
                    Start New Scan
                </button>
            </div>
            
            <DiagnosticResultCard result={result} />

            <div className="mt-8">
                <button
                    onClick={resetScanner}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-xl border border-slate-700 transition-colors"
                >
                    Done
                </button>
            </div>
        </div>
      </div>
    );
  }

  return null;
};

// Helper icon for Loading view
const Activity = (props: any) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

export default DiagnosticScanner;