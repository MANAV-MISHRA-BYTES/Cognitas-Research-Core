import React, { useState, useRef, useEffect } from 'react';
import { analyzePaper } from './services/geminiService';
import { CognitasResponse } from './types';
import ConceptMap from './components/ConceptMap';
import ConfidenceChart from './components/ConfidenceChart';
import { 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  Activity, 
  Cpu, 
  Search, 
  Upload, 
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<CognitasResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inputText, setInputText] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initial Check for API Key
  useEffect(() => {
    if (process.env.API_KEY) {
      setApiKey(process.env.API_KEY);
    } else {
        checkKey();
    }
  }, []);

    const checkKey = async () => {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
          const hasKey = await window.aistudio.hasSelectedApiKey();
          if (hasKey) {
            // Re-trigger a state update or just proceed. 
            // The actual key is in process.env.API_KEY handled by the environment.
            // We just need to know we can proceed.
            setApiKey("configured"); // Placeholder to unblock UI
          }
      }
    };

    const handleKeySelect = async () => {
        if(window.aistudio && window.aistudio.openSelectKey) {
            await window.aistudio.openSelectKey();
            checkKey();
        }
    };


  const handleAnalyze = async () => {
    if (!inputText) return;
    setLoading(true);
    setError(null);
    try {
      const data = await analyzePaper(inputText);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simple text reader for demo purposes. 
    // In a real scenario, this would convert PDF to Base64 for the API.
    // Here we support text/md/json directly, or PDF via base64.
    const reader = new FileReader();
    reader.onload = async (ev) => {
        const content = ev.target?.result;
        if (typeof content === 'string') {
           // For PDF, we need the base64 part only
           if (file.type === 'application/pdf') {
               const base64 = content.split(',')[1];
               setLoading(true);
               setError(null);
               try {
                 const data = await analyzePaper(base64, 'application/pdf', true);
                 setResult(data);
               } catch (err: any) {
                   setError(err.message || "Failed to process PDF");
               } finally {
                   setLoading(false);
               }
           } else {
               // Treat as text
               setInputText(content);
           }
        }
    };
    
    if (file.type === 'application/pdf') {
        reader.readAsDataURL(file);
    } else {
        reader.readAsText(file);
    }
  };

  const renderImpactBadge = (tier: string) => {
    const colors: Record<string, string> = {
      'High': 'text-cognitas-success border-cognitas-success',
      'Medium': 'text-cognitas-warning border-cognitas-warning',
      'Low': 'text-cognitas-danger border-cognitas-danger'
    };
    const defaultColor = 'text-slate-400 border-slate-400';
    const colorClass = Object.keys(colors).find(k => tier.includes(k)) ? colors[Object.keys(colors).find(k => tier.includes(k)) as string] : defaultColor;
    
    return (
      <span className={`px-2 py-0.5 text-xs font-mono border rounded ${colorClass} bg-opacity-10`}>
        {tier}
      </span>
    );
  };

  const renderVerdict = (verdict: string) => {
      switch(verdict) {
          case 'ACCEPT': return <div className="flex items-center text-cognitas-success"><CheckCircle2 className="mr-2" /> ACCEPT</div>
          case 'REJECT': return <div className="flex items-center text-cognitas-danger"><XCircle className="mr-2" /> REJECT</div>
          default: return <div className="flex items-center text-cognitas-warning"><AlertCircle className="mr-2" /> REVISE</div>
      }
  }

  if (!apiKey) {
      return (
          <div className="min-h-screen bg-cognitas-bg flex flex-col items-center justify-center p-4">
              <div className="max-w-md w-full bg-cognitas-panel p-8 rounded-2xl border border-slate-800 text-center">
                  <h1 className="text-3xl font-bold text-white mb-4 tracking-tighter">COGNITAS</h1>
                  <p className="text-slate-400 mb-8">Academic Intelligence Core requires valid credentials.</p>
                  <button 
                    onClick={handleKeySelect}
                    className="w-full py-3 bg-cognitas-accent text-slate-900 font-bold rounded hover:bg-cyan-400 transition-colors"
                  >
                      Authenticate Access Key
                  </button>
                   <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="block mt-4 text-xs text-slate-600 hover:text-slate-400">
                      Billing Documentation
                  </a>
              </div>
          </div>
      )
  }

  return (
    <div className="min-h-screen bg-cognitas-bg text-slate-200 font-sans selection:bg-cognitas-accent selection:text-black">
      {/* Header */}
      <header className="fixed top-0 w-full h-16 border-b border-slate-800 bg-cognitas-bg/80 backdrop-blur-md z-50 flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-cognitas-accent rounded-sm animate-pulse" />
          <span className="text-xl font-bold tracking-tight text-white">COGNITAS <span className="text-slate-600 font-light text-sm">v3.0</span></span>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
          <span>STATUS: <span className="text-cognitas-success">ONLINE</span></span>
          <span>LATENCY: 12ms</span>
        </div>
      </header>

      <main className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        {!result && !loading && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in-up">
            <h2 className="text-4xl md:text-5xl font-bold text-center mb-6 text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-500">
              Ingest. Analyze. Deconstruct.
            </h2>
            <p className="text-slate-400 text-center max-w-2xl mb-12 text-lg">
              Upload a research paper or paste raw text. Cognitas will cross-examine methodology, audit statistics, and map the knowledge structure.
            </p>

            <div className="w-full max-w-3xl bg-cognitas-panel border border-slate-800 rounded-xl p-2 shadow-2xl">
              <textarea
                className="w-full h-40 bg-slate-950/50 text-slate-300 p-4 rounded-lg border-none focus:ring-1 focus:ring-cognitas-accent outline-none resize-none font-mono text-sm"
                placeholder="Paste abstract or full text here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <div className="flex items-center justify-between mt-2 px-2 pb-2">
                <div className="flex items-center gap-2">
                   <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
                   >
                     <Upload size={16} />
                     <span className="hidden sm:inline">Upload PDF/Text</span>
                   </button>
                   <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept=".txt,.md,.json,.pdf" 
                    onChange={handleFileUpload}
                   />
                </div>
                <button
                  onClick={handleAnalyze}
                  disabled={!inputText}
                  className="flex items-center gap-2 bg-slate-100 text-black hover:bg-cognitas-accent hover:text-black disabled:opacity-50 disabled:cursor-not-allowed px-6 py-2 rounded font-semibold transition-all"
                >
                  <Search size={16} />
                  Initialize Analysis
                </button>
              </div>
            </div>
            
            {error && (
              <div className="mt-8 p-4 bg-red-950/30 border border-red-900/50 text-red-400 rounded-lg flex items-center gap-3">
                 <AlertTriangle size={20} />
                 {error}
              </div>
            )}
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
             <div className="relative w-24 h-24">
                <div className="absolute inset-0 border-t-4 border-cognitas-accent rounded-full animate-spin"></div>
                <div className="absolute inset-4 border-t-4 border-slate-600 rounded-full animate-spin-reverse"></div>
             </div>
             <p className="mt-8 font-mono text-cognitas-accent animate-pulse">RUNNING FORENSIC AUDIT...</p>
             <p className="text-slate-500 text-sm mt-2">Parsing Methodology • Checking P-Values • Generating Graph</p>
          </div>
        )}

        {result && (
          <div className="space-y-6 animate-fade-in">
            {/* Top Row: Meta & Verdict */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Meta Card */}
              <div className="lg:col-span-2 bg-cognitas-panel border border-slate-800 rounded-xl p-6 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-50">
                    <FileText size={48} className="text-slate-800 group-hover:text-slate-700 transition-colors" />
                 </div>
                 <div className="flex gap-3 mb-2">
                    {renderImpactBadge(result.meta_analysis.impact_tier)}
                    <span className="text-xs font-mono text-slate-500 border border-slate-800 px-2 py-0.5 rounded">{result.meta_analysis.paper_type}</span>
                 </div>
                 <h1 className="text-2xl font-bold text-white mb-2 leading-tight">{result.meta_analysis.title}</h1>
                 <p className="text-slate-400 text-sm mb-4 font-mono">{result.meta_analysis.authors.join(", ")} • {result.meta_analysis.publication_date}</p>
                 
                 <div className="bg-slate-900/50 p-4 rounded-lg border-l-2 border-cognitas-accent">
                    <h3 className="text-xs font-bold text-cognitas-accent uppercase mb-1">TL;DR</h3>
                    <p className="text-slate-300 text-sm leading-relaxed">{result.executive_brief.tl_dr}</p>
                 </div>
              </div>

              {/* Verdict Card */}
              <div className="bg-cognitas-panel border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-4">FINAL VERDICT</h3>
                    <div className="text-3xl font-bold mb-2">
                        {renderVerdict(result.final_verdict.decision)}
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-2">
                        <div 
                            className="h-full bg-gradient-to-r from-cognitas-accent to-blue-600" 
                            style={{width: `${result.final_verdict.confidence_score}%`}}
                        />
                    </div>
                    <p className="text-right text-xs text-cognitas-accent font-mono">{result.final_verdict.confidence_score}% CONFIDENCE</p>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs text-slate-500 mb-2">MISSING ELEMENTS:</p>
                    <div className="flex flex-wrap gap-2">
                        {result.final_verdict.missing_elements_for_replication.length > 0 ? (
                            result.final_verdict.missing_elements_for_replication.map((item, i) => (
                                <span key={i} className="text-xs px-2 py-1 bg-red-900/20 text-red-400 border border-red-900/30 rounded">
                                    {item}
                                </span>
                            ))
                        ) : (
                            <span className="text-xs px-2 py-1 bg-green-900/20 text-green-400 border border-green-900/30 rounded">None Detected</span>
                        )}
                    </div>
                  </div>
              </div>
            </div>

            {/* Second Row: Visuals */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ConceptMap data={result.visual_data_points.concept_map} />
                <div className="space-y-6">
                    <ConfidenceChart data={result.visual_data_points.confidence_arc} />
                    
                    {/* Key Comparison Mini Card */}
                    <div className="bg-cognitas-panel border border-slate-800 rounded-lg p-5">
                        <h3 className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                             <Activity size={14} /> Key Comparison
                        </h3>
                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="p-3 bg-slate-900 rounded">
                                <div className="text-xs text-slate-500 mb-1">Baseline</div>
                                <div className="text-sm font-semibold text-slate-300">{result.visual_data_points.key_comparisons.baseline_method}</div>
                            </div>
                            <div className="flex items-center justify-center text-slate-600">
                                <ArrowRight size={20} />
                            </div>
                            <div className="p-3 bg-slate-800 border border-cognitas-accent/20 rounded relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-1 h-full bg-cognitas-accent"></div>
                                <div className="text-xs text-cognitas-accent mb-1">Proposed</div>
                                <div className="text-sm font-bold text-white">{result.visual_data_points.key_comparisons.proposed_method}</div>
                            </div>
                        </div>
                        <div className="mt-4 text-center">
                            <span className="text-2xl font-bold text-cognitas-success">{result.visual_data_points.key_comparisons.improvement_metric}</span>
                            <p className="text-xs text-slate-500">Reported Improvement</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Third Row: Forensic Audit */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {/* Audit Panel */}
                 <div className="bg-cognitas-panel border border-slate-800 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <ShieldCheck className="text-cognitas-accent" />
                            Forensic Audit
                        </h3>
                        <div className="text-3xl font-mono font-bold text-slate-700">
                            <span className={`
                                ${result.forensic_audit.methodology_rating >= 8 ? 'text-cognitas-success' : 
                                  result.forensic_audit.methodology_rating >= 5 ? 'text-cognitas-warning' : 'text-cognitas-danger'}
                            `}>{result.forensic_audit.methodology_rating}</span><span className="text-base text-slate-600">/10</span>
                        </div>
                    </div>
                    
                    <p className="text-slate-300 text-sm leading-relaxed mb-6 italic border-l-2 border-slate-700 pl-4">
                        "{result.forensic_audit.methodology_critique}"
                    </p>

                    <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-slate-900 rounded border border-slate-800">
                            <span className="text-sm text-slate-400">Sample Size (N)</span>
                            <span className="text-sm font-mono text-white">{result.forensic_audit.statistical_integrity.sample_size_n || "Not Reported"}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-slate-900 rounded border border-slate-800">
                            <span className="text-sm text-slate-400">P-Values Reported</span>
                            <span className={`text-sm font-bold ${result.forensic_audit.statistical_integrity.p_values_reported ? 'text-cognitas-success' : 'text-cognitas-danger'}`}>
                                {result.forensic_audit.statistical_integrity.p_values_reported ? "YES" : "NO"}
                            </span>
                        </div>
                        {result.forensic_audit.statistical_integrity.red_flags.length > 0 && (
                            <div className="mt-4">
                                <span className="text-xs text-cognitas-danger font-bold uppercase">Red Flags Detected</span>
                                <ul className="mt-2 space-y-1">
                                    {result.forensic_audit.statistical_integrity.red_flags.map((flag, idx) => (
                                        <li key={idx} className="text-xs text-red-300 flex items-start gap-2">
                                            <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                                            {flag}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                 </div>

                 {/* ML Specifics */}
                 <div className="bg-cognitas-panel border border-slate-800 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-6">
                        <Cpu className="text-purple-400" />
                        Machine Learning Specifics
                    </h3>
                    
                    <div className="grid grid-cols-1 gap-4">
                        <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-800">
                            <div className="text-xs text-slate-500 mb-1 uppercase">Architecture</div>
                            <div className="text-white font-medium">{result.forensic_audit.ml_specifics.architecture}</div>
                        </div>
                        <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-800">
                            <div className="text-xs text-slate-500 mb-1 uppercase">Compute Cost / Resources</div>
                            <div className="text-white font-medium">{result.forensic_audit.ml_specifics.compute_cost}</div>
                        </div>
                        <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-800">
                            <div className="text-xs text-slate-500 mb-1 uppercase">Dataset Bias Risk</div>
                            <div className={`font-bold ${
                                result.forensic_audit.ml_specifics.dataset_bias_risk === 'High' ? 'text-cognitas-danger' : 
                                result.forensic_audit.ml_specifics.dataset_bias_risk === 'Medium' ? 'text-cognitas-warning' : 'text-cognitas-success'
                            }`}>
                                {result.forensic_audit.ml_specifics.dataset_bias_risk}
                            </div>
                        </div>
                    </div>
                    
                    <div className="mt-6">
                        <div className="text-xs text-slate-500 mb-2 uppercase">Real World Application</div>
                        <p className="text-sm text-slate-300 border border-slate-800 p-3 rounded bg-slate-900">
                            {result.executive_brief.real_world_application}
                        </p>
                    </div>
                 </div>
            </div>
             <div className="flex justify-center pt-8">
                 <button 
                    onClick={() => { setResult(null); setInputText(''); setError(null); }}
                    className="text-slate-500 hover:text-white transition-colors text-sm flex items-center gap-2"
                 >
                     <ArrowRight size={14} className="rotate-180" /> Start New Analysis
                 </button>
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
