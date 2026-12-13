import httpClient from '@/services/httpClient';

export async function getPacotesDoPaciente(pacienteId) {
  return await httpClient.get(`/pacotes?pacienteId=${encodeURIComponent(pacienteId)}`);
}

export async function venderPacote(dados) {
  return await httpClient.post('/pacotes', dados);
}

export async function encerrarPacote(id, dados) {
  return await httpClient.post(`/pacotes/${id}/encerrar`, dados);
}

export async function excluirPacote(id) {
  return await httpClient.delete(`/pacotes/${id}`);
}
