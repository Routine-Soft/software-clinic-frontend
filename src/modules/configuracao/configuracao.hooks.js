import { useEffect, useState } from 'react';
import { conectarMercadoPago, desconectarMercadoPago, getHorarios, getLink, salvarHorarios, salvarLink } from './configuracao.api';
import { getAllServicos } from '@/modules/servico/servico.api';
import { getAllProfissionais } from '@/modules/profissional/profissional.api';
import { tr } from '@/i18n';

// Horário guardado para a sessão: a agenda e o agendamento consultam sem buscar de novo a cada tela.
let horariosGuardados = null;

function buscarHorarios() {
  horariosGuardados = horariosGuardados ?? getHorarios().then((r) => r.data).catch(() => {
    horariosGuardados = null;
    return null;
  });
  return horariosGuardados;
}

// Tela de Configurações: carrega e salva, deixando um aviso de sucesso/erro.
export function useConfiguracao() {
  const [config, setConfig] = useState(null);
  const [erro, setErro] = useState(null);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    let ativo = true;
    getHorarios()
      .then(({ data }) => {
        if (ativo) setConfig(data);
      })
      .catch((err) => {
        if (ativo) setErro(err?.message || tr('Não foi possível carregar a configuração.'));
      });
    return () => {
      ativo = false;
    };
  }, []);

  async function salvar(dados) {
    setAviso(null);
    try {
      const response = await salvarHorarios(dados);
      setConfig(response.data);
      horariosGuardados = Promise.resolve(response.data);
      setAviso({ tipo: 'sucesso', texto: response?.message || tr('Salvo.') });
      return true;
    } catch (err) {
      setAviso({ tipo: 'erro', texto: err?.message || tr('Não foi possível salvar. Tente de novo.') });
      return false;
    }
  }

  return { config, loading: !config && !erro, erro, aviso, salvarHorarios: salvar };
}

// Só leitura, para a agenda (dias fechados) e o agendamento (aviso de fora do horário). null até chegar.
export function useHorariosClinica() {
  const [config, setConfig] = useState(null);
  useEffect(() => {
    let ativo = true;
    buscarHorarios().then((dados) => {
      if (ativo) setConfig(dados);
    });
    return () => {
      ativo = false;
    };
  }, []);
  return config;
}

// Link de agendamento online: configuração, serviços e profissionais da clínica (para escolher o que entra no link).
export function useLinkAgendamento() {
  const [estado, setEstado] = useState({ link: null, servicos: [], profissionais: [], erro: null });
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    let ativo = true;
    Promise.all([getLink(), getAllServicos(), getAllProfissionais()])
      .then(([link, servicos, profissionais]) => {
        if (ativo) setEstado({ link: link.data, servicos: servicos.data ?? [], profissionais: profissionais.data ?? [], erro: null });
      })
      .catch((err) => {
        if (ativo) setEstado((atual) => ({ ...atual, erro: err?.message || tr('Não foi possível carregar o link de agendamento.') }));
      });
    return () => {
      ativo = false;
    };
  }, []);

  // Roda a ação, troca o link pelo que voltou e deixa o aviso. Devolve true quando deu certo.
  async function executar(acao) {
    setAviso(null);
    try {
      const response = await acao();
      setEstado((atual) => ({ ...atual, link: response.data }));
      setAviso({ tipo: 'sucesso', texto: response?.message || tr('Salvo.') });
      return true;
    } catch (err) {
      setAviso({ tipo: 'erro', texto: err?.message || tr('Não foi possível salvar. Tente de novo.') });
      return false;
    }
  }

  return {
    ...estado,
    loading: !estado.link && !estado.erro,
    aviso,
    salvar: (dados) => executar(() => salvarLink(dados)),
    conectar: (chaves) => executar(() => conectarMercadoPago(chaves)),
    desconectar: () => executar(() => desconectarMercadoPago()),
  };
}

// Endereço do link de agendamento online quando está ligado (para o botão "Copiar link" da agenda). null se desligado.
export function useSlugDoLinkAtivo(habilitado) {
  const [slug, setSlug] = useState(null);
  useEffect(() => {
    if (!habilitado) return undefined;
    let ativo = true;
    getLink()
      .then(({ data }) => {
        if (ativo) setSlug(data?.ativo && data?.slug ? data.slug : null);
      })
      .catch(() => null);
    return () => {
      ativo = false;
    };
  }, [habilitado]);
  return habilitado ? slug : null;
}
