import { useAuthContext } from '@/hooks/useAuthContext';
import { tr } from '@/i18n';
import { useLinkAgendamento } from '../configuracao.hooks';
import LinkAgendamentoCartao from './LinkAgendamentoCartao';
import MercadoPagoCartao from './MercadoPagoCartao';

// Parte de baixo das Configurações: o link de agendamento online e a conta do Mercado Pago.
export default function LinkSecao() {
  const { user } = useAuthContext();
  const { link, servicos, profissionais, loading, erro, aviso, salvar, conectar, desconectar } = useLinkAgendamento();
  const podeAlterarPagamento = ['admin', 'super_admin'].includes(user?.role);

  if (erro) return <p className="alert alert--error" role="alert">{erro}</p>;
  if (loading) {
    return (
      <section className="card config-cartao" aria-busy="true">
        <div className="skeleton skeleton--line" style={{ width: '40%' }} />
        {[0, 1, 2].map((j) => <div key={j} className="skeleton config-skeleton" />)}
      </section>
    );
  }

  return (
    <section className="config-coluna config-secao-link" aria-label={tr('Agendamento online')}>
      {aviso && (
        <p className={`alert alert--${aviso.tipo === 'erro' ? 'error' : 'success'}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>
          {aviso.texto}
        </p>
      )}
      <div className="config-grade">
        <LinkAgendamentoCartao
          key={`${link.ativo}|${link.servicoIds.join()}|${link.profissionalIds.join()}|${link.duracaoMinutos}|${link.mercadoPago.conectado}`}
          link={link}
          servicos={servicos}
          profissionais={profissionais}
          onSalvar={salvar}
        />
        <MercadoPagoCartao mercadoPago={link.mercadoPago} podeAlterar={podeAlterarPagamento} onConectar={conectar} onDesconectar={desconectar} />
      </div>
    </section>
  );
}
