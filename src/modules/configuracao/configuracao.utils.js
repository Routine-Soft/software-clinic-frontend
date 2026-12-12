import { localeAtual, tr } from '@/i18n';

// Nomes dos dias (0 = domingo) e a ordem em que a tela mostra (segunda primeiro).
export const NOMES_DIAS = [tr('Domingo'), tr('Segunda-feira'), tr('Terça-feira'), tr('Quarta-feira'), tr('Quinta-feira'), tr('Sexta-feira'), tr('Sábado')];
export const ORDEM_SEMANA = [1, 2, 3, 4, 5, 6, 0];

// 05:00, 05:30 ... 23:30
export const OPCOES_HORA = Array.from({ length: 38 }, (_, i) => {
  const minutos = 5 * 60 + i * 30;
  return `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;
});

export function hojeISO() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
}

// Conta com datas em UTC para não escorregar um dia por fuso.
function utc(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia));
}

// "2026-12-08" -> "terça-feira, 8 de dezembro"
export function dataPorExtenso(iso) {
  if (!iso) return '';
  return utc(iso).toLocaleDateString(localeAtual(), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
}

// Quantas horas a clínica fica aberta: "10 horas", "4h30".
export function horasAberto({ aberto, inicio, fim }) {
  if (!aberto || inicio >= fim) return '';
  const minutos = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const total = minutos(fim) - minutos(inicio);
  return total % 60 ? `${Math.floor(total / 60)}h${total % 60}` : tr('{n} horas', { n: total / 60 });
}

// ---------- Calendário dos dias diferentes ----------

// D S T Q Q S S no idioma da tela (4/1/2026 foi um domingo).
export const LETRAS_SEMANA = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2026, 0, 4 + i)).toLocaleDateString(localeAtual(), { timeZone: 'UTC', weekday: 'narrow' }).toUpperCase());

export const isoDe = (ano, mes, dia) => `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;

// 0 = domingo ... 6 = sábado
export const diaDaSemanaDe = (iso) => utc(iso).getUTCDay();

export function diaSeguinte(iso) {
  const d = utc(iso);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

// Todos os dias de `de` até `ate` (inclusive).
export function diasEntre(de, ate) {
  const lista = [];
  for (let d = de; d <= ate; d = diaSeguinte(d)) lista.push(d);
  return lista;
}

// Os dias do mês (mes: 0 a 11), com espaços vazios (null) antes do dia 1 para a semana começar no domingo.
export function diasDoMes(ano, mes) {
  const vazios = new Date(Date.UTC(ano, mes, 1)).getUTCDay();
  const total = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
  return [...Array(vazios).fill(null), ...Array.from({ length: total }, (_, i) => isoDe(ano, mes, i + 1))];
}

// "Dezembro de 2026"
export function nomeDoMes(ano, mes) {
  const texto = new Date(Date.UTC(ano, mes, 1)).toLocaleDateString(localeAtual(), { timeZone: 'UTC', month: 'long', year: 'numeric' });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// "08:00" -> "8h", "08:30" -> "8h30"
export function horaCurta(hora) {
  const [h, m] = hora.split(':');
  return `${Number(h)}h${m === '00' ? '' : m}`;
}

// "8h às 18h" ou "Fechado"
export function faixaDoHorario({ aberto, inicio, fim }) {
  return aberto ? tr('{de} às {ate}', { de: horaCurta(inicio), ate: horaCurta(fim) }) : tr('Fechado');
}

const mesmoHorario = (a, b) => a.aberto === b.aberto && (!a.aberto || (a.inicio === b.inicio && a.fim === b.fim));

// Junta dias seguidos (com o mesmo horário, quando tiver): [{ chave, de, ate, datas, aberto, inicio, fim }]
export function agruparDias(dias) {
  const grupos = [];
  for (const dia of [...dias].sort((a, b) => a.data.localeCompare(b.data))) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && diaSeguinte(ultimo.ate) === dia.data && mesmoHorario(ultimo, dia)) {
      ultimo.ate = dia.data;
      ultimo.datas.push(dia.data);
    } else {
      grupos.push({ ...dia, chave: dia.data, de: dia.data, ate: dia.data, datas: [dia.data] });
    }
  }
  return grupos;
}

const diaEMes = (iso) => utc(iso).toLocaleDateString(localeAtual(), { timeZone: 'UTC', day: 'numeric', month: 'long' });

// "21 de dezembro" / "21 a 23 de dezembro" / "30 de dezembro a 2 de janeiro"
export function periodoPorExtenso(de, ate) {
  if (de === ate) return diaEMes(de);
  if (de.slice(0, 7) === ate.slice(0, 7)) return tr('{de} a {ate}', { de: Number(de.slice(8)), ate: diaEMes(ate) });
  return tr('{de} a {ate}', { de: diaEMes(de), ate: diaEMes(ate) });
}

// Horário que vale num dia: o dia diferente, se tiver; senão o da semana.
export function horarioDoDia(config, iso) {
  if (!config) return null;
  return config.excecoes.find((e) => e.data === iso) ?? config.semana[diaDaSemanaDe(iso)];
}

// Aviso para quem marca uma consulta fora do horário da clínica (não impede: pode ser um encaixe combinado).
export function avisoDeHorario(config, data, horaInicio, horaFim) {
  if (!config?.configurado || !data) return null;
  const horario = horarioDoDia(config, data);
  if (!horario) return null;
  if (!horario.aberto) return tr('A clínica não atende neste dia ({dia}).', { dia: dataPorExtenso(data) });
  if ((horaInicio && horaInicio < horario.inicio) || (horaFim && horaFim > horario.fim)) {
    return tr('Fora do horário de atendimento da clínica neste dia ({faixa}).', { faixa: faixaDoHorario(horario) });
  }
  return null;
}

// Durações que a consulta do link de agendamento online pode ter (as mesmas que o backend aceita).
export const DURACOES_LINK = [15, 20, 30, 40, 45, 50, 60, 90, 120];

export function formatarPreco(valor) {
  return Number(valor ?? 0).toLocaleString(localeAtual(), { style: 'currency', currency: 'BRL' });
}

// Ícones da tela Configurações, como aplicativos de celular, todos juntos numa grade só.
// roles: quem pode abrir (iguais às rotas do App.jsx); os outros veem o ícone apagado, com "Acesso restrito".
// O super admin abre tudo. recurso: depende do plano (mostra cadeado e abre a janela de assinar).
// soBrasil: só clínica do Brasil. avaliacao: só nas áreas que usam (clinicaVeAvaliacoes). cor: par de cores do degradê do ícone (classes em configuracao.css).
const GESTAO = ['admin', 'recepcao'];
const EQUIPE = ['admin', 'profissional', 'recepcao'];

export const APPS_CONFIGURACAO = [
  { nome: tr('Profissionais'), path: '/profissionais', icone: 'profissionais', cor: 'verde-agua', roles: GESTAO },
  { nome: tr('Pacientes'), path: '/pacientes', icone: 'pacientes', cor: 'azul', roles: EQUIPE },
  { nome: tr('Especialidades'), path: '/especialidades', icone: 'especialidades', cor: 'amarelo', roles: GESTAO },
  { nome: tr('Convênios'), path: '/convenios', icone: 'convenios', cor: 'verde', roles: GESTAO },
  { nome: tr('Serviços'), path: '/servicos', icone: 'servicos', cor: 'roxo', roles: GESTAO },
  { nome: tr('Salas'), path: '/salas', icone: 'salas', cor: 'laranja', roles: GESTAO },
  { nome: tr('Empresas'), path: '/empresas', icone: 'empresas', cor: 'cinza', roles: GESTAO },
  { nome: tr('Anamneses'), path: '/anamneses', icone: 'anamnese', cor: 'rosa', roles: EQUIPE, recurso: 'anamnese' },
  { nome: tr('Termo TCLE'), path: '/termos-consentimento', icone: 'termo', cor: 'anil', roles: EQUIPE, recurso: 'termo' },
  { nome: tr('Avaliações NR-01'), path: '/avaliacoes-nr01', icone: 'nr01', cor: 'laranja', roles: ['admin', 'profissional'], soBrasil: true, avaliacao: true, recurso: 'avaliacoes' },
  { nome: tr('Avaliação neuropsicológica'), path: '/avaliacoes-neuropsicologicas', icone: 'neuro', cor: 'violeta', roles: ['admin', 'profissional'], avaliacao: true, recurso: 'avaliacoes' },
  { nome: tr('Usuários'), path: '/usuarios', icone: 'usuarios', cor: 'celeste', roles: GESTAO, recurso: 'equipe' },
  { nome: tr('Horários e agendamento'), path: '/configuracoes/horarios', icone: 'espera', cor: 'verde-agua', roles: GESTAO },
  { nome: tr('Reuniões'), path: '/reunioes', icone: 'reunioes', cor: 'vermelho', roles: GESTAO, recurso: 'reunioes' },
  { nome: tr('WhatsApp'), path: '/whatsapp', icone: 'whatsapp', cor: 'verde', roles: GESTAO, recurso: 'whatsapp' },
  { nome: tr('Financeiro'), path: '/financeiro', icone: 'receita', cor: 'verde-agua', roles: ['admin'] },
  { nome: tr('Meus repasses'), path: '/meus-repasses', icone: 'receita', cor: 'verde', roles: ['profissional'], recurso: 'repasse' },
  { nome: tr('Importar dados'), path: '/importar', icone: 'importar', cor: 'violeta', roles: EQUIPE },
  { nome: tr('Minha conta'), path: '/minha-conta', icone: 'usuarios', cor: 'grafite', roles: EQUIPE },
  { nome: tr('Assinatura'), path: '/assinaturas', icone: 'assinatura', cor: 'magenta', roles: GESTAO },
  { nome: tr('Indique e ganhe'), path: '/indique', icone: 'indicacao', cor: 'coral', roles: ['admin'], soBrasil: true },
];

// "Só administrador e recepção": quem pode abrir um ícone restrito.
export function textoRestrito(roles, rotulos) {
  const nomes = roles.map((role) => rotulos[role] ?? role);
  const lista = nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}` : nomes[0];
  return tr('Só {lista}', { lista: lista.toLowerCase() });
}

// Compara sem acento e sem maiúscula, para a busca achar "convenio" em "Convênios".
export function normalizarBusca(texto) {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}
