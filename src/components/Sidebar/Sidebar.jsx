import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuthContext } from '@/hooks/useAuthContext'
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle'
import IdiomaToggle from '@/components/IdiomaToggle/IdiomaToggle'
import { Icone, IconeX } from '@/components/CrudCard/icones'
import { ROTULO_FUNCAO } from '@/modules/user/user.constants'
import { iniciais } from '@/utils/nome'
import Marca from './Marca'
import BotaoInstalar from './BotaoInstalar'
import { ICONES } from './menuIcones'
import { useConfirmacoes } from '@/modules/agenda/confirmacoes.context'
import './Sidebar.css'
import { tr } from '@/i18n';

const TODOS = ['super_admin', 'admin', 'profissional', 'recepcao']

// papelExato: só o próprio papel, sem o super admin.
// Cadastros, WhatsApp, financeiro, conta etc. ficam como ícones na tela Configurações; o menu tem só o dia a dia.
const GRUPOS = [
    {
        id: 'atendimento',
        titulo: tr('Atendimento'),
        itens: [
            { label: tr('Página inicial'), path: '/home', icone: 'inicio', roles: TODOS },
            { label: tr('Sala de espera'), path: '/sala-de-espera', icone: 'tv', roles: ['admin', 'profissional', 'recepcao'] },
        ],
    },
    {
        id: 'gestao',
        titulo: tr('Gestão'),
        itens: [
            { label: tr('Configurações'), path: '/configuracoes', icone: 'configuracoes', roles: ['admin', 'profissional', 'recepcao'] },
        ],
    },
    {
        id: 'super',
        titulo: tr('Super Admin'),
        itens: [
            { label: tr('Painel Super Admin'), path: '/super-admin', icone: 'painel', roles: ['super_admin'] },
            { label: tr('Clínicas'), path: '/clinicas', icone: 'empresas', roles: ['super_admin'] },
            { label: tr('Planos'), path: '/planos', icone: 'planos', roles: ['super_admin'] },
            { label: tr('Afiliados'), path: '/afiliados-adm', icone: 'indicacao', roles: ['super_admin'] },
        ],
    },
    {
        id: 'afiliado',
        titulo: tr('Afiliado'),
        itens: [
            // soAfiliado: aparece para quem ativou o programa, seja qual for o papel (recepção, profissional...).
            { label: tr('Painel do afiliado'), path: '/afiliado', icone: 'receita', roles: [], soAfiliado: true },
        ],
    },
    {
        // A conta da clínica (e a do super admin) fica nos ícones de Configurações; o afiliado não tem essa tela.
        id: 'conta',
        titulo: tr('Conta'),
        itens: [
            { label: tr('Minha conta'), path: '/minha-conta', icone: 'usuarios', roles: ['afiliado'], papelExato: true },
        ],
    },
]

// Grupos abertos/fechados que a pessoa escolheu, guardados neste aparelho. Sem escolha, vale o fechadoPadrao do grupo.
const CHAVE_GRUPOS = 'menuGrupos'

function lerGrupos() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_GRUPOS)) ?? {}
    } catch {
        return {}
    }
}

export function Sidebar({ aberto = false, onFechar }) {
    const [escolhas, setEscolhas] = useState(lerGrupos)
    const grupoAberto = (grupo) => escolhas[grupo.id] ?? !grupo.fechadoPadrao

    function alternarGrupo(grupo) {
        setEscolhas((atual) => {
            const novo = { ...atual, [grupo.id]: !(atual[grupo.id] ?? !grupo.fechadoPadrao) }
            localStorage.setItem(CHAVE_GRUPOS, JSON.stringify(novo))
            return novo
        })
    }

    const { user, hasRole, logout } = useAuthContext()
    const { pendentes, podeResolver } = useConfirmacoes()

    async function handleLogout() {
        await logout()
    }

    const podeVer = (item) => {
        if (item.soAfiliado) return !!user?.afiliadoDesde
        // papelExato: só quem tem esse papel (o super admin passa em todo hasRole, por isso a checagem direta).
        if (item.papelExato) return item.roles.includes(user?.role)
        return item.roles.some((role) => hasRole(role))
    }
    const grupos = GRUPOS
        .map((grupo) => ({ ...grupo, itens: grupo.itens.filter(podeVer) }))
        .filter((grupo) => grupo.itens.length > 0)

    return (
        <aside id="menu-principal" className={`sidebar${aberto ? ' is-aberto' : ''}`} aria-label={tr('Menu principal')}>
            <div className="sidebar__topo">
                <Link to="/home" className="marca-link" aria-label={tr('Ir para o início')} onClick={onFechar}>
                    <Marca empresa={user?.nomeEmpresa} />
                </Link>
                <button type="button" className="icon-btn sidebar__fechar" aria-label={tr('Fechar menu')} onClick={onFechar}>
                    <IconeX />
                </button>
            </div>

            <nav className="sidebar__nav">
                {grupos.map((grupo) => {
                    const abertoGrupo = grupoAberto(grupo)
                    return (
                    <div className={`sidebar__grupo${abertoGrupo ? '' : ' is-fechado'}`} key={grupo.id}>
                        <button
                            type="button"
                            className="sidebar__titulo"
                            aria-expanded={abertoGrupo}
                            aria-controls={`menu-grupo-${grupo.id}`}
                            title={abertoGrupo ? tr('Esconder tudo') : tr('Mostrar tudo')}
                            onClick={() => alternarGrupo(grupo)}
                        >
                            <span>{grupo.titulo}</span>
                            <svg className="sidebar__seta" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                        </button>
                        <ul id={`menu-grupo-${grupo.id}`} hidden={!abertoGrupo}>
                            {grupo.itens.map((item) => (
                                <li key={item.path}>
                                    <NavLink to={item.path} className="sidebar__link" onClick={onFechar}>
                                        <Icone>{ICONES[item.icone]}</Icone>
                                        <span>{item.label}</span>
                                        {item.path === '/home' && podeResolver && pendentes.length > 0 && (
                                            <span className="sidebar__alerta" aria-label={tr('{total} atendimentos sem confirmar', { total: pendentes.length })}>{pendentes.length}</span>
                                        )}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                    )
                })}
            </nav>

            <div className="sidebar__rodape">
                <BotaoInstalar />

                <div className="sidebar__usuario">
                    <span className="sidebar__avatar" aria-hidden="true">{iniciais(user?.nomeCompleto)}</span>
                    <span className="sidebar__usuario-dados">
                        <strong>{user?.nomeCompleto}</strong>
                        <span>{ROTULO_FUNCAO[user?.role] ?? user?.role}</span>
                    </span>
                </div>

                <div className="sidebar__idioma">
                    <IdiomaToggle />
                </div>

                <div className="sidebar__acoes">
                    <ThemeToggle />
                    <button type="button" className="btn btn--ghost btn--sm sidebar__sair" onClick={handleLogout}>
                        <Icone>{ICONES.sair}</Icone>
                        {tr('Sair')}
                    </button>
                </div>
            </div>
        </aside>
    )
}

export default Sidebar
