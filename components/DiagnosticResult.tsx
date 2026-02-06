import React from 'react';
import { DiagnosticResult } from '../types';
import { Wrench, ShoppingCart, AlertTriangle, ExternalLink, CheckCircle } from 'lucide-react';

interface Props {
  result: DiagnosticResult;
}

const DiagnosticResultCard: React.FC<Props> = ({ result }) => {
  const getConfidenceColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const shopLink = (platform: string) => {
    const query = encodeURIComponent(result.search_query);
    const urls: Record<string, string> = {
      Amazon: `https://www.amazon.com/s?k=${query}`,
      eBay: `https://www.ebay.com/sch/i.html?_nkw=${query}`,
      RockAuto: `https://www.google.com/search?q=site:rockauto.com+${query}`,
      YouTube: `https://www.youtube.com/results?search_query=${encodeURIComponent(result.diagnosis_title + " repair tutorial")}`
    };
    return urls[platform];
  };

  return (
    <div className="bg-dark-card rounded-xl p-5 border border-slate-700 shadow-lg my-4 space-y-4 animate-fade-in">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-xl font-bold text-white">{result.diagnosis_title}</h3>
          <p className="text-sm text-slate-400 mt-1">
            Part: <span className="text-brand-500 font-medium">{result.part_name}</span>
          </p>
        </div>
        <div className="flex flex-col items-end">
          <span className={`text-sm font-bold ${getConfidenceColor(result.confidence_score)}`}>
            {result.confidence_score}% Match
          </span>
        </div>
      </div>

      {/* Safety Warning if applicable - Implicit check based on keywords or if API returned it (simple keyword check here) */}
      {(result.repair_steps.some(step => step.toLowerCase().includes('professional') || step.toLowerCase().includes('dangerous'))) && (
        <div className="bg-red-900/30 border border-red-500/50 p-3 rounded-lg flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <p className="text-xs text-red-200">
            Safety Warning: Some steps may be hazardous. Professional assistance is recommended.
          </p>
        </div>
      )}

      {/* Tools */}
      <div>
        <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2 mb-2">
          <Wrench className="w-4 h-4 text-brand-500" /> Required Tools
        </h4>
        <div className="flex flex-wrap gap-2">
          {result.tool_list.map((tool, idx) => (
            <span key={idx} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded-md border border-slate-700">
              {tool}
            </span>
          ))}
        </div>
      </div>

      {/* Repair Steps */}
      <div>
        <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2 mb-2">
          <CheckCircle className="w-4 h-4 text-brand-500" /> Guide
        </h4>
        <ol className="list-decimal list-inside space-y-2">
          {result.repair_steps.map((step, idx) => (
            <li key={idx} className="text-sm text-slate-300 leading-relaxed pl-1">
              <span className="text-slate-400">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Actions */}
      <div className="pt-3 border-t border-slate-700 grid grid-cols-2 gap-3">
         <a 
          href={shopLink('Amazon')} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold py-2.5 rounded-lg transition-colors border border-slate-600"
        >
          <ShoppingCart className="w-3.5 h-3.5" /> Buy Part
        </a>
         <a 
          href={shopLink('YouTube')} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2.5 rounded-lg transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" /> Watch Tutorial
        </a>
      </div>
    </div>
  );
};

export default DiagnosticResultCard;