import { useEffect, useId, useRef, useState } from 'react';
import { tr } from '@/i18n';
import { localeDoMercadoPago } from '../agendar.utils';

const SDK = 'https://sdk.mercadopago.com/js/v2';
let carregando = null;

// Carrega o SDK do Mercado Pago uma vez só.
function carregarSdk() {
  if (window.MercadoPago) return Promise.resolve();
  if (!carregando) {
    carregando = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SDK;
      script.onload = resolve;
      script.onerror = () => {
        carregando = null;
        reject(new Error(tr('Não foi possível carregar o pagamento com cartão. Verifique a internet.')));
      };
      document.head.appendChild(script);
    });
  }
  return carregando;
}

// Formulário do cartão do próprio Mercado Pago (Card Payment Brick), dentro da nossa página.
// Os dados do cartão vão direto para o Mercado Pago; aqui só chega um "token" para cobrar.
export default function CartaoMercadoPago({ publicKey, valor, email, onPagar }) {
  const idDoBloco = `cartao-mp-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const pagarRef = useRef(onPagar);
  // só o e-mail de quando o formulário abriu (não recria o formulário a cada letra)
  const [emailInicial] = useState(email);
  const [estado, setEstado] = useState({ pronto: false, erro: null });

  useEffect(() => {
    pagarRef.current = onPagar;
  });

  useEffect(() => {
    let controle = null;
    let ativo = true;
    carregarSdk()
      .then(() => {
        if (!ativo) return null;
        const mp = new window.MercadoPago(publicKey, { locale: localeDoMercadoPago() });
        return mp.bricks().create('cardPayment', idDoBloco, {
          initialization: { amount: valor, ...(emailInicial ? { payer: { email: emailInicial } } : {}) },
          customization: {
            paymentMethods: { maxInstallments: 12, types: { excluded: ['debit_card', 'prepaid_card'] } },
            visual: { style: { theme: 'default' }, texts: { formSubmit: tr('Pagar') } },
          },
          callbacks: {
            onReady: () => ativo && setEstado({ pronto: true, erro: null }),
            onSubmit: (dados) => pagarRef.current(dados),
            onError: (erro) => console.error('Cartão (Mercado Pago):', erro),
          },
        });
      })
      .then((c) => {
        controle = c;
        if (!ativo) c?.unmount();
      })
      .catch((err) => {
        if (ativo) setEstado({ pronto: false, erro: err?.message || tr('Não foi possível abrir o pagamento com cartão.') });
      });
    return () => {
      ativo = false;
      controle?.unmount();
    };
  }, [publicKey, valor, idDoBloco, emailInicial]);

  return (
    <div className="agendar-cartao">
      {estado.erro && <p className="alert alert--error" role="alert">{estado.erro}</p>}
      {!estado.pronto && !estado.erro && <div className="skeleton agendar-cartao__skeleton" />}
      <div id={idDoBloco} />
    </div>
  );
}
