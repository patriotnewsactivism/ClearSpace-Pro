import React from 'react';
import { 
  CheckCheck, 
  Sparkles, 
  RotateCcw, 
  Image as ImageIcon, 
  Video, 
  Music, 
  FileText, 
  Archive, 
  FolderX, 
  Search,
  Filter,
  ArrowUpDown,
  CheckCircle,
  FolderDown,
  ShieldCheck
} from 'lucide-react';
import { FileCategory, SmartRule } from '../types';
import { formatBytes } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface SmartSelectBarProps {
  activeCategory: FileCategory;
  onSelectCategory: (cat: FileCategory) => void;
  categoryStats: Record<FileCategory, { count: number; bytes: number }>;
  onApplySmartRule: (rule: SmartRule) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  minSizeFilter: number;
  onMinSizeFilterChange: (bytes: number) => void;
  sortBy: 'savings' | 'count' | 'name';
  onSortByChange: (s: 'savings' | 'count' | 'name') => void;
}

export const SmartSelectBar: React.FC<SmartSelectBarProps> = ({
  activeCategory,
  onSelectCategory,
  categoryStats,
  onApplySmartRule,
  searchQuery,
  onSearchChange,
  minSizeFilter,
  onMinSizeFilterChange,
  sortBy,
  onSortByChange,
}) => {
  const categories: { id: FileCategory; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All Duplicates', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'images', label: 'Photos', icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { id: 'videos', label: 'Videos', icon: <Video className="w-3.5 h-3.5" /> },
    { id: 'audio', label: 'Audio', icon: <Music className="w-3.5 h-3.5" /> },
    { id: 'documents', label: 'Documents', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'archives', label: 'APKs & Zips', icon: <Archive className="w-3.5 h-3.5" /> },
    { id: 'empty_folders', label: 'Empty Folders', icon: <FolderX className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-4">
      {/* Category Pills Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => {
          const isSelected = activeCategory === cat.id;
          const stat = categoryStats[cat.id] || { count: 0, bytes: 0 };

          return (
            <button
              key={cat.id}
              id={`tab-category-${cat.id}`}
              onClick={() => {
                soundFX.playClick();
                onSelectCategory(cat.id);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex-shrink-0 ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40 ring-1 ring-indigo-400/40'
                  : 'bg-slate-900/50 hover:bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
              }`}
            >
              <span className={isSelected ? 'text-white' : 'text-slate-400'}>{cat.icon}</span>
              <span>{cat.label}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                  isSelected
                    ? 'bg-indigo-700 text-white'
                    : 'bg-slate-800/90 text-slate-400 border border-slate-700/50'
                }`}
              >
                {cat.id === 'empty_folders' ? stat.count : formatBytes(stat.bytes)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bento Filter & Smart Select Container */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-lg shadow-slate-950/40 backdrop-blur-md flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Smart Rules Button Group */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mr-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Smart Auto-Select:
          </span>

          <button
            id="btn-rule-oldest"
            onClick={() => {
              soundFX.playClick();
              onApplySmartRule('keep_oldest');
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 transition cursor-pointer shadow-sm hover:border-indigo-500/50"
            title="Preserves original oldest files, selects all newer duplicates"
          >
            <CheckCircle className="w-3.5 h-3.5 text-indigo-400" />
            <span>Keep Oldest (Original)</span>
          </button>

          <button
            id="btn-rule-primary-folder"
            onClick={() => {
              soundFX.playClick();
              onApplySmartRule('keep_primary_folder');
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 transition cursor-pointer shadow-sm hover:border-indigo-500/50"
            title="Preserves files in DCIM/Documents, selects WhatsApp/Download clones"
          >
            <FolderDown className="w-3.5 h-3.5 text-indigo-400" />
            <span>Keep in Primary Folders</span>
          </button>

          <button
            id="btn-rule-newest"
            onClick={() => {
              soundFX.playClick();
              onApplySmartRule('keep_newest');
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-300 transition cursor-pointer shadow-sm"
            title="Keeps newest copies, deletes older"
          >
            <span>Keep Newest</span>
          </button>

          <button
            id="btn-rule-select-all"
            onClick={() => {
              soundFX.playClick();
              onApplySmartRule('select_all');
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-xs font-semibold text-indigo-300 transition cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Select All</span>
          </button>

          <button
            id="btn-rule-deselect-all"
            onClick={() => {
              soundFX.playClick();
              onApplySmartRule('deselect_all');
            }}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-slate-400 hover:text-slate-200 transition cursor-pointer"
            title="Deselect all files"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Search, Size Filter & Sorting */}
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          {/* Search box */}
          <div className="relative flex-1 sm:w-52">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="input-search-duplicates"
              type="text"
              placeholder="Search filename or path..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-8.5 pr-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          {/* Size Filter */}
          <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-1.5">
            <Filter className="w-3 h-3 text-slate-500" />
            <select
              id="select-min-size"
              value={minSizeFilter}
              onChange={(e) => onMinSizeFilterChange(Number(e.target.value))}
              className="bg-transparent text-xs text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value={0} className="bg-slate-900 text-slate-200">Any Size</option>
              <option value={1024 * 1024} className="bg-slate-900 text-slate-200">&gt; 1 MB</option>
              <option value={10 * 1024 * 1024} className="bg-slate-900 text-slate-200">&gt; 10 MB</option>
              <option value={50 * 1024 * 1024} className="bg-slate-900 text-slate-200">&gt; 50 MB</option>
              <option value={100 * 1024 * 1024} className="bg-slate-900 text-slate-200">&gt; 100 MB</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-1.5">
            <ArrowUpDown className="w-3 h-3 text-slate-500" />
            <select
              id="select-sort-by"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as 'savings' | 'count' | 'name')}
              className="bg-transparent text-xs text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="savings" className="bg-slate-900 text-slate-200">Sort: Max Savings</option>
              <option value="count" className="bg-slate-900 text-slate-200">Sort: Most Copies</option>
              <option value="name" className="bg-slate-900 text-slate-200">Sort: Name (A-Z)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
