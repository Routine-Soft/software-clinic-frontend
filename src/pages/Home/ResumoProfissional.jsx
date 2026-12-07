import { useState } from 'react'
import { useMinhasComissoes } from '@/modules/comissao/comissao.hooks'
import FiltroPeriodo from '@/components/FiltroPeriodo/FiltroPeriodo'
import { ROTULO_PERIODO } from '@/components/FiltroPeriodo/periodos'
import { formatarPreco } from '@/modules/servico/servico.utils'
import { tr } from '@/i18n'

// Painel do profissional, numa faixa só e bem pequena: atendimentos no período escolhido, o repasse que a
// clínica deve a ele e o que ele deve devolver (quando recebeu dos pacientes mais do que o próprio repasse).
export default function ResumoProfissional() {
    const [periodo, setPeriodo] = useState('mensal')
    const { dados, loading } = useMinhasComissoes(periodo)
    if (!loading && dados && !dados.vinculado) return null

    // Saldo do que está pendente: positivo = a clínica paga; negativo = ele devolve.
    const saldo = Number(dados?.aReceber?.total ?? 0)
    const valor = (texto) => (loading ? <span className="skeleton skeleton--line home-mini__skeleton" /> : <strong>{texto}</strong>)

    return (
        <section className="home-mini" aria-label={tr('Seus números')}>
            <div className="home-mini__item">
                <span>{tr('Atendimentos {periodo}', { periodo: ROTULO_PERIODO[periodo] })}</span>
                {valor(dados?.noPeriodo?.atendimentos ?? 0)}
            </div>
            <div className="home-mini__item" data-tom="success">
                <span>{tr('A receber')}</span>
                {valor(formatarPreco(Math.max(saldo, 0)))}
            </div>
            <div className="home-mini__item" data-tom="danger" title={saldo < 0 ? tr('Você recebeu dos pacientes mais do que o seu repasse ({quantidade} atendimentos)', { quantidade: dados?.aReceber?.quantidade ?? 0 }) : undefined}>
                <span>{tr('A devolver para a clínica')}</span>
                {valor(formatarPreco(Math.max(-saldo, 0)))}
            </div>
            <FiltroPeriodo className="home-mini__filtro" valor={periodo} onChange={setPeriodo} rotulo={tr('Período dos atendimentos')} />
        </section>
    )
}
