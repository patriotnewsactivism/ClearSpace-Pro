import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  FolderPlus, 
  Sparkles, 
  HardDrive, 
  RotateCcw, 
  Trash2, 
  Search, 
  CheckCircle2, 
  FolderX, 
  Copy, 
  AlertCircle,
  FileCheck2,
  Cpu,
  Layers
} from 'lucide-react';
import { 
  StorageDrive, 
  FileCategory, 
  FileItem, 
  EmptyFolderItem, 
  DuplicateGroup, 
  ScanResult, 
  CleanupHistoryItem, 
  SmartRule, 
  ScanSettings 
} from './types';
import { INITIAL_DRIVES, MOCK_FILES_BY_DRIVE, MOCK_EMPTY_FOLDERS_BY_DRIVE } from './data/mockDrives';
import { runSimulatedDriveScan, scanRealFileList, groupDuplicates } from './utils/scanner';
import { formatBytes } from './utils/formatters';
import { soundFX } from './utils/audio';

import { StorageHeader } from './components/StorageHeader';
import { BentoGridDashboard } from './components/BentoGridDashboard';
import { ScanningOverlay } from './components/ScanningOverlay';
import { SmartSelectBar } from './components/SmartSelectBar';
import { DuplicateGroupCard } from './components/DuplicateGroupCard';
import { EmptyFoldersList } from './components/EmptyFoldersList';
import { FilePreviewModal } from './components/FilePreviewModal';
import { OneTapDeleteBar } from './components/OneTapDeleteBar';
import { CleanSuccessModal } from './components/CleanSuccessModal';
import { QuarantineDrawer } from './components/QuarantineDrawer';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  // Drives & Active Drive
  const [drives, setDrives] = useState<StorageDrive[]>(INITIAL_DRIVES);
  const [activeDriveId, setActiveDriveId] = useState<string>('internal');

  // Scanner States
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState({
    phase: 'indexing' as 'indexing' | 'hashing' | 'detecting_empty' | 'complete',
    percent: 0,
    currentPath: '',
    filesScanned: 0,
    foldersScanned: 0,
    duplicatesFound: 0,
    emptyFoldersFound: 0,
    bytesScanned: 0,
    currentSpeedMBs: 0,
  });
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  // Active duplicate files and empty folders in current working session
  const [activeFiles, setActiveFiles] = useState<FileItem[]>([]);
  const [activeEmptyFolders, setActiveEmptyFolders] = useState<EmptyFolderItem[]>([]);

  // Filtering & Search
  const [activeCategory, setActiveCategory] = useState<FileCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [minSizeFilter, setMinSizeFilter] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'savings' | 'count' | 'name'>('savings');

  // Modal / Drawer states
  const [previewGroup, setPreviewGroup] = useState<DuplicateGroup | null>(null);
  const [previewInitialFileId, setPreviewInitialFileId] = useState<string | undefined>();
  const [isQuarantineOpen, setIsQuarantineOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [lastCleanedItem, setLastCleanedItem] = useState<CleanupHistoryItem | null>(null);
  const [quarantineHistory, setQuarantineHistory] = useState<CleanupHistoryItem[]>([]);
  const [isCleaning, setIsCleaning] = useState<boolean>(false);

  // User Settings
  const [settings, setSettings] = useState<ScanSettings>({
    includeImages: true,
    includeVideos: true,
    includeAudio: true,
    includeDocuments: true,
    includeArchives: true,
    includeEmptyFolders: true,
    minFileSizeBytes: 0,
    safeQuarantineMode: true,
    skipSystemFolders: true,
    soundEffects: true,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentDrive = useMemo(() => {
    return drives.find((d) => d.id === activeDriveId) || drives[0];
  }, [drives, activeDriveId]);

  // Initial auto scan on mount
  useEffect(() => {
    handleStartScan(activeDriveId);
  }, []);

  // Scan current or selected drive
  const handleStartScan = async (driveIdToScan = activeDriveId) => {
    const drive = drives.find((d) => d.id === driveIdToScan) || drives[0];
    setIsScanning(true);
    setScanResult(null);

    try {
      if (drive.isReal) {
        // Real drive is scanned upon upload
        setIsScanning(false);
        return;
      }

      const mockFiles = MOCK_FILES_BY_DRIVE[drive.id] || [];
      const mockEmptyFolders = MOCK_EMPTY_FOLDERS_BY_DRIVE[drive.id] || [];

      const result = await runSimulatedDriveScan(
        drive,
        mockFiles,
        mockEmptyFolders,
        (progress) => setScanProgress(progress)
      );

      setScanResult(result);
      // Flatten files from duplicate groups
      const allFiles = result.duplicateGroups.flatMap((g) => g.files);
      setActiveFiles(allFiles);
      setActiveEmptyFolders(result.emptyFolders);
    } catch (err) {
      console.error('Scan error:', err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectDrive = (driveId: string) => {
    setActiveDriveId(driveId);
    handleStartScan(driveId);
  };

  // Real Folder / Drive upload handler
  const handleSelectRealFolder = async () => {
    if ('showDirectoryPicker' in window) {
      try {
        // @ts-expect-error - standard File System Access API
        const dirHandle = await window.showDirectoryPicker();
        const files: File[] = [];

        async function readDir(handle: FileSystemDirectoryHandle, currentPath = '') {
          // @ts-expect-error - standard async iterator
          for await (const entry of handle.values()) {
            if (entry.kind === 'file') {
              const file = await (entry as FileSystemFileHandle).getFile();
              Object.defineProperty(file, 'webkitRelativePath', {
                value: currentPath ? `${currentPath}/${file.name}` : file.name,
              });
              files.push(file);
            } else if (entry.kind === 'directory') {
              const subPath = currentPath ? `${currentPath}/${entry.name}` : entry.name;
              await readDir(entry as FileSystemDirectoryHandle, subPath);
            }
          }
        }

        setIsScanning(true);
        await readDir(dirHandle, dirHandle.name);

        const result = await scanRealFileList(files, dirHandle.name, (progress) =>
          setScanProgress(progress)
        );

        setDrives((prev) => {
          const filtered = prev.filter((d) => d.id !== 'custom');
          return [...filtered, result.scannedDrive];
        });
        setActiveDriveId('custom');
        setScanResult(result);
        setActiveFiles(result.duplicateGroups.flatMap((g) => g.files));
        setActiveEmptyFolders(result.emptyFolders);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          // Fallback to file input
          fileInputRef.current?.click();
        }
      } finally {
        setIsScanning(false);
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files: File[] = Array.from(fileList);
    const firstRelPath = (files[0] as unknown as { webkitRelativePath?: string })?.webkitRelativePath;
    const folderName = firstRelPath ? firstRelPath.split('/')[0] : 'Connected Storage';

    setIsScanning(true);
    try {
      const result = await scanRealFileList(files, folderName, (progress) =>
        setScanProgress(progress)
      );

      setDrives((prev) => {
        const filtered = prev.filter((d) => d.id !== 'custom');
        return [...filtered, result.scannedDrive];
      });
      setActiveDriveId('custom');
      setScanResult(result);
      setActiveFiles(result.duplicateGroups.flatMap((g) => g.files));
      setActiveEmptyFolders(result.emptyFolders);
    } catch (err) {
      console.error('File scan error:', err);
    } finally {
      setIsScanning(false);
    }
  };

  // Toggle single file deletion
  const handleToggleFile = (fileId: string) => {
    setActiveFiles((prev) =>
      prev.map((f) => {
        if (f.id === fileId) {
          return { ...f, selectedForDeletion: !f.selectedForDeletion };
        }
        return f;
      })
    );
  };

  // Keep single file as master original in a group
  const handleSelectOnlyThisFileAsOriginal = (groupId: string, keepFileId: string) => {
    setActiveFiles((prev) => {
      // Find the group's hash
      const targetFile = prev.find((f) => f.id === keepFileId);
      if (!targetFile) return prev;
      const groupHash = targetFile.hash;

      return prev.map((f) => {
        if (f.hash === groupHash) {
          const isTarget = f.id === keepFileId;
          return {
            ...f,
            isOriginal: isTarget,
            selectedForDeletion: !isTarget,
          };
        }
        return f;
      });
    });
  };

  // Toggle empty folder
  const handleToggleFolder = (folderId: string) => {
    setActiveEmptyFolders((prev) =>
      prev.map((f) => {
        if (f.id === folderId) {
          return { ...f, selectedForDeletion: !f.selectedForDeletion };
        }
        return f;
      })
    );
  };

  const handleSelectAllFolders = (select: boolean) => {
    setActiveEmptyFolders((prev) =>
      prev.map((f) => ({ ...f, selectedForDeletion: select }))
    );
  };

  // Smart Rules Engine
  const handleApplySmartRule = (rule: SmartRule) => {
    if (rule === 'deselect_all') {
      setActiveFiles((prev) => prev.map((f) => ({ ...f, selectedForDeletion: false })));
      setActiveEmptyFolders((prev) => prev.map((f) => ({ ...f, selectedForDeletion: false })));
      return;
    }

    if (rule === 'select_all') {
      // Mark all duplicates except 1 original per hash
      const mapHash = new Map<string, boolean>();
      setActiveFiles((prev) =>
        prev.map((f) => {
          if (!mapHash.has(f.hash)) {
            mapHash.set(f.hash, true);
            return { ...f, isOriginal: true, selectedForDeletion: false };
          }
          return { ...f, isOriginal: false, selectedForDeletion: true };
        })
      );
      setActiveEmptyFolders((prev) => prev.map((f) => ({ ...f, selectedForDeletion: true })));
      return;
    }

    if (rule === 'keep_oldest') {
      // Group by hash, pick oldest
      const hashGroups = new Map<string, FileItem[]>();
      activeFiles.forEach((f) => {
        const list = hashGroups.get(f.hash) || [];
        list.push(f);
        hashGroups.set(f.hash, list);
      });

      const updated = activeFiles.map((f) => {
        const group = hashGroups.get(f.hash) || [];
        // Sort oldest first
        const sorted = [...group].sort(
          (a, b) => new Date(a.modifiedAt).getTime() - new Date(b.modifiedAt).getTime()
        );
        const isOldest = sorted[0]?.id === f.id;
        return {
          ...f,
          isOriginal: isOldest,
          selectedForDeletion: !isOldest,
        };
      });
      setActiveFiles(updated);
      return;
    }

    if (rule === 'keep_newest') {
      const hashGroups = new Map<string, FileItem[]>();
      activeFiles.forEach((f) => {
        const list = hashGroups.get(f.hash) || [];
        list.push(f);
        hashGroups.set(f.hash, list);
      });

      const updated = activeFiles.map((f) => {
        const group = hashGroups.get(f.hash) || [];
        // Sort newest first
        const sorted = [...group].sort(
          (a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
        );
        const isNewest = sorted[0]?.id === f.id;
        return {
          ...f,
          isOriginal: isNewest,
          selectedForDeletion: !isNewest,
        };
      });
      setActiveFiles(updated);
      return;
    }

    if (rule === 'keep_primary_folder') {
      // Prioritize DCIM, Camera, Documents over WhatsApp, Telegram, Downloads, Backup
      const hashGroups = new Map<string, FileItem[]>();
      activeFiles.forEach((f) => {
        const list = hashGroups.get(f.hash) || [];
        list.push(f);
        hashGroups.set(f.hash, list);
      });

      const getPathPriority = (path: string) => {
        if (path.includes('/DCIM/Camera') || path.includes('/DCIM/')) return 10;
        if (path.includes('/Documents/')) return 9;
        if (path.includes('/Pictures/')) return 8;
        if (path.includes('/Music/')) return 7;
        if (path.includes('/Download/')) return 4;
        if (path.includes('/WhatsApp/')) return 2;
        if (path.includes('/Telegram/')) return 2;
        if (path.includes('/Backup/')) return 1;
        return 5;
      };

      const updated = activeFiles.map((f) => {
        const group = hashGroups.get(f.hash) || [];
        const sorted = [...group].sort((a, b) => getPathPriority(b.path) - getPathPriority(a.path));
        const isPrimary = sorted[0]?.id === f.id;
        return {
          ...f,
          isOriginal: isPrimary,
          selectedForDeletion: !isPrimary,
        };
      });
      setActiveFiles(updated);
      return;
    }
  };

  // Re-group duplicate groups from activeFiles state
  const currentDuplicateGroups = useMemo(() => {
    return groupDuplicates(activeFiles);
  }, [activeFiles]);

  // Compute category stats
  const categoryStats = useMemo(() => {
    const stats: Record<FileCategory, { count: number; bytes: number }> = {
      all: { count: 0, bytes: 0 },
      images: { count: 0, bytes: 0 },
      videos: { count: 0, bytes: 0 },
      audio: { count: 0, bytes: 0 },
      documents: { count: 0, bytes: 0 },
      archives: { count: 0, bytes: 0 },
      empty_folders: { count: activeEmptyFolders.length, bytes: 0 },
    };

    currentDuplicateGroups.forEach((g) => {
      const selectedInGroup = g.files.filter((f) => f.selectedForDeletion).length;
      const groupSavings = g.fileSizeBytes * selectedInGroup;

      stats.all.count += selectedInGroup;
      stats.all.bytes += groupSavings;

      if (stats[g.category]) {
        stats[g.category].count += selectedInGroup;
        stats[g.category].bytes += groupSavings;
      }
    });

    return stats;
  }, [currentDuplicateGroups, activeEmptyFolders]);

  // Filtered Duplicate Groups for display
  const filteredGroups = useMemo(() => {
    let list = currentDuplicateGroups;

    // Filter by Category
    if (activeCategory !== 'all' && activeCategory !== 'empty_folders') {
      list = list.filter((g) => g.category === activeCategory);
    }

    // Filter by Minimum Size
    if (minSizeFilter > 0) {
      list = list.filter((g) => g.fileSizeBytes >= minSizeFilter);
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (g) =>
          g.representativeName.toLowerCase().includes(q) ||
          g.files.some((f) => f.path.toLowerCase().includes(q))
      );
    }

    // Sort
    if (sortBy === 'savings') {
      list = [...list].sort((a, b) => b.potentialSavingsBytes - a.potentialSavingsBytes);
    } else if (sortBy === 'count') {
      list = [...list].sort((a, b) => b.files.length - a.files.length);
    } else if (sortBy === 'name') {
      list = [...list].sort((a, b) =>
        a.representativeName.localeCompare(b.representativeName)
      );
    }

    return list;
  }, [currentDuplicateGroups, activeCategory, minSizeFilter, searchQuery, sortBy]);

  // Selected totals for bottom action bar
  const selectedDuplicateFiles = useMemo(() => {
    return activeFiles.filter((f) => f.selectedForDeletion);
  }, [activeFiles]);

  const selectedDuplicateBytes = useMemo(() => {
    return selectedDuplicateFiles.reduce((acc, f) => acc + f.sizeBytes, 0);
  }, [selectedDuplicateFiles]);

  const selectedEmptyFolders = useMemo(() => {
    return activeEmptyFolders.filter((ef) => ef.selectedForDeletion);
  }, [activeEmptyFolders]);

  // Execute 1-Tap Clean
  const handleExecuteOneTapClean = async () => {
    if (selectedDuplicateFiles.length === 0 && selectedEmptyFolders.length === 0) return;

    setIsCleaning(true);

    // Simulate safe deletion sweep delay
    await new Promise((r) => setTimeout(r, 600));

    const freedBytes = selectedDuplicateBytes;
    const deletedFiles = [...selectedDuplicateFiles];
    const deletedFolders = [...selectedEmptyFolders];

    const cleanHistoryItem: CleanupHistoryItem = {
      id: `clean_${Date.now()}`,
      timestamp: new Date().toISOString(),
      freedBytes,
      deletedFilesCount: deletedFiles.length,
      deletedFoldersCount: deletedFolders.length,
      driveName: currentDrive.name,
      deletedFiles,
      deletedFolders,
      wasPermanent: !settings.safeQuarantineMode,
    };

    // Update active lists (remove deleted files/folders)
    const deletedFileIds = new Set(deletedFiles.map((f) => f.id));
    const deletedFolderIds = new Set(deletedFolders.map((f) => f.id));

    setActiveFiles((prev) => prev.filter((f) => !deletedFileIds.has(f.id)));
    setActiveEmptyFolders((prev) => prev.filter((f) => !deletedFolderIds.has(f.id)));

    // Update drive used space
    setDrives((prev) =>
      prev.map((d) => {
        if (d.id === activeDriveId) {
          return {
            ...d,
            usedBytes: Math.max(d.systemBytes, d.usedBytes - freedBytes),
          };
        }
        return d;
      })
    );

    // Save to quarantine history
    setQuarantineHistory((prev) => [cleanHistoryItem, ...prev]);
    setLastCleanedItem(cleanHistoryItem);
    setIsCleaning(false);
  };

  // Undo / Restore from clean history
  const handleUndoClean = (item: CleanupHistoryItem) => {
    // Restore files and folders
    setActiveFiles((prev) => [...prev, ...item.deletedFiles]);
    setActiveEmptyFolders((prev) => [...prev, ...item.deletedFolders]);

    // Restore drive used space
    setDrives((prev) =>
      prev.map((d) => {
        if (d.name === item.driveName || d.id === activeDriveId) {
          return {
            ...d,
            usedBytes: d.usedBytes + item.freedBytes,
          };
        }
        return d;
      })
    );

    // Remove from quarantine history
    setQuarantineHistory((prev) => prev.filter((h) => h.id !== item.id));
    setLastCleanedItem(null);
    soundFX.playSuccess();
  };

  // Purge quarantine permanently
  const handlePermanentlyPurgeQuarantine = () => {
    setQuarantineHistory([]);
    setIsQuarantineOpen(false);
    soundFX.playTrash();
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col font-sans selection:bg-indigo-500 selection:text-white pb-32">
      {/* Hidden file input for real directory picking */}
      <input
        ref={fileInputRef}
        type="file"
        {...({ webkitdirectory: '', directory: '', multiple: true } as React.InputHTMLAttributes<HTMLInputElement>)}
        className="hidden"
        onChange={handleFileInputChange}
      />

      {/* Main Header & Storage Meter */}
      <StorageHeader
        currentDrive={currentDrive}
        drives={drives}
        activeDriveId={activeDriveId}
        onSelectDrive={handleSelectDrive}
        quarantineCount={quarantineHistory.reduce((acc, h) => acc + h.deletedFilesCount, 0)}
        soundEnabled={settings.soundEffects}
        onToggleSound={() => {
          const next = !settings.soundEffects;
          soundFX.enabled = next;
          setSettings((prev) => ({ ...prev, soundEffects: next }));
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenQuarantine={() => setIsQuarantineOpen(true)}
        onSelectRealFolder={handleSelectRealFolder}
        potentialReclaimBytes={selectedDuplicateBytes}
        selectedEmptyFoldersCount={selectedEmptyFolders.length}
      />

      {/* Main Bento Grid Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1 space-y-6">
        {/* Bento Grid Storage Overview Dashboard */}
        <BentoGridDashboard
          currentDrive={currentDrive}
          isScanning={isScanning}
          onStartScan={() => handleStartScan(activeDriveId)}
          duplicatesCount={currentDuplicateGroups.reduce((acc, g) => acc + g.files.length - 1, 0)}
          duplicateBytes={currentDuplicateGroups.reduce((acc, g) => acc + g.potentialSavingsBytes, 0)}
          emptyFoldersCount={activeEmptyFolders.length}
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
            // Smooth scroll down to file list
            document.getElementById('bento-content-section')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onExecuteOneTapClean={handleExecuteOneTapClean}
          hasSelectedItems={selectedDuplicateFiles.length > 0 || selectedEmptyFolders.length > 0}
          selectedDuplicateBytes={selectedDuplicateBytes}
          selectedDuplicatesCount={selectedDuplicateFiles.length}
          selectedEmptyFoldersCount={selectedEmptyFolders.length}
        />

        {/* Live Scanning HUD */}
        {isScanning && (
          <ScanningOverlay progress={scanProgress} driveName={currentDrive.name} />
        )}

        {/* Smart Rules & Category Filters */}
        {!isScanning && (
          <section id="bento-content-section" className="space-y-4 pt-2">
            <SmartSelectBar
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              categoryStats={categoryStats}
              onApplySmartRule={handleApplySmartRule}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              minSizeFilter={minSizeFilter}
              onMinSizeFilterChange={setMinSizeFilter}
              sortBy={sortBy}
              onSortByChange={setSortBy}
            />

            {/* Main Content List */}
            <div>
              {activeCategory === 'empty_folders' ? (
                <EmptyFoldersList
                  emptyFolders={activeEmptyFolders}
                  onToggleFolder={handleToggleFolder}
                  onSelectAllFolders={handleSelectAllFolders}
                />
              ) : filteredGroups.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400 px-2">
                    <span>
                      Showing <strong className="text-slate-200 font-mono">{filteredGroups.length}</strong> duplicate sets (
                      {filteredGroups.reduce((acc, g) => acc + g.files.length, 0)} total files)
                    </span>
                    <span className="text-indigo-400 font-medium flex items-center gap-1">
                      <span>1 master original per set is guaranteed safe</span>
                    </span>
                  </div>

                  {filteredGroups.map((group) => (
                    <DuplicateGroupCard
                      key={group.id}
                      group={group}
                      onToggleFile={handleToggleFile}
                      onSelectOnlyThisFileAsOriginal={handleSelectOnlyThisFileAsOriginal}
                      onOpenPreview={(grp, initId) => {
                        setPreviewGroup(grp);
                        setPreviewInitialFileId(initId);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-12 text-center backdrop-blur-md">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-3 shadow-inner border border-indigo-500/20">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-bold text-white">No Duplicates Found</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                    {searchQuery || minSizeFilter > 0
                      ? 'No duplicate files match your active filters or search term.'
                      : `Your ${currentDrive.name} storage has no duplicate files in this category!`}
                  </p>
                  {(searchQuery || minSizeFilter > 0) && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setMinSizeFilter(0);
                      }}
                      className="mt-4 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Floating 1-Tap Delete Action Bar */}
      <OneTapDeleteBar
        selectedDuplicatesCount={selectedDuplicateFiles.length}
        selectedDuplicateBytes={selectedDuplicateBytes}
        selectedEmptyFoldersCount={selectedEmptyFolders.length}
        isSafeQuarantine={settings.safeQuarantineMode}
        onExecuteOneTapClean={handleExecuteOneTapClean}
        isCleaning={isCleaning}
      />

      {/* Side-by-Side Comparison Modal */}
      {previewGroup && (
        <FilePreviewModal
          group={previewGroup}
          initialFileId={previewInitialFileId}
          onClose={() => setPreviewGroup(null)}
          onToggleFile={handleToggleFile}
          onSelectOnlyThisFileAsOriginal={handleSelectOnlyThisFileAsOriginal}
        />
      )}

      {/* Clean Success Celebration Modal */}
      {lastCleanedItem && (
        <CleanSuccessModal
          cleanItem={lastCleanedItem}
          onClose={() => setLastCleanedItem(null)}
          onUndo={handleUndoClean}
        />
      )}

      {/* Safe Quarantine Drawer */}
      <QuarantineDrawer
        isOpen={isQuarantineOpen}
        onClose={() => setIsQuarantineOpen(false)}
        quarantineHistory={quarantineHistory}
        onRestoreSession={handleUndoClean}
        onPermanentlyPurgeQuarantine={handlePermanentlyPurgeQuarantine}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
      />
    </div>
  );
}
