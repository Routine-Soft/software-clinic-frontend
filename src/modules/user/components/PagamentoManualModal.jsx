import { useState } from 'react';
import Modal from '@/components/Modal/Modal';
import ModalForm from '@/components/Modal/ModalForm';
import { usePlanos } from '@/modules/plano/plano.hooks';
import { formatarPreco } from '@/modules/assinatura/assinatura.utils';
import { hojeIso, valorDoPlano } from '../clinica-admin.utils';
import { tr } from '@/i18n';

// Pix que a clínica mandou direto para a chave do dono da plataforma: confirma a data e o valor e renova por 30 dias.
export default function PagamentoManualModal({ admin, erro, onSave, onClose }) {
  const { planos, loading } = usePlanos();
  const pagos = planos.filter((plano) => plano.ativo && plano.tipo === 'pago' && plano.moeda !== 'USD');

  const [escolhido, setEscolhido] = useState(null);
  const [valorDigitado, setValorDigitado] = useState(null);
  const [dataPagamento, setDataPagamento] = useState(hojeIso);

  // Sem escolha, vale o plano que a clínica já tem (se ainda for um plano pago à venda).
  const planoAtual = pagos.find((plano) => plano._id === admin.assinatura?.planoId?._id);
  const plano = pagos.find((p) => p._id === escolhido) ?? planoAtual;
  const valor = valorDigitado ?? (plano ? String(valorDoPlano(admin.assinatura, plano)) : '');

  return (
    <Modal title={tr('Confirmar pagamento')} onClose={onClose}>
      {(fechar) => (
        <ModalForm
          erro={erro}
          fechar={fechar}
          submitLabel={tr('Confirmar e renovar')}
          submitDisabled={!plano || !dataPagamento || !(Number(valor) > 0)}
          onSubmit={() => onSave(admin._id, { planoId: plano._id, dataPagamento, valor: Number(valor) })}
        >
          <p className="modal-form__hint">
            {tr('{nomeEmpresa}: use quando o Pix cair direto na sua conta. A assinatura é renovada por 30 dias (somados ao que ainda restar) e a clínica recebe o e-mail de pagamento recebido.', { nomeEmpresa: admin.nomeEmpresa })}
          </p>

          <div className="field">
            <label className="field__label" htmlFor="pagamento-plano">{tr('Plano')}</label>
            <select
              id="pagamento-plano"
              className="input"
              value={plano?._id ?? ''}
              disabled={loading}
              onChange={(e) => { setEscolhido(e.target.value); setValorDigitado(null); }}
              required
            >
              <option value="" disabled>{loading ? tr('Carregando planos') : tr('Escolha o plano')}</option>
              {pagos.map((p) => (
                <option key={p._id} value={p._id}>{`${tr(p.nome)} · ${formatarPreco(p.preco)}`}</option>
              ))}
            </select>
          </div>

          <div className="modal-form__row">
            <div className="field">
              <label className="field__label" htmlFor="pagamento-data">{tr('Data do pagamento')}</label>
              <input
                id="pagamento-data"
                className="input"
                type="date"
                max={hojeIso()}
                value={dataPagamento}
                onChange={(e) => setDataPagamento(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="pagamento-valor">{tr('Valor recebido (R$)')}</label>
              <input
                id="pagamento-valor"
                className="input"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={valor}
                onChange={(e) => setValorDigitado(e.target.value)}
                required
              />
            </div>
          </div>
        </ModalForm>
      )}
    </Modal>
  );
}
