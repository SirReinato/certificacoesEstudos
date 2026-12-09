import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { resolveAIConfig } from '../../hooks';
import { getItalianTrail } from '../../services/italianTrack';
import {
  generateDailyItalianStory,
  generateItalianModuleLesson,
  getWeakItalianTerms,
  type DailyItalianFormat,
} from '../../services/italianStudyService';
import type { CefrLevel, Content, Flashcard } from '../../types';

const PanelGridStl = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr));
  gap: ${({ theme }) => theme.spacing[6]};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const PanelCardStl = styled.div`
  background: ${({ theme }) => theme.colors.background.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[6]};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
`;

const PanelHeaderStl = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap;
`;

const PanelTitleStl = styled.h3`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
`;

const LevelBadgeStl = styled.span`
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  background: rgba(5, 150, 105, 0.14);
  color: #059669;
`;

const ProgressBarStl = styled.div`
  height: 8px;
  background: ${({ theme }) => theme.colors.background.tertiary};
  border-radius: ${({ theme }) => theme.radii.full};
  overflow: hidden;
`;

const ProgressFillStl = styled.div<{ $progress: number }>`
  height: 100%;
  width: ${({ $progress }) => Math.min(100, Math.max(0, $progress))}%;
  background: linear-gradient(90deg, #059669 0%, #10b981 100%);
  border-radius: ${({ theme }) => theme.radii.full};
  transition: width ${({ theme }) => theme.transitions.normal};
`;

const LevelChipsRowStl = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap;
`;

const LevelChipStl = styled.span<{ $done?: boolean }>`
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  background: ${({ theme, $done }) =>
    $done ? 'rgba(5, 150, 105, 0.14)' : theme.colors.background.secondary};
  color: ${({ theme, $done }) => ($done ? '#059669' : theme.colors.text.secondary)};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
`;

const ModuleBoxStl = styled.div`
  padding: ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.background.secondary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const FieldRowStl = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: ${({ theme }) => theme.spacing[3]};
`;

const FieldLabelStl = styled.label`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const SelectStl = styled.select`
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  background: ${({ theme }) => theme.colors.background.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const InputStl = styled.input`
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  background: ${({ theme }) => theme.colors.background.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const RecycleBoxStl = styled.div`
  padding: ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.md};
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.3);
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const ActionBtnStl = styled.button`
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.md};
  border: none;
  background: #059669;
  color: #ffffff;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;

  &:hover:not(:disabled) {
    background: #047857;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ErrorMsgStl = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.error.main};
`;

const DAILY_FORMATS: DailyItalianFormat[] = [
  'Diálogo Cotidiano',
  'Micro-história',
  'Cultura Italiana',
  'Viagem & Gastronomia',
  'Tema Livre',
];

