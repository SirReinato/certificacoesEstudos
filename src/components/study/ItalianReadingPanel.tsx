import { useEffect, useState } from 'react';
import styled from 'styled-components';
import type { StudyGuideSection } from '../../types';
import { isSpeechSupported, speakItalian, stopSpeech } from '../../services/ttsService';

const PanelToolbarStl = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  background: ${({ theme }) => theme.colors.background.secondary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  border-radius: ${({ theme }) => theme.radii.md};
`;

const ToggleAllBtnStl = styled.button`
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border.secondary};
  background: ${({ theme }) => theme.colors.background.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.brand.primary};
  }
`;

const SectionBlockStl = styled.section`
  & > h3 {
    scroll-margin-top: 6rem;
  }
  & + & {
    margin-top: ${({ theme }) => theme.spacing[8]};
    padding-top: ${({ theme }) => theme.spacing[6]};
    border-top: 1px solid ${({ theme }) => theme.colors.border.primary};
  }
`;

const SectionTitleStl = styled.h3`
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const SectionTextStl = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  line-height: ${({ theme }) => theme.lineHeights.relaxed};
  margin-bottom: ${({ theme }) => theme.spacing[3]};
`;

const ParagraphListStl = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]};
  margin: ${({ theme }) => theme.spacing[4]} 0;
`;

const SentenceCardStl = styled.div`
  padding: ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.background.secondary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
`;

const SentenceTopRowStl = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[3]};
  flex-wrap: wrap;
`;

const ItalianTextStl = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: ${({ theme }) => theme.lineHeights.relaxed};
  flex: 1;
  min-width: 220px;
`;

const SentenceControlsStl = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap;
`;

const MiniActionBtnStl = styled.button<{ $active?: boolean }>`
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme, $active }) => ($active ? '#059669' : theme.colors.border.primary)};
  background: ${({ theme, $active }) => ($active ? 'rgba(5, 150, 105, 0.12)' : theme.colors.background.primary)};
  color: ${({ theme, $active }) => ($active ? '#059669' : theme.colors.text.secondary)};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;

  &:hover {
    border-color: #059669;
    color: #059669;
  }
`;

const PhoneticHintStl = styled.div`
  margin-top: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.text.tertiary};
`;

const TranslationBoxStl = styled.div`
  margin-top: ${({ theme }) => theme.spacing[2]};
  padding-top: ${({ theme }) => theme.spacing[2]};
  border-top: 1px dashed ${({ theme }) => theme.colors.border.primary};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const VocabTableStl = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin: ${({ theme }) => theme.spacing[4]} 0;
  font-size: ${({ theme }) => theme.fontSizes.sm};

  th,
  td {
    text-align: left;
    padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
    border-bottom: 1px solid ${({ theme }) => theme.colors.border.primary};
    vertical-align: top;
  }

  th {
    font-size: ${({ theme }) => theme.fontSizes.xs};
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: ${({ theme }) => theme.colors.text.tertiary};
  }
`;

const CalloutBaseStl = styled.div<{ $border: string; $bg: string }>`
  margin-top: ${({ theme }) => theme.spacing[4]};
  padding: ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.md};
  border-left: 4px solid ${({ $border }) => $border};
  background: ${({ $bg }) => $bg};

  h4 {
    margin: 0 0 ${({ theme }) => theme.spacing[2]};
    font-size: ${({ theme }) => theme.fontSizes.sm};
  }

  ul {
    margin: 0;
    padding-left: ${({ theme }) => theme.spacing[5]};
  }

  li + li {
    margin-top: ${({ theme }) => theme.spacing[1]};
  }
