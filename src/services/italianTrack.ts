import type { CefrLevel, Content, Flashcard } from '../types';

export interface ItalianModule {
  id: string;
  order: number;
  level: Extract<CefrLevel, 'A0' | 'A1' | 'A2'>;
  title: string;
  objective: string;
  grammarFocus: string;
  promptHint: string;
  aliases: readonly string[];
}

export const ITALIAN_MODULES: readonly ItalianModule[] = [
  {
    id: 'a0-01-sons-saudacoes',
    order: 1,
    level: 'A0',
    title: 'Sons do Italiano & Saudações',
    objective: 'Cumprimentar, apresentar-se e ler qualquer palavra italiana sem sotaque enganoso.',
    grammarFocus: 'Regras fonéticas c/ci/ce/ch, g/gi/ge/gh, gli, gn, sc; Ciao, Buongiorno, Mi chiamo.',
    promptHint: 'Ensine as regras de pronúncia essenciais para brasileiros (ch, gh, ci/ce, gi/ge, gli, gn, sc) através de um diálogo curto de apresentação.',
    aliases: ['saudacoes', 'sons do italiano', 'mi chiamo', 'buongiorno'],
  },
  {
    id: 'a0-02-essere',
    order: 2,
    level: 'A0',
    title: 'Pronomes & Verbo Essere (Ser/Estar)',
    objective: 'Dizer quem você é, sua nacionalidade e fazer perguntas simples de identidade.',
    grammarFocus: 'Io sono, tu sei, lui/lei è, noi siamo, voi siete, loro sono.',
    promptHint: 'Apresente o verbo essere no presente com diálogo de nacionalidades e profissões (brasiliano, italiano, studente, ingegnere).',
    aliases: ['essere', 'ser e estar', 'nacionalidades'],
  },
  {
    id: 'a0-03-avere-numeros',
    order: 3,
    level: 'A0',
    title: 'Verbo Avere & Números/Idade',
    objective: 'Expressar posse, idade e sensações básicas como fome, sede e frio.',
    grammarFocus: 'Io ho, tu hai, lui/lei ha; expressões com avere (ho fame, ho freddo); números 0-100.',
    promptHint: 'Mostre o verbo avere (com h mudo), expressões idiomáticas com avere (fame, sete, fretta) e números em contexto de diálogo.',
    aliases: ['avere', 'numeros', 'ho fame'],
  },
  {
    id: 'a0-04-artigos',
    order: 4,
    level: 'A0',
    title: 'Artigos Definidos e Indefinidos',
    objective: 'Escolher corretamente il, lo, la, l’, i, gli, le e un, uno, una, un’.',
    grammarFocus: 'Gênero, número e escolha do artigo conforme a letra inicial da palavra.',
    promptHint: 'Explique com exemplos cotidianos quando usar il vs lo vs l’ e plural i vs gli vs le, com atenção a palavras como lo studente e l’amico.',
    aliases: ['artigos definidos', 'il lo la', 'artigos indefinidos'],
  },
  {
    id: 'a0-05-bar-restaurante',
    order: 5,
    level: 'A0',
    title: 'No Bar & No Restaurante',
    objective: 'Pedir café, comida e a conta com educação, evitando falsos cognatos.',
    grammarFocus: 'Vorrei..., Prendo..., Il conto per favore; falsos cognatos (burro, caldo, salire).',
    promptHint: 'Crie um diálogo realista em um bar italiano (cappuccino, cornetto, acqua naturale) destacando falsos amigos como burro (manteiga) e caldo (quente).',
    aliases: ['bar', 'restaurante', 'vorrei', 'il conto'],
  },
  {
    id: 'a1-06-verbos-are',
    order: 6,
    level: 'A1',
    title: 'Verbos Regulares em -ARE',
    objective: 'Descrever ações cotidianas simples e negar frases com non.',
    grammarFocus: 'Presente do indicativo (-o, -i, -a, -iamo, -ate, -ano): parlare, lavorare, mangiare, abitare.',
    promptHint: 'Construa uma história simples sobre o trabalho e gostos de um personagem usando parlare, lavorare, mangiare e abitare.',
    aliases: ['verbos are', 'parlare', 'lavorare'],
  },
  {
    id: 'a1-07-verbos-ere-ire',
    order: 7,
    level: 'A1',
    title: 'Verbos Regulares em -ERE e -IRE',
    objective: 'Ler, escrever, dormir e expressar compreensão com verbos -isc-.',
    grammarFocus: 'Prendere, leggere, scrivere, dormire e grupo -isc- (capire, finire, preferire).',
    promptHint: 'Contraste verbos regulares em -ere e -ire e destaque o infixo -isc- em capire e finire dentro de um diálogo.',
    aliases: ['verbos ere', 'verbos ire', 'capire', 'finire'],
  },
  {
    id: 'a1-08-rotina-horas',
    order: 8,
    level: 'A1',
    title: 'Rotina Diária, Horas & Dias',
    objective: 'Perguntar e informar horários, dias da semana e frequência de ações.',
    grammarFocus: 'Che ore sono?, Sono le..., alle + hora, sempre, spesso, qualche volta, mai.',
    promptHint: 'Apresente um dia típico com horários (alle sette, a mezzogiorno) e advérbios de frequência.',
    aliases: ['rotina diaria', 'che ore sono', 'horas'],
  },
  {
    id: 'a1-09-familia-possessivos',
    order: 9,
    level: 'A1',
    title: 'Família, Casa & Possessivos',
    objective: 'Falar da família e da casa usando corretamente os possessivos.',
    grammarFocus: 'Il mio / la mia / i miei; omissão do artigo com parentes no singular (mia madre, mio fratello).',
    promptHint: 'Explique a regra de ouro dos possessivos com família no singular vs plural (mia sorella vs le mie sorelle) e loro.',
    aliases: ['familia', 'possessivos', 'mia madre'],
  },
  {
    id: 'a1-10-preposicoes-simples',
    order: 10,
    level: 'A1',
    title: 'Preposições Simples (di, a, da, in, con, su, per, tra)',
    objective: 'Indicar origem, destino, cidade, país e meio de transporte.',
    grammarFocus: 'Vado a Roma vs Vado in Italia; vengo da San Paolo; in treno / a piedi.',
    promptHint: 'Mostre a diferença prática entre a (cidades) e in (países/regiões) e o uso de da (origem e casa de alguém) em diálogo de viagem.',
    aliases: ['preposicoes simples', 'di a da in'],
  },
  {
    id: 'a1-11-modais-andare-fare',
    order: 11,
    level: 'A1',
    title: 'Verbos Modais (Volere, Potere, Dovere) + Andare & Fare',
    objective: 'Fazer convites, expressar desejos, obrigações e possibilidades.',
    grammarFocus: 'Voglio, posso, devo + infinitivo; vado/vai/va; faccio/fai/fa.',
    promptHint: 'Crie um diálogo combinando um passeio no fim de semana usando volere, potere, dovere, andare e fare.',
    aliases: ['verbos modais', 'volere', 'potere', 'dovere', 'andare', 'fare'],
  },
  {
    id: 'a1-12-compras-cores',
    order: 12,
    level: 'A1',
    title: 'Compras, Roupas, Cores & Preços',
    objective: 'Perguntar preços, tamanhos, cores e apontar objetos próximos ou distantes.',
    grammarFocus: 'Quanto costa?, Posso provare?, Questo/Quello e concordância de adjetivos.',
    promptHint: 'Simule uma compra em loja de roupas italiana com tamanhos, cores, questo/quello e negociação educada.',
    aliases: ['compras', 'roupas', 'quanto costa', 'cores'],
  },
  {
    id: 'a2-13-preposicoes-articuladas',
    order: 13,
    level: 'A2',
    title: 'Preposições Articuladas',
    objective: 'Usar naturalmente del, al, dal, nel, sul em frases reais.',
    grammarFocus: 'Contração de preposições simples + artigos definidos (nel centro, sul tavolo, dal medico).',
    promptHint: 'Explique com tabela clara e frases de contexto cotidiano como di/a/da/in/su se combinam com os artigos.',
    aliases: ['preposicoes articuladas', 'nel', 'sul', 'dal'],
  },
  {
    id: 'a2-14-passato-prossimo-avere',
    order: 14,
    level: 'A2',
    title: 'Passato Prossimo com Avere',
    objective: 'Relatar o que você fez ontem ou no último fim de semana.',
    grammarFocus: 'Avere + particípio passado (-ato, -uto, -ito) e irregulares (fatto, visto, preso, letto).',
    promptHint: 'Conte o que alguém fez ontem usando passato prossimo com avere e destaque os particípios irregulares mais comuns.',
    aliases: ['passato prossimo avere', 'ho mangiato', 'ho fatto'],
  },
  {
    id: 'a2-15-passato-prossimo-essere',
    order: 15,
    level: 'A2',
    title: 'Passato Prossimo com Essere',
    objective: 'Falar de deslocamentos e mudanças de estado com concordância de gênero/número.',
    grammarFocus: 'Essere + particípio concordando em -o/-a/-i/-e (sono andato/a, siamo stati/e).',
    promptHint: 'Contraste verbos que usam essere (andare, venire, partire, arrivare, stare, essere) e a concordância obrigatória do particípio.',
    aliases: ['passato prossimo essere', 'sono andato', 'sono stato'],
  },
  {
    id: 'a2-16-reflexivos',
    order: 16,
    level: 'A2',
    title: 'Verbos Reflexivos & Rotina Avançada',
    objective: 'Descrever ações realizadas para si mesmo no presente e no passado.',
    grammarFocus: 'Mi sveglio, ti alzi, si veste; no passato prossimo os reflexivos sempre usam essere.',
    promptHint: 'Descreva uma manhã apressada com svegliarsi, alzarsi, farsi la doccia e vestirsi no presente e no passato prossimo.',
    aliases: ['verbos reflexivos', 'svegliarsi', 'alzarsi'],
  },
  {
    id: 'a2-17-pronomes-diretos-indiretos',
    order: 17,
    level: 'A2',
    title: 'Pronomes Diretos e Indiretos (lo, la, mi, ti, gli, le)',
    objective: 'Evitar repetições em diálogos e usar o verbo piacere naturalmente.',
    grammarFocus: 'Lo compro, Ti chiamo, Mi piace / Mi piacciono.',
    promptHint: 'Mostre em diálogo rápido como responder perguntas substituindo substantivos por lo/la/li/le e como usar mi piace vs mi piacciono.',
    aliases: ['pronomes diretos', 'pronomes indiretos', 'mi piace'],
  },
  {
    id: 'a2-18-imperfetto-vs-passato',
    order: 18,
    level: 'A2',
    title: 'Imperfetto vs Passato Prossimo & Opiniões',
    objective: 'Narrar histórias combinando cenário/hábitos passados e ações pontuais.',
    grammarFocus: 'Imperfetto (-vo, -vi, -va) para descrição/hábito vs Passato Prossimo; conectores perché, però, quindi, mentre.',
    promptHint: 'Conte uma memória de viagem ou infância alternando imperfetto (cenário/hábito) e passato prossimo (evento pontual) com conectores.',
    aliases: ['imperfetto', 'passato prossimo vs imperfetto', 'opinioes'],
  },
];

