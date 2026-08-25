export type DriveType = 'internal' | 'sdcard' | 'otg' | 'custom';

export type FileCategory = 'all' | 'images' | 'videos' | 'audio' | 'documents' | 'archives' | 'empty_folders';

export interface StorageDrive {
  id: string;
  name: string;
  type: DriveType;
  totalBytes: number;
  usedBytes: number;
  systemBytes: number;
  icon: 'phone' | 'sdcard' | 'usb' | 'folder';
  mountPath: string;
  isReal: boolean;
}

export interface FileItem {
  id: string;
  name: string;
  path: string;
  sizeBytes: number;
  category: Exclude<FileCategory, 'all' | 'empty_folders'>;
  extension: string;
  modifiedAt: string;
  hash: string;
  previewUrl?: string;
  dimensions?: { width: number; height: number };
  durationSec?: number;
  driveId: string;
  isOriginal?: boolean;
  selectedForDeletion: boolean;
  realFileHandle?: FileSystemFileHandle | File;
}

export interface DuplicateGroup {
  id: string;
  hash: string;
  category: Exclude<FileCategory, 'all' | 'empty_folders'>;
  representativeName: string;
  fileSizeBytes: number;
  totalGroupBytes: number;
  potentialSavingsBytes: number;
  files: FileItem[];
  extension: string;
}

export interface EmptyFolderItem {
  id: string;
  name: string;
  path: string;
  driveId: string;
  depth: number;
  modifiedAt: string;
  selectedForDeletion: boolean;
  realDirectoryHandle?: FileSystemDirectoryHandle;
}

export interface ScanResult {
  scanDurationMs: number;
  scannedFilesCount: number;
  scannedFoldersCount: number;
  duplicateGroups: DuplicateGroup[];
  emptyFolders: EmptyFolderItem[];
  totalDuplicateFilesCount: number;
  totalEmptyFoldersCount: number;
  totalDuplicateBytes: number;
  scannedDrive: StorageDrive;
}

export interface CleanupHistoryItem {
  id: string;
  timestamp: string;
  freedBytes: number;
  deletedFilesCount: number;
  deletedFoldersCount: number;
  driveName: string;
  deletedFiles: FileItem[];
  deletedFolders: EmptyFolderItem[];
  wasPermanent: boolean;
}

export type SmartRule = 'keep_oldest' | 'keep_newest' | 'keep_primary_folder' | 'keep_highest_res' | 'select_all' | 'deselect_all';

export interface ScanSettings {
  includeImages: boolean;
  includeVideos: boolean;
  includeAudio: boolean;
  includeDocuments: boolean;
  includeArchives: boolean;
  includeEmptyFolders: boolean;
  minFileSizeBytes: number;
  safeQuarantineMode: boolean; // Recycle bin vs immediate delete
  skipSystemFolders: boolean;
  soundEffects: boolean;
}
