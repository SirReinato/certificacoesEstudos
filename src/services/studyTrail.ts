import type { Content, Flashcard } from '../types';

export type ExamCode = 'AI-200' | 'AI-103';

const learn = 'https://learn.microsoft.com/en-us';

export const examGuides: Record<ExamCode, string> = {
  'AI-200': learn + '/credentials/certifications/resources/study-guides/ai-200',
  'AI-103': learn + '/credentials/certifications/resources/study-guides/ai-103',
};

const tracks = {
  'AI-200': [
    { id: 'acr', title: 'Azure Container Registry', aliases: ['container registry', 'acr'], task: 'Explique registro, repositório e tag. Depois acompanhe o envio e a recuperação de uma imagem.', path: '/azure/container-registry/container-registry-get-started-docker-cli' },
    { id: 'containers', title: 'Azure Container Apps', aliases: ['container apps', 'keda'], task: 'Explique como uma revisão recebe tráfego e quando a aplicação deve escalar.', path: '/azure/container-apps/overview' },
    { id: 'aks', title: 'Azure Kubernetes Service', aliases: ['kubernetes service', 'aks'], task: 'Leia o manifesto da aplicação e identifique onde ficam a imagem, as réplicas e a porta do serviço.', path: '/azure/aks/learn/quick-kubernetes-deploy-cli' },
    { id: 'app-service', title: 'Contêiner no Azure App Service', aliases: ['app service', 'web apps'], task: 'Explique como o App Service encontra a imagem e como a aplicação recebe sua configuração.', path: '/azure/app-service/quickstart-custom-container' },
    { id: 'pgvector', title: 'Busca vetorial no PostgreSQL', aliases: ['postgresql', 'pgvector'], task: 'Escreva uma consulta que ordena documentos pela distância entre embeddings e retorna os três mais próximos.', path: '/azure/postgresql/extensions/how-to-use-pgvector' },
    { id: 'cosmos', title: 'Azure Cosmos DB para NoSQL', aliases: ['cosmos db'], task: 'Escolha uma chave de partição para um cenário e explique como ela afeta a consulta.', path: '/azure/cosmos-db/partitioning' },
    { id: 'key-vault', title: 'Azure Key Vault', aliases: ['key vault', 'managed identity', 'identidade gerenciada'], task: 'Explique como uma aplicação pode ler um segredo com identidade gerenciada.', path: '/azure/key-vault/general/overview' },
    { id: 'observability', title: 'OpenTelemetry no Application Insights', aliases: ['application insights', 'opentelemetry'], task: 'Explique como rastrear uma chamada de IA em Python e descobrir em qual etapa a latência aumentou.', path: '/azure/azure-monitor/app/opentelemetry-enable' },
    { id: 'service-bus', title: 'Azure Service Bus', aliases: ['service bus'], task: 'Escolha entre fila e tópico para um cenário de mensageria.', path: '/azure/service-bus-messaging/service-bus-messaging-overview' },
  ],
  'AI-103': [
    { id: 'foundry', title: 'Projetos e modelos no Microsoft Foundry', aliases: ['azure ai foundry', 'microsoft foundry', 'foundry project'], task: 'Escolha um modelo e explique quais recursos o projeto precisa para executá-lo.', path: '/azure/foundry/what-is-foundry' },
    { id: 'agents', title: 'Agentes no Microsoft Foundry', aliases: ['agent service', 'agentes', 'agents'], task: 'Desenhe um agente com uma ferramenta e explique quando ele deve usá-la.', path: '/azure/foundry/agents/overview' },
    { id: 'vision', title: 'Visão computacional', aliases: ['computer vision', 'visão computacional', 'vision'], task: 'Escolha uma técnica para extrair informação visual e explique como validaria o resultado.', path: '/azure/ai-services/computer-vision/overview' },
    { id: 'language', title: 'Análise de texto', aliases: ['language service', 'text analysis', 'análise de texto'], task: 'Explique quando usar extração de entidades ou análise de sentimento.', path: '/azure/ai-services/language-service/overview' },
    { id: 'extraction', title: 'Extração de informações', aliases: ['document intelligence', 'content understanding', 'extração de informações'], task: 'Escolha como extrair campos estruturados de um documento e testar a qualidade.', path: '/azure/ai-services/content-understanding/document/overview' },
  ],
} as const;

export function normalizeStudyText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function matchesTopic(values: string[], aliases: readonly string[]): boolean {
  return values.some(value => {
    const text = ' ' + normalizeStudyText(value) + ' ';
    return aliases.some(alias => text.includes(' ' + normalizeStudyText(alias) + ' '));
  });
}

export function getStudyTrail(exam: ExamCode, contents: Content[], cards: Flashcard[]) {
  const topics = tracks[exam].map(topic => {
    const materials = contents.filter(content =>
      content.tags.includes('trilha-' + topic.id)
      || content.source.url === learn + topic.path
      || matchesTopic([content.title, ...content.tags], topic.aliases));
    const materialIds = new Set(materials.map(content => content.id));
    const questions = cards.filter(card => materialIds.has(card.contentId) || matchesTopic(card.tags, topic.aliases));
    const weak = questions.filter(card => card.lapses > 0 && card.repetitions < 2);
    const confirmed = questions.filter(card => card.lastReviewed && card.repetitions >= 2 && card.state === 'review');
    return { ...topic, url: learn + topic.path, materials, questions, weak, confirmed };
  });
  const difficulty = topics.filter(topic => topic.weak.length >= 2)
    .sort((a, b) => b.weak.length - a.weak.length)[0];
  const next = topics.find(topic => topic.confirmed.length < 2);
  return { difficulty, next, completed: topics.length - topics.filter(topic => topic.confirmed.length < 2).length, total: topics.length };
}
