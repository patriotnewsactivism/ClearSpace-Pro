import React from 'react';
import { 
  X, 
  ShieldCheck, 
  Check, 
  Calendar, 
  FolderOpen, 
  HardDrive, 
  Layers, 
  FileCode, 
  Copy,
  ArrowRightLeft,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { DuplicateGroup, FileItem } from '../types';
import { formatBytes, formatDateTime } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface FilePreviewModalProps {
  group: DuplicateGroup | null;
  initialFileId?: string;
  onClose: () => void;
  onToggleFile: (fileId: string) => void;
  onSelectOnlyThisFileAsOriginal: (groupId: string, keepFileId: string) => void;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  group,
  initialFileId,
  onClose,
  onToggleFile,
  onSelectOnlyThisFileAsOriginal,
}) => {
  if (!group) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center flex-shrink-0 border border-indigo-500/30">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white truncate flex items-center gap-2">
                <span>Side-by-Side Duplicate Comparison</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-slate-800 text-indigo-300 font-mono border border-slate-700">
                  {group.files.length} Identical Copies
                </span>
              </h3>
              <p className="text-xs text-slate-400 font-mono truncate">
                SHA-256 Checksum: {group.hash}
              </p>
            </div>
          </div>

          <button
            id="btn-close-modal"
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Side-by-Side Comparison Grid */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-indigo-400 flex-shrink-0" />
            <span>
              All {group.files.length} files have identical bit-for-bit SHA-256 signatures ({formatBytes(group.fileSizeBytes)} each). Keeping 1 copy will safely free <strong className="text-white font-mono">{formatBytes(group.potentialSavingsBytes)}</strong>.
            </span>
          </div>

          {/* Grid of Files */}
          <div className={`grid grid-cols-1 ${group.files.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
            {group.files.map((file, idx) => {
              const isDeleting = file.selectedForDeletion;
              const isOriginal = file.isOriginal || (!isDeleting && group.files.filter(f => !f.selectedForDeletion).length === 1);

              return (
                <div
                  key={file.id}
                  id={`preview-card-${file.id}`}
                  className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
                    isOriginal
                      ? 'bg-indigo-950/25 border-indigo-500/50 shadow-md ring-1 ring-indigo-500/30'
                      : isDeleting
                      ? 'bg-red-950/15 border-red-500/40'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div>
                    {/* Visual Media Preview */}
                    {file.previewUrl ? (
                      <div className="w-full h-44 rounded-xl bg-slate-950 overflow-hidden mb-3.5 border border-slate-800 relative group">
                        <img
                          src={file.previewUrl}
                          alt={file.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent flex items-end p-2.5">
                          <span className="text-[10px] text-slate-200 font-mono">
                            {file.dimensions?.width}×{file.dimensions?.height} px
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-36 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-center text-slate-500 mb-3.5">
                        <FileCode className="w-8 h-8 mb-1 text-indigo-400" />
                        <span className="text-xs font-mono text-slate-400">{file.extension.toUpperCase()} File</span>
                      </div>
                    )}

                    {/* Status Badge */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-slate-100 truncate">
                        Copy #{idx + 1}
                      </span>
                      {isOriginal ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          PRIMARY (KEEP)
                        </span>
                      ) : isDeleting ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/30 font-mono">
                          MARKED TO CLEAN
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-400">
                          Unselected
                        </span>
                      )}
                    </div>

                    {/* Details */}
                    <div className="space-y-1.5 text-xs text-slate-400 font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Name:</span>
                        <span className="text-slate-200 truncate ml-2 max-w-[140px]" title={file.name}>
                          {file.name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Size:</span>
                        <span className="text-slate-200">{formatBytes(file.sizeBytes)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Modified:</span>
                        <span className="text-slate-200">{formatDateTime(file.lastModified)}</span>
                      </div>
                      <div className="pt-1.5 border-t border-slate-800 text-[11px]">
                        <span className="text-slate-500 block mb-0.5">Directory Path:</span>
                        <span className="text-slate-300 break-all bg-slate-950 p-1.5 rounded-lg border border-slate-800/80 block">
                          {file.path}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions for this file */}
                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                    {!isOriginal && (
                      <button
                        onClick={() => {
                          soundFX.playSuccess();
                          onSelectOnlyThisFileAsOriginal(group.id, file.id);
                        }}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                      >
                        Keep Only This
                      </button>
                    )}

                    <button
                      onClick={() => {
                        soundFX.playToggle(!isDeleting);
                        onToggleFile(file.id);
                      }}
                      className={`ml-auto px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        isDeleting
                          ? 'bg-red-500 text-white hover:bg-red-400'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {isDeleting ? 'Delete Copy' : 'Keep Copy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
