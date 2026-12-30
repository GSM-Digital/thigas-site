import type { Treinamento } from './tipos'

/** Workshop interno da 3ADS: Agentes Pessoais de IA (Thiago Barreto e Ingridy Linhares). Prompts iguais aos dos slides. */
export const agentesDeIa3ads: Treinamento = {
  slug: 'agentes-de-ia-3ads',
  tituloPagina: 'Baixei o agente. E agora? | Agentes Pessoais de IA na 3ADS',
  titulo: 'Baixei o agente. E agora?',
  instrucao: 'Abra o passo, toque em copiar e cole direto no seu agente pessoal.',
  passos: [
    {
      id: 'etapa-1-importar',
      selo: '1',
      titulo: 'Exportar e importar seu contexto',
      resumo: 'Para quem já usa ChatGPT ou Claude. Se ainda não tem histórico, pule direto para o Passo 2.',
      cartoes: [
        {
          selo: '1A',
          titulo: 'Exportar do ChatGPT ou Claude',
          etiqueta: 'Rodar no assistente antigo',
          prompt: 'Reúna tudo o que você sabe sobre mim em um único bloco de texto, pronto para eu levar para outro assistente: perfil, trabalho, projetos, preferências de comunicação e instruções que te dei. Não invente nada e deixe de fora senhas, documentos e dados sigilosos de clientes.',
          botao: 'Copiar prompt de exportação',
        },
        {
          selo: '1B',
          titulo: 'Importar no agente novo',
          etiqueta: 'Colar no Muse, Dots ou outro',
          nota: 'Cole este prompt e, logo abaixo dele, o bloco de texto gerado no passo anterior.',
          prompt: 'Vou colar abaixo o meu contexto vindo de outro assistente. Guarde na memória o que for útil, junte com o que você já sabe e me pergunte se algo estiver em conflito. No fim, me diga em poucas linhas o que guardou.',
          botao: 'Copiar prompt de importação',
        },
      ],
      dica: {
        titulo: 'Caminhos nativos confirmados (opcionais para fazer depois)',
        itens: [
          { rotulo: 'Muse (Meta)', texto: 'Settings > Data controls > Import memory (aceita .zip) ou colar direto no chat.' },
          { rotulo: 'Claude', texto: 'Settings > Your Claude > Import (ou Export memory para baixar .zip).' },
          { rotulo: 'Grok Bot (xAI)', texto: 'Settings > General > Import > Start import.' },
          { rotulo: 'ChatGPT', texto: 'sem importação nativa de memória; use os prompts acima no chat.' },
        ],
      },
    },
    {
      id: 'etapa-2-entrevista',
      selo: '2',
      titulo: 'Entrevista rápida de contexto',
      resumo: 'Cerca de 4 minutos. Dica: responda por áudio para ser mais rápido e natural.',
      cartoes: [
        {
          titulo: 'Entrevista em 3 perguntas',
          etiqueta: '4 min · Áudio sugerido',
          prompt: 'Quero que você seja meu assistente pessoal. Veja o que já sabe sobre mim e faça só 3 perguntas, uma de cada vez, sem repetir o que já sabe: o que eu faço e qual é minha prioridade agora, o que eu repito ou esqueço toda semana, e como e quando prefiro ser avisado. No fim, guarde tudo na memória, resuma em 3 linhas e proponha uma coisa concreta para assumir a partir de amanhã. Peça meu ok antes de ativar.',
          botao: 'Copiar prompt da entrevista',
        },
      ],
    },
    {
      id: 'etapa-3-tarefas',
      selo: '3',
      titulo: 'Descobrir tarefas e testar agora',
      resumo: 'Veja onde o agente já consegue te ajudar hoje e rode um teste rápido ainda na sala.',
      cartoes: [
        {
          selo: '3A',
          titulo: 'Mapear tarefas para esta semana',
          etiqueta: 'Descoberta rápida',
          prompt: 'Com base no que você já sabe sobre o meu trabalho, liste 5 tarefas simples que você pode fazer comigo hoje para me poupar tempo esta semana. Ordene da mais rápida e segura para a mais completa, e diga o que precisa de mim para começar.',
          botao: 'Copiar prompt de descoberta',
        },
        {
          selo: '3B',
          titulo: 'Testar a primeira tarefa agora',
          etiqueta: 'Modo seguro · Aprovação antes',
          prompt: 'Vamos testar a opção 1 agora. Antes de fazer qualquer ação externa ou enviar algo, me mostre o rascunho aqui no chat para eu aprovar. Se faltar algum detalhe, faça no máximo 2 perguntas curtas.',
          botao: 'Copiar prompt de teste',
        },
        {
          selo: '3C',
          titulo: 'Virar rotina (opcional)',
          etiqueta: 'Próximo passo',
          prompt: 'Gostei desse resultado. Como podemos transformar isso em uma rotina recorrente? Me diga em que dia e horário você rodaria e o que sempre vai pedir meu ok antes de agir.',
          botao: 'Copiar prompt de rotina',
        },
      ],
    },
    {
      id: 'bonus-entrevista-avancada',
      selo: '+',
      extra: true,
      titulo: 'Bônus: entrevista avançada',
      resumo: 'Guarde para rodar com calma depois do treinamento, em 10 a 15 minutos, para aprofundar a memória do agente.',
      cartoes: [
        {
          titulo: 'Entrevista profunda (10 a 12 perguntas)',
          etiqueta: 'Fazer depois · Áudio sugerido',
          prompt: 'Use o que você já sabe sobre mim e o meu trabalho para conduzir uma entrevista mais profunda. Faça de 10 a 12 perguntas personalizadas, uma de cada vez, sem repetir o que já está na sua memória e adaptando a próxima pergunta à minha última resposta. Foque no que eu faço manualmente toda semana, no que costumo esquecer ou acompanhar na mão, nas ferramentas que uso e no que você pode fazer sozinho. No fim, guarde o que aprendeu e me entregue uma lista das tarefas que você pode assumir, começando pelas mais simples e seguras. Para cada uma, diga quando ela rodaria e o que precisaria da minha aprovação. Não ative nada sem o meu ok. Daqui para frente, seja proativo e me sugira melhorias quando perceber algo repetitivo.',
          botao: 'Copiar prompt avançado',
        },
      ],
    },
  ],
}
