import { isHidden } from "./folder";

/** Ficheiro escolhido ou largado, com o caminho relativo à pasta de origem. */
export type PickedFile = {
  key: string;
  file: File;
  path: string;
  /** SHA-256 do conteúdo; indefinido enquanto está a ser calculado */
  hash?: string;
  /** O browser não conseguiu ler o ficheiro (ex.: foi movido ou apagado) */
  unreadable?: boolean;
};

export function toPicked(file: File, path?: string): PickedFile {
  const p = path || file.webkitRelativePath || file.name;
  return { key: `${p}|${file.size}|${file.lastModified}`, file, path: p };
}

/** Junta ficheiros à selecção, sem repetir os que já lá estão nem os ocultos (.DS_Store, etc.). */
export function mergePicked(current: PickedFile[], incoming: PickedFile[]): PickedFile[] {
  const keys = new Set(current.map((p) => p.key));
  const added: PickedFile[] = [];
  for (const p of incoming) {
    if (keys.has(p.key) || isHidden(p.path)) continue;
    keys.add(p.key);
    added.push(p);
  }
  return added.length ? [...current, ...added] : current;
}

const readBatch = (reader: FileSystemDirectoryReader) =>
  new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));

async function walk(entry: FileSystemEntry): Promise<PickedFile[]> {
  if (entry.isFile) {
    const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject));
    return [toPicked(file, entry.fullPath.replace(/^\//, ""))];
  }
  const reader = (entry as FileSystemDirectoryEntry).createReader();
  const out: PickedFile[] = [];
  // readEntries devolve no máximo 100 entradas de cada vez: repete até vir vazio.
  for (let entries = await readBatch(reader); entries.length > 0; entries = await readBatch(reader)) {
    for (const e of entries) out.push(...(await walk(e)));
  }
  return out;
}

/** Lê o que foi largado na área: ficheiros soltos e pastas, com as subpastas. */
export async function filesFromDrop(data: DataTransfer): Promise<PickedFile[]> {
  // As entradas têm de ser pedidas já: o DataTransfer fica vazio depois do evento.
  const entries = Array.from(data.items)
    .filter((i) => i.kind === "file")
    .map((i) => i.webkitGetAsEntry());
  const loose = Array.from(data.files);
  if (entries.length === 0 || entries.some((e) => e === null)) return loose.map((f) => toPicked(f));
  return (await Promise.all(entries.map((e) => walk(e!)))).flat();
}
