import { OPCOES_HORA, horasAberto } from '../configuracao.utils';
import { tr } from '@/i18n';

// Aberto/fechado + hora de abrir e de fechar de um dia.
export default function CamposHorario({ valor, onChange, rotulo }) {
  const invalido = valor.aberto && valor.inicio >= valor.fim;
  return (
    <div className="config-horario__campos">
      <label className="config-chave">
        <input type="checkbox" checked={valor.aberto} onChange={(e) => onChange({ ...valor, aberto: e.target.checked })} />
        <span className="config-chave__trilho" aria-hidden="true" />
        <span>{valor.aberto ? tr('Atende') : tr('Fechado')}</span>
      </label>
      {valor.aberto && (
        <>
          <label className="config-hora">
            <span>{tr('das')}</span>
            <select className="input" value={valor.inicio} onChange={(e) => onChange({ ...valor, inicio: e.target.value })} aria-label={tr('{dia}: abre às', { dia: rotulo })}>
              {OPCOES_HORA.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
          </label>
          <label className="config-hora">
            <span>{tr('até')}</span>
            <select className="input" value={valor.fim} onChange={(e) => onChange({ ...valor, fim: e.target.value })} aria-label={tr('{dia}: fecha às', { dia: rotulo })}>
              {OPCOES_HORA.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
          </label>
          <small className={`config-horario__conta${invalido ? ' is-erro' : ''}`}>
            {invalido ? tr('A hora de abrir vem antes da de fechar') : horasAberto(valor)}
          </small>
        </>
      )}
    </div>
  );
}
