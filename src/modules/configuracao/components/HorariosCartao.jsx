import { useState } from 'react';
import { NOMES_DIAS, ORDEM_SEMANA } from '../configuracao.utils';
import CamposHorario from './CamposHorario';
import { tr } from '@/i18n';

// Horário de cada dia da semana (os dias com horário diferente ficam no calendário ao lado).
export default function HorariosCartao({ config, onSalvar }) {
  const [semana, setSemana] = useState(config.semana);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  function mudarDia(indice, valor) {
    setSemana((atual) => atual.map((d, i) => (i === indice ? valor : d)));
  }

  async function salvar(e) {
    e.preventDefault();
    setErro(null);
    if (semana.some((h) => h.aberto && h.inicio >= h.fim)) return setErro(tr('Confira os horários: a hora de abrir vem antes da de fechar.'));
    setSalvando(true);
    // os dias diferentes continuam como estão salvos
    const ok = await onSalvar({ semana, excecoes: config.excecoes });
    setSalvando(false);
    return ok;
  }

  return (
    <form className="card config-cartao" onSubmit={salvar}>
      <div className="config-cartao__topo">
        <h2 className="config-cartao__titulo">{tr('Horário da semana')}</h2>
        <p className="config-ajuda">
          {tr('A agenda mostra os dias em que a clínica não atende e avisa quem marcar uma consulta fora do horário.')}
          {!config.configurado && ` ${tr('Ainda não foi salvo: confira e salve.')}`}
        </p>
      </div>

      <ul className="config-lista">
        {ORDEM_SEMANA.map((i) => (
          <li key={i} className={`config-horario${semana[i].aberto ? '' : ' is-fechado'}`}>
            <strong className="config-horario__dia">{NOMES_DIAS[i]}</strong>
            <CamposHorario valor={semana[i]} rotulo={NOMES_DIAS[i]} onChange={(v) => mudarDia(i, v)} />
          </li>
        ))}
      </ul>

      {erro && <p className="alert alert--error" role="alert">{erro}</p>}

      <div className="config-cartao__rodape">
        <button type="submit" className="btn btn--primary" disabled={salvando}>{salvando ? tr('Salvando...') : tr('Salvar horário da semana')}</button>
      </div>
    </form>
  );
}
