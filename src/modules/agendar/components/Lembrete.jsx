import { tr } from '@/i18n';
import { baixarLembrete, linkGoogleAgenda } from '../agendar.utils';

// Botões para colocar a consulta na agenda do celular: a própria agenda avisa antes do horário.
export default function Lembrete({ reserva }) {
  return (
    <div className="agendar-lembrete">
      <p className="agendar-lembrete__titulo">
        <strong>{tr('Quer um lembrete?')}</strong> {tr('Salve na agenda do celular: ela avisa 1 dia e 2 horas antes.')}
      </p>
      <div className="agendar-lembrete__botoes">
        <button type="button" className="btn btn--ghost" onClick={() => baixarLembrete(reserva)}>{tr('Agenda do celular')}</button>
        <a className="btn btn--ghost" href={linkGoogleAgenda(reserva)} target="_blank" rel="noreferrer">Google Agenda</a>
      </div>
    </div>
  );
}
