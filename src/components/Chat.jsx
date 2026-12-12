import { useEffect, useRef, useState } from 'react';
import Gps from './Gps.jsx';
import { CHAT_PREFIX, getFoto, getMensagens, salvarMensagens } from '../utils/storage';
import {
  LIMIAR_DEMO, LIMIAR_NORMAL, MAX_INFRACOES, PENALIDADE_REMOCAO, RECOMPENSA_VALIDACAO,
} from '../utils/regras';

const LINHAS = Array.from({ length: 10 }, (_, i) => String(4000 + i));

export default function Chat({
  visivel, user, onAtualizarUser, pontos, onAjustarConta, onIrParaPremios,
  tick, fotoUsuario, demo, infracoes,
}) {
  const [rota, setRota] = useState('general');
  const [mensagens, setMensagens] = useState(() => getMensagens('general'));
  const [texto, setTexto] = useState('');
  const caixaRef = useRef(null);

  const rotaRef = useRef(rota);
  const userRef = useRef(user);
  rotaRef.current = rota;
  userRef.current = user;

  const limiar = demo ? LIMIAR_DEMO : LIMIAR_NORMAL;
  const suspenso = infracoes >= MAX_INFRACOES;

  useEffect(() => {
    setMensagens(getMensagens(rota));
  }, [rota, tick]);

  useEffect(() => {
    const onStorage = (e) => {
      if (!e.key || !e.key.startsWith(CHAT_PREFIX)) return;
      const rotaMsg = e.key.slice(CHAT_PREFIX.length);
      if (rotaMsg === rotaRef.current) setMensagens(getMensagens(rotaMsg));

      const favs = userRef.current?.favoritas || [];
      if (
        e.newValue !== null &&
        favs.includes(rotaMsg) &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        new Notification(`Sapōto - Linha ${rotaMsg}`, {
          body: `Novo relato de ônibus na sua rota favorita (${rotaMsg})!`,
          icon: '/logo.jpg',
        });
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (caixaRef.current) caixaRef.current.scrollTop = caixaRef.current.scrollHeight;
  }, [mensagens, rota, visivel]);

  const tituloSala = rota === 'general' ? '🌐 Chat Geral (Todas as rotas)' : `Linha ${rota}`;
  const ehFavorita = rota !== 'general' && (user.favoritas || []).includes(rota);

  const enviar = () => {
    const t = texto.trim();
    if (!t) return;
    if (suspenso) {
      alert('🚫 Sua conta está suspensa para novos relatos por excesso de infrações.');
      return;
    }
    const hora = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const novas = [
      ...getMensagens(rota),
      {
        id: Date.now(),
        autorNome: user.nome,
        autorTel: user.telefone,
        texto: t,
        hora,
        votosSim: [],
        votosNao: [],
        validado: false,
      },
    ];
    salvarMensagens(rota, novas);
    setMensagens(novas);
    setTexto('');
  };

  const apagar = (idMensagem) => {
    const lista = getMensagens(rota);
    const msg = lista.find((m) => m.id === idMensagem);
    if (!msg || msg.autorTel !== user.telefone) return;
    if (!window.confirm('Apagar este relato?')) return;

    const restantes = lista.filter((m) => m.id !== idMensagem);
    salvarMensagens(rota, restantes);
    setMensagens(restantes);
    // Se o relato já tinha rendido pontos, o prêmio é desfeito (evita lucrar com relato apagado)
    if (msg.validado) onAjustarConta(user.telefone, { pontos: -RECOMPENSA_VALIDACAO });
  };

  const votar = (idMensagem, tipo) => {
    const lista = getMensagens(rota);
    const idx = lista.findIndex((m) => m.id === idMensagem);
    if (idx === -1) return;

    const msg = { ...lista[idx] };
    const tel = user.telefone;

    if (msg.autorTel === tel && !demo) {
      alert('Você não pode votar no seu próprio relato. (Ative o modo demonstração no perfil para testar.)');
      return;
    }

    const estavaSim = msg.votosSim.includes(tel);
    const estavaNao = msg.votosNao.includes(tel);
    msg.votosSim = msg.votosSim.filter((t) => t !== tel);
    msg.votosNao = msg.votosNao.filter((t) => t !== tel);
    if (tipo === 'sim' && !estavaSim) msg.votosSim.push(tel);
    else if (tipo === 'nao' && !estavaNao) msg.votosNao.push(tel);

    if (msg.votosNao.length >= limiar) {
      // Relato derrubado pela comunidade
      const restantes = lista.filter((m) => m.id !== idMensagem);
      salvarMensagens(rota, restantes);
      setMensagens(restantes);
      onAjustarConta(msg.autorTel, { pontos: -PENALIDADE_REMOCAO, infracao: 1 });
      alert(`🚫 Relato falso removido pela comunidade! O autor perdeu ${PENALIDADE_REMOCAO} pontos.`);
      return;
    }

    if (msg.votosSim.length >= limiar && !msg.validado) {
      // Primeira vez que o relato é confirmado: o autor ganha (só uma vez por relato)
      msg.validado = true;
      onAjustarConta(msg.autorTel, { pontos: RECOMPENSA_VALIDACAO });
    }

    lista[idx] = msg;
    salvarMensagens(rota, lista);
    setMensagens(lista);
  };

  const alternarFavorita = () => {
    if (rota === 'general') return;
    const favs = user.favoritas || [];
    let novas;
    if (favs.includes(rota)) {
      novas = favs.filter((r) => r !== rota);
    } else {
      novas = [...favs, rota];
      if ('Notification' in window && Notification.permission !== 'granted') {
        Notification.requestPermission();
      }
      alert(`🔔 Notificações ativadas para a Linha ${rota}!`);
    }
    onAtualizarUser({ ...user, favoritas: novas });
  };

  return (
    <section className="dashboard-grid" style={{ display: visivel ? 'grid' : 'none' }}>
      <div className="tarjeta-contenedor panel-chat">
        <div className="barra-rutas">
          <div className="selector-grupo">
            <label htmlFor="select-ruta">🚌 Rota:</label>
            <select id="select-ruta" value={rota} onChange={(e) => setRota(e.target.value)}>
              <option value="general">🌐 Chat Geral (Todas as rotas)</option>
              {LINHAS.map((l) => (
                <option key={l} value={l}>Linha {l}</option>
              ))}
            </select>
          </div>
          {rota !== 'general' && (
            <button
              className={'btn-favorito' + (ehFavorita ? ' activa' : '')}
              onClick={alternarFavorita}
            >
              {ehFavorita ? '★ Favorita' : '☆ Favoritar'}
            </button>
          )}
        </div>

        <div className="info-sala-actual">
          <span>{tituloSala}</span>
          {demo ? (
            <small className="selo-demo">🧪 Demonstração: 1 voto decide</small>
          ) : (
            <small>Auto-limpeza às 00:00h</small>
          )}
        </div>

        <div className="caja-mensajes" ref={caixaRef}>
          <div className="mensaje sistema">
            <p>
              <strong>Sistema:</strong> Sala ativa ({rota === 'general' ? 'Geral' : 'Linha ' + rota}).
              Relate com responsabilidade: relatos confirmados rendem pontos, relatos falsos tiram.
            </p>
          </div>

          {mensagens.map((msg) => {
            const ehMeu = msg.autorTel === user.telefone;
            const foto = (ehMeu ? fotoUsuario : getFoto(msg.autorTel)) || '/logo.jpg';
            const votouSim = msg.votosSim.includes(user.telefone);
            const votouNao = msg.votosNao.includes(user.telefone);
            return (
              <div className="mensaje usuario" key={msg.id}>
                <div className="cabecera-mensaje">
                  <img
                    src={foto}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/logo.jpg';
                    }}
                    alt={msg.autorNome}
                    className="foto-chat-circular"
                  />
                  <strong>{msg.autorNome}</strong>
                  <span className="hora-mensagem">({msg.hora})</span>
                  {msg.validado && <span className="selo-validado">✅ Confirmado</span>}
                  {ehMeu && (
                    <button className="btn-apagar" onClick={() => apagar(msg.id)} title="Apagar meu relato">
                      🗑️ Apagar
                    </button>
                  )}
                </div>
                <p>{msg.texto}</p>
                <div className="verificacion-comunidad">
                  <span>Isso é verdade?</span>
                  <button
                    className={'btn-voto sim' + (votouSim ? ' votado' : '')}
                    onClick={() => votar(msg.id, 'sim')}
                  >
                    Sim ({msg.votosSim.length})
                  </button>
                  <button
                    className={'btn-voto nao' + (votouNao ? ' votado' : '')}
                    onClick={() => votar(msg.id, 'nao')}
                  >
                    Não ({msg.votosNao.length})
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="barra-envio">
          <input
            type="text"
            placeholder={suspenso ? 'Conta suspensa para novos relatos' : 'Relate onde o ônibus está...'}
            value={texto}
            disabled={suspenso}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && enviar()}
          />
          <button className="btn-enviar" onClick={enviar} disabled={suspenso}>Enviar</button>
          <div className="indicador-puntos-rapido" onClick={onIrParaPremios}>
            🏆 <span>{pontos}</span>
          </div>
        </div>
      </div>

      <Gps />
    </section>
  );
}
