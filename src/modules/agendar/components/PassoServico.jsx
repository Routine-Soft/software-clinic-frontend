import { tr } from '@/i18n';
import { formatarMoeda } from '../agendar.utils';

// Passo 1: qual consulta (serviço, com o preço) e com quem (ou com qualquer profissional livre).
export default function PassoServico({ catalogo, servicoId, profissionalId, onServico, onProfissional }) {
  const { servicos, profissionais } = catalogo;

  if (servicos.length === 0) {
    return (
      <section className="agendar-caixa agendar-caixa--centro">
        <p className="agendar-vazio">{tr('A clínica ainda não liberou consultas para agendar online. Fale com a clínica para marcar.')}</p>
      </section>
    );
  }

  return (
    <section className="agendar-caixa" aria-labelledby="servico-titulo">
      <h2 id="servico-titulo" className="agendar-caixa__titulo">{tr('Qual consulta?')}</h2>
      <div className="agendar-opcoes">
        {servicos.map((s) => (
          <button key={s._id} type="button" className="agendar-opcao" aria-pressed={servicoId === s._id} onClick={() => onServico(s._id)}>
            <strong>{s.nome}</strong>
            <small>{formatarMoeda(s.preco)}</small>
          </button>
        ))}
      </div>

      {profissionais.length > 0 && (
        <>
          <h2 className="agendar-caixa__titulo agendar-caixa__titulo--meio">{tr('Com quem?')}</h2>
          <div className="agendar-opcoes">
            {profissionais.length > 1 && (
              <button type="button" className="agendar-opcao" aria-pressed={!profissionalId} onClick={() => onProfissional('')}>
                <strong>{tr('Qualquer profissional')}</strong>
                <small>{tr('Mostra mais horários')}</small>
              </button>
            )}
            {profissionais.map((p) => (
              <button
                key={p._id}
                type="button"
                className="agendar-opcao"
                aria-pressed={profissionalId === p._id || (profissionais.length === 1 && !profissionalId)}
                onClick={() => onProfissional(p._id)}
              >
                <strong>{p.nome}</strong>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
