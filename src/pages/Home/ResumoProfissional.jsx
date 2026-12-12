import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMinhasComissoes } from '@/modules/comissao/comissao.hooks'
import FiltroPeriodo from '@/components/FiltroPeriodo/FiltroPeriodo'
import { ROTULO_PERIODO } from '@/components/FiltroPeriodo/periodos'
import { formatarPreco } from '@/modules/servico/servico.utils'
import { tr } from '@/i18n'

// Números do profissional acima da agenda, como no app de motorista: quanto já ganhou no período,
// quanto a clínica ainda vai pagar e quanto ele deve devolver (recebeu dos pacientes mais que o próprio repasse).
// Some para quem não tem login ligado a um profissional ou não tem repasses no plano.
export default function ResumoProfissional() {
    const [periodo, setPeriodo] = useState('mensal')
    const { dados, loading, error } = useMinhasComissoes(periodo)
    if (error || (!loading && dados && !dados.vinculado)) return null

    // Saldo do que está pendente: positivo = a clínica paga; negativo = ele devolve.
    const saldo = Number(dados?.aReceber?.total ?? 0)
    const atendimentos = dados?.noPeriodo?.atendimentos ?? 0
    const valor = (texto) => (loading ? <span className="skeleton skeleton--line home-mini__skeleton" /> : <strong>{texto}</strong>)

    return (
        <section className="home-mini" aria-label={tr('Seus números')}>
            <Link to="/meus-repasses" className="home-mini__ganhos" aria-label={tr('Ver meus repasses')}>
                <span>{tr('Ganhos {periodo}', { periodo: ROTULO_PERIODO[periodo] })}</span>
                {valor(formatarPreco(dados?.noPeriodo?.comissao ?? 0))}
                <small>{loading ? '' : tr('{total} atendimentos', { total: atendimentos })}</small>
            </Link>
            <div className="home-mini__item" data-tom="success">
                <span>{tr('A receber')}</span>
                {valor(formatarPreco(Math.max(saldo, 0)))}
            </div>
            <div className="home-mini__item" data-tom={saldo < 0 ? 'danger' : 'neutro'} title={saldo < 0 ? tr('Você recebeu dos pacientes mais do que o seu repasse ({quantidade} atendimentos)', { quantidade: dados?.aReceber?.quantidade ?? 0 }) : undefined}>
                <span>{tr('A devolver para a clínica')}</span>
                {valor(formatarPreco(Math.max(-saldo, 0)))}
            </div>
            <FiltroPeriodo className="home-mini__filtro" valor={periodo} onChange={setPeriodo} rotulo={tr('Período dos atendimentos')} />
        </section>
    )
}
