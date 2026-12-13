import { useState } from 'react';
import { useServicos } from '../servico.hooks';
import EditarServicoModal from './EditarServicoModal';
import NovoServicoModal from './NovoServicoModal';
import { Icone, IconeMais, IconeLapis, IconeLixeira, IconeCheck, IconeX } from '@/components/CrudCard/icones';
import { ehPacote, formatarPreco, textoAtendimentos, textoComissaoDaLinha } from '../servico.utils';
import { ROTULO_MODULO } from '../servico.form';
import '../servico.css';
import { useConvenios } from '@/modules/convenio/convenio.hooks';
import '@/components/CrudCard/CrudCard.css';
import { tr } from '@/i18n';

const IconeServicos = () => (
  <Icone>
    <path d="M12 11v4M14 13h-4" />
    <path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M18 6v14M6 6v14" />
    <rect width="20" height="14" x="2" y="6" rx="2" />
  </Icone>
);

const IconeConsulta = () => (
  <Icone>
    <path d="M11 2v2M5 2v2" />
    <path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" />
    <path d="M8 15a6 6 0 0 0 12 0v-3" />
    <circle cx="20" cy="10" r="2" />
  </Icone>
);

export default function ServicoADM({ className = '' }) {
  const { servicos, loading, error, successMessage, addServico, editServico, removeServico } = useServicos();
  const { convenios, refreshConvenios } = useConvenios();
  const nomeDoConvenio = (id) => convenios.find((c) => c._id === String(id))?.nome ?? tr('Convênio');

  const [servicoEditando, setServicoEditando] = useState(null);
  const [confirmandoId, setConfirmandoId] = useState(null);
  const [criandoServico, setCriandoServico] = useState(false);

  async function handleSalvarCriacao(dados) {
    return await addServico(dados);
  }

  // Convênios podem ter acabado de ser criados no card ao lado: recarrega antes de abrir o formulário.
  function handleEdit(servico) {
    setConfirmandoId(null);
    refreshConvenios();
    setServicoEditando(servico);
  }

  function handleNovo() {
    refreshConvenios();
    setCriandoServico(true);
  }

  async function handleSalvarEdicao(id, dados) {
    return await editServico(id, dados);
  }

  async function handleDelete(id) {
    setConfirmandoId(null);
    await removeServico(id);
  }

  const algumModalAberto = criandoServico || !!servicoEditando;

  return (
    <section className={`card crud-card ${className}`.trim()}>
      <header className="crud-card__head">
        <div className="crud-card__icon"><IconeServicos /></div>

        <div className="crud-card__titulos">
          <h3 className="crud-card__titulo">{tr('Serviços')}</h3>
          <p className="crud-card__subtitulo">{tr('Consultas oferecidas pela clínica')}</p>
        </div>

        {!loading && (
          <span className="badge badge--primary">
            {servicos.length} {servicos.length === 1 ? tr('serviço') : tr('serviços')}
          </span>
        )}
        <button type="button" className="btn btn--primary btn--sm crud-card__novo-btn" onClick={handleNovo} aria-label={tr('Adicionar serviço')}>
          <IconeMais />
          <span className="crud-card__rotulo">{tr('Adicionar')}</span>
        </button>
      </header>

      {(successMessage || (error && !algumModalAberto)) && (
        <div className="alerts crud-card__alertas">
          {error && !algumModalAberto && <p className="alert alert--error" role="alert">{error.message}</p>}
          {successMessage && <p className="alert alert--success" role="status">{successMessage}</p>}
        </div>
      )}

      {loading ? (
        <ul className="crud-lista" aria-busy="true" aria-label={tr('Carregando serviços')}>
          {[0, 1, 2].map((i) => (
            <li key={i} className="crud-item crud-item--skeleton" style={{ '--i': i }}>
              <div className="skeleton crud-item__icone-skeleton" />
              <div className="skeleton skeleton--line" style={{ width: `${60 - i * 10}%` }} />
            </li>
          ))}
        </ul>
      ) : servicos.length === 0 ? (
        <div className="crud-vazio">
          <IconeServicos />
          <p>{tr('Nenhum serviço cadastrado ainda.')}</p>
        </div>
      ) : (
        <ul className="crud-lista">
          {servicos.map((servico, index) => {
            const padrao = !!servico.modulo;
            return (
              <li
                key={servico._id}
                className={`crud-item crud-item--servico${servicoEditando?._id === servico._id ? ' crud-item--editando' : ''}`}
                style={{ '--i': index }}
              >
                <div className="crud-item__icone"><IconeConsulta /></div>

                <div className="crud-item__info">
                  <span className="crud-item__nome" title={servico.nome}>{servico.nome}</span>
                  <span className="crud-item__meta">
                    {padrao
                      ? <span className="badge badge--success" title={ROTULO_MODULO[servico.modulo]}>{tr('Padrão do sistema')}</span>
                      : ehPacote(servico)
                        ? <span className="badge badge--primary">{tr('Pacote · {p0}', { p0: textoAtendimentos(servico.atendimentos) })}</span>
                        : <span className="badge badge--info">{tr('Consulta avulsa')}</span>}
                  </span>
                </div>

                <ul className="servico-precos">
                  {ehPacote(servico) && (
                    <li><strong>{tr('Pacote')}:</strong> <span>{formatarPreco(servico.preco)}</span>{servico.precoCartao != null && <span> · {tr('cartão {valor}', { valor: formatarPreco(servico.precoCartao) })}</span>}</li>
                  )}
                  {!ehPacote(servico) && servico.precoCartao != null && (
                    <li><strong>{tr('Cartão')}:</strong> <span>{formatarPreco(servico.precoCartao)}</span></li>
                  )}
                  {[{ nome: tr('Padrão'), regra: ehPacote(servico) ? { ...servico, preco: servico.preco / servico.atendimentos } : servico }, ...(servico.tabelaConvenios ?? []).map((linha) => ({ nome: nomeDoConvenio(linha.convenioId), regra: linha }))].map(({ nome, regra }, i) => (
                    <li key={i}>
                      <strong>{ehPacote(servico) && i === 0 ? tr('Por sessão') : nome}:</strong> <span>{formatarPreco(regra.preco)} ·</span> <span>{textoComissaoDaLinha(regra)}</span>
                    </li>
                  ))}
                </ul>

                {confirmandoId === servico._id ? (
                  <div className="crud-item__confirmar">
                    <span>{tr('Excluir?')}</span>
                    <button type="button" className="icon-btn icon-btn--danger" aria-label={tr('Confirmar exclusão de {nome}', { nome: servico.nome })} onClick={() => handleDelete(servico._id)}>
                      <IconeCheck />
                    </button>
                    <button type="button" className="icon-btn" aria-label={tr('Cancelar exclusão')} onClick={() => setConfirmandoId(null)}>
                      <IconeX />
                    </button>
                  </div>
                ) : (
                  <div className="crud-item__acoes">
                    <button type="button" className="icon-btn" aria-label={`Editar ${servico.nome}`} title={tr('Editar')} onClick={() => handleEdit(servico)}>
                      <IconeLapis />
                    </button>
                    {!padrao && (
                      <button type="button" className="icon-btn icon-btn--danger" aria-label={tr('Excluir {nome}', { nome: servico.nome })} title={tr('Excluir')} onClick={() => setConfirmandoId(servico._id)}>
                        <IconeLixeira />
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {servicoEditando && (
        <EditarServicoModal
          key={servicoEditando._id}
          servico={servicoEditando}
          servicos={servicos}
          convenios={convenios}
          erro={error}
          onSave={handleSalvarEdicao}
          onClose={() => setServicoEditando(null)}
        />
      )}

      {criandoServico && (
        <NovoServicoModal
          convenios={convenios}
          servicos={servicos}
          erro={error}
          onSave={handleSalvarCriacao}
          onClose={() => setCriandoServico(false)}
        />
      )}
    </section>
  );
}
