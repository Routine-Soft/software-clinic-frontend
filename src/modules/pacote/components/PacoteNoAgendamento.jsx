import { useId } from 'react';
import { formatarPreco, textoAtendimentos } from '@/modules/servico/servico.utils';
import { FORMAS_PACOTE, precoDoPacote, textoRestantes, textoUso } from '../pacote.utils';
import '../pacote.css';
import { tr } from '@/i18n';

// Parte do novo agendamento que cuida do pacote:
// - o paciente tem pacote com sessões para usar: escolher usar uma sessão dele (já paga) ou agendar como consulta comum;
// - o serviço escolhido é um pacote e não há um em uso: vender o pacote (pago todo agora, na forma escolhida);
// - nos dois casos, quantas sessões agendar agora (uma por semana); as outras ficam para depois.
export default function PacoteNoAgendamento({ pacotes, pacoteId, onPacote, servico, vendendo, forma, onForma, quantidade, onQuantidade, maximo }) {
  const id = useId();

  return (
    <fieldset className="modal-form__section pacote-agendar">
      <legend>{tr('Pacote')}</legend>

      {pacotes.length > 0 && (
        <div className="pacote-agendar__opcoes" role="radiogroup" aria-label={tr('Usar um pacote do paciente')}>
          {pacotes.map((p) => (
            <label key={p._id} className={`pacote-opcao${pacoteId === p._id ? ' is-ativo' : ''}`}>
              <input type="radio" name={`${id}-pacote`} checked={pacoteId === p._id} onChange={() => onPacote(p._id)} />
              <span className="pacote-opcao__texto">
                <strong>{tr('Usar o pacote {nome}', { nome: p.nome })}</strong>
                <span>{textoRestantes(p)} · {textoUso(p.uso)} · {tr('já pago')}</span>
              </span>
            </label>
          ))}
          <label className={`pacote-opcao${!pacoteId ? ' is-ativo' : ''}`}>
            <input type="radio" name={`${id}-pacote`} checked={!pacoteId} onChange={() => onPacote('')} />
            <span className="pacote-opcao__texto">
              <strong>{tr('Não usar pacote')}</strong>
              <span>{tr('Agendar uma consulta avulsa ou vender um pacote novo.')}</span>
            </span>
          </label>
        </div>
      )}

      {vendendo && (
        <div className="pacote-venda">
          <p className="pacote-venda__titulo">
            <strong>{tr('Vender o pacote {nome}', { nome: servico.nome })}</strong>
            <span>{tr('{atendimentos}. O paciente paga tudo agora e usa as sessões quando quiser, sem prazo.', { atendimentos: textoAtendimentos(servico.atendimentos) })}</span>
          </p>
          <div className="pacote-venda__formas" role="radiogroup" aria-label={tr('Forma de pagamento do pacote')}>
            {FORMAS_PACOTE.map(([valor, rotulo]) => (
              <label key={valor} className={`pacote-forma${forma === valor ? ' is-ativo' : ''}`}>
                <input type="radio" name={`${id}-forma`} checked={forma === valor} onChange={() => onForma(valor)} />
                <span>{rotulo}</span>
                <strong>{formatarPreco(precoDoPacote(servico, valor))}</strong>
              </label>
            ))}
          </div>
        </div>
      )}

      {(vendendo || pacoteId) && (
        <div className="field pacote-agendar__quantas">
          <label className="field__label" htmlFor={`${id}-quantas`}>{tr('Sessões para agendar agora')}</label>
          <input
            id={`${id}-quantas`}
            className="input"
            type="number"
            min="1"
            max={maximo}
            value={quantidade}
            onChange={(e) => onQuantidade(e.target.value)}
            aria-describedby={`${id}-quantas-dica`}
          />
          <p id={`${id}-quantas-dica`} className="field__hint">
            {tr('Uma por semana, no mesmo dia e horário (até {maximo}). As outras você agenda depois, quando o paciente quiser.', { maximo })}
          </p>
        </div>
      )}
    </fieldset>
  );
}
