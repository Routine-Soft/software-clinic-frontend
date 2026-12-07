import { tr } from '@/i18n';

// Escolha do serviço de uma avaliação: aparece o serviço padrão do sistema daquele tipo de avaliação.
export default function CampoServicoDoModulo({ id, modulo, servicos, value, onChange }) {
  const doModulo = servicos.filter((servico) => servico.modulo === modulo);

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{tr('Serviço (opcional)')}</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} disabled={doModulo.length === 0}>
        <option value="">{doModulo.length === 0 ? tr('Nenhum serviço deste tipo') : tr('Sem serviço vinculado')}</option>
        {doModulo.map((servico) => (
          <option key={servico._id} value={servico._id}>{servico.nome}</option>
        ))}
      </select>
      <p className="field__hint">{tr('O preço e o repasse se ajustam em Serviços.')}</p>
    </div>
  );
}
