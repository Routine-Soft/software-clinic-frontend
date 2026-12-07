import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { tr } from '@/i18n';
import { linkWhatsapp } from '@/utils/whatsapp';
import { useReserva } from '../agendar.hooks';
import { diaPorExtenso, formatarMoeda, motivoDaRecusa, partesDaData, primeiroNome } from '../agendar.utils';
import Lembrete from './Lembrete';
import TopoAgendar from './TopoAgendar';
import '../agendar.css';

// Página de um agendamento online (o link que o paciente guarda): Pix para pagar, pagamento em análise,
// confirmado, recusado ou vencido. Atualiza sozinha enquanto espera o pagamento.
export default function ReservaPagina() {
  const { codigo } = useParams();
  const { reserva, erro } = useReserva(codigo);
  const novo = reserva?.clinica?.slug ? `/agendar/${reserva.clinica.slug}` : null;

  return (
    <div className="agendar agendar--sem-barra">
      <TopoAgendar clinica={reserva?.clinica?.nome} subtitulo={tr('Seu agendamento')} />
      {!reserva && erro ? (
        <div className="agendar-caixa agendar-caixa--centro">
          <p className="alert alert--error" role="alert">{erro}</p>
        </div>
      ) : !reserva ? (
        <div className="agendar-caixa" aria-busy="true">
          <div className="skeleton agendar-skeleton" />
          <div className="skeleton agendar-skeleton" />
        </div>
      ) : reserva.status === 'PAGA' ? (
        <Confirmado reserva={reserva} novo={novo} />
      ) : reserva.status === 'AGUARDANDO_PAGAMENTO' && reserva.pix ? (
        <PagarPix reserva={reserva} />
      ) : reserva.status === 'AGUARDANDO_PAGAMENTO' ? (
        <div className="agendar-caixa agendar-caixa--centro">
          <span className="agendar-espera" aria-hidden="true" />
          <h2 className="agendar-caixa__titulo">{tr('Pagamento em análise')}</h2>
          <p className="agendar-dica">{tr('O Mercado Pago está conferindo o pagamento. Pode deixar esta página aberta: ela atualiza sozinha.')}</p>
        </div>
      ) : (
        <div className="agendar-caixa agendar-caixa--centro">
          <h2 className="agendar-caixa__titulo">{reserva.status === 'EXPIRADA' ? tr('O tempo para pagar acabou') : tr('Pagamento não aprovado')}</h2>
          <p className="agendar-dica">
            {reserva.status === 'EXPIRADA'
              ? tr('O Pix não foi pago a tempo e o horário foi liberado. Você pode agendar de novo.')
              : motivoDaRecusa(reserva.motivoRecusa)}
          </p>
          {novo && <Link to={novo} className="btn btn--primary">{tr('Agendar de novo')}</Link>}
        </div>
      )}
    </div>
  );
}

function Resumo({ reserva }) {
  return (
    <div className="agendar-resumo">
      <p className="agendar-resumo__linha"><span>{reserva.servico}</span>{reserva.profissional && <small>{tr('Com {nome}', { nome: reserva.profissional })}</small>}</p>
      <p className="agendar-resumo__quando">📅 {tr('{dia} às {hora}', { dia: diaPorExtenso(reserva.data), hora: reserva.horaInicio })}</p>
      <p className="agendar-resumo__total"><span>{tr('Valor da consulta')}</span><strong>{formatarMoeda(reserva.valor)}</strong></p>
    </div>
  );
}

function tempoRestante(expiraEm, agora) {
  const segundos = Math.max(0, Math.floor((new Date(expiraEm).getTime() - agora) / 1000));
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
}

function PagarPix({ reserva }) {
  const [copiado, setCopiado] = useState(false);
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const relogio = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(relogio);
  }, []);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(reserva.pix.qrCode);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 3000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <section className="agendar-caixa agendar-pix" aria-labelledby="pix-titulo">
      <h2 id="pix-titulo" className="agendar-caixa__titulo">{tr('Pague {valor} no Pix', { valor: formatarMoeda(reserva.valor) })}</h2>
      <ol className="agendar-pix__passos">
        <li>{tr('Toque em "Copiar código Pix"')}</li>
        <li>{tr('Abra o app do seu banco, escolha "Pix copia e cola" e cole')}</li>
        <li>{tr('Volte aqui: a confirmação aparece sozinha')}</li>
      </ol>
      <button type="button" className="btn btn--primary agendar-pagar" onClick={copiar}>
        {copiado ? tr('✓ Código copiado!') : tr('Copiar código Pix')}
      </button>
      {reserva.pix.qrCodeBase64 && (
        <figure className="agendar-pix__qr">
          <img src={`data:image/png;base64,${reserva.pix.qrCodeBase64}`} alt={tr('QR Code do Pix')} width="220" height="220" />
          <figcaption>{tr('Ou leia o QR Code com o app do banco (de outro celular ou do computador)')}</figcaption>
        </figure>
      )}
      <p className="agendar-pix__espera" role="status">
        <span className="agendar-espera" aria-hidden="true" />
        <span>{tr('Esperando o pagamento. O horário fica reservado por {tempo}', { tempo: tempoRestante(reserva.expiraEm, agora) })}</span>
      </p>
      <Resumo reserva={reserva} />
    </section>
  );
}

// Pagamento aprovado: o "comprovante" da consulta, com lembrete e o contato da clínica.
function Confirmado({ reserva, novo }) {
  const partes = partesDaData(reserva.data);
  const nome = primeiroNome(reserva.paciente?.nome);
  const whatsapp = reserva.clinica?.telefone ? linkWhatsapp(reserva.clinica.telefone) : null;
  return (
    <section className="agendar-caixa agendar-ok" aria-labelledby="ok-titulo">
      <div className="agendar-ok__topo">
        <span className="agendar-ok__icone" aria-hidden="true">✓</span>
        <h2 id="ok-titulo" className="agendar-ok__titulo">{nome ? tr('Consulta marcada, {nome}!', { nome }) : tr('Consulta marcada!')}</h2>
        <p className="agendar-dica">{tr('O pagamento foi aprovado. É só chegar no horário.')}</p>
      </div>

      <div className="agendar-ok__quando">
        <span className="agendar-ok__data" aria-hidden="true">
          <small>{partes.mes}</small>
          <strong>{partes.dia}</strong>
          <small>{partes.semana}</small>
        </span>
        <span>
          <strong className="agendar-ok__dia">{diaPorExtenso(reserva.data)}</strong>
          <span className="agendar-ok__hora">{tr('às {hora}', { hora: reserva.horaInicio })}</span>
        </span>
      </div>

      <div className="agendar-resumo">
        <p className="agendar-resumo__linha"><span>{reserva.servico}</span>{reserva.profissional && <small>{tr('Com {nome}', { nome: reserva.profissional })}</small>}</p>
        <p className="agendar-resumo__total">
          <span>{reserva.forma === 'pix' ? tr('Pago no Pix') : tr('Pago no cartão')}</span>
          <strong>{formatarMoeda(reserva.valor)}</strong>
        </p>
      </div>

      <Lembrete reserva={reserva} />

      <div className="agendar-ok__acoes">
        {whatsapp && <a className="btn btn--ghost" href={whatsapp} target="_blank" rel="noreferrer">{tr('Falar com a clínica')}</a>}
        {novo && <Link to={novo} className="btn btn--ghost">{tr('Agendar outra consulta')}</Link>}
      </div>
    </section>
  );
}
