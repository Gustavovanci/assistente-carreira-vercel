// src/lib/analise.ts

// --- Stopwords (Lógica de Análise) ---
const PORTUGUESE_STOPWORDS = new Set([
  'de', 'a', 'o', 'que', 'e', 'do', 'da', 'em', 'um', 'para', 'é', 'com', 'não', 'uma',
  'os', 'no', 'se', 'na', 'por', 'mais', 'as', 'dos', 'como', 'mas', 'foi', 'ao',
  'ele', 'das', 'tem', 'à', 'seu', 'sua', 'ou', 'ser', 'quando', 'muito', 'há',
  'nos', 'já', 'está', 'eu', 'também', 'só', 'pelo', 'pela', 'até', 'isso', 'ela',
  'entre', 'era', 'depois', 'sem', 'mesmo', 'aos', 'ter', 'seus', 'quem', 'nas',
  'me', 'esse', 'eles', 'estão', 'você', 'tinha', 'foram', 'essa', 'num', 'nem',
  'suas', 'meu', 'às', 'minha', 'têm', 'numa', 'pelos', 'elas', 'havia', 'seja',
  'qual', 'será', 'nós', 'tenho', 'lhe', 'deles', 'essas', 'esses', 'pelas',
  'este', 'fosse', 'dele', 'tu', 'te', 'vocês', 'vos', 'lhes', 'meus', 'minhas',
  'teu', 'tua', 'teus', 'tuas', 'nosso', 'nossa', 'nossos', 'nossas', 'dela',
  'delas', 'esta', 'estes', 'estas', 'aquele', 'aquela', 'aqueles', 'aquelas',
  'isto', 'aquilo', 'estou', 'está', 'estamos', 'estão', 'estive', 'esteve',
  'estivemos', 'estiveram', 'estava', 'estávamos', 'estavam', 'estivera',
  'estivéramos', 'esteja', 'estejamos', 'estejam', 'estivesse', 'estivéssemos',
  'estivessem', 'estiver', 'estivermos', 'estiverem', 'hei', 'há', 'havemos',
  'hão', 'houve', 'houvemos', 'houveram', 'houvera', 'houvéramos', 'haja',
  'hajamos', 'hajam', 'houvesse', 'houvéssemos', 'houvessem', 'houver',
  'houvermos', 'houverem', 'houverei', 'houverá', 'houveremos', 'houverão',
  'houveria', 'houveríamos', 'houveriam', 'sou', 'somos', 'são', 'era',
  'éramos', 'eram', 'fui', 'foi', 'fomos', 'foram', 'fora', 'fôramos', 'seja',
  'sejamos', 'sejam', 'fosse', 'fôssemos', 'fossem', 'for', 'formos', 'forem',
  'serei', 'será', 'seremos', 'serão', 'seria', 'seríamos', 'seriam', 'tenho',
  'tem', 'temos', 'têm', 'tinha', 'tínhamos', 'tinham', 'tive', 'teve',
  'tivemos', 'tiveram', 'tivera', 'tivéramos', 'tenha', 'tenhamos', 'tenham',
  'tivesse', 'tivéssemos', 'tivessem', 'tiver', 'tivermos', 'tiverem', 'terei',
  'terá', 'teremos', 'terão', 'teria', 'teríamos', 'teriam',
  'requisitos', 'desejável', 'experiência', 'conhecimento', 'habilidades',
  'superior', 'completo', 'cursando', 'atividades', 'responsabilidades', 'vaga',
  'descrição', 'formação', 'área', 'conhecimentos', 'pacote', 'office'
]);

/**
* Converte uma string separada por vírgulas em um array de strings limpas.
*/
export function stringToArray(str: string): string[] {
  if (!str) return [];
  return str.split(',')
    .map(item => item.trim())
    .filter(item => item.length > 0);
}

/**
* Replica a lógica Python de extrair palavras-chave de um texto.
*/
export function extrairPalavras(texto: string): Set<string> {
  let textoLimpo = texto.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\d+/g, '');

  const palavras = textoLimpo.split(/\s+/);
  const palavrasChave = new Set<string>();
  for (const p of palavras) {
    if (p.length > 2 && !PORTUGUESE_STOPWORDS.has(p)) {
      palavrasChave.add(p);
    }
  }
  return palavrasChave;
}

// Define os tipos de dados
interface UserData {
  nome: string;
  swot: { forcas: string; fraquezas: string; oportunidades: string; ameacas: string };
  canvas: { valor: string; clientes: string; atividades: string; recursos: string };
  objetivo: { titulo: string; vaga: string };
  habilidades: string;
  planoAcao: Acao[];
}

interface Acao {
  what: string;
  why: string;
  when: string;
  how: string;
  howMuch: string;
  esforco: number;
  impacto: number;
}

/**
* Função principal que calcula todas as análises
*/
export function calcularAnalise(userData: UserData) {
  const { swot, objetivo, habilidades } = userData;

  // 1. Análise SWOT
  const forcasArr = stringToArray(swot.forcas);
  const fraquezasArr = stringToArray(swot.fraquezas);
  const oportunidadesArr = stringToArray(swot.oportunidades);
  const ameacasArr = stringToArray(swot.ameacas);
  const swotData = [
    { subject: 'Forças', A: forcasArr.length, fullMark: Math.max(10, forcasArr.length) },
    { subject: 'Oportunidades', A: oportunidadesArr.length, fullMark: Math.max(10, oportunidadesArr.length) },
    { subject: 'Ameaças', A: ameacasArr.length, fullMark: Math.max(10, ameacasArr.length) },
    { subject: 'Fraquezas', A: fraquezasArr.length, fullMark: Math.max(10, fraquezasArr.length) },
  ];

  // 2. Análise de Lacunas
  const palavrasVaga = extrairPalavras(objetivo.vaga);
  const palavrasUser = extrairPalavras(habilidades);

  let matchPercent = 0;
  let habilidadesMatch = new Set<string>();
  let habilidadesGap = new Set<string>();

  if (palavrasVaga.size > 0) {
    palavrasUser.forEach(pUser => {
      if (palavrasVaga.has(pUser)) {
        habilidadesMatch.add(pUser);
      }
    });
    palavrasVaga.forEach(pVaga => {
      if (!palavrasUser.has(pVaga)) {
        habilidadesGap.add(pVaga);
      }
    });
    matchPercent = (habilidadesMatch.size / palavrasVaga.size) * 100;
  }

  // 3. Matriz de Esforço x Impacto
  const matrizData = userData.planoAcao.map(acao => ({
    x: acao.esforco,
    y: acao.impacto,
    z: acao.what,
  }));

  // 4. Sugestões de Ação
  const sugestoesAcao = [...new Set([...fraquezasArr, ...Array.from(habilidadesGap)])];

  return {
    swot: {
      forcas: forcasArr,
      fraquezas: fraquezasArr,
      oportunidades: oportunidadesArr,
      ameacas: ameacasArr,
      chartData: swotData,
    },
    canvas: {
      valor: userData.canvas.valor,
      clientes: userData.canvas.clientes,
      atividades: stringToArray(userData.canvas.atividades),
      recursos: stringToArray(userData.canvas.recursos),
    },
    analiseLacunas: {
      matchPercent: isNaN(matchPercent) ? 0 : matchPercent,
      habilidadesMatch: Array.from(habilidadesMatch).sort(),
      habilidadesGap: Array.from(habilidadesGap).sort(),
    },
    matrizData,
    sugestoesAcao,
  };
}