import { LIMIAR_DEMO, MAX_INFRACOES } from '../utils/regras';

export default function Perfil({
  user, pontos, foto, onTrocarFoto, demo, onDemo, infracoes, onZerarInfracoes,
}) {
  const favoritas = user.favoritas?.length
    ? user.favoritas.map((r) => 'Linha ' + r).join(', ')
    : 'Nenhuma';

  const aoEscolherArquivo = (e) => {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = (ev) => onTrocarFoto(ev.target.result);
    leitor.readAsDataURL(arquivo);
    e.target.value = '';
  };

  const larguraBarra = Math.min(100, (infracoes / MAX_INFRACOES) * 100);

  return (
    <section className="tarjeta-contenedor" style={{ maxWidth: 600 }}>
      <h2>Meu Perfil</h2>
      <div className="contenedor-foto-perfil">
        <img
          src={foto || '/logo.jpg'}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/logo.jpg';
          }}
          alt="Foto de perfil"
          className="foto-perfil-cuadrada"
        />
        <label htmlFor="subir-foto-perfil" className="btn-cambiar-foto">📷 Alterar Foto</label>
        <input id="subir-foto-perfil" type="file" accept="image/*" style={{ display: 'none' }}
          onChange={aoEscolherArquivo} />
      </div>

      <div className="info-perfil">
        <p><strong>Nome Completo:</strong> <span>{user.nome}</span></p>
        <p><strong>Telefone:</strong> <span>{user.telefone}</span></p>
        <p><strong>ID do Usuário:</strong> <span>{user.id}</span></p>
        <p><strong>Pontuação:</strong> <span>{pontos}</span> pontos</p>
        <p><strong>Rotas Favoritas:</strong> <span>{favoritas}</span></p>
      </div>

      <div className="caixa-demo">
        <label className="linha-demo">
          <input type="checkbox" checked={demo} onChange={(e) => onDemo(e.target.checked)} />
          <span><strong>🧪 Ativar demonstração</strong></span>
        </label>
        <p className="subtexto-denuncias">
          Com a demonstração ativa, {LIMIAR_DEMO} voto basta para confirmar ou derrubar um relato, e você
          pode votar nos seus próprios relatos. Ideal para testar o sistema sozinho.
        </p>
      </div>

      <div className="seccion-denuncias">
        <h4>Histórico de Denúncias Contra Você</h4>
        <div className="barra-progreso-contenedor">
          <div className="barra-progreso-nivel" style={{ width: larguraBarra + '%' }} />
        </div>
        <p className="subtexto-denuncias">
          {infracoes} / {MAX_INFRACOES} infrações graves antes da suspensão automática.
          {infracoes >= MAX_INFRACOES && ' Sua conta está suspensa para novos relatos.'}
        </p>
        {demo && infracoes > 0 && (
          <button className="btn-cambiar-foto" onClick={onZerarInfracoes}>
            Zerar infrações (demonstração)
          </button>
        )}
      </div>
    </section>
  );
}
