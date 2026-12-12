import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icone } from '@/components/CrudCard/icones';
import { ICONES } from '@/components/Sidebar/menuIcones';
import { createAvaliacaoNeuro, getAvaliacoesNeuro } from '@/modules/avaliacao-neuropsicologica/avaliacao-neuro.api';
import { tr } from '@/i18n';

const idDe = (valor) => valor?._id ?? valor ?? null;

// Quando o serviço agendado é uma avaliação (serviço padrão com `modulo`), o atendimento já mostra o atalho:
// - neuropsicológica: abre a avaliação em andamento deste paciente com este profissional, ou cria uma nova;
// - NR-01: abre a tela da NR-01 com o formulário de nova avaliação já preenchido (empresa, paciente, serviço).
export default function AvaliacaoDoAtendimento({ agendamento, paciente, profissional }) {
  const navigate = useNavigate();
  const [abrindo, setAbrindo] = useState(false);
  const [erro, setErro] = useState(null);
  const modulo = agendamento?.servicoId?.modulo;
  if (modulo !== 'neuropsicologica' && modulo !== 'nr01') return null;

  const neuro = modulo === 'neuropsicologica';
  const servicoId = idDe(agendamento.servicoId);

  async function abrirNeuro() {
    const { data: avaliacoes } = await getAvaliacoesNeuro();
    const emAndamento = (avaliacoes ?? []).find((a) => !a.finalizadaEm
      && String(idDe(a.pacienteId)) === String(paciente._id)
      && String(idDe(a.profissionalId)) === String(profissional._id));
    const id = emAndamento?._id ?? (await createAvaliacaoNeuro({ pacienteId: paciente._id, servicoId, solicitante: '', finalidade: '' })).data._id;
    navigate(`/avaliacoes-neuropsicologicas/${id}`);
  }

  async function abrir() {
    setAbrindo(true);
    setErro(null);
    try {
      if (neuro) {
        await abrirNeuro();
        return;
      }
      navigate('/avaliacoes-nr01', {
        state: { nova: { pacienteId: paciente._id, empresaId: idDe(paciente.empresaId) ?? '', servicoId, profissionalId: profissional._id } },
      });
    } catch (err) {
      setErro(err.message || tr('Não foi possível abrir a avaliação.'));
      setAbrindo(false);
    }
  }

  return (
    <section className="pront-avaliacao" aria-label={tr('Avaliação deste atendimento')}>
      <span className="pront-avaliacao__icone"><Icone>{ICONES[neuro ? 'neuro' : 'nr01']}</Icone></span>
      <div className="pront-avaliacao__texto">
        <strong>{neuro ? tr('Este atendimento é uma avaliação neuropsicológica') : tr('Este atendimento é uma avaliação NR-01')}</strong>
        <span>{neuro ? tr('Abra a avaliação para registrar a sessão, os testes e o laudo.') : tr('Abra a avaliação já com a empresa e o paciente preenchidos.')}</span>
        {erro && <span className="pront-avaliacao__erro" role="alert">{erro}</span>}
      </div>
      <button type="button" className="btn btn--primary btn--sm" onClick={abrir} disabled={abrindo}>
        {abrindo ? tr('Abrindo...') : tr('Fazer avaliação')}
      </button>
    </section>
  );
}
