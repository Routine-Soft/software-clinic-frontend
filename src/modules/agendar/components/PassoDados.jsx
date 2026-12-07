import { tr } from '@/i18n';
import { cpfValido, emailValido, hojeEmBrasilia, mascararCpf, mascararTelefone, nomeCompleto, soNumeros } from '../agendar.utils';

// Passo 3: os dados para a ficha do paciente na clínica (o CPF e o e-mail também vão para o pagamento).
export default function PassoDados({ dados, onDados }) {
  const mudar = (campo, valor) => onDados((atual) => ({ ...atual, [campo]: valor }));
  const aviso = (cheio, valido, texto) => (cheio && !valido ? <span className="field__hint agendar-erro">{texto}</span> : null);

  return (
    <section className="agendar-caixa" aria-labelledby="dados-titulo">
      <h2 id="dados-titulo" className="agendar-caixa__titulo">{tr('Seus dados')}</h2>
      <div className="agendar-campos">
        <label className="field">
          <span className="field__label">{tr('Nome completo')}</span>
          <input className="input" value={dados.nome} onChange={(e) => mudar('nome', e.target.value)} placeholder={tr('Nome e sobrenome')} autoComplete="name" />
          {aviso(dados.nome.trim().length >= 3, nomeCompleto(dados.nome), tr('Escreva o nome e o sobrenome.'))}
        </label>
        <label className="field">
          <span className="field__label">{tr('WhatsApp')}</span>
          <input className="input" type="tel" inputMode="tel" value={dados.telefone} onChange={(e) => mudar('telefone', mascararTelefone(e.target.value))} placeholder="(11) 98765-4321" autoComplete="tel-national" />
        </label>
        <label className="field">
          <span className="field__label">CPF</span>
          <input className="input" inputMode="numeric" value={dados.cpf} onChange={(e) => mudar('cpf', mascararCpf(e.target.value))} placeholder="000.000.000-00" autoComplete="off" />
          {aviso(soNumeros(dados.cpf).length === 11, cpfValido(dados.cpf), tr('Confira o CPF: os números não batem.'))}
        </label>
        <label className="field">
          <span className="field__label">{tr('E-mail')}</span>
          <input className="input" type="email" inputMode="email" value={dados.email} onChange={(e) => mudar('email', e.target.value)} placeholder={tr('voce@email.com')} autoComplete="email" />
          {aviso(dados.email.includes('@') && dados.email.includes('.'), emailValido(dados.email), tr('Confira o e-mail.'))}
        </label>
        <label className="field">
          <span className="field__label">{tr('Data de nascimento')}</span>
          <input className="input" type="date" value={dados.dataNascimento} max={hojeEmBrasilia()} min="1900-01-01" onChange={(e) => mudar('dataNascimento', e.target.value)} autoComplete="bday" />
        </label>
        <label className="agendar-check">
          <input type="checkbox" checked={dados.aceitaWhatsapp} onChange={(e) => mudar('aceitaWhatsapp', e.target.checked)} />
          <span>{tr('Quero receber o lembrete da consulta no WhatsApp')}</span>
        </label>
        <p className="agendar-dica">{tr('Seus dados ficam só com a clínica, para a sua ficha e o pagamento.')}</p>
      </div>
    </section>
  );
}