export type ItalianModuleProgress = ItalianModule & {
  materials: Content[];
  questions: Flashcard[];
  weak: Flashcard[];
  confirmed: Flashcard[];
  mastered: boolean;
};

const LEVEL_ORDER: Array<Extract<CefrLevel, 'A0' | 'A1' | 'A2'>> = ['A0', 'A1', 'A2'];

export function getItalianTrail(contents: Content[], cards: Flashcard[]) {
  const italianContents = contents.filter((c) => c.studyTrack === 'ITALIANO');
  const italianCards = cards.filter((c) => c.studyTrack === 'ITALIANO');

  const modules: ItalianModuleProgress[] = ITALIAN_MODULES.map((mod) => {
    const modTag = `italiano-mod-${mod.id}`;
    const materials = italianContents.filter(
      (content) =>
        content.tags.includes(modTag) ||
        content.title.toLowerCase().includes(mod.title.toLowerCase())
    );
    const materialIds = new Set(materials.map((m) => m.id));
    const questions = italianCards.filter(
      (card) => materialIds.has(card.contentId) || card.tags.includes(modTag)
    );
    const weak = questions.filter((card) => card.lapses > 0 && card.repetitions < 2);
    const confirmed = questions.filter(
      (card) => Boolean(card.lastReviewed) && card.repetitions >= 2 && card.state === 'review'
    );
    return {
      ...mod,
      materials,
      questions,
      weak,
      confirmed,
      mastered: confirmed.length >= 5,
    };
  });

  const difficulty = modules
    .filter((mod) => mod.weak.length >= 2)
    .sort((a, b) => b.weak.length - a.weak.length)[0];

  const next = modules.find((mod) => !mod.mastered);
  const completed = modules.filter((mod) => mod.mastered).length;

  const byLevel = LEVEL_ORDER.map((level) => {
    const levelMods = modules.filter((m) => m.level === level);
    const levelDone = levelMods.filter((m) => m.mastered).length;
    return {
      level,
      completed: levelDone,
      total: levelMods.length,
    };
  });

  const currentLevel: Extract<CefrLevel, 'A0' | 'A1' | 'A2'> = next?.level ?? 'A2';

  return {
    modules,
    completed,
    total: modules.length,
    currentLevel,
    difficulty,
    next,
    byLevel,
  };
}
