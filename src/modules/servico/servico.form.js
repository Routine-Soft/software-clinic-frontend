import { tr } from '@/i18n';
// Serviços padrão do sistema: cada clínica já recebe um por avaliação (o servidor cria) e não pode excluí-lo.
export const ROTULO_MODULO = {
  neuropsicologica: tr('Avaliação neuropsicológica'),
  nr01: tr('Avaliação NR-01'),
};

// O repasse começa em percentual, que é o jeito mais comum nas clínicas.
export function linhaConvenioVazia() {
  return { convenioId: '', preco: '', comissaoTipo: 'percentual', comissao: '' };
}

export function formularioDoServico(servico = null) {
  return {
    nome: servico?.nome ?? '',
    atendimentos: servico?.atendimentos ?? 1,
    preco: servico?.preco ?? '',
    precoCartao: servico?.precoCartao ?? '',
    comissaoTipo: servico?.comissaoTipo ?? 'percentual',
    comissao: servico?.comissao ?? '',
    tabelaConvenios: (servico?.tabelaConvenios ?? []).map((linha) => ({
      convenioId: String(linha.convenioId?._id ?? linha.convenioId ?? ''),
      preco: linha.preco ?? '',
      comissaoTipo: linha.comissaoTipo ?? 'percentual',
      comissao: linha.comissao ?? '',
    })),
  };
}

// Pacote (mais de um atendimento) é particular: não tem tabela por convênio.
export function montarPayloadServico(form) {
  const pacote = Number(form.atendimentos) > 1;
  return {
    nome: form.nome,
    atendimentos: Number(form.atendimentos) || 1,
    preco: Number(form.preco),
    precoCartao: form.precoCartao === '' ? null : Number(form.precoCartao),
    comissaoTipo: form.comissaoTipo,
    comissao: Number(form.comissao) || 0,
    tabelaConvenios: pacote ? [] : form.tabelaConvenios.map((linha) => ({
      convenioId: linha.convenioId,
      preco: linha.preco === '' ? '' : Number(linha.preco),
      comissaoTipo: linha.comissaoTipo,
      comissao: Number(linha.comissao) || 0,
    })),
  };
}

// O servidor recusaria estes casos; o formulário avisa antes de enviar.
export function problemaDoFormulario(form) {
  const atendimentos = Number(form.atendimentos);
  if (!Number.isInteger(atendimentos) || atendimentos < 1 || atendimentos > 100) return tr('Informe o número de atendimentos (de 1 a 100).');
  const pacote = atendimentos > 1;
  // No pacote, o repasse em reais é por sessão: compara com o valor de cada sessão.
  const padrao = { ...form, preco: Number(form.preco) / atendimentos, rotulo: tr('do preço padrão') };
  const linhas = [padrao, ...(pacote ? [] : form.tabelaConvenios.map((l) => ({ ...l, rotulo: tr('de um convênio') })))];
  if (!pacote && form.tabelaConvenios.some((l) => !l.convenioId)) return tr('Escolha o convênio de cada linha da tabela.');
  for (const l of linhas) {
    if (l.comissaoTipo === 'percentual' && Number(l.comissao) > 100) return tr('O repasse {rotulo} não pode passar de 100%.', { rotulo: l.rotulo });
    if (l.comissaoTipo === 'valor' && Number(l.comissao) > Number(l.preco)) return tr('O repasse {rotulo} não pode ser maior que o valor de cada atendimento.', { rotulo: l.rotulo });
  }
  return null;
}

const normalizarNome = (nome = '') => nome.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

// Serviço já cadastrado com o mesmo nome (sem diferenciar acento e maiúscula), fora o que está sendo editado.
// O nome é único na clínica.
export function servicoComMesmoNome(nome, servicos = [], idAtual = null) {
  const alvo = normalizarNome(nome);
  if (!alvo) return null;
  return servicos.find((s) => s._id !== idAtual && normalizarNome(s.nome) === alvo) ?? null;
}
