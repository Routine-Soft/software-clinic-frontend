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
    preco: servico?.preco ?? '',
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

export function montarPayloadServico(form) {
  return {
    nome: form.nome,
    preco: Number(form.preco),
    comissaoTipo: form.comissaoTipo,
    comissao: Number(form.comissao) || 0,
    tabelaConvenios: form.tabelaConvenios.map((linha) => ({
      convenioId: linha.convenioId,
      preco: linha.preco === '' ? '' : Number(linha.preco),
      comissaoTipo: linha.comissaoTipo,
      comissao: Number(linha.comissao) || 0,
    })),
  };
}

// O servidor recusaria estes casos; o formulário avisa antes de enviar.
export function problemaDoFormulario(form) {
  const linhas = [{ ...form, rotulo: tr('do preço padrão') }, ...form.tabelaConvenios.map((l) => ({ ...l, rotulo: tr('de um convênio') }))];
  if (form.tabelaConvenios.some((l) => !l.convenioId)) return tr('Escolha o convênio de cada linha da tabela.');
  for (const l of linhas) {
    if (l.comissaoTipo === 'percentual' && Number(l.comissao) > 100) return tr('O repasse {rotulo} não pode passar de 100%.', { rotulo: l.rotulo });
    if (l.comissaoTipo === 'valor' && Number(l.comissao) > Number(l.preco)) return tr('O repasse {rotulo} não pode ser maior que o preço.', { rotulo: l.rotulo });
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
