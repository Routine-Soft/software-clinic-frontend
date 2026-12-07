import { useState } from 'react';
import { tr } from '@/i18n';
import CampoSenha from '@/components/CampoSenha/CampoSenha';

// Conta do Mercado Pago da clínica: o dinheiro do agendamento online cai direto nela.
// Só a dona conecta ou desconecta; a recepção só vê se está conectada.
export default function MercadoPagoCartao({ mercadoPago, podeAlterar, onConectar, onDesconectar }) {
  const [accessToken, setAccessToken] = useState('');
  const [publicKey, setPublicKey] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  async function conectar(e) {
    e.preventDefault();
    setSalvando(true);
    const ok = await onConectar({ accessToken: accessToken.trim(), publicKey: publicKey.trim() });
    setSalvando(false);
    if (ok) {
      setAccessToken('');
      setPublicKey('');
    }
  }

  async function desconectar() {
    setSalvando(true);
    await onDesconectar();
    setSalvando(false);
    setConfirmando(false);
  }

  return (
    <section className="card config-cartao">
      <div className="config-cartao__topo">
        <h2 className="config-cartao__titulo">Mercado Pago</h2>
        <p className="config-ajuda">{tr('O pagamento do agendamento online cai direto na conta do Mercado Pago da clínica.')}</p>
      </div>

      {mercadoPago.conectado ? (
        <div className="config-mp">
          <p className="config-mp__status">
            <span className="config-mp__ponto" aria-hidden="true" />
            <span>
              <strong>{tr('Conectado')}</strong>
              {mercadoPago.conta && <small>{mercadoPago.conta}</small>}
              {mercadoPago.final && <small>{tr('Chave terminada em {final}', { final: mercadoPago.final })}</small>}
            </span>
          </p>
          {podeAlterar && (confirmando ? (
            <div className="config-remover">
              <span>{tr('Desconectar? O link será desligado.')}</span>
              <button type="button" className="btn btn--danger" onClick={desconectar} disabled={salvando} aria-label={tr('Confirmar')}>✓</button>
              <button type="button" className="btn btn--ghost" onClick={() => setConfirmando(false)} disabled={salvando} aria-label={tr('Cancelar')}>✗</button>
            </div>
          ) : (
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmando(true)}>{tr('Desconectar')}</button>
          ))}
        </div>
      ) : podeAlterar ? (
        <form className="config-mp" onSubmit={conectar}>
          <ol className="config-mp__passos">
            <li>{tr('Entre em mercadopago.com.br/developers com a conta da clínica e abra "Suas integrações".')}</li>
            <li>{tr('Crie uma aplicação (pagamentos online) e abra "Credenciais de produção".')}</li>
            <li>{tr('Copie a Public Key e o Access Token e cole aqui.')}</li>
          </ol>
          <label className="field">
            <span className="field__label">Public Key</span>
            <input className="input" value={publicKey} onChange={(e) => setPublicKey(e.target.value)} placeholder="APP_USR-..." autoComplete="off" spellCheck="false" />
          </label>
          <label className="field">
            <span className="field__label">Access Token</span>
            <CampoSenha value={accessToken} onChange={(e) => setAccessToken(e.target.value)} placeholder="APP_USR-..." autoComplete="off" spellCheck="false" />
          </label>
          <div className="config-cartao__rodape">
            <button type="submit" className="btn btn--primary" disabled={salvando || !accessToken.trim() || !publicKey.trim()}>
              {salvando ? tr('Conectando...') : tr('Conectar')}
            </button>
          </div>
        </form>
      ) : (
        <p className="alert alert--info">{tr('Ainda não conectado. Só a dona da clínica pode conectar a conta.')}</p>
      )}
    </section>
  );
}
