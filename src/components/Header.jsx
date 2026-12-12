export default function Header({ logado, aba, onAba, onSair, onReglas, oscuro, onTema }) {
  const abas = [
    ['chat', '💬', 'Chat'],
    ['recompensas', '🎁', 'Prêmios'],
    ['perfil', '👤', 'Perfil'],
  ];

  return (
    <header>
      <div className="header-izquierdo">
        <img
          src="/logo.jpg"
          onError={(e) => (e.currentTarget.style.display = 'none')}
          alt="Logo"
          className="logo-esquina"
        />
        <span className="titulo-app">Sapōto</span>
      </div>

      {logado && (
        <nav className="barra-pestanas" aria-label="Navegação principal">
          {abas.map(([id, icone, rotulo]) => (
            <button
              key={id}
              className={'pestana' + (aba === id ? ' activa' : '')}
              aria-current={aba === id ? 'page' : undefined}
              onClick={() => onAba(id)}
            >
              <span className="aba-icone">{icone}</span>
              <span className="aba-rotulo">{rotulo}</span>
            </button>
          ))}
          <button className="pestana btn-sair" onClick={onSair}>
            <span className="aba-icone">🚪</span>
            <span className="aba-rotulo">Sair</span>
          </button>
        </nav>
      )}

      <div className="header-derecho">
        <button className="btn-toggle" onClick={onReglas} title="Regras do Sistema" aria-label="Regras do sistema">
          ⓘ
        </button>
        <button className="btn-toggle" onClick={onTema} title="Alternar tema" aria-label="Alternar tema">
          {oscuro ? '🕶️' : '💤'}
        </button>
      </div>
    </header>
  );
}
