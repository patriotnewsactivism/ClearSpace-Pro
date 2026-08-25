import { StorageDrive, FileItem, EmptyFolderItem, DuplicateGroup, ScanResult, FileCategory } from '../types';
import { computeFileHash } from './formatters';
import { soundFX } from './audio';

export interface ScanProgressCallback {
  (progress: {
    phase: 'indexing' | 'hashing' | 'detecting_empty' | 'complete';
    percent: number;
    currentPath: string;
    filesScanned: number;
    foldersScanned: number;
    duplicatesFound: number;
    emptyFoldersFound: number;
    bytesScanned: number;
    currentSpeedMBs: number;
  }): void;
}

export function groupDuplicates(files: FileItem[]): DuplicateGroup[] {
  const mapByHash = new Map<string, FileItem[]>();

  for (const f of files) {
    const list = mapByHash.get(f.hash) || [];
    list.push(f);
    mapByHash.set(f.hash, list);
  }

  const groups: DuplicateGroup[] = [];

  for (const [hash, groupFiles] of mapByHash.entries()) {
    if (groupFiles.length > 1) {
      // Sort so the oldest / primary is first
      groupFiles.sort((a, b) => new Date(a.modifiedAt).getTime() - new Date(b.modifiedAt).getTime());
      
      // Determine original: if none has isOriginal, the first (oldest) is original
      const hasOriginal = groupFiles.some(f => f.isOriginal);
      if (!hasOriginal && groupFiles.length > 0) {
        groupFiles[0].isOriginal = true;
        for (let i = 1; i < groupFiles.length; i++) {
          groupFiles[i].isOriginal = false;
          groupFiles[i].selectedForDeletion = true;
        }
      }

      const fileSizeBytes = groupFiles[0].sizeBytes;
      const totalGroupBytes = fileSizeBytes * groupFiles.length;
      // Potential savings is size * (count - 1)
      const potentialSavingsBytes = fileSizeBytes * (groupFiles.length - 1);

      groups.push({
        id: `grp_${hash.slice(0, 16)}`,
        hash,
        category: groupFiles[0].category,
        representativeName: groupFiles[0].name,
        fileSizeBytes,
        totalGroupBytes,
        potentialSavingsBytes,
        files: groupFiles,
        extension: groupFiles[0].extension,
      });
    }
  }

  // Sort groups by potential savings descending
  return groups.sort((a, b) => b.potentialSavingsBytes - a.potentialSavingsBytes);
}

// Simulated scan for mock phone drives
export async function runSimulatedDriveScan(
  drive: StorageDrive,
  mockFiles: FileItem[],
  mockEmptyFolders: EmptyFolderItem[],
  onProgress?: ScanProgressCallback
): Promise<ScanResult> {
  const startTime = Date.now();
  const totalSteps = 45;
  const totalFilesToScan = Math.floor(Math.random() * 800) + 1420;
  const totalFoldersToScan = Math.floor(Math.random() * 120) + 260;

  const fakePaths = [
    `${drive.mountPath}/DCIM/Camera/`,
    `${drive.mountPath}/WhatsApp/Media/WhatsApp Images/`,
    `${drive.mountPath}/Download/Telegram/`,
    `${drive.mountPath}/Documents/Finance/`,
    `${drive.mountPath}/Android/data/com.android.providers.media/`,
    `${drive.mountPath}/Music/Albums/2024/`,
    `${drive.mountPath}/Movies/Instagram/`,
    `${drive.mountPath}/Android/data/com.supercell.clashroyale/cache/`,
    `${drive.mountPath}/Pictures/Screenshots/`,
    `${drive.mountPath}/LOST.DIR/`,
    `${drive.mountPath}/Backup/Daily/`,
  ];

  for (let step = 1; step <= totalSteps; step++) {
    const percent = Math.min(100, Math.round((step / totalSteps) * 100));
    const randomPath = fakePaths[step % fakePaths.length] + `file_${step * 34}.${step % 2 === 0 ? 'jpg' : 'mp4'}`;
    const filesScanned = Math.round((step / totalSteps) * totalFilesToScan);
    const foldersScanned = Math.round((step / totalSteps) * totalFoldersToScan);
    const currentSpeedMBs = 380 + Math.round(Math.random() * 220);

    if (onProgress) {
      onProgress({
        phase: step < 25 ? 'indexing' : step < 40 ? 'hashing' : 'detecting_empty',
        percent,
        currentPath: randomPath,
        filesScanned,
        foldersScanned,
        duplicatesFound: Math.min(mockFiles.length, Math.round((step / 35) * mockFiles.length)),
        emptyFoldersFound: Math.min(mockEmptyFolders.length, Math.round((step / 40) * mockEmptyFolders.length)),
        bytesScanned: Math.round((step / totalSteps) * (drive.usedBytes * 0.7)),
        currentSpeedMBs,
      });
    }

    if (step % 5 === 0) {
      soundFX.playScanTick();
    }

    // Small async delay to feel lightning-fast yet visible & satisfying
    await new Promise((r) => setTimeout(r, 45));
  }

  // Clone files to ensure fresh selection states
  const clonedFiles: FileItem[] = mockFiles.map(f => ({
    ...f,
    selectedForDeletion: !f.isOriginal,
  }));

  const duplicateGroups = groupDuplicates(clonedFiles);
  const totalDuplicateBytes = duplicateGroups.reduce((acc, g) => acc + g.potentialSavingsBytes, 0);

  const clonedEmptyFolders: EmptyFolderItem[] = mockEmptyFolders.map(ef => ({
    ...ef,
    selectedForDeletion: true,
  }));

  if (onProgress) {
    onProgress({
      phase: 'complete',
      percent: 100,
      currentPath: 'Scan Complete',
      filesScanned: totalFilesToScan,
      foldersScanned: totalFoldersToScan,
      duplicatesFound: clonedFiles.length,
      emptyFoldersFound: clonedEmptyFolders.length,
      bytesScanned: drive.usedBytes,
      currentSpeedMBs: 480,
    });
  }

  soundFX.playSuccess();

  return {
    scanDurationMs: Date.now() - startTime,
    scannedFilesCount: totalFilesToScan,
    scannedFoldersCount: totalFoldersToScan,
    duplicateGroups,
    emptyFolders: clonedEmptyFolders,
    totalDuplicateFilesCount: clonedFiles.length,
    totalEmptyFoldersCount: clonedEmptyFolders.length,
    totalDuplicateBytes,
    scannedDrive: drive,
  };
}

