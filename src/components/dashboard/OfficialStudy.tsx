import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../services/supabaseClient';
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
type Draft = Awaited<ReturnType<typeof prepareOfficialStudy>>;

const prepared = new Map<string, { expiresAt: number; result: Promise<Draft | null> }>();
const draftLifetime = 24 * 60 * 60 * 1000;

function getDraft(key: string, topic: Topic, exam: ExamCode) {
  const entry = prepared.get(key);
  if (entry && entry.expiresAt > Date.now()) return entry.result;
  const result = resolveAIConfig().then(({ config, hasCredentials }) =>
    hasCredentials ? prepareOfficialStudy(topic, exam, config) : null);
  prepared.set(key, { expiresAt: Date.now() + draftLifetime, result });
  void result.then(draft => {
    if (!draft) prepared.delete(key);
  }, () => prepared.delete(key));
  return result;
}

export function OfficialStudy({ topic, exam, openOnArrival, onSaved }: {
  topic: Topic;
  exam: ExamCode;
  openOnArrival: boolean;
  onSaved: () => void;
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const cacheKey = useRef<string | null>(null);
  const mounted = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const prepare = useCallback(async () => {
    setBusy(true);
    setMessage('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const key = `${session.user.id}:${exam}:${topic.id}`;
      cacheKey.current = key;
      const result = await getDraft(key, topic, exam);
      if (!mounted.current) return;
      if (result) setDraft(result);
      else setMessage('Configure a IA para preparar a leitura aqui. O Microsoft Learn já está disponível.');
    } catch {
      if (mounted.current) setMessage('A preparação falhou. Abra o Microsoft Learn ou tente novamente.');
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, [exam, topic]);

  const initialPrepare = useRef(prepare);
  useEffect(() => {
    mounted.current = true;
    void initialPrepare.current();
    return () => { mounted.current = false; };
  }, []);

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    setMessage('');
    try {
      const count = await saveOfficialStudy(draft);
      const savedDraft = { ...draft, cards: [] };
      if (cacheKey.current) prepared.set(cacheKey.current, {
        expiresAt: Date.now() + draftLifetime, result: Promise.resolve(savedDraft),
      });
      setDraft(savedDraft);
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
      <p><a href={topic.url} target="_blank" rel="noreferrer">Ler no Microsoft Learn</a></p>
      {draft && (
        <details open={openOnArrival || undefined}>
          <summary>Estudar o reforço preparado</summary>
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
          ) : !message && <p>Sem cartões novos para adicionar.</p>}
          <p><a href={draft.content.source.url} target="_blank" rel="noreferrer">Fonte dos cartões no Microsoft Learn</a></p>
        </details>
      )}
      {message && <p role="status">{message}</p>}
    </CurationStl>
  );
}
