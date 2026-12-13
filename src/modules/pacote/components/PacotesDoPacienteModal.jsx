import { useId, useState } from 'react';
import Modal from '@/components/Modal/Modal';
import { Icone, IconeCheck, IconeX } from '@/components/CrudCard/icones';
import { ICONES } from '@/components/Sidebar/menuIcones';
import { useServicos } from '@/modules/servico/servico.hooks';
import { ehPacote, formatarPreco, textoAtendimentos } from '@/modules/servico/servico.utils';
import { usePacotesDoPaciente } from '../pacote.hooks';
import { encerrarPacote, excluirPacote, venderPacote } from '../pacote.api';
import { FORMAS_PACOTE, precoDoPacote, textoPagamento, textoRestantes, textoUso } from '../pacote.utils';
import '../pacote.css';
import { tr } from '@/i18n';

// Barrinha com uma parte por sessão: realizada, agendada, falta, livre.
function BarraDoPacote({ pacote }) {
  const { realizadas, agendadas, faltas } = pacote.uso;
  const partes = Array.from({ length: pacote.atendimentos }, (_, i) => {
    if (i < realizadas) return 'realizada';
    if (i < realizadas + agendadas) return 'agendada';
    if (i < realizadas + agendadas + faltas) return 'falta';
    return 'livre';
  });
  return (
    <div className="pacote-card__barra" aria-hidden="true">
      {partes.map((tipo, i) => <span key={i} data-tipo={tipo} />)}
    </div>
  );
}

