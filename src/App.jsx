import User from './modules/user/components/User';
import RegistroClinica from './modules/user/components/RegistroClinica';
import UsuariosClinicaADM from './modules/user/components/UsuariosClinicaADM';
import MinhaConta from './modules/user/components/MinhaConta';
import Home from './pages/Home/Home';
import Landing from './pages/Landing/Landing';
import PacienteADM from './modules/paciente/components/PacienteADM';
import ProfissionalADM from './modules/profissional/components/ProfissionalADM';
import SalaADM from './modules/sala/components/SalaADM';
import EspecialidadeADM from './modules/especialidade/components/EspecialidadeADM';
import ConvenioADM from './modules/convenio/components/ConvenioADM';
import EmpresaADM from './modules/empresa/components/EmpresaADM';
import AvaliacaoNr01ADM from './modules/avaliacao-nr01/components/AvaliacaoNr01ADM';
import AvaliacaoNeuroADM from './modules/avaliacao-neuropsicologica/components/AvaliacaoNeuroADM';
import AvaliacaoNeuroPage from './modules/avaliacao-neuropsicologica/components/AvaliacaoNeuroPage';
import ServicoADM from './modules/servico/components/ServicoADM';
import ReunioesCalendario from './modules/reuniao/components/ReunioesCalendario';
import ImportacaoPagina from './modules/importacao/components/ImportacaoPagina';
import IndiqueGanhe from './modules/indicacao/components/IndiqueGanhe';
import ProgramaAfiliados from './pages/Afiliados/ProgramaAfiliados';
import PainelAfiliado from './modules/afiliado/components/PainelAfiliado';
import AfiliadosADM from './modules/afiliado/components/AfiliadosADM';
import TermosPagina from './pages/Termos/TermosPagina';
import { TERMOS_CLINICA, TERMOS_AFILIADO, PRIVACIDADE, EXCLUSAO_DE_DADOS } from './pages/Termos/termos.dados';
import ProntuarioModalPreview from './modules/prontuario/components/ProntuarioModalPreview';
import ListaEsperaADM from './modules/lista-espera/components/ListaEsperaADM';
import PlanoADM from './modules/plano/components/PlanoADM';
import PainelSuperAdmin from './pages/PainelSuperAdmin/PainelSuperAdmin';
import ClinicasADM from './modules/user/components/ClinicasADM';
import AssinaturaStatus from './modules/assinatura/components/AssinaturaStatus';
import AssinaturaRetorno from './modules/assinatura/components/AssinaturaRetorno';
import AssinaturasPlanos from './modules/assinatura/components/AssinaturasPlanos';
import PacienteCard from './modules/paciente/components/PacienteCard';
import FinanceiroADM from './modules/financeiro/components/FinanceiroADM';
import Configuracao from './modules/configuracao/components/Configuracao';
import ConfiguracoesInicio from './modules/configuracao/components/ConfiguracoesInicio';
import MinhasComissoes from './modules/comissao/components/MinhasComissoes';




