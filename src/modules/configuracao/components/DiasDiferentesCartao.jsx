import { useState } from 'react';
import {
  LETRAS_SEMANA,
  agruparDias,
  dataPorExtenso,
  diaDaSemanaDe,
  diasDoMes,
  diasEntre,
  faixaDoHorario,
  hojeISO,
  horaCurta,
  nomeDoMes,
  periodoPorExtenso,
} from '../configuracao.utils';
import CamposHorario from './CamposHorario';
import { tr } from '@/i18n';

const MESES_A_FRENTE = 12;

const Seta = ({ d }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// Dias com horário diferente da semana (feriado, recesso, plantão), escolhidos num calendário do mês:
// toca nos dias (ex.: 21, 22 e 23), escolhe o horário e salva. O resto do mês segue o horário da semana.
export default function DiasDiferentesCartao({ config, onSalvar }) {
  const hoje = hojeISO();
  const [anoHoje, mesHoje] = hoje.split('-').map(Number);
  const [deslocamento, setDeslocamento] = useState(0); // meses depois do atual
  const [escolhidos, setEscolhidos] = useState([]); // "2026-12-21", ... em ordem
  const [horario, setHorario] = useState(null);
  const [salvando, setSalvando] = useState(null); // 'aplicar' | 'tirar' | chave do período removido
  const [remover, setRemover] = useState(null);
  const [erro, setErro] = useState(null);
  const [feito, setFeito] = useState(null);

  const ano = anoHoje + Math.floor((mesHoje - 1 + deslocamento) / 12);
  const mes = (mesHoje - 1 + deslocamento) % 12;
  const diferentes = new Map(config.excecoes.map((e) => [e.data, e]));
  const horarioDoDia = (iso) => diferentes.get(iso) ?? config.semana[diaDaSemanaDe(iso)];
  const periodos = agruparDias(config.excecoes);

  function alternar(iso) {
    setErro(null);
    setFeito(null);
    // o primeiro dia tocado traz o horário dele para começar
    if (escolhidos.length === 0) setHorario(horarioDoDia(iso));
    setEscolhidos((atual) => (atual.includes(iso) ? atual.filter((d) => d !== iso) : [...atual, iso].sort()));
  }

  const primeiro = escolhidos[0];
  const ultimo = escolhidos[escolhidos.length - 1];
  const temBuraco = escolhidos.length >= 2 && diasEntre(primeiro, ultimo).length > escolhidos.length;
  const algumDiferente = escolhidos.some((d) => diferentes.has(d));

  async function gravar(lista, qual, mensagem) {
    setErro(null);
    setFeito(null);
    setSalvando(qual);
    const ok = await onSalvar({
      semana: config.semana,
      excecoes: lista.map(({ data, aberto, inicio, fim }) => ({ data, aberto, inicio, fim })),
    });
    setSalvando(null);
    if (ok) {
      setEscolhidos([]);
      setRemover(null);
      setFeito(mensagem);
    } else {
      setErro(tr('Não foi possível salvar. Tente de novo.'));
    }
  }

  function aplicar() {
    if (horario.aberto && horario.inicio >= horario.fim) return setErro(tr('A hora de abrir precisa vir antes da de fechar.'));
    const outros = config.excecoes.filter((e) => !escolhidos.includes(e.data));
    return gravar([...outros, ...escolhidos.map((data) => ({ data, ...horario }))], 'aplicar', tr('Pronto, horário salvo nesses dias.'));
  }

  function voltarAoNormal() {
    gravar(config.excecoes.filter((e) => !escolhidos.includes(e.data)), 'tirar', tr('Pronto, esses dias voltaram ao horário da semana.'));
  }

  const textoEscolhidos = agruparDias(escolhidos.map((data) => ({ data, aberto: false })))
    .map((g) => periodoPorExtenso(g.de, g.ate))
    .join(', ');

  return (
    <section className="card config-cartao" aria-labelledby="dias-diferentes-titulo">
      <div className="config-cartao__topo">
        <h2 id="dias-diferentes-titulo" className="config-cartao__titulo">{tr('Dias com horário diferente')}</h2>
        <p className="config-ajuda">
          {tr('Toque nos dias do calendário (por exemplo, feriados ou recesso) e escolha o horário deles, ou marque como fechado. Os outros dias seguem o horário da semana.')}
        </p>
      </div>

      <div className="config-cal">
        <div className="config-cal__topo">
          <button type="button" className="btn btn--ghost btn--sm config-cal__seta" onClick={() => setDeslocamento((d) => d - 1)} disabled={deslocamento === 0} aria-label={tr('Mês anterior')}>
            <Seta d="m15 18-6-6 6-6" />
          </button>
          <strong className="config-cal__mes" aria-live="polite">{nomeDoMes(ano, mes)}</strong>
          <button type="button" className="btn btn--ghost btn--sm config-cal__seta" onClick={() => setDeslocamento((d) => d + 1)} disabled={deslocamento >= MESES_A_FRENTE} aria-label={tr('Próximo mês')}>
            <Seta d="m9 18 6-6-6-6" />
          </button>
        </div>

        <div className="config-cal__grade" role="group" aria-label={tr('Dias de {mes}', { mes: nomeDoMes(ano, mes) })}>
          {LETRAS_SEMANA.map((letra, i) => <span key={i} className="config-cal__letra" aria-hidden="true">{letra}</span>)}
          {diasDoMes(ano, mes).map((iso, i) => {
            if (!iso) return <span key={`vazio-${i}`} aria-hidden="true" />;
            const passou = iso < hoje;
            const diferente = diferentes.get(iso);
            const daSemana = config.semana[diaDaSemanaDe(iso)];
            const escolhido = escolhidos.includes(iso);
            const classes = [
              'config-cal__dia',
              escolhido && 'is-escolhido',
              diferente && (diferente.aberto ? 'is-diferente' : 'is-fechado'),
              !diferente && !daSemana.aberto && 'is-folga',
              iso === hoje && 'is-hoje',
            ].filter(Boolean).join(' ');
            return (
              <button
                key={iso}
                type="button"
                className={classes}
                disabled={passou}
                aria-pressed={escolhido}
                aria-label={`${dataPorExtenso(iso)}: ${diferente ? tr('diferente, {faixa}', { faixa: faixaDoHorario(diferente) }) : tr('horário da semana, {faixa}', { faixa: faixaDoHorario(daSemana) })}`}
                onClick={() => alternar(iso)}
              >
                <span className="config-cal__num">{Number(iso.slice(8))}</span>
                {diferente && (
                  <small className="config-cal__hora">{diferente.aberto ? `${horaCurta(diferente.inicio)}–${horaCurta(diferente.fim)}` : tr('fech.')}</small>
                )}
              </button>
            );
          })}
        </div>

        <ul className="config-cal__legenda" aria-label={tr('Legenda')}>
          <li><span className="config-cal__marca config-cal__marca--diferente" aria-hidden="true" />{tr('Horário diferente')}</li>
          <li><span className="config-cal__marca config-cal__marca--fechado" aria-hidden="true" />{tr('Fechado')}</li>
          <li><span className="config-cal__marca config-cal__marca--escolhido" aria-hidden="true" />{tr('Escolhido agora')}</li>
        </ul>
      </div>

      {escolhidos.length > 0 ? (
        <div className="config-cal__painel">
          <div className="config-cartao__topo">
            <strong>{escolhidos.length === 1 ? dataPorExtenso(primeiro) : tr('{n} dias escolhidos', { n: escolhidos.length })}</strong>
            {escolhidos.length > 1 && <small className="config-ajuda">{textoEscolhidos}</small>}
          </div>
          {temBuraco && (
            <button type="button" className="btn btn--ghost btn--sm config-cal__preencher" onClick={() => setEscolhidos(diasEntre(primeiro, ultimo))}>
              {tr('Escolher todos de {periodo}', { periodo: periodoPorExtenso(primeiro, ultimo) })}
            </button>
          )}
          <CamposHorario valor={horario} rotulo={tr('Dias escolhidos')} onChange={setHorario} />
          <div className="config-cal__acoes">
            <button type="button" className="btn btn--primary" onClick={aplicar} disabled={Boolean(salvando)}>
              {salvando === 'aplicar' ? tr('Salvando...') : escolhidos.length === 1 ? tr('Salvar neste dia') : tr('Salvar nesses dias')}
            </button>
            {algumDiferente && (
              <button type="button" className="btn btn--ghost" onClick={voltarAoNormal} disabled={Boolean(salvando)}>
                {salvando === 'tirar' ? tr('Salvando...') : tr('Voltar ao horário da semana')}
              </button>
            )}
            <button type="button" className="btn btn--ghost" onClick={() => setEscolhidos([])} disabled={Boolean(salvando)}>{tr('Cancelar')}</button>
          </div>
        </div>
      ) : (
        <p className="config-ajuda config-cal__dica">{tr('Toque num dia para começar. Dá para escolher vários dias seguidos ou soltos.')}</p>
      )}

      {erro && <p className="alert alert--error" role="alert">{erro}</p>}
      {feito && <p className="alert alert--success" role="status">{feito}</p>}

      <div className="config-cartao__topo">
        <h3 className="config-cartao__subtitulo">{tr('Próximos dias diferentes')}</h3>
      </div>
      {periodos.length === 0 ? (
        <div className="config-vazio config-vazio--icone">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="3" /><path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <span>{tr('Nenhum dia diferente. Todos seguem o horário da semana.')}</span>
        </div>
      ) : (
        <ul className="config-lista">
          {periodos.map((p) => (
            <li key={p.chave} className={`config-periodo${p.aberto ? '' : ' is-fechado'}`}>
              <span className="config-periodo__texto">
                <strong>{periodoPorExtenso(p.de, p.ate)}</strong>
                <small>{faixaDoHorario(p)}</small>
              </span>
              {remover === p.chave ? (
                <div className="config-remover" role="group" aria-label={tr('Confirmar remoção')}>
                  <span>{salvando === p.chave ? tr('Salvando...') : tr('Remover?')}</span>
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    aria-label={tr('Sim, remover')}
                    disabled={Boolean(salvando)}
                    onClick={() => gravar(config.excecoes.filter((e) => !p.datas.includes(e.data)), p.chave, tr('Pronto, esses dias voltaram ao horário da semana.'))}
                  >
                    ✓
                  </button>
                  <button type="button" className="btn btn--ghost btn--sm" aria-label={tr('Não remover')} disabled={Boolean(salvando)} onClick={() => setRemover(null)}>✗</button>
                </div>
              ) : (
                <button type="button" className="btn btn--ghost btn--sm config-remover__botao" onClick={() => setRemover(p.chave)} aria-label={tr('Remover {periodo}', { periodo: periodoPorExtenso(p.de, p.ate) })}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                  </svg>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