// Encerrar: devolve (ou não) o valor das sessões que sobraram. A clínica decide o valor.
function EncerrarPacote({ pacote, onFeito, onCancelar }) {
  const id = useId();
  const sugestao = Math.round(pacote.uso.restantes * pacote.valorSessao * 100) / 100;
  const [devolvido, setDevolvido] = useState(String(sugestao));
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  async function confirmar() {
    setSalvando(true);
    setErro(null);
    try {
      await encerrarPacote(pacote._id, { devolvido: Number(devolvido) || 0, observacao });
      onFeito();
    } catch (err) {
      setErro(err);
      setSalvando(false);
    }
  }

  return (
    <div className="pacote-falta">
      <p>
        {pacote.uso.restantes > 0
          ? tr('Sobraram {n} sessões ({valor}). Quanto devolver ao paciente? Deixe 0 para não devolver.', { n: pacote.uso.restantes, valor: formatarPreco(sugestao) })
          : tr('Todas as sessões foram usadas. Encerrar o pacote?')}
      </p>
      <div className="modal-form__row">
        <div className="field">
          <label className="field__label" htmlFor={`${id}-devolvido`}>{tr('Valor devolvido')}</label>
          <div className="input-group">
            <span className="input-group__prefix">{tr('R$')}</span>
            <input id={`${id}-devolvido`} className="input" type="number" min="0" max={pacote.valor} step="0.01" value={devolvido} onChange={(e) => setDevolvido(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={`${id}-obs`}>{tr('Observação (opcional)')}</label>
          <input id={`${id}-obs`} className="input" value={observacao} onChange={(e) => setObservacao(e.target.value)} />
        </div>
      </div>
      {erro && <p className="alert alert--error" role="alert">{erro.message}</p>}
      <div className="pacote-falta__acoes">
        <button type="button" className="btn btn--danger btn--sm" disabled={salvando} onClick={confirmar}>{salvando ? tr('Salvando...') : tr('Encerrar pacote')}</button>
        <button type="button" className="btn btn--ghost btn--sm" disabled={salvando} onClick={onCancelar}>{tr('Voltar')}</button>
      </div>
    </div>
  );
}

function VenderPacote({ paciente, servicos, onFeito, onCancelar }) {
  const id = useId();
  const pacotes = servicos.filter(ehPacote);
  const [servicoId, setServicoId] = useState(pacotes[0]?._id ?? '');
  const [forma, setForma] = useState('pix');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);
  const servico = pacotes.find((s) => s._id === servicoId);

  if (pacotes.length === 0) {
    return (
      <div className="pacote-falta">
        <p>{tr('Nenhum pacote cadastrado. Em Serviços, crie um serviço com mais de 1 atendimento.')}</p>
        <div className="pacote-falta__acoes"><button type="button" className="btn btn--ghost btn--sm" onClick={onCancelar}>{tr('Voltar')}</button></div>
      </div>
    );
  }

  async function vender() {
    setSalvando(true);
    setErro(null);
    try {
      await venderPacote({ pacienteId: paciente._id, servicoId, formaPagamento: forma });
      onFeito();
    } catch (err) {
      setErro(err);
      setSalvando(false);
    }
  }

  return (
    <div className="pacote-venda">
      <div className="field">
        <label className="field__label" htmlFor={`${id}-servico`}>{tr('Pacote')}</label>
        <select id={`${id}-servico`} className="input" value={servicoId} onChange={(e) => setServicoId(e.target.value)}>
          {pacotes.map((s) => <option key={s._id} value={s._id}>{s.nome} ({textoAtendimentos(s.atendimentos)})</option>)}
        </select>
      </div>
      {servico && (
        <div className="pacote-venda__formas" role="radiogroup" aria-label={tr('Forma de pagamento do pacote')}>
          {FORMAS_PACOTE.map(([valor, rotulo]) => (
            <label key={valor} className={`pacote-forma${forma === valor ? ' is-ativo' : ''}`}>
              <input type="radio" name={`${id}-forma`} checked={forma === valor} onChange={() => setForma(valor)} />
              <span>{rotulo}</span>
              <strong>{formatarPreco(precoDoPacote(servico, valor))}</strong>
            </label>
          ))}
        </div>
      )}
      <p className="field__hint">{tr('O pagamento entra no caixa hoje. As sessões você agenda depois, pela agenda, escolhendo "Usar o pacote".')}</p>
      {erro && <p className="alert alert--error" role="alert">{erro.message}</p>}
      <div className="pacote-falta__acoes">
        <button type="button" className="btn btn--primary btn--sm" disabled={salvando || !servico} onClick={vender}>{salvando ? tr('Salvando...') : tr('Confirmar venda (pago)')}</button>
        <button type="button" className="btn btn--ghost btn--sm" disabled={salvando} onClick={onCancelar}>{tr('Cancelar')}</button>
      </div>
    </div>
  );
}

// Pacotes do paciente: o que foi pago, quantas sessões já usou e quantas faltam.
export default function PacotesDoPacienteModal({ paciente, podeGerir, onClose }) {
  const { pacotes, carregando, erro, recarregar } = usePacotesDoPaciente(paciente._id);
  const { servicos } = useServicos();
  const [vendendo, setVendendo] = useState(false);
  const [encerrandoId, setEncerrandoId] = useState(null);
  const [excluindoId, setExcluindoId] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);

  function feito() {
    setVendendo(false);
    setEncerrandoId(null);
    recarregar();
  }

  async function excluir(id) {
    setErroAcao(null);
    try {
      await excluirPacote(id);
      setExcluindoId(null);
      recarregar();
    } catch (err) {
      setErroAcao(err);
    }
  }

  return (
    <Modal title={tr('Pacotes de {nome}', { nome: paciente.nome })} wide onClose={onClose}>
      <div className="pacotes-paciente">
        <div className="pacotes-paciente__topo">
          <h4>{tr('Pacotes e pagamentos')}</h4>
          {podeGerir && !vendendo && <button type="button" className="btn btn--primary btn--sm" onClick={() => setVendendo(true)}>{tr('Vender pacote')}</button>}
        </div>

        {vendendo && <VenderPacote paciente={paciente} servicos={servicos} onFeito={feito} onCancelar={() => setVendendo(false)} />}
        {(erro || erroAcao) && <p className="alert alert--error" role="alert">{(erroAcao ?? erro).message}</p>}

        {carregando ? (
          <div className="skeleton" style={{ height: 120, borderRadius: 16 }} />
        ) : pacotes.length === 0 ? (
          !vendendo && (
            <div className="pacotes-paciente__vazio">
              <Icone>{ICONES.receita}</Icone>
              <span>{tr('Este paciente ainda não tem pacotes.')}</span>
              {podeGerir && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setVendendo(true)}>{tr('Vender o primeiro pacote')}</button>}
            </div>
          )
        ) : (
          <ul className="pacotes-paciente__lista">
            {pacotes.map((p) => {
              const nenhumaUsada = p.uso.realizadas + p.uso.agendadas + p.uso.faltas === 0;
              return (
                <li key={p._id} className={`pacote-card${p.encerradoEm ? ' is-encerrado' : ''}`}>
                  <div className="pacote-card__topo">
                    <div>
                      <strong>{p.nome}</strong>
                      <div className="pacote-card__meta">{textoPagamento(p)} · {tr('{valor} por sessão', { valor: formatarPreco(p.valorSessao) })}</div>
                    </div>
                    {p.encerradoEm
                      ? <span className="badge">{p.devolvido > 0 ? tr('Encerrado · devolvido {valor}', { valor: formatarPreco(p.devolvido) }) : tr('Encerrado')}</span>
                      : <span className="pacote-card__restantes">{textoRestantes(p)}</span>}
                  </div>
                  <BarraDoPacote pacote={p} />
                  <div className="pacote-card__meta">
                    {textoUso(p.uso)}
                    {p.uso.faltasDevolvidas > 0 && ` · ${tr('{n} falta(s) devolvida(s) ao pacote', { n: p.uso.faltasDevolvidas })}`}
                    {p.observacao && ` · ${p.observacao}`}
                  </div>

                  {podeGerir && !p.encerradoEm && encerrandoId !== p._id && (
                    <div className="pacote-card__acoes">
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEncerrandoId(p._id)}>{tr('Encerrar pacote')}</button>
                      {nenhumaUsada && (excluindoId === p._id ? (
                        <span className="paciente-confirmar">
                          <span>{tr('Excluir?')}</span>
                          <button type="button" className="icon-btn icon-btn--danger" aria-label={tr('Confirmar exclusão do pacote')} onClick={() => excluir(p._id)}><IconeCheck /></button>
                          <button type="button" className="icon-btn" aria-label={tr('Cancelar exclusão')} onClick={() => setExcluindoId(null)}><IconeX /></button>
                        </span>
                      ) : (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setExcluindoId(p._id)}>{tr('Excluir (vendido por engano)')}</button>
                      ))}
                    </div>
                  )}
                  {encerrandoId === p._id && <EncerrarPacote pacote={p} onFeito={feito} onCancelar={() => setEncerrandoId(null)} />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Modal>
  );
}
