import { faltaPagarNaRecepcao } from '../agenda.utils';
import { IconeAlerta } from '@/components/CrudCard/icones';
import { tr } from '@/i18n';

// Para o profissional: o paciente ainda não pagou na recepção. Depois de finalizar, o aviso fica mais forte.
export default function AvisoPagamentoPendente({ agenda, finalizado = false }) {
  if (!agenda || !faltaPagarNaRecepcao(agenda)) return null;
  return (
    <div className={`aviso-pagamento${finalizado ? ' aviso-pagamento--forte' : ''}`} role={finalizado ? 'alert' : 'note'}>
      <IconeAlerta />
      <p>
        <strong>{finalizado ? tr('Atendimento finalizado, mas o pagamento não foi registrado.') : tr('Pagamento ainda não registrado na recepção.')}</strong>{' '}
        {tr('Encaminhe o paciente à recepção para pagar. O pagamento é sempre feito à clínica.')}
      </p>
    </div>
  );
}