import MainLayout from '@/layouts/MainLayout'
import { AuthProvider } from '@/context/AuthContext'
import EsqueciSenha from '@/modules/user/components/EsqueciSenha'
import RedefinirSenha from '@/modules/user/components/RedefinirSenha'
import SalaDeEspera from '@/modules/sala-espera/components/SalaDeEspera'
import PainelTv from '@/modules/painel-tv/components/PainelTv'
import TermosPage from '@/modules/termo/components/TermosPage'
import TermoImpressao from '@/modules/termo/components/TermoImpressao'
import AssinarTermo from '@/modules/termo/components/AssinarTermo'
import AnamnesesPage from '@/modules/anamnese/components/AnamnesesPage'
import ModeloAnamneseEditor from '@/modules/anamnese/components/ModeloAnamneseEditor'
import AnamneseImpressao from '@/modules/anamnese/components/AnamneseImpressao'
import ProntuarioImpressao from '@/modules/prontuario/components/ProntuarioImpressao'
import ProtectedRoute from '@/components/ProtectedRoute'
import WhatsappPage from '@/modules/whatsapp/components/WhatsappPage'
import AgendarPagina from '@/modules/agendar/components/AgendarPagina'
import ReservaPagina from '@/modules/agendar/components/ReservaPagina'
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom'

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<User />} />
          <Route path="/registro" element={<RegistroClinica />} />
          <Route path="/esqueci-senha" element={<EsqueciSenha />} />
          {/* Painel da TV da sala de espera: sem login, a TV se conecta por código. */}
          <Route path="/tv" element={<PainelTv />} />
          <Route path="/assinar/:token" element={<AssinarTermo />} />
          {/* Link de agendamento online da clínica: o paciente marca e paga sem login. */}
          <Route path="/agendar/:slug" element={<AgendarPagina />} />
          <Route path="/agendamento/:codigo" element={<ReservaPagina />} />
          <Route path="/redefinir-senha/:codigo" element={<RedefinirSenha />} />
          <Route path="/afiliados" element={<ProgramaAfiliados />} />
          <Route path="/termos" element={<TermosPagina termos={TERMOS_CLINICA} />} />
          <Route path="/termos-afiliado" element={<TermosPagina termos={TERMOS_AFILIADO} />} />
          <Route path="/privacidade" element={<TermosPagina termos={PRIVACIDADE} />} />
          <Route path="/exclusao-de-dados" element={<TermosPagina termos={EXCLUSAO_DE_DADOS} />} />

          <Route
            path="/afiliado"
            element={
              <ProtectedRoute requiredRoles={['afiliado', 'admin', 'profissional', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <PainelAfiliado />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/afiliados-adm"
            element={
              <ProtectedRoute requiredRoles={['super_admin']}>
                <MainLayout>
                  <AfiliadosADM />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* O antigo Painel Admin virou a tela Configurações (ícones). */}
          <Route path="/dashboard-admin" element={<Navigate to="/configuracoes" replace />} />

          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Home />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/sala-de-espera"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <SalaDeEspera />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/pacientes"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <PacienteADM />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/anamneses"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <AnamnesesPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/anamneses/:id"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <ModeloAnamneseEditor />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/prontuarios/:id/imprimir"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'super_admin']}>
                <ProntuarioImpressao />
              </ProtectedRoute>
            }
          />

          <Route
            path="/anamneses/ficha/:id"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'super_admin']}>
                <AnamneseImpressao tipo="prontuario" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/avaliacoes-neuropsicologicas/:id/anamnese"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'super_admin']}>
                <AnamneseImpressao tipo="neuro" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/termos-consentimento"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <TermosPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/termos-consentimento/:id"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin']}>
                <TermoImpressao />
              </ProtectedRoute>
            }
          />

          <Route
            path="/paciente-card"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <div className="page page--narrow">
                    <PacienteCard />
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profissionais"
            element={
              <ProtectedRoute requiredRoles={['admin', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <div className="page page--narrow">
                    <ProfissionalADM />
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/salas"
            element={
              <ProtectedRoute requiredRoles={['admin', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <div className="page page--narrow">
                    <SalaADM />
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/especialidades"
            element={
              <ProtectedRoute requiredRoles={['admin', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <div className="page page--narrow">
                    <EspecialidadeADM />
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/convenios"
            element={
              <ProtectedRoute requiredRoles={['admin', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <div className="page page--narrow">
                    <ConvenioADM />
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/empresas"
            element={
              <ProtectedRoute requiredRoles={['admin', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <div className="page page--narrow">
                    <EmpresaADM />
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/avaliacoes-neuropsicologicas"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'super_admin']}>
                <MainLayout>
                  <AvaliacaoNeuroADM />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/avaliacoes-neuropsicologicas/:id"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'super_admin']}>
                <MainLayout>
                  <AvaliacaoNeuroPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/avaliacoes-nr01"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'super_admin']}>
                <MainLayout>
                  <AvaliacaoNr01ADM />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/servicos"
            element={
              <ProtectedRoute requiredRoles={['admin', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <div className="page page--narrow">
                    <ServicoADM />
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* A agenda agora fica na Página inicial; o endereço antigo continua funcionando. */}
          <Route path="/agenda" element={<Navigate to="/home" replace />} />

          <Route
            path="/importar"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <ImportacaoPagina />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/reunioes"
            element={
              <ProtectedRoute requiredRoles={['admin', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <ReunioesCalendario />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Prontuário agora fica dentro de Pacientes; o endereço antigo leva para lá. */}
          <Route path="/prontuario" element={<Navigate to="/pacientes" replace />} />

          <Route
            path="/prontuario-modal"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'super_admin']}>
                <MainLayout>
                  <ProntuarioModalPreview />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/whatsapp"
            element={
              <ProtectedRoute requiredRoles={['admin', 'recepcao']}>
                <MainLayout>
                  <WhatsappPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/lista-espera"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <div className="page page--narrow">
                    <ListaEsperaADM />
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/financeiro"
            element={
              <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                <MainLayout>
                  <FinanceiroADM />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/configuracoes"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <ConfiguracoesInicio />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/configuracoes/horarios"
            element={
              <ProtectedRoute requiredRoles={['admin', 'recepcao', 'super_admin']}>
                <MainLayout>
                  <Configuracao />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/meus-repasses"
            element={
              <ProtectedRoute requiredRoles={['profissional', 'super_admin']}>
                <MainLayout>
                  <MinhasComissoes />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/usuarios"
            element={
              <ProtectedRoute requiredRoles={['admin', 'super_admin', 'recepcao']}>
                <MainLayout>
                  <UsuariosClinicaADM />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/minha-conta"
            element={
              <ProtectedRoute requiredRoles={['admin', 'profissional', 'recepcao', 'super_admin', 'afiliado']}>
                <MainLayout>
                  <MinhaConta />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/super-admin"
            element={
              <ProtectedRoute requiredRoles={['super_admin']}>
                <MainLayout>
                  <PainelSuperAdmin />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/clinicas"
            element={
              <ProtectedRoute requiredRoles={['super_admin']}>
                <MainLayout>
                  <ClinicasADM />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/planos"
            element={
              <ProtectedRoute requiredRoles={['super_admin']}>
                <MainLayout>
                  <PlanoADM />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/assinatura/retorno"
            element={
              <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                <MainLayout>
                  <AssinaturaRetorno />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/indique"
            element={
              <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                <MainLayout>
                  <IndiqueGanhe />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/assinaturas"
            element={
              <ProtectedRoute requiredRoles={['super_admin', 'admin', 'recepcao']}>
                <MainLayout>
                  <AssinaturasPlanos />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/assinatura"
            element={
              <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                <MainLayout>
                  <div className="page">
                    <AssinaturaStatus />
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Endereços antigos, de quando o repasse se chamava comissão (favoritos e links salvos). */}
          <Route path="/comissoes" element={<Navigate to="/financeiro" replace />} />
          <Route path="/repasses" element={<Navigate to="/financeiro" replace />} />
          <Route path="/minhas-comissoes" element={<Navigate to="/meus-repasses" replace />} />

          <Route path="/" element={<Landing />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App