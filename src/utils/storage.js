import defaultUserState from '../data/user/defaultUserState.json';

const STORAGE_KEY = 'al_othmaniyah_workshop_v1';

export function loadUserState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredCloneSafe(defaultUserState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredCloneSafe(defaultUserState),
      ...parsed,
      prefs: { ...defaultUserState.prefs, ...(parsed.prefs || {}) },
      customWiring: { ...defaultUserState.customWiring, ...(parsed.customWiring || {}) }
    };
  } catch (e) {
    return structuredCloneSafe(defaultUserState);
  }
}

export function saveUserState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Storage quota warning:', e);
  }
}

export function resetUserState() {
  const fresh = structuredCloneSafe(defaultUserState);
  saveUserState(fresh);
  return fresh;
}

export function exportUserJson(state, includeImages = true) {
  const copy = structuredCloneSafe(state);
  if (!includeImages && Array.isArray(copy.notes)) {
    copy.notes = copy.notes.map((n) => ({ ...n, images: [] }));
  }
  const blob = new Blob([JSON.stringify(copy, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `al-othmaniyah-${includeImages ? 'full' : 'text'}-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function structuredCloneSafe(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export async function compressImageToWebp(file, maxW = 1024, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = c.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = c.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
