// In-memory client handoff so a merged PDF passes straight into Label Sorter
// across Next.js client navigation or workspace tab switches with zero re-upload
// and no localStorage size limits.

let pendingFile: File | null = null;

export function setPendingSortFile(file: File): void {
  pendingFile = file;
}

export function consumePendingSortFile(): File | null {
  const file = pendingFile;
  pendingFile = null;
  return file;
}
