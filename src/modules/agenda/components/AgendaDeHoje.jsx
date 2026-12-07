import { useState } from 'react';
import { useAuthContext } from '@/hooks/useAuthContext';
import { useAgendas } from '../agenda.hooks';
import { STATUS_AGENDA, agendaAtiva, ehDoUsuario, paraISO } from '../agenda.utils';
import { formatDataBR } from '@/utils/date';
import { useConfirmacoes } from '../confirmacoes.context';
import EtiquetaPagamento from './EtiquetaPagamento';
import { Icone, IconeCheck, IconeMais } from '@/components/CrudCard/icones';
import { ICONES } from '@/components/Sidebar/menuIcones';
import { tr } from '@/i18n';

const semAcento = (texto = '') => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Busca por nome do paciente ou telefone (só os dígitos).
function bateComBusca(busca, agenda) {
  const alvo = semAcento(busca.trim());
  if (!alvo) return true;
  const digitos = busca.replace(/\D/g, '');
  const paciente = agenda.pacienteId ?? {};
  return semAcento(paciente.nome).includes(alvo) || (digitos.length >= 3 && String(paciente.telefone ?? '').replace(/\D/g, '').includes(digitos));
}

// Aguardando em cima; realizados, faltas e cancelados descem (cada grupo na ordem do horário).
const encerrada = (agenda) => (agenda.status === 'aguardando' ? 0 : 1);

function diasAtras(iso, hoje) {
  const dias = Math.round((new Date(`${hoje}T12:00:00`) - new Date(`${iso}T12:00:00`)) / 86400000);
  return dias === 1 ? tr('ontem') : tr('há {n} dias', { n: dias });
}

