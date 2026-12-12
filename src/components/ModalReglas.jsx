const REGRAS = [
  ['1. Cerca geográfica (Geofencing):', 'O aplicativo só permite enviar relatos reais se o GPS do telefone comprovar que você está próximo à rota ou parada.'],
  ['2. Confirmação Comunitária (Voto Único):', 'Cada passageiro pode votar apenas uma vez em "Sim" ou "Não" por relato, e não pode votar no próprio relato. Não é possível marcar ambas as opções.'],
  ['3. Pontos por Relatos:', 'Enviar um relato não rende pontos. Quando 3 pessoas marcam "Sim", o relato é confirmado e o autor ganha 10 pontos (uma única vez por relato).'],
  ['4. Penalizações por Mentiras:', 'Se 3 pessoas marcarem "Não", o relato falso é apagado, o autor perde 15 pontos e recebe 1 infração. Com 3 infrações, a conta fica suspensa para novos relatos.'],
  ['5. Apagar relatos:', 'Você pode apagar seus próprios relatos. Se o relato já tinha sido confirmado, os 10 pontos ganhos são devolvidos.'],
  ['6. Limpeza Diária (00:00h):', 'Todas as mensagens dos chats são apagadas automaticamente à meia-noite (00:00h) para manter as informações atualizadas.'],
];

export default function ModalReglas({ aberto, onFechar }) {
  if (!aberto) return null;
  return (
    <div className="modal-overlay" onClick={onFechar}>
      <div className="tarjeta-contenedor modal-contenido panel-reglas" onClick={(e) => e.stopPropagation()}>
        <div className="cabecera-modal">
          <h3>ⓘ REGRAS DO SISTEMA</h3>
          <button className="btn-cerrar-modal" onClick={onFechar}>✖</button>
        </div>
        {REGRAS.map(([titulo, texto]) => (
          <div className="regla-item" key={titulo}>
            <h5>{titulo}</h5>
            <p>{texto}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