// Real File System Directory Scanner (Web File System Access API & File List)
export async function scanRealFileList(
  files: File[],
  driveName: string,
  onProgress?: ScanProgressCallback
): Promise<ScanResult> {
  const startTime = Date.now();
  const totalFiles = files.length;
  const fileItems: FileItem[] = [];
  const folderPaths = new Set<string>();
  const foldersWithFiles = new Set<string>();

  let filesScanned = 0;
  let bytesScanned = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    filesScanned++;
    bytesScanned += file.size;

    const relPath = (file as unknown as { webkitRelativePath?: string }).webkitRelativePath || file.name;
    const pathParts = relPath.split('/');
    if (pathParts.length > 1) {
      const folderPath = pathParts.slice(0, -1).join('/');
      folderPaths.add(folderPath);
      foldersWithFiles.add(folderPath);
      // Also register ancestor paths
      for (let p = 1; p < pathParts.length - 1; p++) {
        folderPaths.add(pathParts.slice(0, p).join('/'));
      }
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    let category: Exclude<FileCategory, 'all' | 'empty_folders'> = 'documents';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'dng', 'bmp', 'svg'].includes(ext)) {
      category = 'images';
    } else if (['mp4', 'mkv', 'mov', 'avi', '3gp', 'webm'].includes(ext)) {
      category = 'videos';
    } else if (['mp3', 'wav', 'm4a', 'aac', 'flac', 'ogg', 'opus'].includes(ext)) {
      category = 'audio';
    } else if (['zip', 'rar', '7z', 'tar', 'gz', 'apk', 'obb', 'iso'].includes(ext)) {
      category = 'archives';
    }

    // Compute hash for file
    const hash = await computeFileHash(file);

    let previewUrl: string | undefined;
    if (category === 'images' && file.size < 15 * 1024 * 1024) {
      previewUrl = URL.createObjectURL(file);
    }

    fileItems.push({
      id: `real_${i}_${file.name}`,
      name: file.name,
      path: `/${relPath}`,
      sizeBytes: file.size,
      category,
      extension: ext,
      modifiedAt: new Date(file.lastModified).toISOString(),
      hash,
      previewUrl,
      driveId: 'custom',
      isOriginal: false,
      selectedForDeletion: false,
      realFileHandle: file,
    });

    if (onProgress && (i % 5 === 0 || i === files.length - 1)) {
      const percent = Math.round(((i + 1) / totalFiles) * 100);
      onProgress({
        phase: 'hashing',
        percent,
        currentPath: relPath,
        filesScanned,
        foldersScanned: folderPaths.size,
        duplicatesFound: 0,
        emptyFoldersFound: 0,
        bytesScanned,
        currentSpeedMBs: 180,
      });
    }
  }

  // Detect empty folders (folders discovered that had 0 direct files)
  const emptyFolders: EmptyFolderItem[] = [];
  let folderIndex = 0;
  for (const fPath of folderPaths) {
    if (!foldersWithFiles.has(fPath)) {
      folderIndex++;
      emptyFolders.push({
        id: `real_ef_${folderIndex}`,
        name: fPath.split('/').pop() || fPath,
        path: `/${fPath}`,
        driveId: 'custom',
        depth: fPath.split('/').length,
        modifiedAt: new Date().toISOString(),
        selectedForDeletion: true,
      });
    }
  }

  const duplicateGroups = groupDuplicates(fileItems);
  const totalDuplicateBytes = duplicateGroups.reduce((acc, g) => acc + g.potentialSavingsBytes, 0);

  const customDrive: StorageDrive = {
    id: 'custom',
    name: driveName,
    type: 'custom',
    totalBytes: Math.max(bytesScanned * 1.5, 32 * 1024 * 1024 * 1024),
    usedBytes: bytesScanned,
    systemBytes: 100 * 1024 * 1024,
    icon: 'folder',
    mountPath: `/${driveName}`,
    isReal: true,
  };

  soundFX.playSuccess();

  return {
    scanDurationMs: Date.now() - startTime,
    scannedFilesCount: filesScanned,
    scannedFoldersCount: folderPaths.size,
    duplicateGroups,
    emptyFolders,
    totalDuplicateFilesCount: fileItems.filter(f => f.selectedForDeletion).length,
    totalEmptyFoldersCount: emptyFolders.length,
    totalDuplicateBytes,
    scannedDrive: customDrive,
  };
}
