import { iniciais } from '@/utils/nome';
import { dinheiro } from '../financeiro.utils';
import { tr } from '@/i18n';

const plural = (n, um, varios) => (n === 1 ? um : varios.replace('{n}', n));

// Controle por profissional no período: quanto cada um atendeu, quanto ficou sem pagamento registrado na recepção
// e quanto o paciente pagou direto a ele. Muito atendimento sem pagamento é sinal de dinheiro indo por fora.
export default function ProfissionaisSecao({ linhas, loading }) {
  return (
    <section className="card financeiro-bloco" aria-labelledby="fin-profissionais">
      <header className="financeiro-bloco__cab">
        <h3 id="fin-profissionais" className="financeiro-bloco__titulo">{tr('Pagamentos por profissional')}</h3>
      </header>

      {loading ? (
        <div className="financeiro-carregando" aria-busy="true">
          {[70, 55, 64].map((l) => <div key={l} className="skeleton skeleton--line" style={{ width: `${l}%` }} />)}
        </div>
      ) : !linhas?.length ? (
        <p className="financeiro-nota">{tr('Nenhum atendimento realizado no período.')}</p>
      ) : (
        <ul className="repasse-lista">
          {linhas.map((l) => {
            const alerta = l.semPagamento.quantidade > 0 || l.comProfissional.quantidade > 0;
            return (
              <li key={l.profissional._id} className={`repasse-item prof-pag${alerta ? ' prof-pag--alerta' : ''}`}>
                <span className="repasse-item__avatar" aria-hidden="true">{iniciais(l.profissional.nome ?? '?')}</span>
                <div className="repasse-item__info">
                  <span className="repasse-item__nome">{l.profissional.nome ?? tr('Profissional removido')}</span>
                  <span className="repasse-item__sub">
                    {plural(l.atendimentos, tr('1 atendimento'), tr('{n} atendimentos'))} · {dinheiro(l.faturado)}
                  </span>
                  {alerta && (
                    <span className="prof-pag__selos">
                      {l.semPagamento.quantidade > 0 && (
                        <span className="badge badge--warning">
                          {tr('Sem pagamento registrado: {n} ({valor})', { n: l.semPagamento.quantidade, valor: dinheiro(l.semPagamento.total) })}
                        </span>
                      )}
                      {l.comProfissional.quantidade > 0 && (
                        <span className="badge badge--danger">
                          {tr('Pago ao profissional: {n} ({valor})', { n: l.comProfissional.quantidade, valor: dinheiro(l.comProfissional.total) })}
                        </span>
                      )}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="financeiro-nota">
        {tr('Atendimento realizado sem pagamento registrado na recepção pode ser paciente que pagou direto ao profissional. Confira com a recepção e, se foi isso, marque "Pago ao profissional": o valor sai do repasse dele.')}
      </p>
    </section>
  );
}
