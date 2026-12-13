import { useId } from 'react';
import { IconeMais, IconeLixeira } from '@/components/CrudCard/icones';
import { dicaComissao, formatarPreco } from '../servico.utils';
import { linhaConvenioVazia, servicoComMesmoNome } from '../servico.form';
import '../servico.css';
import { tr } from '@/i18n';

function CampoComissao({ id, tipo, valor, preco, onTipo, onValor }) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{tr('Repasse ao profissional')}</label>
      <div className="comissao-campo">
        <div className="comissao-campo__tipo" role="group" aria-label={tr('Tipo de repasse')}>
          <button type="button" aria-pressed={tipo === 'percentual'} onClick={() => onTipo('percentual')}>%</button>
          <button type="button" aria-pressed={tipo === 'valor'} onClick={() => onTipo('valor')}>{tr('R$')}</button>
        </div>
        <input
          id={id}
          className="input"
          type="number"
          min="0"
          max={tipo === 'percentual' ? 100 : (preco || undefined)}
          step="0.01"
          value={valor}
          placeholder="0"
          onChange={(e) => onValor(e.target.value)}
          aria-describedby={`${id}-dica`}
        />
      </div>
      <p id={`${id}-dica`} className="field__hint">{dicaComissao(preco, valor, tipo)}</p>
    </div>
  );
}

function CampoPreco({ id, valor, onChange, rotulo = tr('Preço'), opcional = false, placeholder, dica }) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{rotulo}</label>
      <div className="input-group">
        <span className="input-group__prefix">{tr('R$')}</span>
        <input id={id} className="input" type="number" min="0" step="0.01" value={valor} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} required={!opcional} aria-describedby={dica ? `${id}-dica` : undefined} />
      </div>
      {dica && <p id={`${id}-dica`} className="field__hint">{dica}</p>}
    </div>
  );
}

// Número de atendimentos: 1 = consulta avulsa; mais de 1 = pacote. Botões − e + para o celular.
function CampoAtendimentos({ id, valor, onChange }) {
  const numero = Number(valor) || 1;
  const mudar = (n) => onChange(String(Math.max(1, Math.min(100, n))));
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{tr('Número de atendimentos')}</label>
      <div className="servico-atendimentos">
        <button type="button" className="icon-btn" aria-label={tr('Menos um atendimento')} onClick={() => mudar(numero - 1)} disabled={numero <= 1}>−</button>
        <input id={id} className="input" type="number" min="1" max="100" step="1" value={valor} onChange={(e) => onChange(e.target.value)} aria-describedby={`${id}-dica`} required />
        <button type="button" className="icon-btn" aria-label={tr('Mais um atendimento')} onClick={() => mudar(numero + 1)} disabled={numero >= 100}>+</button>
      </div>
      <p id={`${id}-dica`} className="field__hint">
        {numero > 1
          ? tr('Pacote: o paciente paga tudo de uma vez, no ato, e vai usando as sessões quando quiser.')
          : tr('Consulta avulsa: cada agendamento tem o seu pagamento. Para um pacote, aumente o número.')}
      </p>
    </div>
  );
}

