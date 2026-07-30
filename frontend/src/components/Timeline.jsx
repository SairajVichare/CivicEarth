import React from 'react';
import { FiCheckCircle, FiClock, FiFileText, FiImage } from 'react-icons/fi';
import { formatDistanceToNow } from '../utils/helpers';

const Timeline = ({ responses = [] }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING':
        return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'IN_PROGRESS':
        return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'RESOLVED':
        return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'REJECTED':
        return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default:
        return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
    }
  };

  if (responses.length === 0) {
    return (
      <div className="py-6 text-center text-slate-400 italic text-sm">
        No official updates have been posted by the assigned authority yet.
      </div>
    );
  }

  return (
    <div className="relative border-l border-slate-200/10 dark:border-slate-800/60 ml-4 pl-6 space-y-8 py-4">
      {responses.map((resp, idx) => (
        <div key={resp.id || idx} className="relative">
          {/* Timeline Dot Icon */}
          <span className="absolute -left-10 top-1 w-8 h-8 rounded-full bg-slate-900 border-2 border-brand-blue flex items-center justify-center text-brand-blue text-sm shadow-[0_0_10px_rgba(37,99,235,0.2)]">
            {resp.statusUpdate === 'RESOLVED' ? (
              <FiCheckCircle className="text-emerald-400" />
            ) : (
              <FiClock />
            )}
          </span>

          <div className="space-y-2">
            {/* Header info */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-800 dark:text-white flex items-center gap-1">
                {resp.authorityName}
                <FiCheckCircle className="text-brand-blue text-xs" />
              </span>
              <span className="text-xs text-slate-400">
                {formatDistanceToNow(resp.createdAt)} ago
              </span>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${getStatusColor(
                  resp.statusUpdate
                )}`}
              >
                {resp.statusUpdate}
              </span>
            </div>

            {/* Response Message */}
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line bg-slate-100/50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-200/5">
              {resp.response}
            </p>

            {/* Media uploads inside timeline response */}
            {resp.mediaUrls && resp.mediaUrls.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                {resp.mediaUrls.map((url) => (
                  <div key={url} className="rounded-xl overflow-hidden border border-slate-200/10">
                    <img
                      src={url}
                      alt="Proof upload"
                      className="w-full h-24 object-cover hover:scale-105 transition-all duration-300 cursor-pointer"
                      onClick={() => window.open(url, '_blank')}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Supporting documents inside timeline response */}
            {resp.documentUrls && resp.documentUrls.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {resp.documentUrls.map((docUrl, dIdx) => (
                  <a
                    key={dIdx}
                    href={docUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-xs bg-slate-200/50 dark:bg-slate-800/40 hover:bg-slate-800/80 p-2 rounded-lg border border-slate-200/10 text-brand-blue dark:text-blue-400 font-semibold"
                  >
                    <FiFileText />
                    <span>Receipt/Document #{dIdx + 1}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Timeline;
