import React from 'react';
import { 
  Trash2, 
  RotateCcw, 
  ShieldCheck, 
  X, 
  Calendar, 
  FileText, 
  FolderOpen, 
  AlertOctagon,
  RefreshCw
} from 'lucide-react';
import { CleanupHistoryItem, FileItem } from '../types';
import { formatBytes, formatDateTime } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface QuarantineDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  quarantineHistory: CleanupHistoryItem[];
  onRestoreSession: (item: CleanupHistoryItem) => void;
  onPermanentlyPurgeQuarantine: () => void;
}

export const QuarantineDrawer: React.FC<QuarantineDrawerProps> = ({
  isOpen,
  onClose,
  quarantineHistory,
  onRestoreSession,
  onPermanentlyPurgeQuarantine,
}) => {
  if (!isOpen) return null;

  const totalQuarantinedFiles = quarantineHistory.reduce((acc, h) => acc + h.deletedFilesCount, 0);
  const totalQuarantinedBytes = quarantineHistory.reduce((acc, h) => acc + h.freedBytes, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm">
      <div 
        className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Recycle Bin & Safe Quarantine
              </h3>
              <p className="text-xs text-slate-400">
                {totalQuarantinedFiles} items protected • {formatBytes(totalQuarantinedBytes)}
              </p>
            </div>
          </div>

          <button
            id="btn-close-quarantine-drawer"
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {quarantineHistory.length === 0 ? (
            <div className="p-8 text-center bg-slate-950/50 rounded-3xl border border-slate-800">
              <ShieldCheck className="w-12 h-12 text-indigo-400 mx-auto mb-3 opacity-80" />
              <p className="text-sm font-semibold text-slate-200">Quarantine is Empty</p>
              <p className="text-xs text-slate-500 mt-1">
                When you delete duplicates with Safe Quarantine enabled, you can restore them here at any time.
              </p>
            </div>
          ) : (
            quarantineHistory.map((item) => (
              <div
                key={item.id}
                className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-200 block">
                      Cleaned on {item.driveName}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {formatDateTime(item.timestamp)}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    +{formatBytes(item.freedBytes)}
                  </span>
                </div>

                <div className="text-xs text-slate-400 space-y-1.5 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  <div className="flex justify-between">
                    <span>Duplicates removed:</span>
                    <strong className="text-slate-200 font-mono">{item.deletedFilesCount}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Empty folders:</span>
                    <strong className="text-slate-200 font-mono">{item.deletedFoldersCount}</strong>
                  </div>
                </div>

                {/* Restorable files snippet */}
                <div className="text-[11px] text-slate-500 space-y-1 max-h-24 overflow-y-auto font-mono">
                  {item.deletedFiles.slice(0, 3).map((f) => (
                    <p key={f.id} className="truncate">
                      • {f.name} ({formatBytes(f.sizeBytes)})
                    </p>
                  ))}
                  {item.deletedFiles.length > 3 && (
                    <p className="text-slate-600">
                      + {item.deletedFiles.length - 3} more files...
                    </p>
                  )}
                </div>

                <button
                  onClick={() => {
                    soundFX.playClick();
                    onRestoreSession(item);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 border border-amber-500/30 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore All to Original Paths</span>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Drawer footer actions */}
        {quarantineHistory.length > 0 && (
          <div className="p-4 bg-slate-900/90 border-t border-slate-800">
            <button
              onClick={() => {
                if (window.confirm('Permanently delete all quarantined files? This action cannot be undone.')) {
                  onPermanentlyPurgeQuarantine();
                }
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-xs font-bold text-red-400 border border-red-500/30 transition cursor-pointer"
            >
              <AlertOctagon className="w-4 h-4" />
              <span>Permanently Purge All ({formatBytes(totalQuarantinedBytes)})</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
