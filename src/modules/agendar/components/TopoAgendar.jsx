import { tr } from '@/i18n';
import IdiomaToggle from '@/components/IdiomaToggle/IdiomaToggle';

// Topo da página pública: nome da clínica e o botão de idioma.
export default function TopoAgendar({ clinica, subtitulo }) {
  return (
    <header className="agendar-topo">
      <span className="agendar-topo__marca" aria-hidden="true">{(clinica || 'S').trim().charAt(0).toUpperCase()}</span>
      <div className="agendar-topo__textos">
        <h1 className="agendar-topo__titulo">{clinica || tr('Agendamento online')}</h1>
        <p className="agendar-topo__sub">{subtitulo ?? tr('Agende a sua consulta')}</p>
      </div>
      <IdiomaToggle />
    </header>
  );
}
