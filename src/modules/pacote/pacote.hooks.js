import { useCallback, useEffect, useState } from 'react';
import { getPacotesDoPaciente } from './pacote.api';

// Pacotes do paciente, com o uso de cada um (realizadas, agendadas, faltas, restantes).
export function usePacotesDoPaciente(pacienteId) {
  const [estado, setEstado] = useState({ pacienteId: null, pacotes: [], erro: null });
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    if (!pacienteId) return undefined;
    let ignore = false;
    getPacotesDoPaciente(pacienteId)
      .then((resposta) => { if (!ignore) setEstado({ pacienteId, pacotes: resposta.data ?? [], erro: null }); })
      .catch((erro) => { if (!ignore) setEstado({ pacienteId, pacotes: [], erro }); });
    return () => { ignore = true; };
  }, [pacienteId, versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);
  const carregando = !!pacienteId && estado.pacienteId !== pacienteId;
  return {
    pacotes: carregando || !pacienteId ? [] : estado.pacotes,
    erro: carregando ? null : estado.erro,
    carregando,
    recarregar,
  };
}
