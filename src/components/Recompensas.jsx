const PREMIOS = [
  { icone: '☕', nome: 'Café no Terminal', desc: 'Vale café expresso + pão de queijo.', custo: 30 },
  { icone: '🍔', nome: 'Lanche Completo', desc: 'Combo hambúrguer + refrigerante.', custo: 50 },
  { icone: '🚌', nome: 'Crédito Passagem', desc: 'Recarga de R$ 10,00 no cartão transporte.', custo: 120 },
  { icone: '🥤', nome: 'Liquidificador Portátil', desc: 'Ideal para vitaminas e sucos rápidos.', custo: 500 },
  { icone: '🍞', nome: 'Forno Elétrico', desc: 'Forno elétrico compacto de bancada.', custo: 1200 },
];

const META = 500;

export default function Recompensas({ pontos, onResgatar }) {
  const porcentagem = Math.min(100, Math.round((pontos / META) * 100));

  return (
    <section className="tarjeta-contenedor" style={{ maxWidth: 850 }}>
      <div className="cabecera-recompensas">
        <div>
          <h2>🎁 Loja de Recompensas</h2>
          <p>Troque seus pontos de colaboração por prêmios reais.</p>
        </div>
        <div className="tarjeta-saldo-puntos">
          <span>Seu Saldo</span>
          <strong>{pontos} pts</strong>
        </div>
      </div>

      <div className="meta-progreso">
        <div className="meta-texto">
          <span>Progresso para Eletrodomésticos ({META} pts)</span>
          <span>{porcentagem}%</span>
        </div>
        <div className="barra-progreso-contenedor">
          <div className="barra-progreso-nivel barra-meta" style={{ width: porcentagem + '%' }} />
        </div>
      </div>

      <div className="grid-premios">
        {PREMIOS.map((p) => (
          <div className="card-premio" key={p.nome}>
            <div className="icono-premio">{p.icone}</div>
            <h4>{p.nome}</h4>
            <p>{p.desc}</p>
            <button className="btn-canjear" onClick={() => onResgatar(p.custo, p.nome)}>
              Resgatar ({p.custo} pts)
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
