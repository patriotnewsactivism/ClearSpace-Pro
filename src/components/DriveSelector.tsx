import React from 'react';
import { Smartphone, HardDrive, Usb, FolderSearch, RefreshCw, Zap } from 'lucide-react';
import { StorageDrive } from '../types';
import { formatBytes } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface DriveSelectorProps {
  drives: StorageDrive[];
  activeDriveId: string;
  onSelectDrive: (driveId: string) => void;
  onStartScan: () => void;
  isScanning: boolean;
}

export const DriveSelector: React.FC<DriveSelectorProps> = ({
  drives,
  activeDriveId,
  onSelectDrive,
  onStartScan,
  isScanning,
}) => {
  const getDriveIcon = (icon: StorageDrive['icon']) => {
    switch (icon) {
      case 'phone':
        return <Smartphone className="w-5 h-5" />;
      case 'sdcard':
        return <HardDrive className="w-5 h-5" />;
      case 'usb':
        return <Usb className="w-5 h-5" />;
      default:
        return <FolderSearch className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <span>Target Drive & Storage Volumes</span>
          </h2>
          <p className="text-xs text-slate-400">
            Select internal phone storage or connected external media to scan
          </p>
        </div>

        <button
          id="btn-scan-action"
          onClick={() => {
            soundFX.playClick();
            onStartScan();
          }}
          disabled={isScanning}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition cursor-pointer"
        >
          {isScanning ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
              <span>Scanning Drive...</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 fill-slate-950" />
              <span>Scan for Duplicates & Empty Folders</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {drives.map((drive) => {
          const isSelected = drive.id === activeDriveId;
          const usedPct = Math.round((drive.usedBytes / drive.totalBytes) * 100);
          const freeBytes = Math.max(0, drive.totalBytes - drive.usedBytes);

          return (
            <div
              key={drive.id}
              id={`drive-card-${drive.id}`}
              onClick={() => {
                soundFX.playClick();
                onSelectDrive(drive.id);
              }}
              className={`p-3.5 rounded-xl border text-left transition relative cursor-pointer ${
                isSelected
                  ? 'bg-slate-800/90 border-emerald-500/60 shadow-md ring-1 ring-emerald-500/30'
                  : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/40 text-slate-400'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      isSelected
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {getDriveIcon(drive.icon)}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold truncate ${isSelected ? 'text-slate-100' : 'text-slate-300'}`}>
                      {drive.name}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate font-mono">
                      {drive.mountPath}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-medium ${
                    usedPct > 85
                      ? 'bg-rose-500/10 text-rose-400'
                      : usedPct > 70
                      ? 'bg-amber-500/10 text-amber-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {usedPct}% full
                </span>
              </div>

              {/* Mini progress bar */}
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-1.5">
                <div
                  className={`h-full transition-all duration-300 ${
                    usedPct > 85 ? 'bg-rose-500' : usedPct > 70 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${usedPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Used: {formatBytes(drive.usedBytes)}</span>
                <span className="font-mono text-slate-300">{formatBytes(freeBytes)} free</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
