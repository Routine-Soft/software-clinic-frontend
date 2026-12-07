import httpClient from '@/services/httpClient';

// Rotas públicas do link de agendamento online (sem login). `slug` é o endereço da clínica.
const base = (slug) => `/publico/agendar/${encodeURIComponent(slug)}`;

export const getCatalogo = (slug) => httpClient.get(base(slug));
export const getHorarios = (slug, data, profissionalId) => {
  const params = new URLSearchParams({ data });
  if (profissionalId) params.set('profissionalId', profissionalId);
  return httpClient.get(`${base(slug)}/horarios?${params}`);
};
export const criarReserva = (slug, dados) => httpClient.post(`${base(slug)}/reservas`, dados);
export const getReserva = (codigo) => httpClient.get(`/publico/reservas/${encodeURIComponent(codigo)}`);
