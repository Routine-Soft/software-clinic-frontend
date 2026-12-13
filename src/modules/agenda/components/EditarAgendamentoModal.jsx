import { useState } from 'react';
import Modal from '@/components/Modal/Modal';
import ModalForm from '@/components/Modal/ModalForm';
import PacientePicker from '@/modules/paciente/components/PacientePicker';
import { useDadosAgendamento } from '../useDadosAgendamento';
import { formularioDaAgenda, horarioInvalido, montarPayload } from '../agendamento.form';
import { pagaOPlano } from '../agenda.utils';
import AgendamentoCampos from './AgendamentoCampos';
import FormaPagamentoCampos from './FormaPagamentoCampos';
import '../agenda.css';
import '@/modules/pacote/pacote.css';
import { tr } from '@/i18n';

// Sessão de pacote: paciente, serviço e pagamento vêm do pacote; aqui só muda dia, horário, sala e profissional.
// Trocar o dia de uma falta reagenda a sessão (volta a "aguardando").
export default function EditarAgendamentoModal({ agenda, erro, onSave, onClose }) {
  const dados = useDadosAgendamento();
  const doPacote = !!agenda.pacoteId;
  const [form, setForm] = useState(() => formularioDaAgenda(agenda));
  const [paciente, setPaciente] = useState(agenda.pacienteId);
  const convenio = dados.convenios.find((c) => c._id === form.convenioId);
  const plano = pagaOPlano(convenio) ? convenio : null;

  return (
    <Modal title={tr('Editar agendamento')} wide onClose={onClose}>
      {(fechar) => (
        <div className="modal-form">
          {doPacote ? (
            <p className="pacote-falta">
              <strong>{paciente?.nome}</strong>
              <span>{tr('Sessão do pacote {nome}: o paciente, o serviço e o pagamento são os do pacote.', { nome: agenda.pacoteId?.nome ?? '' })}</span>
            </p>
          ) : <PacientePicker
            pacientes={dados.pacientes}
            convenios={dados.convenios}
            empresas={dados.empresas}
            valor={paciente}
            onChange={setPaciente}
            onCriarPaciente={dados.criarPaciente}
          />}

          <ModalForm
            erro={erro}
            fechar={fechar}
            submitDisabled={!paciente || horarioInvalido(form)}
            onSubmit={() => {
              const payload = montarPayload(form, paciente, !!plano);
              if (!doPacote) return onSave(agenda._id, payload);
              const { data, horaInicio, horaFim, salaId, profissionalId } = payload;
              return onSave(agenda._id, { data, horaInicio, horaFim, salaId, profissionalId });
            }}
          >
            <AgendamentoCampos form={form} setForm={setForm} paciente={paciente} servicoTravado={doPacote} semConvenio={doPacote} {...dados} />

            {!doPacote && (
              <fieldset className="modal-form__section">
                <legend>{tr('Forma de pagamento')}</legend>
                <FormaPagamentoCampos form={form} setForm={setForm} plano={plano} servico={dados.servicos.find((s) => s._id === form.servicoId)} />
              </fieldset>
            )}
          </ModalForm>
        </div>
      )}
    </Modal>
  );
}
