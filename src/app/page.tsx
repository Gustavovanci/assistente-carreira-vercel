// src/app/page.tsx

"use client"; // Necessário para usar React Hooks (useState, useMemo)

import React, { useState, useMemo } from 'react';

// Importações de bibliotecas de gráficos (Recharts)
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ZAxis
} from 'recharts';

// Importações de ícones (Lucide)
import { ArrowLeft, ArrowRight, Check, Brain, Target, BarChart2, ListChecks, Wind, Zap, Gauge, Feather, Anchor } from 'lucide-react';

// --- Importações REAIS dos componentes shadcn/ui ---
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

// --- Importação da nossa Lógica "Brain" ---
import { calcularAnalise } from '@/lib/analise'; // Verifique se este caminho está correto. Se você criou `src/lib`, deve ser `@/lib/analise`

// --- Definição dos Tipos (para TypeScript) ---
interface Acao {
  what: string;
  why: string;
  when: string;
  how: string;
  howMuch: string;
  esforco: number;
  impacto: number;
}

const estadoInicial = {
  nome: "",
  swot: { forcas: "", fraquezas: "", oportunidades: "", ameacas: "" },
  canvas: { valor: "", clientes: "", atividades: "", recursos: "" },
  objetivo: { titulo: "", vaga: "" },
  habilidades: "",
  planoAcao: [] as Acao[], // Tipo definido
};

