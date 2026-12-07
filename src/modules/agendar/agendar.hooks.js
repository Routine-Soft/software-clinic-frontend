import { useEffect, useState } from 'react';
import { tr } from '@/i18n';
import { getCatalogo, getHorarios, getReserva } from './agendar.api';

// O que a clínica oferece no link: serviços, profissionais e dias sem atendimento.
export function useCatalogo(slug) {
  const [resultado, setResultado] = useState({ slug: null, catalogo: null, erro: null });

  useEffect(() => {
    let ativo = true;
    getCatalogo(slug)
      .then(({ data }) => {
        if (ativo) setResultado({ slug, catalogo: data, erro: null });
      })
      .catch((err) => {
        if (ativo) setResultado({ slug, catalogo: null, erro: err?.message || tr('Não foi possível carregar. Verifique a internet e tente de novo.') });
      });
    return () => {
      ativo = false;
    };
  }, [slug]);

  const doSlug = resultado.slug === slug;
  return { catalogo: doSlug ? resultado.catalogo : null, erro: doSlug ? resultado.erro : null };
}

// Horários livres do dia escolhido (com o profissional escolhido ou com qualquer um).
export function useHorarios(slug, data, profissionalId) {
  const chave = `${data}|${profissionalId ?? ''}`;
  const [resultado, setResultado] = useState({ chave: null, horarios: [], erro: null });

  useEffect(() => {
    if (!data) return undefined;
    let ativo = true;
    getHorarios(slug, data, profissionalId)
      .then(({ data: horarios }) => {
        if (ativo) setResultado({ chave, horarios: horarios ?? [], erro: null });
      })
      .catch((err) => {
        if (ativo) setResultado({ chave, horarios: [], erro: err?.message || tr('Não foi possível ver os horários.') });
      });
    return () => {
      ativo = false;
    };
  }, [slug, data, profissionalId, chave]);

  const pronto = resultado.chave === chave;
  return { horarios: pronto ? resultado.horarios : [], erro: pronto ? resultado.erro : null, loading: Boolean(data) && !pronto };
}

const INTERVALO_MS = 4000;

// Uma reserva pelo código. Enquanto espera o pagamento, pergunta de novo a cada 4 segundos.
export function useReserva(codigo) {
  const [resultado, setResultado] = useState({ codigo: null, reserva: null, erro: null });
  const [rodada, setRodada] = useState(0);

  useEffect(() => {
    if (!codigo) return undefined;
    let ativo = true;
    let espera = null;
    getReserva(codigo)
      .then(({ data }) => {
        if (!ativo) return;
        setResultado({ codigo, reserva: data, erro: null });
        if (data?.status === 'AGUARDANDO_PAGAMENTO') espera = setTimeout(() => setRodada((r) => r + 1), INTERVALO_MS);
      })
      .catch((err) => {
        if (!ativo) return;
        setResultado((atual) => ({
          codigo,
          reserva: atual.codigo === codigo ? atual.reserva : null,
          erro: err?.message || tr('Não foi possível abrir o agendamento.'),
        }));
        if (err?.status !== 404) espera = setTimeout(() => setRodada((r) => r + 1), INTERVALO_MS * 2);
      });
    return () => {
      ativo = false;
      clearTimeout(espera);
    };
  }, [codigo, rodada]);

  const doCodigo = resultado.codigo === codigo;
  return { reserva: doCodigo ? resultado.reserva : null, erro: doCodigo ? resultado.erro : null };
}
