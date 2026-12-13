// 올리기 전에 브라우저에서 이미지를 줄인다 (업로드 크기 · DB 용량 절약)

function load(file: File): Promise<HTMLImageElement> {
  return new Promise((ok, fail) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('이미지를 읽을 수 없습니다.')); };
    img.src = url;
  });
}

/**
 * 긴 변이 maxSide 보다 크거나 파일이 maxBytes 보다 크면 다시 그려서 줄인다.
 * keepPng: PNG(투명 배경)는 PNG로 유지 (캐릭터 이미지). 그 외는 JPEG.
 */
export async function shrinkImage(file: File, maxSide: number, maxBytes: number, keepPng = false, quality = 0.85): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  const img = await load(file);
  const w0 = img.naturalWidth, h0 = img.naturalHeight;
  if (Math.max(w0, h0) <= maxSide && file.size <= maxBytes) return file;
  const k = Math.min(1, maxSide / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  const png = keepPng && file.type === 'image/png';
  if (!png) { ctx.fillStyle = '#101218'; ctx.fillRect(0, 0, w, h); }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  const type = png ? 'image/png' : 'image/jpeg';
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
  if (!blob || blob.size >= file.size) return file;
  const name = file.name.replace(/\.[^.]+$/, '') + (png ? '.png' : '.jpg');
  return new File([blob], name, { type });
}

/** 캐릭터 이미지: 긴 변 1024px · 2.5MB 이하 (PNG 투명 배경 유지) */
export const shrinkChar = (f: File) => shrinkImage(f, 1024, 2.5 * 1024 * 1024, true);
/** 탑승 인증 · 보상 캡처: 긴 변 1600px · 600KB 이하 JPEG */
export const shrinkProof = (f: File) => shrinkImage(f, 1600, 600 * 1024);
/** 전투력 캡처: 글자 인식을 위해 크기는 그대로, 3.5MB가 넘을 때만 고화질 JPEG로 */
export const shrinkSync = (f: File) => shrinkImage(f, 100000, 3.5 * 1024 * 1024, false, 0.92);

/** 클립보드의 이미지를 파일로 읽는다. 이미지가 없으면 빈 배열, 브라우저가 막으면 오류. */
export async function readClipboardImages(name = '붙여넣은 이미지.png'): Promise<File[]> {
  const items = await navigator.clipboard.read();
  const out: File[] = [];
  for (const it of items) {
    const t = it.types.find((x) => x.startsWith('image/'));
    if (t) out.push(new File([await it.getType(t)], name, { type: t }));
  }
  return out;
}

/** 붙여넣기(Ctrl+V) 이벤트에서 이미지 파일만 꺼낸다. */
export function pastedImages(e: ClipboardEvent): File[] {
  return Array.from(e.clipboardData?.items ?? []).filter((it) => it.kind === 'file' && it.type.startsWith('image/'))
    .map((it) => it.getAsFile()).filter((f): f is File => !!f);
}

export const CLIP_EMPTY = '클립보드에 이미지가 없어요. 이미지를 복사한 뒤 다시 눌러 주세요.';
export const CLIP_BLOCKED = '브라우저가 클립보드 읽기를 막았어요. Ctrl+V(맥은 ⌘+V)로 붙여넣어 주세요.';
