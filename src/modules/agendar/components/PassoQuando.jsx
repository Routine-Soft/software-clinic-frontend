import { useState } from 'react';
import { tr } from '@/i18n';
import { useHorarios } from '../agendar.hooks';
import { diaPorExtenso, diasDoMes, hojeEmBrasilia, letrasDaSemana, nomeDoMes, somarDias } from '../agendar.utils';

// Passo 2: o dia (calendário do mês) e os horários livres desse dia.
export default function PassoQuando({ slug, catalogo, profissionalId, data, horario, onData, onHorario }) {
  const hoje = hojeEmBrasilia();
  const ultimo = somarDias(hoje, catalogo.diasAFrente ?? 92);
  const [anoHoje, mesHoje] = hoje.split('-').map(Number);
  const [anoFim, mesFim] = ultimo.split('-').map(Number);
  const maxDeslocamento = (anoFim - anoHoje) * 12 + (mesFim - mesHoje);
  // abre no mês do dia já escolhido (quando o paciente volta de outra etapa)
  const [deslocamento, setDeslocamento] = useState(() => {
    if (!data) return 0;
    const [a, m] = data.split('-').map(Number);
    return (a - anoHoje) * 12 + (m - mesHoje);
  });
  const ano = anoHoje + Math.floor((mesHoje - 1 + deslocamento) / 12);
  const mes = (mesHoje - 1 + deslocamento) % 12;
  const { horarios, loading, erro } = useHorarios(slug, data, profissionalId);
  const fechados = catalogo.diasFechados ?? [];
  const [letras] = useState(letrasDaSemana);

  return (
    <section className="agendar-caixa" aria-labelledby="quando-titulo">
      <h2 id="quando-titulo" className="agendar-caixa__titulo">{tr('Qual dia?')}</h2>

      <div className="agendar-cal">
        <div className="agendar-cal__topo">
          <button type="button" className="agendar-cal__seta" onClick={() => setDeslocamento((d) => d - 1)} disabled={deslocamento === 0} aria-label={tr('Mês anterior')}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <strong className="agendar-cal__mes" aria-live="polite">{nomeDoMes(ano, mes)}</strong>
          <button type="button" className="agendar-cal__seta" onClick={() => setDeslocamento((d) => d + 1)} disabled={deslocamento >= maxDeslocamento} aria-label={tr('Próximo mês')}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>

        <div className="agendar-cal__grade" role="group" aria-label={nomeDoMes(ano, mes)}>
          {letras.map((letra, i) => <span key={i} className="agendar-cal__letra" aria-hidden="true">{letra}</span>)}
          {diasDoMes(ano, mes).map((iso, i) => {
            if (!iso) return <span key={`vazio-${i}`} aria-hidden="true" />;
            const foraDoPrazo = iso < hoje || iso > ultimo;
            const fechado = fechados.includes(iso);
            const classes = ['agendar-cal__dia', fechado && !foraDoPrazo && 'is-fechado', iso === hoje && 'is-hoje'].filter(Boolean).join(' ');
            return (
              <button
                key={iso}
                type="button"
                className={classes}
                disabled={foraDoPrazo || fechado}
                aria-pressed={data === iso}
                aria-label={fechado ? tr('{dia}, sem atendimento', { dia: diaPorExtenso(iso) }) : diaPorExtenso(iso)}
                onClick={() => onData(iso)}
              >
                {Number(iso.slice(8))}
              </button>
            );
          })}
        </div>
      </div>

      {data && (
        <>
          <h2 className="agendar-caixa__titulo agendar-caixa__titulo--meio">
            {tr('Horário')} <small>{diaPorExtenso(data)}</small>
          </h2>
          {loading ? (
            <div className="agendar-horas">{Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton agendar-hora-skeleton" />)}</div>
          ) : erro ? (
            <p className="alert alert--error" role="alert">{erro}</p>
          ) : horarios.length === 0 ? (
            <p className="agendar-vazio">{tr('Não sobrou horário neste dia. Escolha outro dia, por favor.')}</p>
          ) : (
            <div className="agendar-horas" role="listbox" aria-label={tr('Horários livres')}>
              {horarios.map((h) => (
                <button
                  key={h.horaInicio}
                  type="button"
                  role="option"
                  aria-selected={horario?.horaInicio === h.horaInicio}
                  className="agendar-hora"
                  onClick={() => onHorario(h)}
                >
                  {h.horaInicio}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