export function ItalianDashboardPanel({
  contents,
  cards,
  onGenerated,
}: {
  contents: Content[];
  cards: Flashcard[];
  onGenerated: (contentId: string) => void;
}) {
  const trail = getItalianTrail(contents, cards);
  const recommended = trail.difficulty ?? trail.next;
  const progressPercent = trail.total > 0 ? Math.round((trail.completed / trail.total) * 100) : 0;

  const [level, setLevel] = useState<CefrLevel>(trail.currentLevel);
  const [format, setFormat] = useState<DailyItalianFormat>('Diálogo Cotidiano');
  const [customTopic, setCustomTopic] = useState('');
  const [weakTerms, setWeakTerms] = useState<string[]>([]);
  const [busyModule, setBusyModule] = useState(false);
  const [busyDaily, setBusyDaily] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getWeakItalianTerms(5)
      .then((terms) => {
        if (active) setWeakTerms(terms);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [cards]);

  const handleModuleAction = async () => {
    if (!recommended) return;
    const existing = recommended.materials[0];
    if (existing) {
      onGenerated(existing.id);
      return;
    }

    setBusyModule(true);
    setErrorMsg(null);
    try {
      const { config, hasCredentials } = await resolveAIConfig();
      if (!hasCredentials) {
        throw new Error('Configure um provedor de IA em Configurações para gerar a aula.');
      }
      const result = await generateItalianModuleLesson(recommended, config);
      onGenerated(result.contentId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível gerar a aula do módulo.');
    } finally {
      setBusyModule(false);
    }
  };

  const handleDailyStory = async () => {
    setBusyDaily(true);
    setErrorMsg(null);
    try {
      const { config, hasCredentials } = await resolveAIConfig();
      if (!hasCredentials) {
        throw new Error('Configure um provedor de IA em Configurações para gerar o texto diário.');
      }
      const result = await generateDailyItalianStory({ level, format, customTopic }, config);
      onGenerated(result.contentId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível gerar o texto diário.');
    } finally {
      setBusyDaily(false);
    }
  };

  return (
    <PanelGridStl aria-label="Trilha Guiada e Texto Diário em Italiano">
      <PanelCardStl>
        <PanelHeaderStl>
          <PanelTitleStl>🇮🇹 Trilha Guiada (A0 → A2)</PanelTitleStl>
          <LevelBadgeStl>
            Nível atual: {trail.currentLevel} · {progressPercent}%
          </LevelBadgeStl>
        </PanelHeaderStl>

        <ProgressBarStl>
          <ProgressFillStl $progress={progressPercent} />
        </ProgressBarStl>

        <LevelChipsRowStl>
          {trail.byLevel.map((lvl) => (
            <LevelChipStl key={lvl.level} $done={lvl.completed === lvl.total}>
              {lvl.level}: {lvl.completed}/{lvl.total} módulos
            </LevelChipStl>
          ))}
        </LevelChipsRowStl>

        {recommended ? (
          <ModuleBoxStl>
            <strong>
              {trail.difficulty ? '🔁 Reforço recomendado: ' : `Módulo ${recommended.order} (${recommended.level}): `}
              {recommended.title}
            </strong>
            <span style={{ fontSize: '0.875rem', opacity: 0.85 }}>{recommended.objective}</span>
            <span style={{ fontSize: '0.8rem', opacity: 0.75 }}>Foco: {recommended.grammarFocus}</span>
            <ActionBtnStl
              type="button"
              disabled={busyModule || busyDaily}
              onClick={() => void handleModuleAction()}
            >
              {busyModule
                ? 'Gerando aula e cartões...'
                : recommended.materials[0]
                  ? 'Abrir Aula do Módulo'
                  : '🤖 Gerar Aula do Módulo com IA'}
            </ActionBtnStl>
          </ModuleBoxStl>
        ) : (
          <ModuleBoxStl>
            <strong>Parabéns! Você dominou todos os 18 módulos de A0 a A2.</strong>
            <span style={{ fontSize: '0.875rem', opacity: 0.85 }}>
              Continue praticando com textos diários no nível B1 e revisões SM-2.
            </span>
          </ModuleBoxStl>
        )}
      </PanelCardStl>

      <PanelCardStl>
        <PanelHeaderStl>
          <PanelTitleStl>✨ Texto Diário em Italiano com IA</PanelTitleStl>
          <LevelBadgeStl>40% Leitura · 60% Contexto</LevelBadgeStl>
        </PanelHeaderStl>

        <FieldRowStl>
          <FieldLabelStl>
            Nível CEFR
            <SelectStl value={level} onChange={(e) => setLevel(e.target.value as CefrLevel)}>
              <option value="A0">A0 — Iniciante Zero</option>
              <option value="A1">A1 — Básico</option>
              <option value="A2">A2 — Pré-intermediário</option>
              <option value="B1">B1 — Intermediário</option>
            </SelectStl>
          </FieldLabelStl>

          <FieldLabelStl>
            Formato
            <SelectStl
              value={format}
              onChange={(e) => setFormat(e.target.value as DailyItalianFormat)}
            >
              {DAILY_FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </SelectStl>
          </FieldLabelStl>
        </FieldRowStl>

        <FieldLabelStl>
          Tema livre (opcional)
          <InputStl
            type="text"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            placeholder="Ex: Pedindo um gelato em Roma, comprando bilhete de trem..."
          />
        </FieldLabelStl>

        {weakTerms.length > 0 && (
          <RecycleBoxStl>
            <strong>♻️ Reciclando seus erros recentes:</strong> {weakTerms.join(', ')}
          </RecycleBoxStl>
        )}

        {errorMsg && <ErrorMsgStl role="alert">{errorMsg}</ErrorMsgStl>}

        <ActionBtnStl
          type="button"
          disabled={busyDaily || busyModule}
          onClick={() => void handleDailyStory()}
        >
          {busyDaily ? 'Gerando leitura e cartões...' : '✨ Gerar Leitura & Cards de Hoje'}
        </ActionBtnStl>
      </PanelCardStl>
    </PanelGridStl>
  );
}
