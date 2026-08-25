import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, 
  CheckCircle2, 
  Trash2, 
  RotateCcw, 
  HardDrive, 
  Share2, 
  Download, 
  ShieldCheck,
  X,
  FileCheck
} from 'lucide-react';
import { CleanupHistoryItem } from '../types';
import { formatBytes } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface CleanSuccessModalProps {
  cleanItem: CleanupHistoryItem | null;
  onClose: () => void;
  onUndo: (item: CleanupHistoryItem) => void;
}

export const CleanSuccessModal: React.FC<CleanSuccessModalProps> = ({
  cleanItem,
  onClose,
  onUndo,
}) => {
  useEffect(() => {
    if (cleanItem) {
      soundFX.playSuccess();
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#38bdf8', '#10b981', '#f59e0b'],
        });
      } catch {
        // Confetti fallback
      }
    }
  }, [cleanItem]);

  if (!cleanItem) return null;

  const downloadReport = () => {
    const reportData = {
      title: 'ClearSpace Pro - Cleanup Report',
      timestamp: cleanItem.timestamp,
      drive: cleanItem.driveName,
      freedStorage: formatBytes(cleanItem.freedBytes),
      deletedFilesCount: cleanItem.deletedFilesCount,
      deletedFoldersCount: cleanItem.deletedFoldersCount,
      deletedFiles: cleanItem.deletedFiles.map(f => ({
        name: f.name,
        path: f.path,
        size: formatBytes(f.sizeBytes),
        hash: f.hash,
      })),
      deletedFolders: cleanItem.deletedFolders.map(f => f.path),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cleanup-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-indigo-500/40 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Celebration Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-b from-indigo-950/40 to-slate-900 text-center relative border-b border-slate-800">
          <button
            id="btn-close-success-modal"
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800/80 text-slate-400 hover:text-slate-200 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-950/50">
            <Sparkles className="w-8 h-8 text-indigo-400" />
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">
            Storage Successfully Reclaimed!
          </h2>
          <p className="text-xs text-indigo-300 font-medium">
            Duplicates purged & empty directories cleaned from {cleanItem.driveName}
          </p>
        </div>

        {/* Stats Highlight Grid */}
        <div className="p-6 space-y-4">
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 text-center">
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">
              Freed Space
            </p>
            <p className="text-4xl font-extrabold text-white font-mono my-1.5">
              +{formatBytes(cleanItem.freedBytes)}
            </p>
            <p className="text-xs text-indigo-400 flex items-center justify-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              All original master copies remain safely stored
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-3.5 text-center">
              <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Duplicates Cleaned</p>
              <p className="text-xl font-bold text-slate-100 font-mono mt-1">
                {cleanItem.deletedFilesCount}
              </p>
            </div>

            <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-3.5 text-center">
              <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Empty Folders Pruned</p>
              <p className="text-xl font-bold text-amber-400 font-mono mt-1">
                {cleanItem.deletedFoldersCount}
              </p>
            </div>
          </div>

          {/* Quarantine Note / Undo option */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <RotateCcw className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span className="text-slate-300 truncate">
                Restorable anytime from the Recycle Quarantine bin.
              </span>
            </div>

            <button
              id="btn-undo-clean"
              onClick={() => onUndo(cleanItem)}
              className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-semibold border border-amber-500/30 transition cursor-pointer flex-shrink-0"
            >
              Undo
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2.5 pt-2">
            <button
              onClick={downloadReport}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Clean Report</span>
            </button>

            <button
              onClick={() => {
                soundFX.playClick();
                onClose();
              }}
              className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-900/50 transition cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
