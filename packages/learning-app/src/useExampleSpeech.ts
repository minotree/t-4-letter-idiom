import { useCallback, useEffect, useRef, useState } from 'react';
import { useContent } from './content';
import type { SpeechEngine } from './platform';

export function useExampleSpeech() {
  const { speech } = useContent();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const current = useRef<ReturnType<SpeechEngine['create']> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancel = useCallback(() => {
    const owned = current.current;
    current.current = null;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    owned?.stop();
  }, []);
  const stop = useCallback(() => { cancel(); setActiveId(null); }, [cancel]);
  const speak = useCallback((id: string, text: string, slow = false) => {
    stop();
    setError('');
    if (!text.trim()) return;
    if (!speech.supported()) {
      setError('이 기기에서는 단어와 예문 읽기를 지원하지 않아요.');
      return;
    }
    try {
      const separator = /:(?:word|example)$/.test(id) ? -1 : text.indexOf('. ');
      const parts = separator >= 0 ? [text.slice(0, separator), text.slice(separator + 2)] : [text];
      const play = (index: number) => {
        const utterance = speech.create(parts[index].trim(), slow ? 0.75 : 1, { id: id.replace(/:(word|example)$/, ''), part: id.endsWith(':example') || index > 0 ? 'example' : 'word' });
        current.current = utterance;
        setActiveId(id);
        utterance.onstart = () => {
          if (current.current === utterance && timer.current) { clearTimeout(timer.current); timer.current = null; }
        };
        utterance.onend = () => {
          if (current.current !== utterance) return;
          if (index + 1 < parts.length) {
            timer.current = setTimeout(() => {
              timer.current = null;
              if (current.current !== utterance) return;
              try { play(index + 1); }
              catch { stop(); setError('음성을 재생하지 못했어요. 다시 눌러 주세요.'); }
            }, 400);
          } else stop();
        };
        utterance.onerror = () => {
          if (current.current !== utterance) return;
          stop();
          setError('단어와 예문을 읽지 못했어요. 기기의 영어 음성과 네트워크 상태를 확인한 뒤 다시 눌러 주세요.');
        };
        timer.current = setTimeout(() => {
          if (current.current !== utterance) return;
          stop();
          setError('음성 재생이 시작되지 않았어요. 다시 눌러 주세요.');
        }, 10000);
        utterance.start();
      };
      play(0);
    } catch {
      stop();
      setError('단어와 예문을 읽지 못했어요. 잠시 후 다시 눌러 주세요.');
    }
  }, [stop, speech]);
  useEffect(() => {
    const hidden = () => { if (document.hidden) stop(); };
    window.addEventListener('hashchange', stop);
    window.addEventListener('pagehide', stop);
    window.addEventListener('idioms-audio-interrupt', stop);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      cancel();
      window.removeEventListener('hashchange', stop);
      window.removeEventListener('pagehide', stop);
      window.removeEventListener('idioms-audio-interrupt', stop);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [cancel, stop]);
  return { activeId, error, speak, stop };
}
