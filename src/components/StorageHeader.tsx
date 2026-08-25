import React from 'react';
import { 
  FolderPlus, 
  Trash2, 
  Volume2, 
  VolumeX, 
  SlidersHorizontal,
  HardDrive,
  CheckCircle2,
  Sparkles,
  Layers,
  Smartphone,
  Usb
} from 'lucide-react';
import { StorageDrive } from '../types';
import { formatBytes } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface StorageHeaderProps {
  currentDrive: StorageDrive;
  drives: StorageDrive[];
  activeDriveId: string;
  onSelectDrive: (driveId: string) => void;
  quarantineCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenQuarantine: () => void;
  onSelectRealFolder: () => void;
  potentialReclaimBytes: number;
  selectedEmptyFoldersCount: number;
}

export const StorageHeader: React.FC<StorageHeaderProps> = ({
  currentDrive,
  drives,
  activeDriveId,
  onSelectDrive,
  quarantineCount,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
  onOpenQuarantine,
  onSelectRealFolder,
  potentialReclaimBytes,
  selectedEmptyFoldersCount,
}) => {
  const freeBytes = Math.max(0, currentDrive.totalBytes - currentDrive.usedBytes);

  return (
    <header className="sticky top-0 z-30 bg-[#020617]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 py-3.5 shadow-sm">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Brand & Logo Title */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 flex-shrink-0">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="w-6 h-6 text-white" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  ClearSpace <span className="text-slate-500 font-medium">Pro</span>
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                  Bento Clean
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Phone Storage Duplicate & Empty Folder Cleaner
              </p>
            </div>
          </div>

          {/* Mobile quick icons */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              id="btn-quarantine-mobile"
              onClick={() => {
                soundFX.playClick();
                onOpenQuarantine();
              }}
              className={`relative p-2 rounded-full border transition cursor-pointer ${
                quarantineCount > 0
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
              title="Quarantine & Recycle Bin"
            >
              <Trash2 className="w-4 h-4" />
              {quarantineCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-slate-950 font-bold text-[9px] flex items-center justify-center">
                  {quarantineCount}
                </span>
              )}
            </button>
            <button
              id="btn-settings-mobile"
              onClick={() => {
                soundFX.playClick();
                onOpenSettings();
              }}
              className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Drive Selector Capsule Pills */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-full border border-slate-800 overflow-x-auto scrollbar-none self-center">
          {drives.map((drive) => {
            const isSelected = drive.id === activeDriveId;
            return (
              <button
                key={drive.id}
                id={`pill-drive-${drive.id}`}
                onClick={() => {
                  soundFX.playClick();
                  onSelectDrive(drive.id);
                }}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-900/50'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {drive.icon === 'phone' ? (
                  <Smartphone className="w-3.5 h-3.5" />
                ) : drive.icon === 'sdcard' ? (
                  <HardDrive className="w-3.5 h-3.5" />
                ) : (
                  <Usb className="w-3.5 h-3.5" />
                )}
                <span>{drive.name}</span>
              </button>
            );
          })}

          {/* Connect real folder pill */}
          <button
            id="btn-connect-folder-pill"
            onClick={() => {
              soundFX.playClick();
              onSelectRealFolder();
            }}
            className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-400 hover:text-indigo-300 hover:bg-slate-800/80 transition cursor-pointer flex items-center gap-1 border-l border-slate-800 ml-0.5"
            title="Mount real phone folder or USB drive"
          >
            <FolderPlus className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">+ Connect Folder</span>
            <span className="sm:hidden">+ Folder</span>
          </button>
        </div>

        {/* Right side quick actions (Desktop) */}
        <div className="hidden md:flex items-center gap-2">
          <button
            id="btn-quarantine"
            onClick={() => {
              soundFX.playClick();
              onOpenQuarantine();
            }}
            className={`relative p-2 rounded-2xl border transition cursor-pointer ${
              quarantineCount > 0
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Quarantine & Recycle Bin"
          >
            <Trash2 className="w-4 h-4" />
            {quarantineCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px] flex items-center justify-center">
                {quarantineCount}
              </span>
            )}
          </button>

          <button
            id="btn-toggle-sound"
            onClick={onToggleSound}
            className="p-2 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition cursor-pointer"
            title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            id="btn-settings"
            onClick={() => {
              soundFX.playClick();
              onOpenSettings();
            }}
            className="p-2 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition cursor-pointer"
            title="Scan preferences"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
