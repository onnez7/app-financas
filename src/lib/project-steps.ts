/**
 * Etapas padrão para cada tipo de projeto
 * Conforme especificação: "Sistema cria automaticamente as etapas do Kanban baseadas no tipo de projeto"
 */

export const DEFAULT_STEPS: Record<string, string[]> = {
  ecommerce: [
    "Briefing",
    "Design",
    "Desenvolvimento",
    "Integração de Pagamento",
    "Testes",
    "Lançamento",
  ],
  youtube_video: [
    "Briefing",
    "Roteiro",
    "Gravação",
    "Edição",
    "Thumbnail",
    "Publicação",
  ],
  reels: [
    "Briefing",
    "Roteiro",
    "Gravação",
    "Edição",
    "Publicação",
  ],
  landing_page: [
    "Briefing",
    "Design",
    "Desenvolvimento",
    "Otimização",
    "Lançamento",
  ],
  social_content: [
    "Briefing",
    "Criação de Conteúdo",
    "Design",
    "Revisão",
    "Publicação",
  ],
  copywriting: [
    "Briefing",
    "Pesquisa",
    "Rascunho",
    "Revisão",
    "Aprovação",
  ],
};

export function getDefaultSteps(projectType: string): string[] {
  return DEFAULT_STEPS[projectType] || ["Briefing", "Execução", "Revisão", "Entrega"];
}
