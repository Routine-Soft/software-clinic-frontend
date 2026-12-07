// Traduções para o espanhol dos textos do sistema: { 'texto em português': 'texto en español' }.
import geral from './geral';
import clinica from './clinica';
import negocio from './negocio';
import avaliacoes from './avaliacoes';
import extras from './extras';
import termos from './termos';
import acompanhamento from './acompanhamento';
import anamnese from './anamnese';
import jornada from './jornada';
import freemium from './freemium';
import whatsapp from './whatsapp';
import importacao from './importacao';
import financeiro from './financeiro';
import configuracao from './configuracao';
import agendar from './agendar';

export default { ...agendar, ...configuracao, ...financeiro, ...importacao, ...geral, ...clinica, ...negocio, ...avaliacoes, ...extras, ...termos, ...acompanhamento, ...anamnese, ...jornada, ...freemium, ...whatsapp };