// Lista ao lado do calendário. O profissional vê só os próprios; admin e recepção, a clínica toda.
// Em cima, para quem resolve, os atendimentos de dias anteriores que ficaram em aberto (Atendido / Não veio ali mesmo).
// A busca (nome ou telefone) filtra as duas listas. Quem usa remonta com outra `key` depois de alterar, para recarregar.
export default function AgendaDeHoje({ agora, onAbrir, onNovo, onConfirmar }) {
  const { user } = useAuthContext();
  const { modo, podeConfirmar, podeResolver, pendentes } = useConfirmacoes();
  const [salvandoId, setSalvandoId] = useState(null);
  const [busca, setBusca] = useState('');
  const hoje = paraISO(agora);
  const { agendas: daClinica, loading } = useAgendas({ dataInicio: hoje, dataFim: hoje });
  const todasDeHoje = (user?.role === 'profissional' ? daClinica.filter((a) => ehDoUsuario(a, user)) : daClinica)
    .slice()
    .sort((a, b) => encerrada(a) - encerrada(b) || a.horaInicio.localeCompare(b.horaInicio));
  const agendas = todasDeHoje.filter((a) => bateComBusca(busca, a));
  const todasAnteriores = podeResolver ? pendentes.filter((a) => String(a.data).slice(0, 10) < hoje) : [];
  const anteriores = todasAnteriores.filter((a) => bateComBusca(busca, a));
  const hhmm = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;

  async function confirmar(agenda, acao) {
    setSalvandoId(agenda._id);
    await onConfirmar(agenda, acao);
    setSalvandoId(null);
  }

  return (
    <aside className="card agenda-hoje" aria-labelledby="agenda-hoje-titulo">
      <input
        className="input agenda-hoje__busca"
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder={tr('Buscar nome ou telefone')}
        aria-label={tr('Buscar paciente nos atendimentos de hoje e em aberto')}
      />

      {todasAnteriores.length > 0 && (
        <section className="agenda-hoje__anteriores" aria-labelledby="agenda-anteriores-titulo">
          <h3 id="agenda-anteriores-titulo" className="agenda-hoje__titulo agenda-hoje__titulo--alerta">
            {tr('Em aberto de outros dias')}
            <span className="badge badge--warning">{todasAnteriores.length}</span>
          </h3>
          <p className="agenda-hoje__urgente" role="alert">
            <strong>{tr('Resolva já:')}</strong> {tr('marque se o paciente foi atendido ou não veio, para o repasse e o financeiro ficarem certos.')}
          </p>
          <ul className="agenda-hoje__lista">
            {anteriores.map((agenda, index) => {
              const salvando = salvandoId === agenda._id;
              const dia = String(agenda.data).slice(0, 10);
              return (
                <li key={agenda._id} className="agenda-vencido" style={{ '--i': index }}>
                  <button type="button" className="agenda-hoje__item is-pendente" onClick={() => onAbrir(agenda)} title={formatDataBR(agenda.data)}>
                    <strong className="agenda-hoje__hora">{agenda.horaInicio}</strong>
                    <span className="agenda-hoje__dados">
                      <span className="agenda-hoje__nome">{agenda.pacienteId?.nome ?? tr('Paciente')}</span>
                      <span className="agenda-hoje__prof">{diasAtras(dia, hoje)} · {agenda.profissionalId?.nome}</span>
                    </span>
                    <span className="badge badge--warning">{tr('Em aberto')}</span>
                  </button>
                  <div className="agenda-hoje__confirmar">
                    <button type="button" className="btn btn--sm confirmar-acoes__atendido" disabled={salvando} onClick={() => confirmar(agenda, 'atendido')}>
                      <IconeCheck />
                      {salvando ? tr('Salvando...') : tr('Atendido')}
                    </button>
                    <button type="button" className="btn btn--danger btn--sm" disabled={salvando} onClick={() => confirmar(agenda, 'falta')}>
                      {tr('Não veio')}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          {anteriores.length === 0 && <p className="agenda-hoje__nota">{tr('Ninguém em aberto com essa busca.')}</p>}
        </section>
      )}

      <h3 id="agenda-hoje-titulo" className="agenda-hoje__titulo">
        {tr('Agenda de hoje')}
        {!loading && <span className="badge badge--primary">{todasDeHoje.filter(agendaAtiva).length}</span>}
      </h3>

      {loading ? (
        <ul className="agenda-hoje__lista" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <li key={i}><div className="skeleton skeleton--line" style={{ width: `${85 - i * 15}%` }} /></li>
          ))}
        </ul>
      ) : todasDeHoje.length > 0 && agendas.length === 0 ? (
        <p className="agenda-hoje__nota">{tr('Ninguém de hoje com essa busca.')}</p>
      ) : agendas.length === 0 ? (
        <div className="agenda-hoje__vazio">
          <Icone>{ICONES.agenda}</Icone>
          <p>{tr('Nenhum agendamento para hoje.')}</p>
          <button type="button" className="btn btn--primary btn--sm" onClick={onNovo}><IconeMais />{tr('Agendar')}</button>
        </div>
      ) : (
        <ul className="agenda-hoje__lista">
          {agendas.map((agenda, index) => {
            const aguardando = agenda.status === 'aguardando';
            const agoraMesmo = aguardando && agenda.horaInicio <= hhmm && hhmm < agenda.horaFim;
            const passou = aguardando && agenda.horaFim <= hhmm;
            // Em aberto: já aconteceu (ou o profissional finalizou) e ninguém confirmou.
            const emAberto = modo === 'recepcao' && aguardando && (passou || !!agenda.finalizadoEm);
            const alerta = emAberto && podeConfirmar;
            const salvando = salvandoId === agenda._id;
            return (
              <li key={agenda._id} style={{ '--i': index }}>
                <button
                  type="button"
                  className={`agenda-hoje__item is-${agenda.status}${passou && !emAberto ? ' is-passou' : ''}${agoraMesmo && !emAberto ? ' is-agora' : ''}${alerta ? ' is-pendente' : ''}`}
                  title={[agenda.pacienteId?.nome, agenda.profissionalId?.nome, agenda.servicoId?.nome, STATUS_AGENDA[agenda.status]].filter(Boolean).join(' · ')}
                  onClick={() => onAbrir(agenda)}
                >
                  <strong className="agenda-hoje__hora">{agenda.horaInicio}</strong>
                  <span className="agenda-hoje__dados">
                    <span className="agenda-hoje__nome">{agenda.pacienteId?.nome ?? tr('Paciente')}</span>
                    <span className="agenda-hoje__prof">{emAberto && agenda.finalizadoEm ? tr('Profissional finalizou') : agenda.profissionalId?.nome}</span>
                    <EtiquetaPagamento agenda={agenda} />
                  </span>
                  {alerta && <span className="badge badge--warning">{tr('Confirmar')}</span>}
                  {emAberto && !podeConfirmar && <span className="badge badge--info">{tr('Aguardando confirmação')}</span>}
                  {!emAberto && agoraMesmo && <span className="badge badge--live badge--success">{tr('Agora')}</span>}
                  {agenda.status === 'realizado' && <span className="badge badge--success">{STATUS_AGENDA.realizado}</span>}
                  {!agendaAtiva(agenda) && <span className="badge badge--danger">{STATUS_AGENDA[agenda.status]}</span>}
                </button>
                {alerta && (
                  <div className="agenda-hoje__confirmar">
                    <button type="button" className="btn btn--sm confirmar-acoes__atendido" disabled={salvando} onClick={() => confirmar(agenda, 'atendido')}>
                      <IconeCheck />
                      {salvando ? tr('Salvando...') : tr('Atendido')}
                    </button>
                    <button type="button" className="btn btn--danger btn--sm" disabled={salvando} onClick={() => confirmar(agenda, 'falta')}>
                      {tr('Não veio')}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
