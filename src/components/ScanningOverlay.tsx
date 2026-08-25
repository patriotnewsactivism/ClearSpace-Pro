import React from 'react';
import { motion } from 'motion/react';
import { 
  FolderTree, 
  Copy, 
  HardDrive, 
  Gauge, 
  FolderX, 
  Activity,
  FileCheck2
} from 'lucide-react';
import { formatBytes } from '../utils/formatters';

interface ScanningOverlayProps {
  progress: {
    phase: 'indexing' | 'hashing' | 'detecting_empty' | 'complete';
    percent: number;
    currentPath: string;
    filesScanned: number;
    foldersScanned: number;
    duplicatesFound: number;
    emptyFoldersFound: number;
    bytesScanned: number;
    currentSpeedMBs: number;
  };
  driveName: string;
}

export const ScanningOverlay: React.FC<ScanningOverlayProps> = ({ progress, driveName }) => {
  const getPhaseName = (phase: string) => {
    switch (phase) {
      case 'indexing':
        return 'Phase 1/3: Indexing Directories & File Signatures';
      case 'hashing':
        return 'Phase 2/3: SHA-256 Checksum & Duplicate Bit Matching';
      case 'detecting_empty':
        return 'Phase 3/3: Detecting Orphaned Empty Folder Trees';
      default:
        return 'Finalizing Scan Results';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="bg-slate-900/60 border border-indigo-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden backdrop-blur-md"
    >
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-indigo-600/15 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-72 h-72 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />

      {/* Radar scanning indicator header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3.5">
          <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
            <Activity className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-white">
                Scanning {driveName}...
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-xs font-semibold border border-indigo-500/30">
                {progress.percent}%
              </span>
            </div>
            <p className="text-xs text-indigo-400 font-medium mt-0.5">
              {getPhaseName(progress.phase)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center bg-slate-950/70 border border-slate-800 px-3.5 py-2 rounded-xl text-xs text-slate-300 font-mono">
          <Gauge className="w-4 h-4 text-indigo-400" />
          <span>{progress.currentSpeedMBs} MB/s</span>
          <span className="text-slate-600">|</span>
          <span>{formatBytes(progress.bytesScanned)} scanned</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative w-full h-3 bg-slate-950 rounded-full overflow-hidden mb-3.5 border border-slate-800">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 via-indigo-400 to-sky-400"
          style={{ width: `${progress.percent}%` }}
          transition={{ ease: 'linear', duration: 0.1 }}
        />
      </div>

      {/* Live path ticker */}
      <div className="bg-slate-950/80 rounded-2xl p-3 border border-slate-800 mb-5 font-mono text-xs text-slate-400 flex items-center gap-2 overflow-hidden">
        <HardDrive className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
        <span className="text-slate-500 text-[11px] uppercase tracking-wider font-bold">Path:</span>
        <span className="truncate text-slate-200 text-[11px] animate-pulse">
          {progress.currentPath || 'Analyzing filesystem structures...'}
        </span>
      </div>

      {/* Live Counters Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center flex-shrink-0">
            <FileCheck2 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Files Checked</p>
            <p className="text-sm font-bold text-slate-100 font-mono">{progress.filesScanned.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center flex-shrink-0">
            <FolderTree className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Folders Read</p>
            <p className="text-sm font-bold text-slate-100 font-mono">{progress.foldersScanned.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center flex-shrink-0">
            <Copy className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Duplicates</p>
            <p className="text-sm font-bold text-red-400 font-mono">{progress.duplicatesFound}</p>
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center flex-shrink-0">
            <FolderX className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Empty Folders</p>
            <p className="text-sm font-bold text-amber-400 font-mono">{progress.emptyFoldersFound}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
