import React from 'react';
import { 
  SlidersHorizontal, 
  X, 
  ShieldCheck, 
  FolderCheck, 
  Volume2, 
  Trash2,
  HardDrive
} from 'lucide-react';
import { ScanSettings } from '../types';
import { soundFX } from '../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ScanSettings;
  onUpdateSettings: (newSettings: ScanSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Scan & Deletion Preferences</h3>
              <p className="text-xs text-slate-400">Configure phone drive scanning depth & safety rules</p>
            </div>
          </div>

          <button
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          {/* File Types to Scan */}
          <div className="space-y-2">
            <h4 className="text-slate-400 font-bold uppercase text-[11px] tracking-widest">
              File Categories to Scan
            </h4>
            <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
              {[
                { key: 'includeImages', label: 'Photos & Images' },
                { key: 'includeVideos', label: 'Videos & Movies' },
                { key: 'includeAudio', label: 'Audio & Music' },
                { key: 'includeDocuments', label: 'Documents & PDFs' },
                { key: 'includeArchives', label: 'Archives & APKs' },
                { key: 'includeEmptyFolders', label: 'Empty Folders' },
              ].map((item) => (
                <label key={item.key} className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(settings[item.key as keyof ScanSettings])}
                    onChange={(e) => {
                      soundFX.playClick();
                      onUpdateSettings({
                        ...settings,
                        [item.key]: e.target.checked,
                      });
                    }}
                    className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-0"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Safety Settings */}
          <div className="space-y-2">
            <h4 className="text-slate-400 font-bold uppercase text-[11px] tracking-widest">
              Safety & Protection
            </h4>
            <div className="space-y-3 bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.safeQuarantineMode}
                  onChange={(e) => {
                    soundFX.playClick();
                    onUpdateSettings({ ...settings, safeQuarantineMode: e.target.checked });
                  }}
                  className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-0 mt-0.5"
                />
                <div>
                  <span className="text-slate-100 font-semibold block">
                    Safe Quarantine Mode (Recycle Bin)
                  </span>
                  <span className="text-slate-400 text-[11px] leading-relaxed block mt-0.5">
                    Stores deleted duplicates in a recoverable session bin before permanently freeing space.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer border-t border-slate-800/80 pt-3">
                <input
                  type="checkbox"
                  checked={settings.skipSystemFolders}
                  onChange={(e) => {
                    soundFX.playClick();
                    onUpdateSettings({ ...settings, skipSystemFolders: e.target.checked });
                  }}
                  className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-0 mt-0.5"
                />
                <div>
                  <span className="text-slate-100 font-semibold block">
                    Exclude Protected Android/OS Directories
                  </span>
                  <span className="text-slate-400 text-[11px] leading-relaxed block mt-0.5">
                    Prevents touching essential system operating files and app database core vaults.
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Sound settings */}
          <div className="space-y-2">
            <h4 className="text-slate-400 font-bold uppercase text-[11px] tracking-widest">
              Audio & Feedback
            </h4>
            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
              <label className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Volume2 className="w-4 h-4 text-indigo-400" />
                  <span className="text-slate-200 font-semibold">Sound Effects & Haptics</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.soundEffects}
                  onChange={(e) => {
                    soundFX.enabled = e.target.checked;
                    onUpdateSettings({ ...settings, soundEffects: e.target.checked });
                  }}
                  className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-0"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-900/90 border-t border-slate-800 flex justify-end">
          <button
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-900/50 transition cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
