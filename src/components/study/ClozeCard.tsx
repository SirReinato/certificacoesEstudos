import { useEffect, useState } from 'react';
import styled from 'styled-components';
import type { Flashcard } from '../../types';
import type { CardRating } from '../../utils/sm2';
import { isSpeechSupported, speakItalian, stopSpeech } from '../../services/ttsService';

const ClozeCardStl = styled.div`
  width: 100%;
  max-width: 680px;
  padding: ${({ theme }) => theme.spacing[8]};
  background: ${({ theme }) => theme.colors.background.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  border-radius: ${({ theme }) => theme.radii.xl};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[5]};
`;

const ClozeHeaderStl = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const ClozeBadgeStl = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  background: rgba(5, 150, 105, 0.14);
  color: #059669;
  text-transform: uppercase;
`;

const ClozePromptStl = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xl};
  line-height: ${({ theme }) => theme.lineHeights.relaxed};
  color: ${({ theme }) => theme.colors.text.primary};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`;

const ClozeInputStl = styled.input`
  width: 100%;
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  background: ${({ theme }) => theme.colors.background.secondary};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.fontSizes.base};

  &:focus {
    outline: none;
    border-color: #059669;
    box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.2);
  }
`;

const RevealBtnStl = styled.button`
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[6]};
  border-radius: ${({ theme }) => theme.radii.md};
  border: none;
  background: #059669;
  color: #ffffff;
  font-size: ${({ theme }) => theme.fontSizes.base};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;

  &:hover {
    background: #047857;
  }
`;

const AnswerBoxStl = styled.div`
  padding: ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.background.secondary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const AnswerHighlightStl = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: #059669;
`;

const AudioRowStl = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap;
`;

const AudioButtonStl = styled.button`
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border.secondary};
  background: ${({ theme }) => theme.colors.background.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;

  &:hover {
    border-color: #059669;
    color: #059669;
  }
`;

const RatingButtonsStl = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};
  flex-wrap: wrap;
  justify-content: center;
`;

const RatingBtnStl = styled.button<{ $color: string }>`
  flex: 1;
  min-width: 115px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 2px solid ${({ $color }) => $color};
  background: transparent;
  color: ${({ $color }) => $color};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ $color }) => $color};
    color: #ffffff;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const RatingIntervalStl = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.normal};
  opacity: 0.85;
`;

const ratings: Array<{ key: CardRating; label: string; color: string }> = [
  { key: 'again', label: 'Novamente', color: '#ef4444' },
  { key: 'hard', label: 'Difícil', color: '#f59e0b' },
  { key: 'good', label: 'Bom', color: '#22c55e' },
  { key: 'easy', label: 'Fácil', color: '#3b82f6' },
];

export function ClozeCard({
  card,
  grading,
  getReviewInterval,
  onGrade,
}: {
  card: Flashcard;
  grading: boolean;
  getReviewInterval: (rating: CardRating) => string | undefined;
  onGrade: (rating: CardRating) => Promise<void> | void;
}) {
  const [typed, setTyped] = useState('');
  const [revealed, setRevealed] = useState(false);
  const speechAvailable = isSpeechSupported();
  const audioText = card.languageMeta?.audioText;
  const clozeAnswer = card.languageMeta?.clozeAnswer;

  useEffect(() => {
    return () => stopSpeech();
  }, [card.id]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (!revealed) {
        if ((event.code === 'Space' || event.key === ' ') && !isInput && !target?.closest('button, a[href]')) {
          event.preventDefault();
          setRevealed(true);
        }
        return;
      }

      if (isInput || event.repeat || grading) return;
      const ratingMap: Record<string, CardRating> = {
        '1': 'again',
        '2': 'hard',
        '3': 'good',
        '4': 'easy',
      };
      const rating = ratingMap[event.key];
      if (rating) {
        event.preventDefault();
        void onGrade(rating);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [revealed, grading, onGrade]);

  const typedMatches =
    typed.trim().length > 0 &&
    clozeAnswer &&
    typed.trim().toLowerCase() === clozeAnswer.trim().toLowerCase();

  return (
    <ClozeCardStl>
      <ClozeHeaderStl>
        <ClozeBadgeStl>
          🧩 Lacuna Contextual {card.languageMeta?.cefrLevel ? `· ${card.languageMeta.cefrLevel}` : ''}
        </ClozeBadgeStl>
        {card.tags[0] && (
          <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>{card.tags.slice(0, 3).join(' · ')}</span>
        )}
      </ClozeHeaderStl>

      <ClozePromptStl>{card.front}</ClozePromptStl>

      {!revealed ? (
        <>
          <ClozeInputStl
            type="text"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setRevealed(true);
              }
            }}
            placeholder="Opcional: digite a palavra faltante e pressione Enter..."
            aria-label="Resposta da lacuna"
          />
          <RevealBtnStl type="button" onClick={() => setRevealed(true)}>
            Mostrar resposta (Espaço)
          </RevealBtnStl>
        </>
      ) : (
        <>
          <AnswerBoxStl>
            {clozeAnswer && <AnswerHighlightStl>Resposta: {clozeAnswer}</AnswerHighlightStl>}
            {typed.trim() && clozeAnswer && (
              <div style={{ fontSize: '0.85rem', color: typedMatches ? '#059669' : '#d97706' }}>
                {typedMatches ? '✅ Você acertou a grafia!' : `Você digitou: "${typed.trim()}"`}
              </div>
            )}
            <div>{card.back}</div>
            {card.languageMeta?.phoneticHint && (
              <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
                🗣️ Pronúncia: {card.languageMeta.phoneticHint}
              </div>
            )}
            {card.languageMeta?.grammarNote && (
              <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>
                📝 {card.languageMeta.grammarNote}
              </div>
            )}
            {speechAvailable && audioText && (
              <AudioRowStl>
                <AudioButtonStl type="button" onClick={() => speakItalian(audioText, 1)}>
                  🔊 Ouvir frase (1x)
                </AudioButtonStl>
                <AudioButtonStl type="button" onClick={() => speakItalian(audioText, 0.75)}>
                  🐢 Lento (0.75x)
                </AudioButtonStl>
              </AudioRowStl>
            )}
          </AnswerBoxStl>

          <div style={{ textAlign: 'center', fontSize: '0.8rem', opacity: 0.75 }}>
            Atalhos: 1 Novamente · 2 Difícil · 3 Bom · 4 Fácil
          </div>

          <RatingButtonsStl role="group" aria-label="Avaliar dificuldade do card">
            {ratings.map((r) => (
              <RatingBtnStl
                key={r.key}
                type="button"
                $color={r.color}
                disabled={grading}
                onClick={() => void onGrade(r.key)}
              >
                {r.label}
                {getReviewInterval(r.key) && (
                  <RatingIntervalStl>{getReviewInterval(r.key)}</RatingIntervalStl>
                )}
              </RatingBtnStl>
            ))}
          </RatingButtonsStl>
        </>
      )}
    </ClozeCardStl>
  );
}
