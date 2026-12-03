import { useState } from 'react';
import styled from 'styled-components';
import { resolveAIConfig } from '../../hooks';
import { prepareOfficialStudy, saveOfficialStudy } from '../../services/officialStudy';
import type { ExamCode } from '../../services/studyTrail';

const CurationStl = styled.div`
  margin-top: ${({ theme }) => theme.spacing[4]};

  button {
    padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[4]};
    border: 1px solid ${({ theme }) => theme.colors.border.secondary};
    border-radius: ${({ theme }) => theme.radii.md};
    background: ${({ theme }) => theme.colors.background.secondary};
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

type Topic = Parameters<typeof prepareOfficialStudy>[0];

export function OfficialStudy({ topic, exam, onSaved }: { topic: Topic; exam: ExamCode; onSaved: () => void }) {
  const [draft, setDraft] = useState<Awaited<ReturnType<typeof prepareOfficialStudy>> | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const prepare = async () => {
    setBusy(true);
    setMessage('');
    try {
      const { config, hasCredentials } = await resolveAIConfig();
      if (!hasCredentials) {
        setMessage('A curadoria usa a IA configurada no app. A leitura e o exercício acima já estão disponíveis.');
        return;
      }
      setDraft(await prepareOfficialStudy(topic, exam, config));
    } catch {
      setMessage('A curadoria está indisponível agora. Use a leitura e o exercício acima ou tente de novo.');
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    setMessage('');
    try {
      const count = await saveOfficialStudy(draft);
      setDraft(null);
      setMessage(count === 1 ? '1 cartão adicionado à biblioteca.'
        : count ? `${count} cartões adicionados à biblioteca.` : 'Esses cartões já estão na biblioteca.');
      if (count) onSaved();
    } catch {
      setMessage('Não foi possível salvar os cartões. Tente novamente.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <CurationStl>
      {!draft && <button type="button" disabled={busy} onClick={() => void prepare()}>
        {busy ? 'Preparando reforço...' : 'Preparar reforço com IA'}
      </button>}
      {draft && (
        <>
          <h3>Reforço preparado</h3>
          {draft.reading && <p>{draft.reading.executiveSummary || draft.reading.content}</p>}
          <p>{topic.task}</p>
          {draft.cards.length > 0 ? (
            <>
              <ul>{draft.cards.map(card => (
                <li key={card.front}><strong>{card.front}</strong><br />{card.back}</li>
              ))}</ul>
              <button type="button" disabled={busy} onClick={() => void save()}>
                {busy ? 'Salvando...' : 'Salvar cartões na biblioteca'}
              </button>
            </>
          ) : <p>A preparação não trouxe cartões novos para este tema.</p>}
          <p><a href={draft.content.source.url} target="_blank" rel="noreferrer">Fonte dos cartões no Microsoft Learn</a></p>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </CurationStl>
  );
}
