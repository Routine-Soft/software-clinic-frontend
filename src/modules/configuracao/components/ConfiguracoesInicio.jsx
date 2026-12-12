import { useState } from 'react';
import Modal from '@/components/Modal/Modal';
import { useAuthContext } from '@/hooks/useAuthContext';
import { Icone, IconeBusca } from '@/components/CrudCard/icones';
import { ICONES } from '@/components/Sidebar/menuIcones';
import { clinicaNoBrasil } from '@/i18n/paises';
import { planoQueLibera, usePlano } from '@/modules/plano/plano.contexto';
import SeloPago from '@/modules/plano/components/SeloPago';
import { ROTULO_FUNCAO, clinicaVeAvaliacoes } from '@/modules/user/user.constants';
import { APPS_CONFIGURACAO, normalizarBusca, textoRestrito } from '../configuracao.utils';
import UsuariosClinicaADM from '@/modules/user/components/UsuariosClinicaADM';
import MinhaConta from '@/modules/user/components/MinhaConta';
import PacienteADM from '@/modules/paciente/components/PacienteADM';
import ProfissionalADM from '@/modules/profissional/components/ProfissionalADM';
import SalaADM from '@/modules/sala/components/SalaADM';
import EspecialidadeADM from '@/modules/especialidade/components/EspecialidadeADM';
import ConvenioADM from '@/modules/convenio/components/ConvenioADM';
import EmpresaADM from '@/modules/empresa/components/EmpresaADM';
import ServicoADM from '@/modules/servico/components/ServicoADM';
import AvaliacaoNr01ADM from '@/modules/avaliacao-nr01/components/AvaliacaoNr01ADM';
import AvaliacaoNeuroADM from '@/modules/avaliacao-neuropsicologica/components/AvaliacaoNeuroADM';
import ReunioesCalendario from '@/modules/reuniao/components/ReunioesCalendario';
import ImportacaoPagina from '@/modules/importacao/components/ImportacaoPagina';
import IndiqueGanhe from '@/modules/indicacao/components/IndiqueGanhe';
import AssinaturasPlanos from '@/modules/assinatura/components/AssinaturasPlanos';
import FinanceiroADM from '@/modules/financeiro/components/FinanceiroADM';
import MinhasComissoes from '@/modules/comissao/components/MinhasComissoes';
import TermosPage from '@/modules/termo/components/TermosPage';
import AnamnesesPage from '@/modules/anamnese/components/AnamnesesPage';
import WhatsappPage from '@/modules/whatsapp/components/WhatsappPage';
import Configuracao from './Configuracao';
import '../configuracao.css';
import { tr } from '@/i18n';

// A tela de cada ícone (a mesma da rota no App.jsx), aberta numa janela por cima de Configurações.
const TELAS = {
  '/profissionais': ProfissionalADM,
  '/pacientes': PacienteADM,
  '/especialidades': EspecialidadeADM,
  '/convenios': ConvenioADM,
  '/servicos': ServicoADM,
  '/salas': SalaADM,
  '/empresas': EmpresaADM,
  '/anamneses': AnamnesesPage,
  '/termos-consentimento': TermosPage,
  '/avaliacoes-nr01': AvaliacaoNr01ADM,
  '/avaliacoes-neuropsicologicas': AvaliacaoNeuroADM,
  '/usuarios': UsuariosClinicaADM,
  '/configuracoes/horarios': Configuracao,
  '/reunioes': ReunioesCalendario,
  '/whatsapp': WhatsappPage,
  '/financeiro': FinanceiroADM,
  '/meus-repasses': MinhasComissoes,
  '/importar': ImportacaoPagina,
  '/minha-conta': MinhaConta,
  '/assinaturas': AssinaturasPlanos,
  '/indique': IndiqueGanhe,
};

// Tela Configurações: tudo da clínica em ícones, como a tela inicial de um celular ou tablet.
// Tocar num ícone abre a tela dele numa janela grande, com X para voltar.
export default function ConfiguracoesInicio() {
  const { user, hasRole } = useAuthContext();
  const { tem, nivel, abrirBloqueio } = usePlano();
  const [busca, setBusca] = useState('');
  const [aberto, setAberto] = useState(null);
  const Tela = aberto ? TELAS[aberto.path] : null;

  const noBrasil = clinicaNoBrasil(user);
  const veAvaliacoes = clinicaVeAvaliacoes(user);
  const termo = normalizarBusca(busca);
  const apps = APPS_CONFIGURACAO
    .filter((app) => (noBrasil || !app.soBrasil) && (veAvaliacoes || !app.avaliacao))
    .filter((app) => !termo || normalizarBusca(app.nome).includes(termo));

  return (
    <div className="page config-inicio">
      <header className="page-header">
        <div>
          <h2 className="page-title">{tr('Configurações')}</h2>
          <p className="page-subtitle">{tr('Tudo da sua clínica em um só lugar.')}</p>
        </div>
      </header>

      <label className="config-inicio__busca">
        <IconeBusca />
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder={tr('Buscar configuração...')}
          aria-label={tr('Buscar configuração')}
        />
      </label>

      {apps.length === 0 ? (
        <div className="config-inicio__vazio">
          <IconeBusca />
          <p>{tr('Nenhuma configuração com esse nome.')}</p>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setBusca('')}>{tr('Limpar busca')}</button>
        </div>
      ) : (
        <ul className="config-apps">
          {apps.map((app, i) => {
            const icone = (
              <span className={`config-app__icone config-app__icone--${app.cor}`}>
                <Icone>{ICONES[app.icone]}</Icone>
              </span>
            );

            // Sem permissão: o ícone aparece apagado, não abre e diz quem pode abrir.
            if (!app.roles.some((role) => hasRole(role))) {
              const quem = textoRestrito(app.roles, ROTULO_FUNCAO);
              return (
                <li key={app.path} style={{ '--i': i }}>
                  <div className="config-app is-restrito" aria-disabled="true" title={tr('Acesso restrito: {quem}', { quem })}>
                    {icone}
                    <span className="config-app__nome">{app.nome}</span>
                    <span className="config-app__restrito">
                      <Icone><rect width="14" height="10" x="5" y="11" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Icone>
                      {quem}
                    </span>
                  </div>
                </li>
              );
            }

            const travado = !!app.recurso && !tem(app.recurso);
            function aoClicar() {
              if (travado) abrirBloqueio(app.recurso, 'configuracoes', null, app.path);
              else setAberto(app);
            }
            return (
              <li key={app.path} style={{ '--i': i }}>
                <button type="button" className="config-app" onClick={aoClicar} aria-haspopup="dialog">
                  {icone}
                  {travado && <SeloPago plano={planoQueLibera(app.recurso, nivel)} />}
                  <span className="config-app__nome">{app.nome}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {Tela && (
        <Modal title={aberto.nome} wide className="config-janela" onClose={() => setAberto(null)}>
          <div className="config-janela__conteudo">
            <Tela />
          </div>
        </Modal>
      )}
    </div>
  );
}
