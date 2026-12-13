import { pagaOPlano } from '../agenda.utils';
import { useState } from 'react';
import Modal from '@/components/Modal/Modal';
import ModalForm from '@/components/Modal/ModalForm';
import PacientePicker from '@/modules/paciente/components/PacientePicker';
import { useDadosAgendamento } from '../useDadosAgendamento';
import { DIAS_SEMANA, formularioNovo, horarioInvalido, montarPayload, comPrecoDaTabela, comFormaInicial } from '../agendamento.form';
import AgendamentoCampos from './AgendamentoCampos';
import FormaPagamentoCampos from './FormaPagamentoCampos';
import AvisoPreRequisito from '@/components/AvisoPreRequisito/AvisoPreRequisito';
import '../agenda.css';
import { idsQueAcompanham } from '@/modules/paciente/paciente.utils';
import { IconeSetaEsq } from '@/components/CrudCard/icones';
import { localeAtual, tr } from '@/i18n';
import { useHorariosClinica } from '@/modules/configuracao/configuracao.hooks';
import { avisoDeHorario } from '@/modules/configuracao/configuracao.utils';
import { ehPacote } from '@/modules/servico/servico.utils';
import { usePacotesDoPaciente } from '@/modules/pacote/pacote.hooks';
import { pacoteDisponivel } from '@/modules/pacote/pacote.utils';
import { venderPacote } from '@/modules/pacote/pacote.api';
import PacoteNoAgendamento from '@/modules/pacote/components/PacoteNoAgendamento';

