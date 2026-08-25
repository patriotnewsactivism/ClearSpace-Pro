import React, { useState } from 'react';
import { 
  Copy, 
  Image as ImageIcon, 
  Video, 
  Music, 
  FileText, 
  Archive, 
  Check, 
  ShieldCheck, 
  Eye, 
  ChevronDown, 
  ChevronUp, 
  Calendar,
  Layers,
  FolderOpen
} from 'lucide-react';
import { DuplicateGroup, FileItem } from '../types';
import { formatBytes, formatDate } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface DuplicateGroupCardProps {
  group: DuplicateGroup;
  onToggleFile: (fileId: string) => void;
  onSelectOnlyThisFileAsOriginal: (groupId: string, keepFileId: string) => void;
  onOpenPreview: (group: DuplicateGroup, initialFileId?: string) => void;
}

export const DuplicateGroupCard: React.FC<DuplicateGroupCardProps> = ({
  group,
  onToggleFile,
  onSelectOnlyThisFileAsOriginal,
  onOpenPreview,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const selectedCount = group.files.filter((f) => f.selectedForDeletion).length;
  const currentSavings = group.fileSizeBytes * selectedCount;

  const getCategoryIcon = () => {
    switch (group.category) {
      case 'images':
        return <ImageIcon className="w-5 h-5 text-indigo-400" />;
      case 'videos':
        return <Video className="w-5 h-5 text-sky-400" />;
      case 'audio':
        return <Music className="w-5 h-5 text-purple-400" />;
      case 'documents':
        return <FileText className="w-5 h-5 text-amber-400" />;
      case 'archives':
        return <Archive className="w-5 h-5 text-rose-400" />;
    }
  };

  const representativePhoto = group.files.find((f) => f.previewUrl)?.previewUrl;

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden shadow-lg shadow-slate-950/40 backdrop-blur-md transition hover:border-slate-700">
      {/* Group Header */}
      <div className="p-4 sm:p-5 bg-slate-900/70 flex items-center justify-between gap-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          {/* Thumbnail or Category Icon */}
          <div className="relative w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center flex-shrink-0 overflow-hidden group shadow-inner">
            {representativePhoto ? (
              <img
                src={representativePhoto}
                alt={group.representativeName}
                className="w-full h-full object-cover transition group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-950">
                {getCategoryIcon()}
              </div>
            )}
            <span className="absolute bottom-0 right-0 px-1 py-0.2 bg-slate-950/90 text-[9px] font-mono text-indigo-300 rounded-tl border-t border-l border-slate-800">
              {group.extension.toUpperCase()}
            </span>
          </div>

          {/* Group info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-100 truncate">
                {group.representativeName}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-indigo-300 border border-slate-700/80 flex items-center gap-1 flex-shrink-0 font-mono">
                <Copy className="w-3 h-3 text-indigo-400" />
                {group.files.length} Copies
              </span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-slate-400 mt-1 flex-wrap">
              <span className="font-mono text-slate-300">{formatBytes(group.fileSizeBytes)} each</span>
              <span className="text-slate-600">•</span>
              <span className="text-red-400 font-semibold font-mono flex items-center gap-1">
                Save {formatBytes(currentSavings)}
              </span>
              <span className="text-slate-600 hidden sm:inline">•</span>
              <span className="text-[11px] text-slate-500 font-mono hidden sm:inline flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                SHA-256 Byte Match
              </span>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            id={`btn-compare-${group.id}`}
            onClick={() => {
              soundFX.playClick();
              onOpenPreview(group);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition cursor-pointer border border-slate-700/80 shadow-sm hover:border-indigo-500/40"
            title="Side-by-side comparison"
          >
            <Eye className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Compare</span>
          </button>

          <button
            id={`btn-toggle-expand-${group.id}`}
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition cursor-pointer border border-slate-800"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Files List inside Group */}
      {isExpanded && (
        <div className="divide-y divide-slate-800/60 bg-slate-950/30">
          {group.files.map((file, idx) => {
            const isDeleting = file.selectedForDeletion;
            const isOriginal = file.isOriginal || (!isDeleting && group.files.filter(f => !f.selectedForDeletion).length === 1);

            return (
              <div
                key={file.id}
                id={`file-row-${file.id}`}
                className={`p-3.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3.5 transition ${
                  isDeleting
                    ? 'bg-red-950/10 hover:bg-red-950/20'
                    : 'bg-indigo-950/15 hover:bg-indigo-950/25'
                }`}
              >
                {/* File Details & Path */}
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  {/* Custom Checkbox */}
                  <label
                    htmlFor={`checkbox-file-${file.id}`}
                    className="relative flex items-center justify-center cursor-pointer flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      id={`checkbox-file-${file.id}`}
                      type="checkbox"
                      checked={isDeleting}
                      onChange={() => {
                        soundFX.playToggle(!isDeleting);
                        onToggleFile(file.id);
                      }}
                      className="sr-only"
                    />
                    <div
                      className={`w-5 h-5 rounded-lg border flex items-center justify-center transition ${
                        isDeleting
                          ? 'bg-red-500 border-red-400 text-white shadow-sm'
                          : 'bg-slate-900 border-slate-700'
                      }`}
                    >
                      {isDeleting && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </label>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs sm:text-sm font-semibold truncate ${isDeleting ? 'text-slate-300 line-through opacity-80' : 'text-slate-100 font-bold'}`}>
                        {file.name}
                      </span>

                      {/* Status Tag */}
                      {isOriginal ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          PRIMARY ORIGINAL
                        </span>
                      ) : isDeleting ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/30 font-mono">
                          MARKED TO CLEAN
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-400">
                          Copy #{idx + 1}
                        </span>
                      )}
                    </div>

                    {/* Path and modified date */}
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1 font-mono flex-wrap">
                      <span className="text-slate-400 truncate flex items-center gap-1 max-w-sm sm:max-w-md">
                        <FolderOpen className="w-3 h-3 text-slate-500 inline" />
                        {file.path}
                      </span>
                      <span className="text-slate-600 hidden sm:inline">•</span>
                      <span className="text-slate-500 hidden sm:inline flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        {formatDate(file.lastModified)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right controls */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {!isOriginal && (
                    <button
                      id={`btn-keep-original-${file.id}`}
                      onClick={() => {
                        soundFX.playSuccess();
                        onSelectOnlyThisFileAsOriginal(group.id, file.id);
                      }}
                      className="px-2.5 py-1 rounded-xl bg-slate-800/90 hover:bg-slate-800 text-[11px] font-semibold text-indigo-300 border border-slate-700/80 transition cursor-pointer hover:border-indigo-500/40"
                      title="Set this copy as the safe primary master"
                    >
                      Make Original
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
