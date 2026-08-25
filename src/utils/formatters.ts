export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function formatDate(isoOrTimestamp: string): string {
  try {
    const d = new Date(isoOrTimestamp);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return isoOrTimestamp;
  }
}

export function formatDateTime(isoOrTimestamp: string): string {
  try {
    const d = new Date(isoOrTimestamp);
    return `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
  } catch {
    return isoOrTimestamp;
  }
}

export function truncateMiddle(text: string, maxLength = 36): string {
  if (text.length <= maxLength) return text;
  const half = Math.floor((maxLength - 3) / 2);
  return `${text.slice(0, half)}...${text.slice(text.length - half)}`;
}

export async function computeFileHash(file: File): Promise<string> {
  // If file is very small or normal, compute crypto SHA-256
  // For quick duplicate detection on browser files:
  try {
    if (file.size > 20 * 1024 * 1024) {
      // For large files (>20MB), hash header (64KB) + middle (64KB) + tail (64KB) + size
      const sliceSize = 64 * 1024;
      const head = await file.slice(0, sliceSize).arrayBuffer();
      const midPos = Math.floor(file.size / 2);
      const mid = await file.slice(midPos, midPos + sliceSize).arrayBuffer();
      const tail = await file.slice(Math.max(0, file.size - sliceSize)).arrayBuffer();
      
      const combined = new Uint8Array(head.byteLength + mid.byteLength + tail.byteLength);
      combined.set(new Uint8Array(head), 0);
      combined.set(new Uint8Array(mid), head.byteLength);
      combined.set(new Uint8Array(tail), head.byteLength + mid.byteLength);
      
      const hashBuffer = await crypto.subtle.digest('SHA-256', combined);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return `h_${file.size}_` + hashArray.map(b => b.toString(16).padStart(2, '0')).slice(0, 12).join('');
    }

    const arrayBuffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch {
    // Fallback pseudo hash based on size + name + timestamp
    return `hash_${file.name}_${file.size}_${file.lastModified}`;
  }
}