// Duas etapas, para a forma de pagamento não ser esquecida: "Agendar" leva à etapa de pagamento, que confirma.
// Com pacote (usar um já pago, ou vender um agora) é uma etapa só: o pagamento é o do pacote.
export default function NovoAgendamentoModal({ slotInicial, erro, onSave, onClose }) {
  const dados = useDadosAgendamento();
  const [etapa, setEtapa] = useState('dados');
  const [form, setForm] = useState(() => formularioNovo(slotInicial));
  const [paciente, setPaciente] = useState(null);
  const [repetir, setRepetir] = useState(false);
  const [diasSemana, setDiasSemana] = useState([]);
  const [repetirAte, setRepetirAte] = useState('');
  const horariosClinica = useHorariosClinica();
  const { pacotes } = usePacotesDoPaciente(paciente?._id);
  const disponiveis = pacotes.filter(pacoteDisponivel);
  const [pacoteEscolhido, setPacoteEscolhido] = useState(null);
  const [formaPacote, setFormaPacote] = useState('pix');
  const [quantidade, setQuantidade] = useState('1');
  // Pacote já vendido nesta janela: se o agendamento falhar, tentar de novo não vende outro.
  const [pacoteVendido, setPacoteVendido] = useState(null);
  const [erroVenda, setErroVenda] = useState(null);

  // Ao escolher o paciente, já sugere usar o pacote dele (o primeiro com sessões), se tiver.
  const pacoteId = pacoteEscolhido ?? (disponiveis[0]?._id ?? '');
  const pacoteEmUso = disponiveis.find((p) => p._id === pacoteId) ?? null;
  const servico = dados.servicos.find((s) => s._id === (pacoteEmUso ? String(pacoteEmUso.servicoId) : form.servicoId));
  const vendendo = !pacoteEmUso && ehPacote(servico);
  const comPacote = !!pacoteEmUso || vendendo;
  const maximo = pacoteEmUso ? pacoteEmUso.uso.restantes : (servico?.atendimentos ?? 1);
  const quantas = Math.max(1, Math.min(Number(quantidade) || 1, maximo));
  // Só avisa: pode ser um encaixe combinado fora do horário.
  const foraDoHorario = avisoDeHorario(horariosClinica, form.data, form.horaInicio, form.horaFim);

  // Paciente com convênio no cadastro já traz esse convênio (e o preço dele), se ainda não foi escolhido outro.
  // Paciente acompanhado por um só profissional já traz esse profissional, se ainda não foi escolhido outro.
  function escolherPaciente(novo) {
    setPaciente(novo);
    setPacoteEscolhido(null);
    setPacoteVendido(null);
    const queAcompanham = idsQueAcompanham(novo).filter((pid) => dados.profissionais.some((p) => p._id === pid));
    if (queAcompanham.length === 1) {
      setForm((atual) => (atual.profissionalId ? atual : { ...atual, profissionalId: queAcompanham[0], especialidadeId: '' }));
    }
    const convenioDoPaciente = String(novo?.convenioId?._id ?? novo?.convenioId ?? '');
    if (convenioDoPaciente) {
      setForm((atual) => (atual.convenioId ? atual : comPrecoDaTabela({ ...atual, convenioId: convenioDoPaciente }, dados.servicos)));
    }
  }

  function alternarDia(valor) {
    setDiasSemana((atual) => (atual.includes(valor) ? atual.filter((d) => d !== valor) : [...atual, valor]));
  }

  const convenio = dados.convenios.find((c) => c._id === form.convenioId);
  const plano = pagaOPlano(convenio) ? convenio : null;

  function payload() {
    const base = montarPayload(form, paciente, !!plano);
    return repetir ? { ...base, repetir: { diasSemana, dataFim: repetirAte } } : base;
  }

  const recorrenciaIncompleta = !comPacote && repetir && (diasSemana.length === 0 || !repetirAte);

  // Pacote: vende (se for o caso) e agenda as sessões com ele, sem a etapa de pagamento.
  async function agendarComPacote() {
    setErroVenda(null);
    let id = pacoteEmUso?._id ?? pacoteVendido?._id;
    if (!id) {
      try {
        const resposta = await venderPacote({ pacienteId: paciente._id, servicoId: servico._id, formaPagamento: formaPacote });
        setPacoteVendido(resposta.data);
        id = resposta.data._id;
      } catch (err) {
        setErroVenda(err);
        return false;
      }
    }
    return onSave({
      data: form.data,
      horaInicio: form.horaInicio,
      horaFim: form.horaFim,
      salaId: form.salaId,
      pacienteId: paciente._id,
      profissionalId: form.profissionalId,
      servicoId: servico._id,
      pacoteId: id,
      repetir: quantas > 1 ? { quantidade: quantas } : undefined,
    });
  }

  function irParaPagamento() {
    setForm((atual) => comFormaInicial(atual));
    setEtapa('pagamento');
    return false;
  }

  if (etapa === 'pagamento') {
    return (
      <Modal key="pagamento" title={tr('Forma de pagamento')} wide persistente onClose={onClose}>
        {(fechar) => (
          <ModalForm
            erro={erro}
            fechar={fechar}
            submitLabel={repetir ? tr('Confirmar série') : tr('Confirmar agendamento')}
            loadingLabel={tr('Agendando...')}
            onSubmit={() => onSave(payload())}
          >
            <p className="pagamento-etapa">
              <span className="badge badge--primary">{tr('Etapa 2 de 2')}</span>
              <span>{[paciente?.nome, form.data && new Date(`${form.data}T12:00:00`).toLocaleDateString(localeAtual()), form.horaInicio].filter(Boolean).join(' · ')}</span>
            </p>

            <FormaPagamentoCampos form={form} setForm={setForm} plano={plano} servico={servico} />

            <button type="button" className="btn btn--ghost btn--sm pagamento-voltar" onClick={() => setEtapa('dados')}>
              <IconeSetaEsq />
              {tr('Voltar para os dados do agendamento')}
            </button>
          </ModalForm>
        )}
      </Modal>
    );
  }

  return (
    <Modal key="dados" title={tr('Novo agendamento')} wide onClose={onClose}>
      {(fechar) => (
        <div className="modal-form">
          <AvisoPreRequisito acao="agendar" faltando={dados.faltando} />

          <PacientePicker
            pacientes={dados.pacientes}
            convenios={dados.convenios}
            empresas={dados.empresas}
            valor={paciente}
            onChange={escolherPaciente}
            onCriarPaciente={dados.criarPaciente}
          />

          <ModalForm
            erro={erroVenda ?? erro}
            fechar={fechar}
            submitLabel={vendendo && !pacoteVendido ? tr('Vender pacote e agendar') : comPacote ? tr('Agendar') : repetir ? tr('Agendar série') : tr('Agendar')}
            loadingLabel={tr('Agendando...')}
            submitDisabled={!paciente || horarioInvalido(form) || recorrenciaIncompleta || dados.faltando.length > 0}
            onSubmit={comPacote ? agendarComPacote : irParaPagamento}
          >
            <AgendamentoCampos
              form={pacoteEmUso ? { ...form, servicoId: String(pacoteEmUso.servicoId) } : form}
              setForm={setForm}
              paciente={paciente}
              servicoTravado={!!pacoteEmUso}
              semConvenio={comPacote}
              {...dados}
            />
            {(disponiveis.length > 0 || vendendo) && (
              <PacoteNoAgendamento
                pacotes={disponiveis}
                pacoteId={pacoteEmUso?._id ?? ''}
                onPacote={setPacoteEscolhido}
                servico={servico}
                vendendo={vendendo}
                forma={formaPacote}
                onForma={setFormaPacote}
                quantidade={quantidade}
                onQuantidade={setQuantidade}
                maximo={maximo}
              />
            )}
            {foraDoHorario && <p className="alert alert--warning" role="note">{foraDoHorario}</p>}

            {!comPacote && <fieldset className="modal-form__section">
              <legend>{tr('Recorrência')}</legend>

              <label className="check agendamento-repetir">
                <input type="checkbox" checked={repetir} onChange={(e) => setRepetir(e.target.checked)} />
                <span>{tr('Repetir este agendamento')}</span>
              </label>

              {repetir && (
                <div className="agendamento-recorrencia">
                  <div className="agendamento-dias" role="group" aria-label={tr('Dias da semana')}>
                    {DIAS_SEMANA.map((dia) => (
                      <label key={dia.valor} className="check">
                        <input type="checkbox" checked={diasSemana.includes(dia.valor)} onChange={() => alternarDia(dia.valor)} />
                        <span>{dia.label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="field">
                    <label className="field__label" htmlFor="agendamento-repetir-ate">{tr('Repetir até')}</label>
                    <input id="agendamento-repetir-ate" className="input" type="date" value={repetirAte} min={form.data} onChange={(e) => setRepetirAte(e.target.value)} required />
                  </div>
                </div>
              )}
            </fieldset>}
          </ModalForm>
        </div>
      )}
    </Modal>
  );
}
