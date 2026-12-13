import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePacientes } from '../paciente.hooks';
import { useConvenios } from '@/modules/convenio/convenio.hooks';
import { useEmpresas } from '@/modules/empresa/empresa.hooks';
import { filtrarPacientes, ordenarPacientes, contatoDoPaciente, rotuloDoResponsavel, cpfDoPaciente, nomesQueAcompanham, textoIdadeCompleta } from '../paciente.utils';
import { useProfissionais } from '@/modules/profissional/profissional.hooks';
import { Icone } from '@/components/CrudCard/icones';
import { ICONES } from '@/components/Sidebar/menuIcones';
import AcompanhamentosModal from './AcompanhamentosModal';
import { formatDataBR } from '@/utils/date';
import { iniciais } from '@/utils/nome';
import { IconeBusca, IconeLapis, IconeLixeira, IconeCheck, IconeX, IconeFicha, IconeMais, IconeAbrirJanela } from '@/components/CrudCard/icones';
import EditarPacienteModal from './EditarPacienteModal';
import NovoPacienteModal from './NovoPacienteModal';
import { useTodosProntuarios, useAcessoProntuario } from '@/modules/prontuario/prontuario.hooks';
import { atendimentoEmAndamento, idDoPaciente, formatDataInstanteBR } from '@/modules/prontuario/prontuario.utils';
import ProntuarioModal from '@/modules/prontuario/components/ProntuarioModal';
import './paciente.css';
import '@/modules/prontuario/prontuario.css';
import SeloTeste from './SeloTeste';
import { tr } from '@/i18n';
import { planoQueLibera, usePlano } from '@/modules/plano/plano.contexto';
import SeloPago from '@/modules/plano/components/SeloPago';
import PacotesDoPacienteModal from '@/modules/pacote/components/PacotesDoPacienteModal';
import { useAuthContext } from '@/hooks/useAuthContext';

