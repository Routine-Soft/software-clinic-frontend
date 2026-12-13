import { formatarPreco, precoNoCartao } from '@/modules/servico/servico.utils';
import { tr } from '@/i18n';

export const FORMAS_PACOTE = [
  ['pix', tr('Pix')],
  ['dinheiro', tr('Dinheiro')],
  ['cartao_credito', tr('Cartão de crédito')],
  ['cartao_debito', tr('Cartão de débito')],
];

export const ROTULO_FORMA = Object.fromEntries(FORMAS_PACOTE);

const ehCartao = (forma) => forma === 'cartao_credito' || forma === 'cartao_debito';

// Preço do pacote na forma escolhida (no cartão vale o preço do cartão, se a clínica cadastrou um).
export function precoDoPacote(servico, forma) {
  return ehCartao(forma) ? precoNoCartao(servico) : Number(servico?.preco) || 0;
}

// Pacote em que ainda dá para agendar sessão.
export function pacoteDisponivel(pacote) {
  return !pacote.encerradoEm && pacote.uso.restantes > 0;
}

export function textoRestantes(pacote) {
  const n = pacote.uso.restantes;
  return n === 1 ? tr('1 sessão para usar') : tr('{n} sessões para usar', { n });
}

// "2 realizadas · 1 agendada · 1 falta"
export function textoUso(uso) {
  const partes = [
    uso.realizadas && (uso.realizadas === 1 ? tr('1 realizada') : tr('{n} realizadas', { n: uso.realizadas })),
    uso.agendadas && (uso.agendadas === 1 ? tr('1 agendada') : tr('{n} agendadas', { n: uso.agendadas })),
    uso.faltas && (uso.faltas === 1 ? tr('1 falta') : tr('{n} faltas', { n: uso.faltas })),
  ].filter(Boolean);
  return partes.length ? partes.join(' · ') : tr('nenhuma sessão usada ainda');
}

export function textoPagamento(pacote) {
  const quando = new Date(pacote.pagoEm).toLocaleDateString('pt-BR');
  return tr('Pago {valor} em {quando} ({forma})', { valor: formatarPreco(pacote.valor), quando, forma: ROTULO_FORMA[pacote.formaPagamento] ?? pacote.formaPagamento });
}
