
import React from 'react';
import { Claim, VerificationResult } from '../types';
import { ExternalLink, CheckCircle2, XCircle, AlertCircle, Clock } from 'lucide-react';

interface ResultTableProps {
  claims: Claim[];
  results: Record<string, VerificationResult>;
}

const ResultTable: React.FC<ResultTableProps> = ({ claims, results }) => {
  const getStatusBadge = (status: VerificationResult['status']) => {
    switch (status) {
      case 'verified':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green-500/10 text-green-400 text-xs font-semibold border border-green-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
          </span>
        );
      case 'refuted':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-400 text-xs font-semibold border border-red-500/20">
            <XCircle className="w-3.5 h-3.5" /> Refuted
          </span>
        );
      case 'inconclusive':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 text-xs font-semibold border border-yellow-500/20">
            <AlertCircle className="w-3.5 h-3.5" /> Inconclusive
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gray-500/10 text-gray-400 text-xs font-semibold border border-gray-500/20">
            <Clock className="w-3.5 h-3.5 animate-pulse" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead className="bg-white/5">
          <tr>
            <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Factual Claim</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Verification Result</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Evidence & Sources</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {claims.map((claim) => {
            const res = results[claim.id];
            return (
              <tr key={claim.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-6 max-w-sm">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{claim.category}</span>
                    <p className="text-gray-200 text-sm leading-relaxed">{claim.text}</p>
                  </div>
                </td>
                <td className="px-6 py-6 whitespace-nowrap align-top">
                  {getStatusBadge(res?.status || 'pending')}
                </td>
                <td className="px-6 py-6 align-top">
                  {res ? (
                    <div className="space-y-3">
                      <p className="text-xs text-gray-400 leading-relaxed italic line-clamp-3">
                        {res.summary}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {res.sources.map((source, i) => (
                          <a
                            key={i}
                            href={source.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-indigo-500/20 rounded-md text-[10px] text-gray-300 border border-white/10 transition-all"
                          >
                            <ExternalLink className="w-3 h-3" />
                            {source.title.length > 20 ? source.title.substring(0, 20) + '...' : source.title}
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <div className="h-4 w-48 bg-white/5 animate-pulse rounded" />
                      <div className="h-4 w-32 bg-white/5 animate-pulse rounded" />
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ResultTable;
