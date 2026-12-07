import EtiquetaPagamento from './EtiquetaPagamento';
import { NOMES_DIAS_CURTOS, descreverAgendamento, paraISO } from '../agenda.utils';
import { localeAtual, tr } from '@/i18n';

const MAXIMO_POR_DIA = 3;

// `horarioDe(iso)`: horário da clínica no dia; os dias em que ela não atende ganham o selo "Fechado".
export default function AgendaMes({ dataReferencia, dias, porDia, corDe, descrever = descreverAgendamento, hoje, onAbrir, onNovoNoDia, onIrParaDia, horarioDe = null }) {
  return (
    <div className="agenda-mes">
      <div className="agenda-mes__semana" aria-hidden="true">
        {NOMES_DIAS_CURTOS.map((nome) => (
          <span key={nome}>{nome}</span>
        ))}
      </div>

      <div className="agenda-mes__grade">
        {dias.map((dia) => {
          const iso = paraISO(dia);
          const agendas = porDia.get(iso) ?? [];
          const visiveis = agendas.slice(0, MAXIMO_POR_DIA);
          const restantes = agendas.length - visiveis.length;
          const foraDoMes = dia.getMonth() !== dataReferencia.getMonth();
          const fechado = horarioDe?.(iso)?.aberto === false;

          return (
            <div
              key={iso}
              className={`agenda-celula${foraDoMes ? ' is-fora' : ''}${iso === hoje ? ' is-hoje' : ''}${fechado ? ' is-fechada' : ''}`}
              onClick={() => onNovoNoDia(iso)}
            >
              <button
                type="button"
                className="agenda-celula__numero"
                aria-label={tr('Ver o dia {p0}', { p0: dia.toLocaleDateString(localeAtual(), { day: 'numeric', month: 'long' }) })}
                onClick={(e) => { e.stopPropagation(); onIrParaDia(dia); }}
              >
                {dia.getDate()}
              </button>
              {fechado && <span className="agenda-fechado-selo">{tr('Fechado')}</span>}

              <ul className="agenda-celula__lista">
                {visiveis.map((agenda) => {
                  const { nome, sub, titulo } = descrever(agenda);
                  return (
                  <li key={agenda._id}>
                    <button
                      type="button"
                      className="agenda-chip"
                      data-cor={corDe(agenda)}
                      data-status={agenda.status}
                      title={titulo}
                      onClick={(e) => { e.stopPropagation(); onAbrir(agenda); }}
                    >
                      <span className="agenda-chip__hora">{agenda.horaInicio}</span>
                      <span className="agenda-chip__nome">{nome}</span>
                      {sub && <span className="agenda-chip__prof">{sub}</span>}
                      <EtiquetaPagamento agenda={agenda} />
                    </button>
                  </li>
                  );
                })}
              </ul>

              {restantes > 0 && (
                <button
                  type="button"
                  className="agenda-celula__mais"
                  onClick={(e) => { e.stopPropagation(); onIrParaDia(dia); }}
                >
                  +{restantes}<span> {tr('mais')}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
