import React from 'react';
import { 
  Copy, 
  FolderX, 
  HardDrive, 
  ShieldCheck, 
  Sparkles, 
  Zap, 
  RefreshCw, 
  ArrowRight,
  Activity,
  CheckCircle2,
  Trash2,
  FolderTree,
  FileText,
  AlertCircle
} from 'lucide-react';
import { StorageDrive, FileCategory } from '../types';
import { formatBytes } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface BentoGridDashboardProps {
  currentDrive: StorageDrive;
  isScanning: boolean;
  onStartScan: () => void;
  duplicatesCount: number;
  duplicateBytes: number;
  emptyFoldersCount: number;
  onSelectCategory: (cat: FileCategory) => void;
  onExecuteOneTapClean: () => void;
  hasSelectedItems: boolean;
  selectedDuplicateBytes: number;
  selectedDuplicatesCount: number;
  selectedEmptyFoldersCount: number;
}

export const BentoGridDashboard: React.FC<BentoGridDashboardProps> = ({
  currentDrive,
  isScanning,
  onStartScan,
  duplicatesCount,
  duplicateBytes,
  emptyFoldersCount,
  onSelectCategory,
  onExecuteOneTapClean,
  hasSelectedItems,
  selectedDuplicateBytes,
  selectedDuplicatesCount,
  selectedEmptyFoldersCount,
}) => {
  const usedPercent = Math.min(100, Math.round((currentDrive.usedBytes / currentDrive.totalBytes) * 100));
  const freeBytes = Math.max(0, currentDrive.totalBytes - currentDrive.usedBytes);
  const redundantBytes = duplicateBytes;
  const userAppDataBytes = Math.max(0, currentDrive.usedBytes - currentDrive.systemBytes - redundantBytes);

  const healthPercent = Math.max(20, Math.min(99, 100 - Math.round(usedPercent * 0.25)));

  return (
    <section className="grid grid-cols-12 gap-4 w-full" aria-label="Storage Bento Dashboard">
      {/* 1. Overall Storage - Major Hero Bento Tile (Col 12 on mobile, Col 8 on desktop) */}
      <div className="col-span-12 lg:col-span-8 bg-slate-900/50 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden backdrop-blur-md shadow-lg shadow-slate-950/50">
        {/* Glow blur background */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/15 blur-[100px] rounded-full -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-emerald-600/10 blur-[90px] rounded-full pointer-events-none" />

        {/* Top metric info */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-1 flex items-center gap-2">
              <span>Overall Storage</span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
            </h2>
            <div className="flex items-baseline gap-3">
              <p className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
                {usedPercent}% <span className="text-xl sm:text-2xl font-normal text-slate-400">Full</span>
              </p>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              <strong className="text-slate-200 font-semibold">{formatBytes(currentDrive.usedBytes)}</strong> used of {formatBytes(currentDrive.totalBytes)} ({formatBytes(freeBytes)} free)
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300 font-mono self-start">
            <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
            <span>{currentDrive.name}</span>
          </div>
        </div>

        {/* Visual equalizer / storage distribution bar visualization */}
        <div className="relative z-10 my-4">
          <div className="flex items-end gap-1.5 h-24 sm:h-28 mb-3 px-1">
            <div className="flex-1 bg-indigo-500/30 hover:bg-indigo-500/50 transition-colors rounded-t-xl relative group cursor-pointer" style={{ height: '85%' }}>
              <div className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-950 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 pointer-events-none transition whitespace-nowrap border border-slate-800 z-20">
                System: {formatBytes(currentDrive.systemBytes)}
              </div>
            </div>
            <div className="flex-1 bg-indigo-500/50 hover:bg-indigo-500/70 transition-colors rounded-t-xl relative group cursor-pointer" style={{ height: '60%' }}>
              <div className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-950 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 pointer-events-none transition whitespace-nowrap border border-slate-800 z-20">
                Apps: {formatBytes(userAppDataBytes * 0.6)}
              </div>
            </div>
            <div className="flex-1 bg-indigo-500/70 hover:bg-indigo-500/90 transition-colors rounded-t-xl relative group cursor-pointer" style={{ height: '95%' }}>
              <div className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-950 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 pointer-events-none transition whitespace-nowrap border border-slate-800 z-20">
                Media & Photos: {formatBytes(userAppDataBytes * 0.4)}
              </div>
            </div>
            <div className="flex-1 bg-indigo-500 rounded-t-xl shadow-[0_0_20px_rgba(99,102,241,0.35)] relative group cursor-pointer" style={{ height: `${Math.max(30, Math.min(100, usedPercent))}%` }}>
              <div className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-950 px-2 py-0.5 rounded text-[10px] font-mono text-indigo-300 pointer-events-none transition whitespace-nowrap border border-indigo-800 z-20">
                Current Load: {usedPercent}%
              </div>
            </div>
            <div className="flex-1 bg-rose-500/80 hover:bg-rose-500 transition-colors rounded-t-xl relative group cursor-pointer" style={{ height: `${Math.min(90, Math.max(20, Math.round((redundantBytes / currentDrive.totalBytes) * 100) * 4))}%` }}>
              <div className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-950 px-2 py-0.5 rounded text-[10px] font-mono text-rose-300 pointer-events-none transition whitespace-nowrap border border-rose-800 z-20">
                Redundant: {formatBytes(redundantBytes)}
              </div>
            </div>
            <div className="flex-1 bg-indigo-400/50 hover:bg-indigo-400/70 transition-colors rounded-t-xl" style={{ height: '70%' }}></div>
            <div className="flex-1 bg-indigo-400/30 hover:bg-indigo-400/50 transition-colors rounded-t-xl" style={{ height: '35%' }}></div>
          </div>

          {/* Segmented storage progress bar */}
          <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800/80">
            <div 
              className="bg-slate-600 h-full transition-all duration-500" 
              style={{ width: `${(currentDrive.systemBytes / currentDrive.totalBytes) * 100}%` }}
              title="System space"
            />
            <div 
              className="bg-indigo-500 h-full transition-all duration-500" 
              style={{ width: `${(userAppDataBytes / currentDrive.totalBytes) * 100}%` }}
              title="User apps & media"
            />
            <div 
              className="bg-rose-500 h-full transition-all duration-500" 
              style={{ width: `${(redundantBytes / currentDrive.totalBytes) * 100}%` }}
              title="Duplicates & Redundant"
            />
          </div>
        </div>

        {/* Bottom stats and Deep Scan button */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
          <div className="flex items-center gap-6 sm:gap-8 flex-wrap">
            <div>
              <p className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">System</p>
              <p className="text-base sm:text-lg font-semibold text-slate-200 font-mono">{formatBytes(currentDrive.systemBytes)}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">Apps & Data</p>
              <p className="text-base sm:text-lg font-semibold text-slate-200 font-mono">{formatBytes(userAppDataBytes)}</p>
            </div>
            <div>
              <p className="text-[11px] text-rose-400 uppercase tracking-wider font-bold">Redundant</p>
              <p className="text-base sm:text-lg font-semibold text-rose-400 font-mono">{formatBytes(redundantBytes)}</p>
            </div>
          </div>

          <button
            id="btn-bento-deep-scan"
            onClick={() => {
              soundFX.playClick();
              onStartScan();
            }}
            disabled={isScanning}
            className="px-7 py-3.5 bg-white text-slate-950 font-bold text-xs sm:text-sm rounded-2xl hover:bg-slate-200 transition shadow-xl hover:shadow-indigo-500/10 cursor-pointer flex items-center justify-center gap-2 self-stretch sm:self-auto disabled:opacity-50"
          >
            {isScanning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                <span>Scanning Drive...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 fill-slate-950 text-slate-950" />
                <span>Start Deep Scan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Duplicates Bento Tile (Col 12 on mobile, Col 4 on desktop) */}
      <div 
        onClick={() => {
          soundFX.playClick();
          onSelectCategory('all');
        }}
        className="col-span-12 sm:col-span-6 lg:col-span-4 bg-slate-900/50 border border-slate-800 hover:border-slate-700 rounded-3xl p-6 flex flex-col justify-between transition group cursor-pointer backdrop-blur-md shadow-lg shadow-slate-950/50"
      >
        <div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-red-500/10 rounded-2xl text-red-400 group-hover:scale-105 transition-transform">
              <Copy className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-red-400 bg-red-400/10 px-2.5 py-1 rounded-full border border-red-400/20 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
              Critical
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 group-hover:text-white transition">Duplicates</h3>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            {duplicatesCount.toLocaleString()} duplicate files identified across all folders.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span>Reclaimable</span>
            <span className="text-sm font-mono font-bold text-red-400">{formatBytes(duplicateBytes)}</span>
          </div>
          <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-red-400 rounded-full" style={{ width: duplicatesCount > 0 ? '75%' : '0%' }}></div>
          </div>
        </div>
      </div>

      {/* 3. Empty Folders Bento Tile (Col 12 on mobile, Col 4 on desktop) */}
      <div 
        onClick={() => {
          soundFX.playClick();
          onSelectCategory('empty_folders');
        }}
        className="col-span-12 sm:col-span-6 lg:col-span-4 bg-slate-900/50 border border-slate-800 hover:border-slate-700 rounded-3xl p-6 flex flex-col justify-between transition group cursor-pointer backdrop-blur-md shadow-lg shadow-slate-950/50"
      >
        <div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-400 group-hover:scale-105 transition-transform">
              <FolderX className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20">
              Ghost Trees
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 group-hover:text-white transition">Empty Folders</h3>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            {emptyFoldersCount} ghost directories found without active files.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
          <p className="text-xl font-bold text-amber-400 font-mono">
            {emptyFoldersCount} <span className="text-xs text-slate-500 font-normal uppercase ml-1">(Folders)</span>
          </p>
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1 group-hover:text-amber-300 transition">
            <span>Prune Tree</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* 4. Secure Clean Bento Tile (Col 12 on mobile, Col 4 on desktop) */}
      <div className="col-span-12 sm:col-span-6 lg:col-span-4 bg-indigo-600 rounded-3xl p-6 flex flex-col justify-between shadow-xl shadow-indigo-600/20 relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-lg text-white">Secure Clean</h3>
            <span className="p-1.5 rounded-lg bg-indigo-500 text-white">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <p className="text-indigo-100 text-xs sm:text-sm leading-relaxed">
            One-tap removal with Safe Quarantine recovery and 100% SHA-256 duplicate signature verification.
          </p>
        </div>

        <div className="relative z-10 mt-4">
          <button
            id="btn-bento-execute-clean"
            onClick={() => {
              soundFX.playTrash();
              onExecuteOneTapClean();
            }}
            disabled={!hasSelectedItems}
            className="w-full py-3 bg-white text-indigo-600 font-bold text-xs sm:text-sm rounded-2xl shadow-inner hover:bg-indigo-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4 text-indigo-600" />
            <span>
              {hasSelectedItems 
                ? `Execute Deletion (${formatBytes(selectedDuplicateBytes)})` 
                : 'Execute Deletion'}
            </span>
          </button>
        </div>
      </div>

      {/* 5. Drive Health Bento Tile (Col 12 on mobile, Col 4 on desktop) */}
      <div className="col-span-12 sm:col-span-6 lg:col-span-4 bg-slate-900/50 border border-slate-800 rounded-3xl p-6 flex items-center gap-5 backdrop-blur-md shadow-lg shadow-slate-950/50">
        <div className="relative w-20 h-20 flex-shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="stroke-slate-800"
              strokeWidth="3.5"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className="stroke-indigo-500 transition-all duration-700"
              strokeWidth="3.5"
              strokeDasharray={`${healthPercent}, 100`}
              strokeLinecap="round"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-sm font-bold font-mono text-slate-100">
            {healthPercent}%
          </div>
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-slate-100 mb-1 text-sm sm:text-base">Drive Health</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Drive &apos;{currentDrive.name}&apos; is operating at optimal throughput speeds.
          </p>
        </div>
      </div>
    </section>
  );
};
