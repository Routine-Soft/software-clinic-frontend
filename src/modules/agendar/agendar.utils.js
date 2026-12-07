// Funções da página pública de agendamento online (o paciente usa pelo celular).
import { idiomaAtual, localeAtual, tr } from '@/i18n';

const pad = (n) => String(n).padStart(2, '0');

export function formatarMoeda(valor) {
  return Number(valor ?? 0).toLocaleString(localeAtual(), { style: 'currency', currency: 'BRL' });
}

export function paraISO(data) {
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}`;
}

// Hoje no relógio de Brasília ("2026-12-06").
export function hojeEmBrasilia() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
}

// "2026-12-06" + n dias.
export function somarDias(iso, dias) {
  const [a, m, d] = iso.split('-').map(Number);
  return paraISO(new Date(a, m - 1, d + dias));
}

// Os dias do mês (mes: 0 a 11) para o calendário, com espaços vazios (null) antes do dia 1
// para a semana começar no domingo.
export function diasDoMes(ano, mes) {
  const vazios = new Date(ano, mes, 1).getDay();
  const total = new Date(ano, mes + 1, 0).getDate();
  return [...Array(vazios).fill(null), ...Array.from({ length: total }, (_, i) => paraISO(new Date(ano, mes, i + 1)))];
}

// Letras dos dias da semana, começando no domingo (D S T Q Q S S no português).
export function letrasDaSemana() {
  return Array.from({ length: 7 }, (_, i) => new Date(2026, 10, 1 + i).toLocaleDateString(localeAtual(), { weekday: 'narrow' }));
}

// "Dezembro de 2026"
export function nomeDoMes(ano, mes) {
  const texto = new Date(ano, mes, 1).toLocaleDateString(localeAtual(), { month: 'long', year: 'numeric' });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// "2026-11-30" -> "segunda-feira, 30 de novembro"
export function diaPorExtenso(iso) {
  if (!iso) return '';
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString(localeAtual(), { weekday: 'long', day: 'numeric', month: 'long' });
}

// Partes da data para o "cartão" do dia: { dia: '6', mes: 'dez', semana: 'dom' }
export function partesDaData(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  const data = new Date(a, m - 1, d);
  const locale = localeAtual();
  return {
    dia: String(d),
    mes: data.toLocaleDateString(locale, { month: 'short' }).replace('.', ''),
    semana: data.toLocaleDateString(locale, { weekday: 'short' }).replace('.', ''),
  };
}

export function soNumeros(valor = '') {
  return String(valor).replace(/\D/g, '');
}

export function mascararCpf(valor = '') {
  const d = soNumeros(valor).slice(0, 11);
  return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

// "(11) 98765-4321" enquanto digita.
export function mascararTelefone(valor = '') {
  const d = soNumeros(valor).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

// Mesma conta dos dígitos verificadores que o backend faz.
export function cpfValido(valor = '') {
  const d = soNumeros(valor);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const digito = (n) => {
    let soma = 0;
    for (let i = 0; i < n; i += 1) soma += Number(d[i]) * (n + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
}

export function emailValido(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function nomeCompleto(nome = '') {
  const limpo = nome.trim().replace(/\s+/g, ' ');
  return limpo.length >= 3 && limpo.includes(' ');
}

export function primeiroNome(nome = '') {
  return nome.trim().split(/\s+/)[0] ?? '';
}

// Endereço público do link da clínica (o que ela copia e manda aos pacientes).
export function linkPublico(slug) {
  return `${window.location.origin}${window.location.pathname}#/agendar/${slug}`;
}

// Idioma do formulário de cartão do Mercado Pago.
export function localeDoMercadoPago() {
  return { pt: 'pt-BR', es: 'es-AR' }[idiomaAtual()] ?? 'en-US';
}

// Por que o pagamento não passou (o Mercado Pago manda um código, aqui vira uma frase).
export function motivoDaRecusa(codigo = '') {
  const c = String(codigo ?? '');
  if (c.includes('insufficient_amount')) return tr('O cartão não tem limite suficiente. Tente outro cartão ou pague no Pix.');
  if (c.includes('security_code')) return tr('O código de segurança do cartão está errado. Confira e tente de novo.');
  if (c.includes('bad_filled_date')) return tr('A validade do cartão está errada. Confira e tente de novo.');
  if (c.includes('bad_filled')) return tr('Algum dado do cartão está errado. Confira e tente de novo.');
  if (c.includes('call_for_authorize')) return tr('O banco pediu para você autorizar o pagamento. Ligue para o banco ou pague no Pix.');
  if (c.includes('card_disabled')) return tr('O cartão está bloqueado. Fale com o banco ou use outro cartão.');
  if (c.includes('duplicated')) return tr('Esse pagamento já foi feito. Confira o seu extrato antes de tentar de novo.');
  if (c.includes('max_attempts')) return tr('Muitas tentativas com este cartão. Use outro cartão ou pague no Pix.');
  if (c.includes('high_risk') || c.includes('blacklist') || c.includes('fraud')) return tr('O pagamento foi recusado por segurança. Tente outro cartão ou pague no Pix.');
  return tr('O pagamento não foi aprovado. Tente outro cartão ou pague no Pix.');
}

// Brasília não tem mais horário de verão: é sempre UTC-3.
function emUtc(iso, hora) {
  const [a, m, d] = iso.split('-').map(Number);
  const [h, min] = hora.split(':').map(Number);
  const data = new Date(Date.UTC(a, m - 1, d, h + 3, min));
  return data.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function tituloDoLembrete(reserva) {
  return `${reserva.servico} · ${reserva.clinica?.nome ?? ''}`.trim();
}

function detalhesDoLembrete(reserva) {
  return reserva.profissional ? tr('Com {nome}', { nome: reserva.profissional }) : '';
}

export function linkGoogleAgenda(reserva) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: tituloDoLembrete(reserva),
    dates: `${emUtc(reserva.data, reserva.horaInicio)}/${emUtc(reserva.data, reserva.horaFim || reserva.horaInicio)}`,
    details: detalhesDoLembrete(reserva),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

// Arquivo .ics: abre na agenda do celular, que avisa 1 dia e 2 horas antes.
export function baixarLembrete(reserva) {
  const escapar = (texto) => String(texto).replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  const linhas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sonelia//Agendamento//PT',
    'BEGIN:VEVENT',
    `UID:${reserva.codigo}@sonelia`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `DTSTART:${emUtc(reserva.data, reserva.horaInicio)}`,
    `DTEND:${emUtc(reserva.data, reserva.horaFim || reserva.horaInicio)}`,
    `SUMMARY:${escapar(tituloDoLembrete(reserva))}`,
    `DESCRIPTION:${escapar(detalhesDoLembrete(reserva))}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${escapar(tituloDoLembrete(reserva))}`, 'END:VALARM',
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', `DESCRIPTION:${escapar(tituloDoLembrete(reserva))}`, 'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([linhas.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'consulta.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Dados do paciente no passo "Seus dados".
export const DADOS_VAZIOS = { nome: '', telefone: '', cpf: '', email: '', dataNascimento: '', aceitaWhatsapp: true };
