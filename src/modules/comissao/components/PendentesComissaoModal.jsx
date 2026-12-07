import Modal from '@/components/Modal/Modal';
import { usePendentesComissao } from '../comissao.hooks';
import { formatarPreco, textoComissaoCalculada } from '@/modules/servico/servico.utils';
import { formatDataBR } from '@/utils/date';
import { tr } from '@/i18n';

// Detalhe do que entra no próximo pagamento, com a divisão entre o profissional e a clínica.
export default function PendentesComissaoModal({ profissional, onClose }) {
  const { pendentes, loading, error } = usePendentesComissao(profissional._id);

  const soma = (campo) => pendentes.reduce((total, item) => total + (item[campo] ?? 0), 0);
  // Pacientes que pagaram direto ao profissional: o valor sai do repasse (pode até virar dívida dele com a clínica).
  const comDesconto = pendentes.some((item) => item.pagoAoProfissional > 0);
  const liquido = Math.round(soma('liquido') * 100) / 100;
  const colunas = comDesconto ? 8 : 6;

  return (
    <Modal title={tr('Repasse pendente · {nome}', { nome: profissional.nome })} wide onClose={onClose}>
      {error && <p className="alert alert--error" role="alert">{error.message}</p>}
      {!loading && comDesconto && (
        <p className={`alert ${liquido < 0 ? 'alert--error' : 'alert--warning'}`} role="note">
          {tr('{nome} recebeu {valor} direto dos pacientes. Esse valor é descontado do repasse.', { nome: profissional.nome, valor: formatarPreco(soma('pagoAoProfissional')) })}{' '}
          <strong>
            {liquido < 0
              ? tr('Ele deve {valor} à clínica.', { valor: formatarPreco(-liquido) })
              : tr('Fica {valor} para pagar a ele.', { valor: formatarPreco(liquido) })}
          </strong>
        </p>
      )}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>{tr('Data')}</th>
              <th>{tr('Paciente')}</th>
              <th>{tr('Serviço')}</th>
              <th>{tr('Atendimento')}</th>
              <th>{tr('Repasse')}</th>
              <th>{tr('Clínica')}</th>
              {comDesconto && <th>{tr('Recebeu do paciente')}</th>}
              {comDesconto && <th>{tr('A pagar')}</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={colunas}><div className="skeleton skeleton--line" style={{ width: '60%' }} /></td></tr>
            ) : pendentes.length === 0 ? (
              <tr><td className="table__empty" colSpan={colunas}>{tr('Nenhum atendimento pendente.')}</td></tr>
            ) : (
              pendentes.map((item, index) => (
                <tr key={item._id} style={{ '--i': Math.min(index, 12) }}>
                  <td className="nowrap">{formatDataBR(item.data)} · {item.horaInicio}</td>
                  <td>{item.paciente ?? '—'}</td>
                  <td>{item.servico ?? '—'}<span className="comissao-pessoa__sub"> · {item.convenio ?? tr('Particular')}</span></td>
                  <td className="table__num">{formatarPreco(item.valorAtendimento)}</td>
                  <td className="table__num">{textoComissaoCalculada(item.comissao, item.comissaoPercentual)}</td>
                  <td className="table__num">{formatarPreco(item.parteClinica)}</td>
                  {comDesconto && <td className="table__num">{item.pagoAoProfissional > 0 ? `− ${formatarPreco(item.pagoAoProfissional)}` : '—'}</td>}
                  {comDesconto && <td className="table__num">{formatarPreco(item.liquido)}</td>}
                </tr>
              ))
            )}
          </tbody>
          {!loading && pendentes.length > 0 && (
            <tfoot>
              <tr className="comissao-total">
                <td colSpan={3}>{tr('Total ({length})', { length: pendentes.length })}</td>
                <td className="table__num">{formatarPreco(soma('valorAtendimento'))}</td>
                <td className="table__num">{formatarPreco(soma('comissao'))}</td>
                <td className="table__num">{formatarPreco(soma('parteClinica'))}</td>
                {comDesconto && <td className="table__num">− {formatarPreco(soma('pagoAoProfissional'))}</td>}
                {comDesconto && <td className="table__num">{formatarPreco(liquido)}</td>}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </Modal>
  );
}