// Campos de criar e editar serviço: dados básicos, preço/repasse padrão e a tabela por convênio.
export default function ServicoCampos({ form, setForm, convenios, servicos = [], servicoId = null }) {
  const id = useId();

  const set = (campo, valor) => setForm((atual) => ({ ...atual, [campo]: valor }));
  const setLinha = (index, campo, valor) => setForm((atual) => ({
    ...atual,
    tabelaConvenios: atual.tabelaConvenios.map((linha, i) => (i === index ? { ...linha, [campo]: valor } : linha)),
  }));
  const adicionarLinha = () => setForm((atual) => ({ ...atual, tabelaConvenios: [...atual.tabelaConvenios, linhaConvenioVazia()] }));
  const removerLinha = (index) => setForm((atual) => ({ ...atual, tabelaConvenios: atual.tabelaConvenios.filter((_, i) => i !== index) }));

  const usados = new Set(form.tabelaConvenios.map((l) => l.convenioId).filter(Boolean));
  const podeAdicionar = convenios.length > form.tabelaConvenios.length;

  // Nome repetido: avisa enquanto digita.
  const repetido = servicoComMesmoNome(form.nome, servicos, servicoId);
  const atendimentos = Math.max(Number(form.atendimentos) || 1, 1);
  const pacote = atendimentos > 1;
  const porSessao = (preco) => (pacote && Number(preco) > 0 ? tr('{valor} por atendimento', { valor: formatarPreco(Number(preco) / atendimentos) }) : undefined);

  return (
    <>
      <div className="field">
        <label className="field__label" htmlFor={`${id}-nome`}>{tr('Nome')}</label>
        <input
          id={`${id}-nome`}
          className="input"
          type="text"
          value={form.nome}
          onChange={(e) => set('nome', e.target.value)}
          placeholder={tr('Ex: Consulta de rotina, Sessão de fisioterapia')}
          aria-invalid={!!repetido}
          aria-describedby={repetido ? `${id}-nome-repetido` : undefined}
          required
        />
        {repetido && (
          <div id={`${id}-nome-repetido`} className="servico-nome-repetido" role="alert">
            <p>
              {tr('Você já tem o serviço')} <strong>“{repetido.nome}”</strong>. {tr('Use outro nome.')}
            </p>
          </div>
        )}
      </div>

      <CampoAtendimentos id={`${id}-atendimentos`} valor={form.atendimentos} onChange={(v) => set('atendimentos', v)} />

      <section className="tabela-preco" aria-label={tr('Preços e repasses')}>
        <h4 className="tabela-preco__titulo">{tr('Preços e repasses')}</h4>
        <p className="field__hint">
          {pacote
            ? tr('Preço do pacote inteiro. O repasse é por sessão: quem atender cada sessão ganha sobre o valor dela.')
            : tr('Convênio que não estiver na lista usa o preço e o repasse padrão.')}
        </p>

        <div className="tabela-preco__linha">
          <span className="tabela-preco__nome">{pacote ? tr('Preço do pacote') : tr('Preço padrão')}</span>
          <div className="modal-form__row">
            <CampoPreco id={`${id}-preco`} rotulo={tr('Dinheiro e Pix')} valor={form.preco} onChange={(v) => set('preco', v)} dica={porSessao(form.preco)} />
            <CampoPreco
              id={`${id}-preco-cartao`}
              rotulo={tr('Cartão (opcional)')}
              valor={form.precoCartao}
              onChange={(v) => set('precoCartao', v)}
              opcional
              placeholder={form.preco === '' ? '' : String(form.preco)}
              dica={porSessao(form.precoCartao) ?? tr('Em branco: o mesmo preço para tudo.')}
            />
          </div>
          <CampoComissao
            id={`${id}-comissao`}
            tipo={form.comissaoTipo}
            valor={form.comissao}
            preco={pacote ? Number(form.preco) / atendimentos : form.preco}
            onTipo={(v) => set('comissaoTipo', v)}
            onValor={(v) => set('comissao', v)}
          />
        </div>

        {pacote ? (
          <p className="modal-form__hint">{tr('Pacote é particular: não usa a tabela de preços por convênio.')}</p>
        ) : (<>

        {form.tabelaConvenios.map((linha, index) => (
          <div className="tabela-preco__linha" key={index}>
            <div className="tabela-preco__cab">
              <select
                className="input tabela-preco__convenio"
                value={linha.convenioId}
                onChange={(e) => setLinha(index, 'convenioId', e.target.value)}
                aria-label={tr('Convênio da linha {p0}', { p0: index + 1 })}
                required
              >
                <option value="">{tr('Escolha o convênio')}</option>
                {convenios.map((c) => (
                  <option key={c._id} value={c._id} disabled={usados.has(c._id) && c._id !== linha.convenioId}>{c.nome}</option>
                ))}
              </select>
              <button type="button" className="icon-btn icon-btn--danger" aria-label={tr('Remover linha {p0}', { p0: index + 1 })} title={tr('Remover')} onClick={() => removerLinha(index)}>
                <IconeLixeira />
              </button>
            </div>
            <div className="modal-form__row">
              <CampoPreco id={`${id}-preco-${index}`} valor={linha.preco} onChange={(v) => setLinha(index, 'preco', v)} />
              <CampoComissao
                id={`${id}-comissao-${index}`}
                tipo={linha.comissaoTipo}
                valor={linha.comissao}
                preco={linha.preco}
                onTipo={(v) => setLinha(index, 'comissaoTipo', v)}
                onValor={(v) => setLinha(index, 'comissao', v)}
              />
            </div>
          </div>
        ))}

        {convenios.length === 0 ? (
          <p className="modal-form__hint">{tr('Para ter preço e repasse por convênio, cadastre os convênios antes (ícone Convênios, em Configurações).')}</p>
        ) : (
          <button type="button" className="btn btn--ghost btn--sm tabela-preco__adicionar" onClick={adicionarLinha} disabled={!podeAdicionar}>
            <IconeMais />
            {podeAdicionar ? tr('Adicionar convênio') : tr('Todos os convênios já estão na tabela')}
          </button>
        )}
        </>)}
      </section>
    </>
  );
}
