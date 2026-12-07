import { useState } from 'react';
import { tr } from '@/i18n';
import { useSlugDoLinkAtivo } from '@/modules/configuracao/configuracao.hooks';
import { linkPublico } from '@/modules/agendar/agendar.utils';

// Botão da agenda para copiar o link de agendamento online (só aparece com o link ligado).
export default function CopiarLinkAgendamento({ habilitado }) {
  const slug = useSlugDoLinkAtivo(habilitado);
  const [copiado, setCopiado] = useState(false);
  if (!slug) return null;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(linkPublico(slug));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <button type="button" className="btn btn--ghost" onClick={copiar} title={tr('Copia o link para mandar aos pacientes')}>
      {copiado ? tr('✓ Link copiado') : tr('Copiar link de agendamento')}
    </button>
  );
}