// Pacientes e prontuários na mesma tela. Consultas e o botão do prontuário só aparecem para quem
// pode abrir prontuários (profissional de saúde); a recepção vê o cadastro, sem nada clínico.
export default function PacienteADM() {
  const { limites, nivel, abrirBloqueio } = usePlano();
  const { pacientes, loading, error, successMessage, addPaciente, editPaciente, removePaciente, marcarLembretesWhatsapp, incluirAcompanhamento, finalizarAcompanhamento, refreshPacientes } = usePacientes();
  const { profissionais } = useProfissionais();
  const { convenios } = useConvenios();
  const { empresas } = useEmpresas();
  const acesso = useAcessoProntuario();
  const veProntuarios = !!acesso.profissional;
  const { prontuarios, loading: carregandoProntuarios, refresh: refreshProntuarios } = useTodosProntuarios(veProntuarios);
  const navigate = useNavigate();

  const [busca, setBusca] = useState('');
  const [criandoPaciente, setCriandoPaciente] = useState(false);
  const [pacienteEditando, setPacienteEditando] = useState(null);
  const [pacienteAcompanhamento, setPacienteAcompanhamento] = useState(null);
  const [pacienteEmJanela, setPacienteEmJanela] = useState(null);
  const [pacientePacotes, setPacientePacotes] = useState(null);
  // Vender e encerrar pacote: quem recebe (administração e recepção). O profissional só vê.
  const { hasRole } = useAuthContext();
  const podeGerirPacotes = hasRole('admin') || hasRole('recepcao');
  const [confirmandoId, setConfirmandoId] = useState(null);
  // Seleção para ligar/desligar os lembretes no WhatsApp de vários pacientes de uma vez.
  const [selecionados, setSelecionados] = useState([]);
  const [salvandoLembretes, setSalvandoLembretes] = useState(false);

  const pacientesFiltrados = useMemo(
    () => filtrarPacientes(ordenarPacientes(pacientes), busca),
    [pacientes, busca]
  );

  // Só conta quem ainda está na lista (um paciente excluído sai da seleção sozinho).
  const selecaoValida = useMemo(() => {
    const existentes = new Set(pacientes.map((p) => p._id));
    return selecionados.filter((id) => existentes.has(id));
  }, [pacientes, selecionados]);
  const marcadosNaBusca = pacientesFiltrados.filter((p) => selecaoValida.includes(p._id)).length;
  const todosDaBusca = pacientesFiltrados.length > 0 && marcadosNaBusca === pacientesFiltrados.length;

  function alternarPaciente(id) {
    setSelecionados((atual) => (atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id]));
  }

  function alternarTodos() {
    const idsDaBusca = pacientesFiltrados.map((p) => p._id);
    setSelecionados((atual) => (todosDaBusca
      ? atual.filter((id) => !idsDaBusca.includes(id))
      : [...new Set([...atual, ...idsDaBusca])]));
  }

  async function aplicarLembretes(aceita) {
    setSalvandoLembretes(true);
    const ok = await marcarLembretesWhatsapp(selecaoValida, aceita);
    setSalvandoLembretes(false);
    if (ok) setSelecionados([]);
  }

  const resumoPorPaciente = useMemo(() => {
    const mapa = new Map();
    for (const prontuario of prontuarios) {
      const id = idDoPaciente(prontuario);
      const atual = mapa.get(id) ?? { ultima: null, total: 0, emAtendimento: false };
      if (!atual.ultima || new Date(prontuario.createdAt) > new Date(atual.ultima)) atual.ultima = prontuario.createdAt;
      atual.total += 1;
      if (atendimentoEmAndamento(prontuario)) atual.emAtendimento = true;
      mapa.set(id, atual);
    }
    return mapa;
  }, [prontuarios]);

  const emAtendimento = useMemo(
    () => [...resumoPorPaciente.values()].filter((r) => r.emAtendimento).length,
    [resumoPorPaciente]
  );

  function handleEdit(paciente) {
    setConfirmandoId(null);
    setPacienteEditando(paciente);
  }

  async function handleDelete(id) {
    setConfirmandoId(null);
    await removePaciente(id);
  }

  function fecharProntuario() {
    setPacienteEmJanela(null);
    refreshProntuarios();
    refreshPacientes();
  }

  const carregando = loading || acesso.carregando || (veProntuarios && carregandoProntuarios);
  const larguras = veProntuarios ? [40, 70, 55, 50, 40, 30] : [40, 70, 55, 50, 30];
  const algumModalAberto = criandoPaciente || !!pacienteEditando || !!pacienteAcompanhamento;

  // Só o Grátis tem limite (até 20 pacientes). No limite, "Novo paciente" já abre a janela de assinar (o backend também barra).
  const limitePacientes = limites.pacientes ?? null;
  const noLimite = !!limitePacientes && !loading && pacientes.length >= limitePacientes;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h2 className="page-title">{tr('Pacientes')}</h2>
          <p className="page-subtitle">
            {veProntuarios
              ? tr('Cadastro, prontuário e histórico de atendimentos de cada paciente')
              : tr('Cadastro e consulta dos pacientes da clínica')}
          </p>
        </div>
        <div className="page-header__acoes">
          {!carregando && emAtendimento > 0 && (
            <span className="badge badge--live">{tr('{emAtendimento} em atendimento', { emAtendimento })}</span>
          )}
          {!loading && (limitePacientes ? (
            <span className={`badge ${noLimite ? 'badge--warning' : 'badge--primary'}`}>
              {tr('{n} de {limite} pacientes do seu plano', { n: pacientes.length, limite: limitePacientes })}
            </span>
          ) : (
            <span className="badge badge--primary">
              {pacientes.length} {pacientes.length === 1 ? tr('paciente') : tr('pacientes')}
            </span>
          ))}
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => (noLimite ? abrirBloqueio('pacientes', 'pacientes-novo') : setCriandoPaciente(true))}
          >
            <IconeMais />
            {tr('Novo paciente')}
            {noLimite && <SeloPago plano={planoQueLibera('pacientes', nivel)} />}
          </button>
        </div>
      </header>

      {(successMessage || (error && !algumModalAberto)) && (
        <div className="alerts">
          {error && !algumModalAberto && <p className="alert alert--error" role="alert">{error.message}</p>}
          {successMessage && <p className="alert alert--success" role="status">{successMessage}</p>}
        </div>
      )}

      <section className="card paciente-tabela">
        <div className="paciente-toolbar">
          <div className="search">
            <IconeBusca />
            <input
              className="input"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder={tr('Buscar por nome, CPF, telefone ou e-mail')}
              aria-label={tr('Buscar paciente')}
            />
          </div>
          {!loading && busca && (
            <span className="paciente-toolbar__contagem">
              {pacientesFiltrados.length} de {pacientes.length}
            </span>
          )}
          {!loading && pacientesFiltrados.length > 0 && (
            <label className="check paciente-selecionar-todos">
              <input
                type="checkbox"
                checked={todosDaBusca}
                ref={(el) => { if (el) el.indeterminate = marcadosNaBusca > 0 && !todosDaBusca; }}
                onChange={alternarTodos}
              />
              <span>{busca ? tr('Selecionar os {n} da busca', { n: pacientesFiltrados.length }) : tr('Selecionar todos')}</span>
            </label>
          )}
        </div>

        {selecaoValida.length > 0 && (
          <div className="paciente-massa" role="region" aria-label={tr('Pacientes selecionados')}>
            <div className="paciente-massa__texto">
              <strong>
                {selecaoValida.length === 1 ? tr('1 paciente selecionado') : tr('{n} pacientes selecionados', { n: selecaoValida.length })}
              </strong>
              <span>{tr('Ative só para quem aceitou receber lembretes de consulta pelo WhatsApp.')}</span>
            </div>
            <div className="paciente-massa__acoes">
              <button type="button" className="btn btn--primary btn--sm" disabled={salvandoLembretes} onClick={() => aplicarLembretes(true)}>
                <Icone>{ICONES.whatsapp}</Icone>
                {salvandoLembretes ? tr('Salvando...') : tr('Ativar lembretes no WhatsApp')}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" disabled={salvandoLembretes} onClick={() => aplicarLembretes(false)}>
                {tr('Desativar lembretes')}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" disabled={salvandoLembretes} onClick={() => setSelecionados([])}>
                <IconeX />
                {tr('Limpar seleção')}
              </button>
            </div>
          </div>
        )}

        <div className="table-wrap">
          <table className="table paciente-table" aria-busy={carregando}>
            <thead>
              <tr>
                <th className="paciente-col-marcar" aria-label={tr('Selecionar')} />
                <th>{tr('Paciente')}</th>
                <th>{tr('Contato')}</th>
                <th>{tr('Convênio e acompanhamento')}</th>
                {veProntuarios && <th>{tr('Consultas')}</th>}
                <th>{tr('Ações')}</th>
              </tr>
            </thead>
            <tbody>
              {carregando ? (
                [0, 1, 2, 3].map((i) => (
                  <tr key={i} style={{ '--i': i }}>
                    {larguras.map((largura, coluna) => (
                      <td key={coluna}>
                        <div className="skeleton skeleton--line" style={{ width: `${largura}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : pacientesFiltrados.length === 0 ? (
                <tr>
                  <td className="table__empty" colSpan={larguras.length}>
                    {pacientes.length === 0 ? tr('Nenhum paciente cadastrado ainda.') : tr('Nenhum paciente encontrado para essa busca.')}
                  </td>
                </tr>
              ) : (
                pacientesFiltrados.map((paciente, index) => {
                  const contato = contatoDoPaciente(paciente);
                  const responsaveis = paciente.responsaveis ?? [];
                  const acompanham = nomesQueAcompanham(paciente, profissionais);
                  const idade = textoIdadeCompleta(paciente.dataNascimento);
                  const resumo = resumoPorPaciente.get(paciente._id);
                  return (
                    <tr
                      key={paciente._id}
                      style={{ '--i': Math.min(index, 12) }}
                      className={[pacienteEditando?._id === paciente._id && 'is-editing', selecaoValida.includes(paciente._id) && 'is-selected'].filter(Boolean).join(' ') || undefined}
                    >
                      <td className="paciente-col-marcar">
                        <input
                          type="checkbox"
                          className="paciente-marcar"
                          checked={selecaoValida.includes(paciente._id)}
                          onChange={() => alternarPaciente(paciente._id)}
                          aria-label={tr('Selecionar {nome}', { nome: paciente.nome })}
                        />
                      </td>
                      <td>
                        <div className="pessoa">
                          <div className="pessoa__avatar" aria-hidden="true">{iniciais(paciente.nome)}</div>
                          <div className="pessoa__dados">
                            {veProntuarios ? (
                              <button type="button" className="pessoa__nome paciente-nome-link" onClick={() => setPacienteEmJanela(paciente)}>
                                {paciente.nome}
                              </button>
                            ) : (
                              <strong className="pessoa__nome">{paciente.nome}</strong>
                            )}
                            <span className="pessoa__sub nowrap">{cpfDoPaciente(paciente)} <SeloTeste paciente={paciente} /></span>
                            {paciente.dataNascimento && (
                              <span className="pessoa__sub">
                                {formatDataBR(paciente.dataNascimento)}
                                {idade && <> · {idade}</>}
                              </span>
                            )}
                            {responsaveis.length > 0 && (
                              <span className="pessoa__resp">{tr('Resp.: {p0}', { p0: responsaveis.map(rotuloDoResponsavel).join(', ') })}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="pessoa__dados pessoa__dados--contato">
                          <span className="nowrap">{contato.telefone || '—'}</span>
                          <span className="pessoa__sub pessoa__sub--corta" title={contato.email}>{contato.email}</span>
                          <span
                            className={`badge paciente-whats${paciente.aceitaWhatsapp ? ' badge--success' : ''}`}
                            title={paciente.aceitaWhatsapp ? tr('Aceita receber lembretes de consulta pelo WhatsApp') : tr('Não aceitou receber lembretes pelo WhatsApp')}
                          >
                            {paciente.aceitaWhatsapp ? tr('Lembretes no WhatsApp') : tr('Sem lembretes no WhatsApp')}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="paciente-vinculos">
                          {paciente.convenioId?.nome
                            ? <span className="badge badge--info">{paciente.convenioId.nome}</span>
                            : <span className="badge">{tr('Sem convênio')}</span>}
                          {paciente.empresaId?.razaoSocial && (
                            <span className="badge badge--primary paciente-vinculos__empresa" title={paciente.empresaId.razaoSocial}>
                              {paciente.empresaId.razaoSocial}
                            </span>
                          )}
                        </div>
                        <div className="paciente-acompanham">
                          <span className={acompanham.length > 0 ? 'paciente-acompanham__nomes' : 'pessoa__sub'}>
                            {acompanham.length > 0
                              ? tr('Acompanhado por: {nomes}', { nomes: acompanham.join(', ') })
                              : tr('Nenhum profissional acompanhando')}
                          </span>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={tr('Profissionais que acompanham {nome}', { nome: paciente.nome })}
                            title={tr('Profissionais que acompanham')}
                            onClick={() => setPacienteAcompanhamento(paciente)}
                          >
                            <Icone>{ICONES.profissionais}</Icone>
                          </button>
                        </div>
                      </td>
                      {veProntuarios && (
                        <td className="paciente-consultas">
                          <div className="pessoa__dados">
                            {resumo?.emAtendimento ? (
                              <span className="badge badge--live">{tr('Em atendimento')}</span>
                            ) : resumo ? (
                              <span className="nowrap">{formatDataInstanteBR(resumo.ultima)}</span>
                            ) : (
                              <span className="pessoa__sub">{tr('Nunca atendido')}</span>
                            )}
                            {resumo && (
                              <span className="pessoa__sub nowrap">
                                {resumo.total === 1 ? tr('1 atendimento') : tr('{n} atendimentos', { n: resumo.total })}
                              </span>
                            )}
                          </div>
                        </td>
                      )}
                      <td>
                        {confirmandoId === paciente._id ? (
                          <div className="paciente-confirmar">
                            <span>{paciente.teste ? tr('Excluir com tudo?') : tr('Excluir?')}</span>
                            <button type="button" className="icon-btn icon-btn--danger" aria-label={tr('Confirmar exclusão de {nome}', { nome: paciente.nome })} onClick={() => handleDelete(paciente._id)}>
                              <IconeCheck />
                            </button>
                            <button type="button" className="icon-btn" aria-label={tr('Cancelar exclusão')} onClick={() => setConfirmandoId(null)}>
                              <IconeX />
                            </button>
                          </div>
                        ) : (
                          <div className="table__actions paciente-acoes">
                            {veProntuarios && (
                              <button
                                type="button"
                                className="btn btn--primary btn--sm"
                                aria-label={tr('Abrir prontuário de {nome}', { nome: paciente.nome })}
                                onClick={() => setPacienteEmJanela(paciente)}
                              >
                                <IconeAbrirJanela />
                                {tr('Abrir')}
                              </button>
                            )}
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label={tr('Pacotes e pagamentos de {nome}', { nome: paciente.nome })}
                              title={tr('Pacotes e pagamentos')}
                              onClick={() => setPacientePacotes(paciente)}
                            >
                              <Icone>{ICONES.receita}</Icone>
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label={tr('Enviar termo de consentimento para {nome}', { nome: paciente.nome })}
                              title={tr('Termo de consentimento')}
                              onClick={() => navigate('/termos-consentimento', { state: { pacienteId: paciente._id } })}
                            >
                              <IconeFicha />
                            </button>
                            <button type="button" className="icon-btn" aria-label={tr('Editar {nome}', { nome: paciente.nome })} title={tr('Editar')} onClick={() => handleEdit(paciente)}>
                              <IconeLapis />
                            </button>
                            <button type="button" className="icon-btn icon-btn--danger" aria-label={tr('Excluir {nome}', { nome: paciente.nome })} title={tr('Excluir')} onClick={() => setConfirmandoId(paciente._id)}>
                              <IconeLixeira />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {pacienteEditando && (
        <EditarPacienteModal
          key={pacienteEditando._id}
          paciente={pacienteEditando}
          convenios={convenios}
          empresas={empresas}
          erro={error}
          onSave={editPaciente}
          onClose={() => setPacienteEditando(null)}
        />
      )}

      {pacienteAcompanhamento && (
        <AcompanhamentosModal
          key={pacienteAcompanhamento._id}
          paciente={pacienteAcompanhamento}
          profissionais={profissionais}
          erro={error}
          onIncluir={incluirAcompanhamento}
          onEncerrar={finalizarAcompanhamento}
          onClose={() => setPacienteAcompanhamento(null)}
        />
      )}

      {criandoPaciente && (
        <NovoPacienteModal
          convenios={convenios}
          empresas={empresas}
          erro={error}
          onSave={addPaciente}
          onClose={() => setCriandoPaciente(false)}
        />
      )}

      {pacientePacotes && (
        <PacotesDoPacienteModal paciente={pacientePacotes} podeGerir={podeGerirPacotes} onClose={() => setPacientePacotes(null)} />
      )}

      {pacienteEmJanela && <ProntuarioModal paciente={pacienteEmJanela} onClose={fecharProntuario} />}
    </div>
  );
}
