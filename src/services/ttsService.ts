/**
 * Serviço de Pronúncia (TTS) via Web Speech API (it-IT)
 * Custo zero no navegador com fallback silencioso quando indisponível.
 */

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignora falhas de ambientes sem áudio ativo
  }
}

function pickItalianVoice(): SpeechSynthesisVoice | undefined {
  if (!isSpeechSupported()) return undefined;
  try {
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang.toLowerCase() === 'it-it') ??
      voices.find((v) => v.lang.toLowerCase().startsWith('it'))
    );
  } catch {
    return undefined;
  }
}

export function speakItalian(text: string, rate: 1 | 0.75 = 1): boolean {
  const clean = text.trim();
  if (!clean || !isSpeechSupported()) return false;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'it-IT';
    utterance.rate = rate;
    const voice = pickItalianVoice();
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
