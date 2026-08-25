import React from 'react';
import { 
  Trash2, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle,
  FolderX,
  Zap
} from 'lucide-react';
import { formatBytes } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface OneTapDeleteBarProps {
  selectedDuplicatesCount: number;
  selectedDuplicateBytes: number;
  selectedEmptyFoldersCount: number;
  isSafeQuarantine: boolean;
  onExecuteOneTapClean: () => void;
  isCleaning: boolean;
}

export const OneTapDeleteBar: React.FC<OneTapDeleteBarProps> = ({
  selectedDuplicatesCount,
  selectedDuplicateBytes,
  selectedEmptyFoldersCount,
  isSafeQuarantine,
  onExecuteOneTapClean,
  isCleaning,
}) => {
  const totalItemsCount = selectedDuplicatesCount + selectedEmptyFoldersCount;
  const hasItems = totalItemsCount > 0;

  return (
    <aside aria-label="1-Tap Storage Cleaner" className="fixed bottom-4 left-4 right-4 z-40 max-w-5xl mx-auto">
      <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-2xl shadow-slate-950/90">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Storage Reclaim Overview */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 flex-shrink-0">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {hasItems ? `Reclaim ${formatBytes(selectedDuplicateBytes)}` : 'No Redundant Items Selected'}
                </span>
                {hasItems && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    Ready to Free
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 flex-wrap">
                <span className="font-mono text-slate-300">{selectedDuplicatesCount} duplicate files</span>
                <span className="text-slate-600">•</span>
                <span className="font-mono text-slate-300">{selectedEmptyFoldersCount} empty folders</span>
                <span className="text-slate-600 hidden sm:inline">•</span>
                <span className="text-[11px] text-indigo-400 hidden sm:inline flex items-center gap-1 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Original copies 100% safe
                </span>
              </div>
            </div>
          </div>

          {/* 1-Tap CTA Action Button */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <button
              id="btn-one-tap-clean"
              disabled={!hasItems || isCleaning}
              onClick={() => {
                soundFX.playTrash();
                onExecuteOneTapClean();
              }}
              className="w-full sm:w-auto flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-white text-slate-950 font-bold text-xs sm:text-sm shadow-xl hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition transform active:scale-98 cursor-pointer"
            >
              {isCleaning ? (
                <>
                  <Zap className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Cleaning Storage...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                  <span>1-Tap Free Up Storage</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
