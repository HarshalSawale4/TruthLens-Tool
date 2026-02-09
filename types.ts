
export interface Claim {
  id: string;
  text: string;
  category: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface VerificationResult {
  claimId: string;
  status: 'verified' | 'refuted' | 'inconclusive' | 'pending';
  summary: string;
  sources: GroundingSource[];
  confidence: number;
  gapAnalysis?: string;
}

export interface ThinkingStep {
  id: string;
  message: string;
  timestamp: number;
  type: 'extraction' | 'searching' | 'gap-analysis' | 'deep-dive' | 'analyzing' | 'completing' | 'visual-analysis';
}

export type AppState = 'idle' | 'processing' | 'completed' | 'error';
