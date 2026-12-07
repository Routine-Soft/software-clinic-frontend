import { useState } from 'react';
import { tr } from '@/i18n';
import { linkPublico } from '@/modules/agendar/agendar.utils';
import { DURACOES_LINK, formatarPreco } from '../configuracao.utils';

// Link de agendamento online: liga/desliga, o endereço para mandar aos pacientes,
// quais serviços e profissionais aparecem e quanto tempo dura cada consulta.
export default function LinkAgendamentoCartao({ link, servicos, profissionais, onSalvar }) {
  const [ativo, setAtivo] = useState(link.ativo);
  const [servicoIds, setServicoIds] = useState(link.servicoIds);
  const [profissionalIds, setProfissionalIds] = useState(link.profissionalIds);
  const [duracaoMinutos, setDuracaoMinutos] = useState(link.duracaoMinutos);
  const [salvando, setSalvando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const endereco = link.slug ? linkPublico(link.slug) : null;

  const alternar = (lista, id) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]);

  async function salvar(e) {
    e.preventDefault();
    setSalvando(true);
    await onSalvar({ ativo, servicoIds, profissionalIds, duracaoMinutos: Number(duracaoMinutos) });
    setSalvando(false);
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(endereco);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <form className="card config-cartao config-cartao--largo" onSubmit={salvar}>
      <div className="config-cartao__topo">
        <h2 className="config-cartao__titulo">{tr('Agendamento online')}</h2>
        <p className="config-ajuda">
          {tr('Mande o link aos pacientes: eles escolhem a consulta, o profissional, o dia e a hora, e pagam no Pix ou no cartão. A consulta entra na agenda já paga.')}
        </p>
      </div>

      <label className="config-chave">
        <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} disabled={!link.mercadoPago.conectado && !ativo} />
        <span className="config-chave__trilho" aria-hidden="true" />
        <span>{ativo ? tr('Link ligado') : tr('Link desligado')}</span>
      </label>
      {!link.mercadoPago.conectado && (
        <p className="alert alert--warning">{tr('Para ligar o link, a dona da clínica precisa conectar a conta do Mercado Pago (abaixo).')}</p>
      )}

      {endereco && (
        <div className="config-link">
          <code className="config-link__endereco">{endereco}</code>
          <div className="config-link__acoes">
            <button type="button" className="btn btn--ghost" onClick={copiar}>{copiado ? tr('✓ Link copiado') : tr('Copiar link')}</button>
            {link.ativo && <a className="btn btn--ghost" href={endereco} target="_blank" rel="noreferrer">{tr('Abrir')}</a>}
          </div>
        </div>
      )}

      <fieldset className="config-escolhas">
        <legend className="config-cartao__subtitulo">{tr('Consultas que aparecem no link')}</legend>
        {servicos.length === 0 ? (
          <p className="config-ajuda">{tr('Cadastre um serviço com preço em Serviços.')}</p>
        ) : servicos.map((s) => (
          <label key={s._id} className={`config-escolha${s.preco > 0 ? '' : ' is-apagado'}`}>
            <input type="checkbox" checked={servicoIds.includes(s._id)} onChange={() => setServicoIds((l) => alternar(l, s._id))} disabled={!(s.preco > 0)} />
            <span>{s.nome}</span>
            <small>{s.preco > 0 ? formatarPreco(s.preco) : tr('sem preço')}</small>
          </label>
        ))}
      </fieldset>

      <fieldset className="config-escolhas">
        <legend className="config-cartao__subtitulo">{tr('Profissionais que atendem pelo link')}</legend>
        <p className="config-ajuda">{tr('Nenhum marcado = todos os profissionais.')}</p>
        {profissionais.map((p) => (
          <label key={p._id} className="config-escolha">
            <input type="checkbox" checked={profissionalIds.includes(p._id)} onChange={() => setProfissionalIds((l) => alternar(l, p._id))} />
            <span>{p.nome}</span>
          </label>
        ))}
      </fieldset>

      <label className="field config-duracao">
        <span className="field__label">{tr('Duração de cada consulta')}</span>
        <select className="input" value={duracaoMinutos} onChange={(e) => setDuracaoMinutos(e.target.value)}>
          {DURACOES_LINK.map((m) => <option key={m} value={m}>{tr('{minutos} minutos', { minutos: m })}</option>)}
        </select>
      </label>

      <div className="config-cartao__rodape">
        <button type="submit" className="btn btn--primary" disabled={salvando}>{salvando ? tr('Salvando...') : tr('Salvar')}</button>
      </div>
    </form>
  );
}
