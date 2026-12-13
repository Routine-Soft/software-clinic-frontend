import { useEffect, useId, useRef, useState } from 'react';
import { ehPacote, formatarPreco, precoNoCartao, regraDoServico } from '@/modules/servico/servico.utils';
import { tr } from '@/i18n';

// Selo de sessões: uma cor para "1 sessão" e outra, fixa, para qualquer quantidade maior.
function SeloSessoes({ servico }) {
  const n = Number(servico.atendimentos) || 1;
  return (
    <span className="servico-opcao__sessoes" data-varias={n > 1}>
      {n > 1 ? tr('{n} sessões', { n }) : tr('1 sessão')}
    </span>
  );
}

// Preço do serviço para o convênio escolhido (no pacote, o total); com preço no cartão diferente, mostra os dois.
function PrecoDoServico({ servico, convenioId }) {
  const pacote = ehPacote(servico);
  const preco = pacote ? Number(servico.preco) || 0 : regraDoServico(servico, convenioId).preco;
  const cartao = servico.precoCartao != null && (pacote || !regraDoServico(servico, convenioId).doConvenio) ? precoNoCartao(servico) : null;
  return (
    <span className="servico-opcao__preco">
      {formatarPreco(preco)}
      {cartao != null && cartao !== preco && <small>{tr('cartão {valor}', { valor: formatarPreco(cartao) })}</small>}
    </span>
  );
}

function ConteudoOpcao({ servico, convenioId }) {
  return (
    <>
      <span className="servico-opcao__nome">{servico.nome}</span>
      <span className="servico-opcao__info">
        <SeloSessoes servico={servico} />
        <PrecoDoServico servico={servico} convenioId={convenioId} />
      </span>
    </>
  );
}

// Lista de serviços do agendamento com o preço e o número de sessões em destaque.
export default function ServicoSelect({ id, servicos, valor, convenioId, onChange, disabled = false }) {
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const caixa = useRef(null);
  const listaId = useId();
  const escolhido = servicos.find((s) => s._id === valor);

  useEffect(() => {
    if (!aberto) return undefined;
    function fora(e) {
      if (caixa.current && !caixa.current.contains(e.target)) setAberto(false);
    }
    document.addEventListener('pointerdown', fora);
    return () => document.removeEventListener('pointerdown', fora);
  }, [aberto]);

  function abrir() {
    setAtivo(Math.max(0, servicos.findIndex((s) => s._id === valor)));
    setAberto(true);
  }

  function escolher(servico) {
    onChange(servico._id);
    setAberto(false);
  }

  function teclado(e) {
    if (disabled) return;
    if (!aberto && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      abrir();
      return;
    }
    if (!aberto) return;
    if (e.key === 'Escape') { e.preventDefault(); setAberto(false); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setAtivo((i) => Math.min(servicos.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAtivo((i) => Math.max(0, i - 1)); }
    else if ((e.key === 'Enter' || e.key === ' ') && servicos[ativo]) { e.preventDefault(); escolher(servicos[ativo]); }
    else if (e.key === 'Tab') setAberto(false);
  }

  return (
    <div className="servico-select" ref={caixa}>
      <button
        id={id}
        type="button"
        className="input servico-select__botao"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={listaId}
        aria-activedescendant={aberto && ativo >= 0 ? `${listaId}-${ativo}` : undefined}
        disabled={disabled}
        onClick={() => (aberto ? setAberto(false) : abrir())}
        onKeyDown={teclado}
      >
        {escolhido ? <span className="servico-opcao"><ConteudoOpcao servico={escolhido} convenioId={convenioId} /></span> : <span className="servico-select__vazio">{tr('Selecione')}</span>}
        <svg className="servico-select__seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {/* Campo escondido só para o formulário exigir a escolha. */}
      <input className="servico-select__obrigatorio" tabIndex={-1} aria-hidden="true" value={valor} onChange={() => {}} required={!disabled} />
      {aberto && (
        <ul id={listaId} className="servico-select__lista" role="listbox" aria-label={tr('Serviço')}>
          {servicos.length === 0 && <li className="servico-select__vazio">{tr('Nenhum serviço cadastrado')}</li>}
          {servicos.map((s, i) => (
            <li
              key={s._id}
              id={`${listaId}-${i}`}
              role="option"
              aria-selected={s._id === valor}
              className={`servico-opcao${i === ativo ? ' is-ativo' : ''}`}
              onPointerEnter={() => setAtivo(i)}
              onClick={() => escolher(s)}
            >
              <ConteudoOpcao servico={s} convenioId={convenioId} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
