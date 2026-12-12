import { useConfiguracao } from '../configuracao.hooks';
import DiasDiferentesCartao from './DiasDiferentesCartao';
import HorariosCartao from './HorariosCartao';
import LinkSecao from './LinkSecao';
import '../configuracao.css';
import { tr } from '@/i18n';

// Configurações da clínica (dona e recepção): horário da semana, dias com horário diferente (calendário)
// e o link de agendamento online com a conta do Mercado Pago.
export default function Configuracao() {
  const { config, loading, erro, aviso, salvarHorarios } = useConfiguracao();

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h2 className="page-title">{tr('Horários e agendamento')}</h2>
          <p className="page-subtitle">{tr('Horário de atendimento, dias diferentes e agendamento online')}</p>
        </div>
      </header>

      {aviso && (
        <p className={`alert alert--${aviso.tipo === 'erro' ? 'error' : 'success'}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>
          {aviso.texto}
        </p>
      )}

      {erro ? (
        <p className="alert alert--error" role="alert">{erro}</p>
      ) : loading ? (
        <div className="config-grade" aria-busy="true">
          {[0, 1].map((i) => (
            <section key={i} className="card config-cartao">
              <div className="skeleton skeleton--line" style={{ width: '40%' }} />
              {[0, 1, 2, 3].map((j) => <div key={j} className="skeleton config-skeleton" />)}
            </section>
          ))}
        </div>
      ) : (
        <div className="config-grade">
          <HorariosCartao key={config.semana.map((d) => `${d.aberto}${d.inicio}${d.fim}`).join()} config={config} onSalvar={salvarHorarios} />
          <DiasDiferentesCartao config={config} onSalvar={salvarHorarios} />
        </div>
      )}

      <LinkSecao />
    </div>
  );
}
