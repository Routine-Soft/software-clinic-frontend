import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { tr } from '@/i18n';
import { criarReserva } from '../agendar.api';
import { useCatalogo } from '../agendar.hooks';
import { DADOS_VAZIOS, cpfValido, emailValido, formatarMoeda, nomeCompleto, soNumeros } from '../agendar.utils';
import PassoServico from './PassoServico';
import PassoQuando from './PassoQuando';
import PassoDados from './PassoDados';
import PassoPagamento from './PassoPagamento';
import TopoAgendar from './TopoAgendar';
import '../agendar.css';

const PASSOS = [
  ['servico', 'Consulta'],
  ['quando', 'Dia e hora'],
  ['dados', 'Seus dados'],
  ['pagamento', 'Pagamento'],
];

// Link de agendamento online da clínica (página pública, sem login): o paciente escolhe o serviço
// e o profissional, o dia e a hora, preenche os dados e paga a consulta no Pix ou no cartão.
export default function AgendarPagina() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { catalogo, erro } = useCatalogo(slug);
  const [passo, setPasso] = useState('servico');
  const [servicoId, setServicoId] = useState('');
  const [profissionalId, setProfissionalId] = useState('');
  const [data, setData] = useState('');
  const [horario, setHorario] = useState(null);
  const [dados, setDados] = useState(DADOS_VAZIOS);

  if (erro) {
    return (
      <div className="agendar">
        <TopoAgendar />
        <div className="agendar-caixa agendar-caixa--centro">
          <p className="alert alert--error" role="alert">{erro}</p>
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>{tr('Tentar de novo')}</button>
        </div>
      </div>
    );
  }

  if (!catalogo) {
    return (
      <div className="agendar" aria-busy="true">
        <TopoAgendar />
        <div className="agendar-caixa">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton agendar-skeleton" />)}
        </div>
      </div>
    );
  }

  const servico = catalogo.servicos.find((s) => s._id === servicoId) ?? null;
  const profissional = catalogo.profissionais.find((p) => p._id === profissionalId) ?? null;
  const indice = PASSOS.findIndex(([chave]) => chave === passo);

  function ir(destino) {
    setPasso(destino);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Trocar o profissional ou o serviço muda os horários livres: escolhe o dia e a hora de novo.
  function escolherProfissional(id) {
    setProfissionalId(id);
    setHorario(null);
  }

  async function pagar({ forma, cartao }) {
    const { data: reserva } = await criarReserva(slug, {
      servicoId,
      profissionalId: profissionalId || null,
      data,
      horaInicio: horario.horaInicio,
      forma,
      paciente: {
        nome: dados.nome.trim(),
        telefone: soNumeros(dados.telefone),
        email: dados.email.trim(),
        cpf: soNumeros(dados.cpf),
        dataNascimento: dados.dataNascimento,
        aceitaWhatsapp: dados.aceitaWhatsapp,
      },
      ...(cartao ? { cartao } : {}),
    });
    if (reserva.status === 'RECUSADA') return reserva;
    navigate(`/agendamento/${reserva.codigo}`);
    return reserva;
  }

  const podeAvancar = {
    servico: Boolean(servico),
    quando: Boolean(data && horario),
    dados: nomeCompleto(dados.nome) && soNumeros(dados.telefone).length >= 10 && cpfValido(dados.cpf)
      && emailValido(dados.email) && Boolean(dados.dataNascimento),
  }[passo];

  return (
    <div className="agendar">
      <TopoAgendar clinica={catalogo.clinica.nome} />

      <ol className="agendar-passos" aria-label={tr('Etapas')}>
        {PASSOS.map(([chave, rotulo], i) => (
          <li key={chave} className={i < indice ? 'is-feito' : i === indice ? 'is-atual' : ''} aria-current={i === indice ? 'step' : undefined}>
            <span className="agendar-passos__bola">{i < indice ? '✓' : i + 1}</span>
            <span className="agendar-passos__nome">{tr(rotulo)}</span>
          </li>
        ))}
      </ol>

      {passo === 'servico' && (
        <PassoServico
          catalogo={catalogo}
          servicoId={servicoId}
          profissionalId={profissionalId}
          onServico={(id) => { setServicoId(id); setHorario(null); }}
          onProfissional={escolherProfissional}
        />
      )}
      {passo === 'quando' && (
        <PassoQuando
          slug={slug}
          catalogo={catalogo}
          profissionalId={profissionalId}
          data={data}
          horario={horario}
          onData={(d) => { setData(d); setHorario(null); }}
          onHorario={setHorario}
        />
      )}
      {passo === 'dados' && <PassoDados dados={dados} onDados={setDados} />}
      {passo === 'pagamento' && (
        <PassoPagamento
          catalogo={catalogo}
          servico={servico}
          profissional={profissional}
          data={data}
          horario={horario}
          dados={dados}
          onPagar={pagar}
        />
      )}

      <div className="agendar-barra">
        <div className="agendar-barra__dentro">
          {indice > 0 && (
            <button type="button" className="btn btn--ghost" onClick={() => ir(PASSOS[indice - 1][0])}>{tr('Voltar')}</button>
          )}
          <span className="agendar-barra__total">
            {servico && passo !== 'pagamento' && (
              <>
                <small>{servico.nome}</small>
                <strong>{formatarMoeda(servico.preco)}</strong>
              </>
            )}
          </span>
          {passo !== 'pagamento' && (
            <button type="button" className="btn btn--primary" onClick={() => ir(PASSOS[indice + 1][0])} disabled={!podeAvancar}>
              {tr('Continuar')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
