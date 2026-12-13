import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthContext } from '@/hooks/useAuthContext'
import AgendaCalendario from '@/modules/agenda/components/AgendaCalendario'
import '@/modules/agenda/agenda.css'
import './Home.css'
import ResumoProfissional from './ResumoProfissional'

// Página inicial = a agenda (calendário). Quem atende (profissional, ou a dona ou o super admin que também atendem) vê, acima dela, os números dele.
export function Home() {
    const { user, hasRole } = useAuthContext()
    const [, setVersao] = useState(0)

    const daClinica = hasRole('admin') || hasRole('profissional') || hasRole('recepcao')

    // Quem não é da clínica (afiliado) não tem agenda: vai para o painel dele.
    if (!daClinica) return <Navigate to="/afiliado" replace />

    return (
        <div className="page home agenda-page">
            <AgendaCalendario
                enxuto
                onMudou={() => setVersao((v) => v + 1)}
                resumo={['profissional', 'admin', 'super_admin'].includes(user?.role) ? <ResumoProfissional /> : null}
            />
        </div>
    )
}

export default Home
