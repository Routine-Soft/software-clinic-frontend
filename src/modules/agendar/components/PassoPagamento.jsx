import { useState } from 'react';
import { tr } from '@/i18n';
import { diaPorExtenso, formatarMoeda, motivoDaRecusa } from '../agendar.utils';
import CartaoMercadoPago from './CartaoMercadoPago';

// Passo 4: confere tudo e paga a consulta no Pix ou no cartão (sem sair da página).
export default function PassoPagamento({ catalogo, servico, profissional, data, horario, dados, onPagar }) {
  const valor = servico.preco;
  const [forma, setForma] = useState('pix');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  async function gerarPix() {
    if (enviando) return;
    setEnviando(true);
    setAviso(null);
    try {
      await onPagar({ forma: 'pix' });
    } catch (err) {
      setAviso(err?.message || tr('Não foi possível gerar o Pix. Tente de novo.'));
      setEnviando(false);
    }
  }

  // O formulário do cartão espera uma promessa: resolvida = terminou (aprovado vai para a tela do agendamento).
  async function pagarComCartao(dadosDoCartao) {
    setAviso(null);
    try {
      const reserva = await onPagar({ forma: 'cartao', cartao: dadosDoCartao });
      if (reserva?.status === 'RECUSADA') {
        setAviso(motivoDaRecusa(reserva.motivoRecusa));
        setTentativa((t) => t + 1);
      }
    } catch (err) {
      setAviso(err?.message || tr('Não foi possível pagar com o cartão. Tente de novo.'));
      setTentativa((t) => t + 1);
    }
  }

  function trocarForma(nova) {
    setForma(nova);
    setAviso(null);
  }

  return (
    <section className="agendar-caixa" aria-labelledby="pagamento-titulo">
      <h2 id="pagamento-titulo" className="agendar-caixa__titulo">{tr('Confira e pague')}</h2>

      <div className="agendar-resumo">
        <p className="agendar-resumo__quem">{dados.nome.trim()}</p>
        <p className="agendar-resumo__linha"><span>{servico.nome}</span>{profissional && <small>{tr('Com {nome}', { nome: profissional.nome })}</small>}</p>
        <p className="agendar-resumo__quando">📅 {tr('{dia} às {hora}', { dia: diaPorExtenso(data), hora: horario.horaInicio })}</p>
        <p className="agendar-resumo__total"><span>{tr('Valor da consulta')}</span><strong>{formatarMoeda(valor)}</strong></p>
      </div>

      <fieldset className="agendar-opcoes agendar-opcoes--formas">
        <legend className="agendar-caixa__titulo agendar-caixa__titulo--meio">{tr('Como quer pagar?')}</legend>
        <button type="button" className="agendar-opcao" aria-pressed={forma === 'pix'} onClick={() => trocarForma('pix')} disabled={enviando}>
          <strong>Pix</strong>
          <small>{tr('Aprovação na hora')}</small>
        </button>
        <button type="button" className="agendar-opcao" aria-pressed={forma === 'cartao'} onClick={() => trocarForma('cartao')} disabled={enviando}>
          <strong>{tr('Cartão de crédito')}</strong>
          <small>{tr('À vista ou parcelado')}</small>
        </button>
      </fieldset>

      {aviso && <p className="alert alert--error" role="alert">{aviso}</p>}

      {forma === 'pix' ? (
        <div className="agendar-campos">
          <p className="agendar-dica">{tr('O horário fica reservado por {minutos} minutos enquanto você paga.', { minutos: catalogo.minutosParaPagar ?? 30 })}</p>
          <button type="button" className="btn btn--primary agendar-pagar" onClick={gerarPix} disabled={enviando}>
            {enviando ? tr('Gerando o Pix...') : tr('Gerar Pix de {valor}', { valor: formatarMoeda(valor) })}
          </button>
        </div>
      ) : (
        <>
          <p className="agendar-dica">{tr('Os dados do cartão vão direto para o Mercado Pago, com segurança. No parcelado, os juros aparecem antes de confirmar.')}</p>
          <CartaoMercadoPago key={tentativa} publicKey={catalogo.publicKey} valor={valor} email={dados.email.trim()} onPagar={pagarComCartao} />
        </>
      )}
    </section>
  );
}