// --- Componente Principal ---
export default function Home() {
  const [step, setStep] = useState('inicio');
  const [userData, setUserData] = useState(estadoInicial);

  // --- Dados Derivados (Análises) ---
  const analise = useMemo(() => {
    // A lógica complexa agora está em um arquivo separado!
    return calcularAnalise(userData);
  }, [userData]);

  // --- Handlers ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUserData(prev => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (area: 'swot' | 'canvas' | 'objetivo', e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUserData(prev => ({
      ...prev,
      [area]: {
        ...prev[area],
        [name]: value
      }
    }));
  };

  const adicionarAcao = (acao: Acao) => {
    setUserData(prev => ({
      ...prev,
      planoAcao: [...prev.planoAcao, acao]
    }));
  };

  const removerAcao = (index: number) => {
    setUserData(prev => ({
      ...prev,
      planoAcao: prev.planoAcao.filter((_, i) => i !== index)
    }));
  };

  // --- Renderização de Passos ---
  const renderStep = () => {
    switch (step) {
      case 'inicio':
        return <StepInicio nome={userData.nome} onChange={handleChange} onNext={() => setStep('swot')} />;
      case 'swot':
        return <StepSWOT swot={userData.swot} onChange={(e) => handleNestedChange('swot', e)} onNext={() => setStep('canvas')} onBack={() => setStep('inicio')} />;
      case 'canvas':
        return <StepCanvas canvas={userData.canvas} onChange={(e) => handleNestedChange('canvas', e)} onNext={() => setStep('objetivo')} onBack={() => setStep('swot')} />;
      case 'objetivo':
        return <StepObjetivo objetivo={userData.objetivo} onChange={(e) => handleNestedChange('objetivo', e)} onNext={() => setStep('habilidades')} onBack={() => setStep('canvas')} />;
      case 'habilidades':
        return <StepHabilidades habilidades={userData.habilidades} onChange={handleChange} onNext={() => setStep('plano')} onBack={() => setStep('objetivo')} />;
      case 'plano':
        // A função 'removerAcao' é passada como a prop 'onRemoveAcao'
        return <StepPlanoAcao plano={userData.planoAcao} sugestoes={analise.sugestoesAcao} onAddAcao={adicionarAcao} onRemoveAcao={removerAcao} onNext={() => setStep('dashboard')} onBack={() => setStep('habilidades')} />;
      case 'dashboard':
        return <StepDashboard nome={userData.nome} objetivo={userData.objetivo.titulo} analise={analise} plano={userData.planoAcao} onBack={() => setStep('plano')} onReset={() => { setUserData(estadoInicial); setStep('inicio'); }} />;
      default:
        return <StepInicio nome={userData.nome} onChange={handleChange} onNext={() => setStep('swot')} />;
    }
  };

  // --- Layout Principal ---
  return (
    // Adicionamos o fundo cinza aqui no 'main'
    <main className="bg-gray-100 min-h-screen p-4 sm:p-10 font-sans">
      <div className="container mx-auto max-w-4xl">
        <Card className="shadow-xl overflow-hidden">
          <CardHeader className="bg-gray-50 border-b">
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
              <Brain className="w-6 h-6 mr-3 text-blue-600" />
              Assistente de Carreira Pessoal
            </CardTitle>
            <CardDescription>Um assistente moderno para guiar suas decisões estratégicas.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 sm:p-8">
            {renderStep()}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

// --- Componentes de Passo (Sub-componentes) ---
// (Tipagem leve adicionada)

function StepInicio({ nome, onChange, onNext }: { nome: string, onChange: (e: any) => void, onNext: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">Bem-vindo(a)!</h2>
      <p className="text-lg text-gray-600 mb-8 max-w-md">Este assistente irá guiá-lo por 6 fases de autoconhecimento e planejamento. Vamos começar?</p>
      <form onSubmit={(e) => { e.preventDefault(); onNext(); }} className="w-full max-w-sm space-y-4">
        <Label htmlFor="nome" className="text-left text-base">Qual é o seu nome?</Label>
        <Input
          id="nome"
          name="nome"
          value={nome}
          onChange={onChange}
          placeholder="Seu nome"
          required
          className="text-center text-lg py-3"
        />
        <Button type="submit" className="w-full !mt-6 text-base py-3" disabled={!nome}>
          Começar Análise <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </form>
    </div>
  );
}

function StepSWOT({ swot, onChange, onNext, onBack }: { swot: any, onChange: (e: any) => void, onNext: () => void, onBack: () => void }) {
  return (
    <div>
      <StepHeader icon={<Wind />} title="Fase 1: Análise SWOT Pessoal" description="Liste seus pontos internos (Forças, Fraquezas) e fatores externos (Oportunidades, Ameaças). Separe os itens por vírgula." />
      <form onSubmit={(e) => { e.preventDefault(); onNext(); }} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="swot-forcas" className="text-green-700 font-semibold">FORÇAS (Interno)</Label>
            <Textarea id="swot-forcas" name="forcas" value={swot.forcas} onChange={onChange} className="focus:ring-green-500 focus:border-green-500 min-h-[150px]" placeholder="Ex: Certificação PMP, Inglês fluente, Boa comunicação" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="swot-fraquezas" className="text-red-700 font-semibold">FRAQUEZAS (Interno)</Label>
            <Textarea id="swot-fraquezas" name="fraquezas" value={swot.fraquezas} onChange={onChange} className="focus:ring-red-500 focus:border-red-500 min-h-[150px]" placeholder="Ex: Dificuldade com oratória, Falta de experiência em X" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="swot-oportunidades" className="text-blue-700 font-semibold">OPORTUNIDADES (Externo)</Label>
            <Textarea id="swot-oportunidades" name="oportunidades" value={swot.oportunidades} onChange={onChange} className="focus:ring-blue-500 focus:border-blue-500 min-h-[150px]" placeholder="Ex: Mercado de TI aquecido, Curso gratuito de Y" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="swot-ameacas" className="text-yellow-700 font-semibold">AMEAÇAS (Externo)</Label>
            <Textarea id="swot-ameacas" name="ameacas" value={swot.ameacas} onChange={onChange} className="focus:ring-yellow-500 focus:border-yellow-500 min-h-[150px]" placeholder="Ex: Alta concorrência, Mudança na economia" />
          </div>
        </div>
        <StepNavigation onBack={onBack} onNext={onNext} />
      </form>
    </div>
  );
}

function StepCanvas({ canvas, onChange, onNext, onBack }: { canvas: any, onChange: (e: any) => void, onNext: () => void, onBack: () => void }) {
  return (
    <div>
      <StepHeader icon={<Feather />} title="Fase 2: Canvas Pessoal" description="Vamos pensar em você como um 'negócio'. Qual valor você entrega e para quem?" />
      <form onSubmit={(e) => { e.preventDefault(); onNext(); }} className="space-y-4">
        <div>
          <Label htmlFor="canvas-valor">Proposta de Valor</Label>
          <Input id="canvas-valor" name="valor" value={canvas.valor} onChange={onChange} placeholder="Ex: Ajudo equipes a se organizarem para entregar projetos no prazo" />
        </div>
        <div>
          <Label htmlFor="canvas-clientes">Clientes (Para quem você entrega valor)</Label>
          <Input id="canvas-clientes" name="clientes" value={canvas.clientes} onChange={onChange} placeholder="Ex: Gestores de projeto, Empresas de software" />
        </div>
        <div>
          <Label htmlFor="canvas-atividades">Atividades-Chave (Separe por vírgula)</Label>
          <Input id="canvas-atividades" name="atividades" value={canvas.atividades} onChange={onChange} placeholder="Ex: Planejar sprints, Remover impedimentos" />
        </div>
        <div>
          <Label htmlFor="canvas-recursos">Recursos-Chave (Separe por vírgula)</Label>
          <Input id="canvas-recursos" name="recursos" value={canvas.recursos} onChange={onChange} placeholder="Ex: Minha certificação, Minha rede de contatos" />
        </div>
        <StepNavigation onBack={onBack} onNext={onNext} />
      </form>
    </div>
  );
}

function StepObjetivo({ objetivo, onChange, onNext, onBack }: { objetivo: any, onChange: (e: any) => void, onNext: () => void, onBack: () => void }) {
  return (
    <div>
      <StepHeader icon={<Target />} title="Fase 3: Objetivo e Vaga de Referência" description="Qual é o seu norte? Encontre uma vaga (Ex: no LinkedIn) que represente seu objetivo e cole a descrição dela aqui." />
      <form onSubmit={(e) => { e.preventDefault(); onNext(); }} className="space-y-4">
        <div>
          <Label htmlFor="objetivo-titulo">Qual é o seu objetivo principal?</Label>
          <Input id="objetivo-titulo" name="titulo" value={objetivo.titulo} onChange={onChange} placeholder="Ex: Conseguir uma vaga de Analista de Projetos Jr" required />
        </div>
        <div>
          <Label htmlFor="objetivo-vaga">Cole aqui a DESCRIÇÃO DA VAGA</Label>
          <Textarea id="objetivo-vaga" name="vaga" value={objetivo.vaga} onChange={onChange} className="min-h-[200px]" placeholder="Cole a descrição completa da vaga..." required />
        </div>
        <StepNavigation onBack={onBack} onNext={onNext} nextDisabled={!objetivo.titulo || !objetivo.vaga} />
      </form>
    </div>
  );
}

function StepHabilidades({ habilidades, onChange, onNext, onBack }: { habilidades: string, onChange: (e: any) => void, onNext: () => void, onBack: () => void }) {
  return (
    <div>
      <StepHeader icon={<Zap />} title="Fase 4: Análise de Lacunas (Skill Gap)" description="Para comparar com a vaga, liste suas habilidades técnicas e comportamentais. (Separe por vírgula)." />
      <form onSubmit={(e) => { e.preventDefault(); onNext(); }} className="space-y-4">
        <div>
          <Label htmlFor="habilidades-atuais">Suas Habilidades Atuais</Label>
          <Textarea id="habilidades-atuais" name="habilidades" value={habilidades} onChange={onChange} className="min-h-[150px]" placeholder="Ex: Scrum, Pacote Office, Inglês avançado, Gestão de tempo, Power BI" required />
        </div>
        <StepNavigation onBack={onBack} onNext={onNext} nextText="Analisar e Criar Plano" nextDisabled={!habilidades} />
      </form>
    </div>
  );
}

// O componente Select do Shadcn funciona de forma diferente (é controlado)
// Tivemos que adaptar o handleFormChange e o componente
function StepPlanoAcao({ plano, sugestoes, onAddAcao, onRemoveAcao, onNext, onBack }: { plano: Acao[], sugestoes: string[], onAddAcao: (acao: Acao) => void, onRemoveAcao: (index: number) => void, onNext: () => void, onBack: () => void }) {
  
  const estadoFormInicial = {
    what: "", why: "", when: "", how: "", howMuch: "", esforco: 3, impacto: 3
  };
  const [formState, setFormState] = useState(estadoFormInicial);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };
  
  // Handlers separados para o Select do Shadcn
  const handleSelectChange = (name: 'esforco' | 'impacto', value: string) => {
    setFormState(prev => ({ ...prev, [name]: Number(value) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddAcao(formState);
    setFormState(estadoFormInicial); // Reset
  };

  return (
    <div>
      <StepHeader icon={<ListChecks />} title="Fase 5: Plano de Ação Estratégico" description="Com base nas suas fraquezas e lacunas, crie ações práticas." />
      <Card className="mb-6 bg-gray-50">
        <CardHeader>
          <CardTitle className="text-base">Itens Sugeridos para Ação</CardTitle>
          <CardDescription>(Baseado no seu SWOT e Análise de Lacunas)</CardDescription>
        </CardHeader>
        <CardContent>
          {sugestoes.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {sugestoes.map(s => <Badge key={s} variant="default">{s}</Badge>)}
            </div>
          ) : (
            <p className="text-sm text-gray-500 italic">Nenhuma sugestão automática. Adicione suas próprias ações.</p>
          )}
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="p-4 border rounded-lg space-y-4 bg-white shadow-sm mb-8">
        <h3 className="text-lg font-semibold text-gray-900">Adicionar Nova Ação</h3>
        <div>
          <Label htmlFor="acao-what">O QUE (What) será feito?</Label>
          <Input id="acao-what" name="what" value={formState.what} onChange={handleFormChange} placeholder="Ex: Fazer um curso de Power BI" required />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="acao-why">POR QUE (Why)?</Label>
            <Input id="acao-why" name="why" value={formState.why} onChange={handleFormChange} placeholder="Ex: Para cobrir a lacuna da vaga" />
          </div>
          <div>
            <Label htmlFor="acao-when">QUANDO (When)?</Label>
            <Input id="acao-when" name="when" value={formState.when} onChange={handleFormChange} placeholder="Ex: Nos próximos 3 meses" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="acao-how">COMO (How)?</Label>
            <Input id="acao-how" name="how" value={formState.how} onChange={handleFormChange} placeholder="Ex: Dedicar 5h/semana" />
          </div>
          <div>
            <Label htmlFor="acao-how-much">QUANTO (How Much)?</Label>
            <Input id="acao-how-much" name="howMuch" value={formState.howMuch} onChange={handleFormChange} placeholder="Ex: R$ 50,00" />
          </div>
        </div>
        <h4 className="font-medium pt-4 text-gray-800">Priorização (1 = Baixo, 5 = Alto)</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="acao-esforco">Nível de ESFORÇO?</Label>
            <Select name="esforco" value={String(formState.esforco)} onValueChange={(value) => handleSelectChange('esforco', value)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 - Muito Baixo</SelectItem>
                <SelectItem value="2">2 - Baixo</SelectItem>
                <SelectItem value="3">3 - Médio</SelectItem>
                <SelectItem value="4">4 - Alto</SelectItem>
                <SelectItem value="5">5 - Muito Alto</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="acao-impacto">Nível de IMPACTO?</Label>
            <Select name="impacto" value={String(formState.impacto)} onValueChange={(value) => handleSelectChange('impacto', value)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 - Muito Baixo</SelectItem>
                <SelectItem value="2">2 - Baixo</SelectItem>
                <SelectItem value="3">3 - Médio</SelectItem>
                <SelectItem value="4">4 - Alto</SelectItem>
                <SelectItem value="5">5 - Muito Alto</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit" className="!mt-6">Salvar Ação</Button>
      </form>

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Ações Planejadas</h3>
        <ul className="space-y-2">
          {plano.length === 0 ? (
            <li className="text-gray-500 italic">Nenhuma ação adicionada ainda.</li>
          ) : (
            plano.map((acao, index) => (
              <li key={index} className="p-3 bg-gray-50 rounded-md border flex justify-between items-center">
                <div>
                  <span className="font-semibold text-blue-700">{acao.what}</span>
                  <span className="text-sm text-gray-600 block md:inline md:ml-2">(Impacto: {acao.impacto}, Esforço: {acao.esforco})</span>
                </div>
                {/* --- ESTA É A LINHA CORRIGIDA --- */}
                <Button variant="ghost" size="sm" onClick={() => onRemoveAcao(index)}>&times;</Button>
              </li>
            ))
          )}
        </ul>
      </div>

      <StepNavigation onBack={onBack} onNext={onNext} nextText="Ver meu Dashboard!" nextClassName="bg-green-600 hover:bg-green-700" />
    </div>
  );
}


function StepDashboard({ nome, objetivo, analise, plano, onBack, onReset }: { nome: string, objetivo: string, analise: any, plano: Acao[], onBack: () => void, onReset: () => void }) {
  const { swot, analiseLacunas, matrizData } = analise;

  const vitoriasRapidas = plano.filter(a => a.impacto >= 3 && a.esforco < 3);
  const grandesProjetos = plano.filter(a => a.impacto >= 3 && a.esforco >= 3);
  const preenchimentos = plano.filter(a => a.impacto < 3 && a.esforco < 3);
  const desperdicios = plano.filter(a => a.impacto < 3 && a.esforco >= 3);

  return (
    <div>
      <h2 className="text-3xl font-bold text-center text-gray-900 mb-2">Dashboard Estratégico de {nome}</h2>
      <p className="text-center text-lg text-gray-700 mb-8">Focado em: <strong className="text-blue-600">{objetivo}</strong></p>

      <DashboardCard icon={<Gauge />} title="Análise de Lacunas (Skill Gap)">
        <p className="text-lg text-gray-700 mb-2">Seu "Score de Jogo" (Correspondência com a vaga):</p>
        <Progress value={analiseLacunas.matchPercent} />
        <p className="text-right text-lg font-bold text-blue-600">{analiseLacunas.matchPercent.toFixed(0)}%</p>
        <Separator />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold text-green-700 mb-2">Habilidades Correspondentes</h4>
            <div className="flex flex-wrap gap-2">
              {analiseLacunas.habilidadesMatch.length > 0 ? (
                analiseLacunas.habilidadesMatch.map((s: string) => <Badge key={s} variant="default" className='bg-green-100 text-green-800'>{s}</Badge>)
              ) : <span className="text-sm text-gray-500 italic">Nenhuma</span>}
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-red-700 mb-2">Lacunas de Habilidade (A Desenvolver)</h4>
            <div className="flex flex-wrap gap-2">
              {analiseLacunas.habilidadesGap.length > 0 ? (
                analiseLacunas.habilidadesGap.map((s: string) => <Badge key={s} variant="destructive">{s}</Badge>)
              ) : <span className="text-sm text-gray-500 italic">Nenhuma</span>}
            </div>
          </div>
        </div>
      </DashboardCard>

      <DashboardCard icon={<BarChart2 />} title="Plano de Ação - Matriz Esforço x Impacto">
        <p className="text-sm text-gray-600 mb-4">Veja suas ações priorizadas. Foque no quadrante "Alto Impacto, Baixo Esforço".</p>
        <div className="w-full h-72">
          <ResponsiveContainer>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid />
              <XAxis type="number" dataKey="x" name="Esforço" domain={[0, 6]} ticks={[1, 2, 3, 4, 5]} label={{ value: "Esforço (Baixo → Alto)", position: 'insideBottom', offset: -10 }} />
              <YAxis type="number" dataKey="y" name="Impacto" domain={[0, 6]} ticks={[1, 2, 3, 4, 5]} label={{ value: "Impacto (Baixo → Alto)", angle: -90, position: 'insideLeft', offset: -10 }} />
              <ZAxis dataKey="z" name="Ação" />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3' }} 
                formatter={(value: any, name: string) => (name === 'Ação' ? value : undefined)} 
              />
              <Legend />
              <Scatter name="Suas Ações" data={matrizData} fill="#2563eb" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </DashboardCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <QuadrantCard title="Vitórias Rápidas (Faça Agora)" items={vitoriasRapidas.map(a => a.what)} className="border-green-500" />
        <QuadrantCard title="Grandes Projetos (Planeje)" items={grandesProjetos.map(a => a.what)} className="border-blue-500" />
        <QuadrantCard title="Preenchimentos (Se houver tempo)" items={preenchimentos.map(a => a.what)} className="border-yellow-500" />
        <QuadrantCard title="Desperdícios (Evite)" items={desperdicios.map(a => a.what)} className="border-red-500" />
      </div>

      <DashboardCard icon={<Wind />} title="Resumo do Diagnóstico (SWOT)">
        <div className="w-full h-72">
          <ResponsiveContainer>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={swot.chartData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <PolarRadiusAxis angle={30} domain={[0, 'dataMax + 2']} />
              <Radar name={nome} dataKey="A" stroke="#2563eb" fill="#2563eb" fillOpacity={0.6} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </DashboardCard>

      <DashboardCard icon={<Anchor />} title="Próximos Passos: O Ciclo PDCA">
        <ul className="space-y-3 text-gray-700">
          <li className="flex items-center"><Check className="w-5 h-5 mr-2 text-green-600" /><strong>(P)LAN - PLANEJAR:</strong> Você acabou de concluir seu plano. (Concluído!)</li>
          <li className="flex items-start"><ArrowRight className="w-5 h-5 mr-2 text-blue-600 mt-1" /><strong>(D)O - FAZER:</strong> Agora, execute as ações que você listou, começando pelas 'Vitórias Rápidas'.</li>
          <li className="flex items-start"><ArrowRight className="w-5 h-5 mr-2 text-blue-600 mt-1" /><strong>(C)HECK - CHECAR:</strong> Defina um prazo (Ex: 3 meses) para voltar e checar seu progresso.</li>
          <li className="flex items-start"><ArrowRight className="w-5 h-5 mr-2 text-blue-600 mt-1" /><strong>(A)CT - AGIR:</strong> Com base na checagem, ajuste seu plano. O que funcionou? O que precisa mudar?</li>
        </ul>
      </DashboardCard>

      <StepNavigation onBack={onBack} onNext={onReset} nextText="Iniciar Nova Análise" />
    </div>
  );
}

// --- Componentes Utilitários ---
// (Tipagem leve adicionada)

function StepHeader({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-2 flex items-center">
        <span className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600 mr-3">
          {icon}
        </span>
        {title}
      </h2>
      <p className="text-gray-600 ml-13">{description}</p>
    </div>
  );
}

function StepNavigation({ onBack, onNext, nextText = "Próximo", nextClassName = "", nextDisabled = false }: { onBack: () => void, onNext: () => void, nextText?: string, nextClassName?: string, nextDisabled?: boolean }) {
  return (
    <div className="flex justify-between items-center pt-8 border-t mt-8">
      <Button type="button" variant="secondary" onClick={onBack}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Voltar
      </Button>
      <Button type="submit" onClick={onNext} className={nextClassName} disabled={nextDisabled}>
        {nextText} <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </div>
  );
}

function DashboardCard({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) {
  return (
    <Card className="mb-8 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 mr-3">
            {icon}
          </span>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}

function QuadrantCard({ title, items, className = '' }: { title: string, items: string[], className?: string }) {
  return (
    <div className={`p-4 bg-white rounded-lg border-l-4 shadow ${className}`}>
      <h5 className="font-semibold text-gray-800 mb-2">{title}</h5>
      <ul className="list-disc list-inside space-y-1 text-sm">
        {items.length > 0 ? (
          items.map((item, i) => <li key={i}>{item}</li>)
        ) : <li className="text-gray-500 italic list-none">Nenhuma ação</li>}
      </ul>
    </div>
  );
}