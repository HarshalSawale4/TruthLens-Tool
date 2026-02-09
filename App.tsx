
import React, { useState } from 'react';
import { Upload, Link as LinkIcon, Search, ShieldCheck, AlertTriangle, FileText, Loader2, Sparkles, RefreshCw, FileVideo, Video } from 'lucide-react';
import ThinkingPanel from './components/ThinkingPanel';
import ResultTable from './components/ResultTable';
import { Claim, VerificationResult, ThinkingStep, AppState } from './types';
import { extractClaims, performInitialVerification, performGapAnalysis, performDeepDive, verifyVisualEvidence } from './services/geminiService';

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<{ data: string; mimeType: string } | null>(null);
  const [appState, setAppState] = useState<AppState>('idle');
  const [claims, setClaims] = useState<Claim[]>([]);
  const [results, setResults] = useState<Record<string, VerificationResult>>({});
  const [visualAnalysis, setVisualAnalysis] = useState<string | null>(null);
  const [thinkingSteps, setThinkingSteps] = useState<ThinkingStep[]>([]);
  const [error, setError] = useState<string | null>(null);

  const addThinkingStep = (message: string, type: ThinkingStep['type']) => {
    setThinkingSteps(prev => [
      ...prev,
      { id: Math.random().toString(36).substr(2, 9), message, timestamp: Date.now(), type }
    ]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      setFile({ data: base64, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const startResearch = async () => {
    if (!url && !file) {
      setError("Please provide a URL or upload a file.");
      return;
    }

    setAppState('processing');
    setError(null);
    setClaims([]);
    setResults({});
    setVisualAnalysis(null);
    setThinkingSteps([]);

    try {
      addThinkingStep("Agent initiated. Scanning for data payload...", 'extraction');
      const extractedClaims = await extractClaims(file || undefined, url || undefined);
      
      if (extractedClaims.length === 0) throw new Error("Zero claims found.");
      setClaims(extractedClaims);
      addThinkingStep(`Found ${extractedClaims.length} candidate claims.`, 'extraction');

      // Visual Verification (if video)
      if (file && file.mimeType.startsWith('video/')) {
        addThinkingStep("Analyzing visual evidence references...", 'visual-analysis');
        const visualResult = await verifyVisualEvidence(extractedClaims.map(c => c.text), file);
        setVisualAnalysis(visualResult);
        addThinkingStep("Visual evidence cross-referenced.", 'visual-analysis');
      }

      addThinkingStep("Starting recursive verification sequence...", 'extraction');

      for (const claim of extractedClaims) {
        // Pass 1: Initial Verification
        addThinkingStep(`Verification Pass 1 for: "${claim.text.substring(0, 30)}..."`, 'searching');
        let result = await performInitialVerification(claim.text);
        setResults(prev => ({ ...prev, [claim.id]: { ...result, claimId: claim.id } }));

        // Pass 2: Recursive Gap Analysis
        addThinkingStep(`Running Gap Analysis on initial findings for Claim ${claim.id.split('-')[1]}...`, 'gap-analysis');
        const gaps = await performGapAnalysis(claim.text, result);

        if (gaps.hasGaps) {
          addThinkingStep(`Recursive loop triggered: missing evidence detected. Querying: ${gaps.query}`, 'deep-dive');
          // Pass 3: Deep Dive
          const deepResult = await performDeepDive(claim.text, gaps.query);
          result = { ...deepResult, claimId: claim.id };
          setResults(prev => ({ ...prev, [claim.id]: result }));
          addThinkingStep(`Deep dive complete. Claims synthesized with new data.`, 'analyzing');
        } else {
          addThinkingStep(`No gaps detected. Initial findings verified as sufficient.`, 'analyzing');
        }
      }

      addThinkingStep("TruthLens research sequence completed successfully.", 'completing');
      setAppState('completed');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Research agent failure.");
      setAppState('error');
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-gray-100 flex flex-col">
      <header className="border-b border-white/5 glass-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">TruthLens</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Recursive Research Tool</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
              <div className={`w-2 h-2 rounded-full ${appState === 'processing' ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
              <span className="text-xs text-gray-400">Agent Status: {appState === 'processing' ? 'Recursive Loop Active' : 'Ready'}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold">Deep Evidence Verification</h2>
              <p className="text-gray-400">Identify gaps. Perform recursive searches. Reach absolute truth.</p>
            </div>

            <div className="glass-card p-6 rounded-2xl space-y-6 border border-indigo-500/20">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest ml-1">Source URL</label>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      placeholder="Enter target URL"
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest ml-1">Document/Video Payload</label>
                  <div className="relative">
                    <input type="file" id="file-upload" className="hidden" accept="image/*,.pdf,video/*" onChange={handleFileUpload} />
                    <label htmlFor="file-upload" className="flex items-center gap-2 w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-sm text-gray-400 cursor-pointer hover:bg-black/60 transition-all border-dashed">
                      {file?.mimeType.startsWith('video/') ? <FileVideo className="w-4 h-4 text-pink-400" /> : <Upload className="w-4 h-4" />}
                      {file ? (file.mimeType.startsWith('video/') ? 'Video Loaded' : 'Document Loaded') : 'Upload PDF/Image/Video'}
                    </label>
                  </div>
                </div>
              </div>
              {error && <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex gap-2"><AlertTriangle className="w-4 h-4" />{error}</div>}
              <button
                onClick={startResearch}
                disabled={appState === 'processing'}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 font-bold py-4 rounded-xl flex items-center justify-center gap-2"
              >
                {appState === 'processing' ? <><RefreshCw className="w-5 h-5 animate-spin" /> Deep Diving...</> : <><Search className="w-5 h-5" /> Execute TruthLens Sequence</>}
              </button>
            </div>
          </div>

          {(claims.length > 0 || appState === 'processing') && (
            <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-1000">
              
              {visualAnalysis && (
                <div className="glass-card rounded-2xl p-6 border border-cyan-500/20 bg-cyan-900/10">
                   <div className="flex items-center gap-3 mb-4">
                      <Video className="w-5 h-5 text-cyan-400" />
                      <h3 className="text-lg font-bold text-cyan-100">Visual Evidence Analysis</h3>
                   </div>
                   <div className="prose prose-invert prose-sm max-w-none text-gray-300">
                      <pre className="whitespace-pre-wrap font-sans">{visualAnalysis}</pre>
                   </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-xl font-bold">Research Matrix</h3>
                </div>
              </div>
              <ResultTable claims={claims} results={results} />
            </div>
          )}
        </div>
        <aside className="w-full md:w-[420px] border-l border-white/10 bg-black/20 flex flex-col">
          <ThinkingPanel steps={thinkingSteps} isActive={appState === 'processing'} />
        </aside>
      </main>
    </div>
  );
};

export default App;