`;

export function ItalianReadingPanel({ sections }: { sections: StudyGuideSection[] }) {
  const [showAll, setShowAll] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const speechAvailable = isSpeechSupported();

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const toggleItem = (key: string) => {
    setRevealed((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div>
      <PanelToolbarStl>
        <span style={{ fontSize: '0.875rem' }}>
          Leia e ouça primeiro pelo contexto; revele a tradução apenas quando precisar confirmar.
        </span>
        <ToggleAllBtnStl type="button" onClick={() => setShowAll((prev) => !prev)}>
          {showAll ? '🙈 Ocultar traduções' : '👁️ Mostrar todas as traduções'}
        </ToggleAllBtnStl>
      </PanelToolbarStl>

      {sections.map((section, sIdx) => (
        <SectionBlockStl key={sIdx}>
          <SectionTitleStl id={`topico-${sIdx + 1}`} tabIndex={-1}>
            {section.title}
          </SectionTitleStl>
          {section.executiveSummary && (
            <SectionTextStl>
              <strong>{section.executiveSummary}</strong>
            </SectionTextStl>
          )}
          {section.content
            .split(/\r?\n[ \t]*\r?\n/)
            .filter((p) => p.trim())
            .map((p, pIdx) => (
              <SectionTextStl key={pIdx}>{p.trim()}</SectionTextStl>
            ))}

          {section.italianParagraphs && section.italianParagraphs.length > 0 && (
            <ParagraphListStl>
              {section.italianParagraphs.map((para, pIdx) => {
                const key = `${sIdx}-${pIdx}`;
                const isOpen = showAll || Boolean(revealed[key]);
                return (
                  <SentenceCardStl key={key}>
                    <SentenceTopRowStl>
                      <ItalianTextStl lang="it">{para.italian}</ItalianTextStl>
                      <SentenceControlsStl>
                        {speechAvailable && (
                          <>
                            <MiniActionBtnStl
                              type="button"
                              onClick={() => speakItalian(para.italian, 1)}
                              aria-label={`Ouvir frase: ${para.italian}`}
                            >
                              🔊 1x
                            </MiniActionBtnStl>
                            <MiniActionBtnStl
                              type="button"
                              onClick={() => speakItalian(para.italian, 0.75)}
                              aria-label={`Ouvir devagar: ${para.italian}`}
                            >
                              🐢 0.75x
                            </MiniActionBtnStl>
                          </>
                        )}
                        <MiniActionBtnStl
                          type="button"
                          $active={isOpen}
                          aria-expanded={isOpen}
                          onClick={() => toggleItem(key)}
                        >
                          {isOpen ? 'Ocultar tradução' : '👁️ Tradução'}
                        </MiniActionBtnStl>
                      </SentenceControlsStl>
                    </SentenceTopRowStl>
                    {para.phoneticHint && (
                      <PhoneticHintStl>🗣️ Pronúncia: {para.phoneticHint}</PhoneticHintStl>
                    )}
                    {isOpen && <TranslationBoxStl>{para.portuguese}</TranslationBoxStl>}
                  </SentenceCardStl>
                );
              })}
            </ParagraphListStl>
          )}

          {section.vocabulary && section.vocabulary.length > 0 && (
            <VocabTableStl aria-label="Vocabulário e expressões em contexto">
              <thead>
                <tr>
                  <th>Expressão (IT)</th>
                  <th>Significado (PT-BR)</th>
                  <th>Pronúncia / Exemplo</th>
                  {speechAvailable && <th>Áudio</th>}
                </tr>
              </thead>
              <tbody>
                {section.vocabulary.map((item, vIdx) => (
                  <tr key={vIdx}>
                    <td>
                      <strong lang="it">{item.italian}</strong>
                    </td>
                    <td>{item.portuguese}</td>
                    <td>
                      {item.phonetic && <div>🗣️ {item.phonetic}</div>}
                      {item.example && <div lang="it">{item.example}</div>}
                    </td>
                    {speechAvailable && (
                      <td>
                        <MiniActionBtnStl
                          type="button"
                          onClick={() => speakItalian(item.example || item.italian, 1)}
                          aria-label={`Ouvir ${item.italian}`}
                        >
                          🔊
                        </MiniActionBtnStl>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </VocabTableStl>
          )}

          {section.cognateTraps && section.cognateTraps.length > 0 && (
            <CalloutBaseStl $border="#f59e0b" $bg="rgba(245, 158, 11, 0.1)">
              <h4>⚠️ Falsos Amigos &amp; Pontes PT-BR ↔ IT</h4>
              <ul>
                {section.cognateTraps.map((trap, tIdx) => (
                  <li key={tIdx}>{trap}</li>
                ))}
              </ul>
            </CalloutBaseStl>
          )}

          {section.grammarNotes && section.grammarNotes.length > 0 && (
            <CalloutBaseStl $border="#059669" $bg="rgba(5, 150, 105, 0.08)">
              <h4>📝 Notas Gramaticais</h4>
              <ul>
                {section.grammarNotes.map((note, nIdx) => (
                  <li key={nIdx}>{note}</li>
                ))}
              </ul>
            </CalloutBaseStl>
          )}
        </SectionBlockStl>
      ))}
    </div>
  );
}
