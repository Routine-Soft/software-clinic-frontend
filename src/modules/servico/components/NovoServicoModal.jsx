import { useState } from 'react';
import Modal from '@/components/Modal/Modal';
import ModalForm from '@/components/Modal/ModalForm';
import ServicoCampos from './ServicoCampos';
import { formularioDoServico, montarPayloadServico, problemaDoFormulario, servicoComMesmoNome } from '../servico.form';
import { tr } from '@/i18n';

export default function NovoServicoModal({ convenios, servicos = [], erro, onSave, onClose }) {
  const [form, setForm] = useState(formularioDoServico);
  const problema = problemaDoFormulario(form);
  const nomeRepetido = !!servicoComMesmoNome(form.nome, servicos);

  return (
    <Modal title={tr('Novo serviço')} wide onClose={onClose}>
      {(fechar) => (
        <ModalForm
          erro={erro}
          fechar={fechar}
          submitLabel={tr('Cadastrar serviço')}
          loadingLabel={tr('Cadastrando...')}
          submitDisabled={!!problema || nomeRepetido}
          onSubmit={() => onSave(montarPayloadServico(form))}
        >
          <ServicoCampos form={form} setForm={setForm} convenios={convenios} servicos={servicos} />
          {problema && <p className="modal-form__hint modal-form__hint--erro">{problema}</p>}
        </ModalForm>
      )}
    </Modal>
  );
}
