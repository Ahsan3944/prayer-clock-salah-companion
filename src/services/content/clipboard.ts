export interface CopyResult {
  ok: boolean;
  method: 'clipboard' | 'execCommand' | 'failed';
}

export async function copyTextSafely(text: string): Promise<CopyResult> {
  if (!text) return { ok: false, method: 'failed' };

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return { ok: true, method: 'clipboard' };
    } catch {
      // fall through to textarea fallback
    }
  }

  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied ? { ok: true, method: 'execCommand' } : { ok: false, method: 'failed' };
    } catch {
      return { ok: false, method: 'failed' };
    }
  }

  return { ok: false, method: 'failed' };
}

export async function shareContentSafely(params: {
  title: string;
  text: string;
  url?: string;
}): Promise<{ ok: boolean; method: 'share' | 'clipboard' | 'failed' }> {
  const fullText = params.url ? `${params.text}\n${params.url}` : params.text;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: params.title,
        text: params.text,
        url: params.url,
      });
      return { ok: true, method: 'share' };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return { ok: false, method: 'failed' };
      }
      // Fall through to copy
    }
  }

  const copied = await copyTextSafely(fullText);
  return { ok: copied.ok, method: copied.ok ? 'clipboard' : 'failed' };
}
