import httpClient from '@/services/httpClient';

// Horário de atendimento da clínica: { configurado, semana: [7 dias], excecoes: [{ data, aberto, inicio, fim }] }
export async function getHorarios() {
  return await httpClient.get('/configuracao/horarios');
}

export async function salvarHorarios({ semana, excecoes }) {
  return await httpClient.patch('/configuracao/horarios', { semana, excecoes });
}

// Link de agendamento online: { ativo, slug, servicoIds, profissionalIds, duracaoMinutos, mercadoPago: { conectado, conta, final } }
export async function getLink() {
  return await httpClient.get('/configuracao/link');
}

export async function salvarLink(dados) {
  return await httpClient.patch('/configuracao/link', dados);
}

// Conta do Mercado Pago da clínica (só a dona): as chaves ficam guardadas cifradas no servidor.
export async function conectarMercadoPago({ accessToken, publicKey }) {
  return await httpClient.put('/configuracao/link/mercadopago', { accessToken, publicKey });
}

export async function desconectarMercadoPago() {
  return await httpClient.delete('/configuracao/link/mercadopago');
}
