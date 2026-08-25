import React from 'react';
import { 
  FolderX, 
  FolderTree, 
  Check, 
  Trash2, 
  CheckCheck, 
  RotateCcw, 
  Sparkles, 
  Layers, 
  FolderOpen 
} from 'lucide-react';
import { EmptyFolderItem } from '../types';
import { formatDate } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface EmptyFoldersListProps {
  emptyFolders: EmptyFolderItem[];
  onToggleFolder: (folderId: string) => void;
  onSelectAllFolders: (select: boolean) => void;
}

export const EmptyFoldersList: React.FC<EmptyFoldersListProps> = ({
  emptyFolders,
  onToggleFolder,
  onSelectAllFolders,
}) => {
  const selectedCount = emptyFolders.filter((f) => f.selectedForDeletion).length;

  if (emptyFolders.length === 0) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-12 text-center backdrop-blur-md shadow-lg shadow-slate-950/40">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-3 border border-indigo-500/20 shadow-inner">
          <Sparkles className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-slate-100">No Empty Folders Found</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
          Your directory tree is clean. There are no orphaned directories or zero-file cache folders on this drive.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden shadow-lg shadow-slate-950/40 backdrop-blur-md">
      {/* Header bar */}
      <div className="p-4 sm:p-5 bg-slate-900/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800/80">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center flex-shrink-0">
            <FolderX className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-100">
                Orphaned & Empty Folders
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono">
                {emptyFolders.length} Found
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Empty directory trees left behind by uninstalled apps, deleted media, and temporary cache
            </p>
          </div>
        </div>

        {/* Selection buttons */}
        <div className="flex items-center gap-2">
          <button
            id="btn-select-all-empty-folders"
            onClick={() => {
              soundFX.playClick();
              onSelectAllFolders(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-xs font-semibold text-amber-400 border border-amber-500/30 transition cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Select All ({emptyFolders.length})</span>
          </button>

          <button
            id="btn-clear-empty-folders"
            onClick={() => {
              soundFX.playClick();
              onSelectAllFolders(false);
            }}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/80 transition cursor-pointer"
            title="Deselect all empty folders"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Folders List */}
      <div className="divide-y divide-slate-800/60 max-h-[540px] overflow-y-auto">
        {emptyFolders.map((folder) => {
          const isSelected = folder.selectedForDeletion;

          return (
            <div
              key={folder.id}
              id={`empty-folder-${folder.id}`}
              onClick={() => {
                soundFX.playToggle(!isSelected);
                onToggleFolder(folder.id);
              }}
              className={`p-3.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3.5 transition cursor-pointer ${
                isSelected
                  ? 'bg-amber-950/15 hover:bg-amber-950/25'
                  : 'bg-slate-950/30 hover:bg-slate-800/30'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                {/* Custom Checkbox */}
                <div className="relative flex items-center justify-center flex-shrink-0">
                  <input
                    id={`checkbox-folder-${folder.id}`}
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {}} // Handled by container click
                    className="sr-only"
                  />
                  <div
                    className={`w-5 h-5 rounded-lg border flex items-center justify-center transition ${
                      isSelected
                        ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-sm'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </div>

                <div className="w-9 h-9 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center flex-shrink-0 border border-slate-700/60">
                  <FolderOpen className="w-4 h-4" />
                </div>

                {/* Folder details */}
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-semibold text-slate-200 truncate font-mono">
                    {folder.path}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                    <span>Parent: {folder.parentDirectory}</span>
                    <span>•</span>
                    <span>Depth: {folder.subfolderDepth} levels</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <span
                  className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                    isSelected
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isSelected ? 'Prune' : 'Keep'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
