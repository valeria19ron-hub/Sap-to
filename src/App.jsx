import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Autenticacao from './components/Autenticacao.jsx';
import Chat from './components/Chat.jsx';
import Recompensas from './components/Recompensas.jsx';
import Perfil from './components/Perfil.jsx';
import ModalReglas from './components/ModalReglas.jsx';
import {
  ajustarInfracoes, ajustarPontos, getDemo, getFoto, getInfracoes, getPontos,
  getSessao, getTemaOscuro, limparChatsSeNovoDia, limparSessao, salvarFoto, salvarPontos,
  salvarUsuario, setDemo as salvarDemo, setTemaOscuro, zerarInfracoes,
} from './utils/storage';

export default function App() {
  const [user, setUser] = useState(() => getSessao());
  const [aba, setAba] = useState('chat');
  const [oscuro, setOscuro] = useState(() => getTemaOscuro());
  const [reglasAbertas, setReglasAbertas] = useState(false);
  const [pontos, setPontos] = useState(() => (user ? getPontos(user.telefone) : 0));
  const [foto, setFoto] = useState(() => (user ? getFoto(user.telefone) : null));
  const [infracoes, setInfracoes] = useState(() => (user ? getInfracoes(user.telefone) : 0));
  const [demo, setDemo] = useState(() => getDemo());
  const [tick, setTick] = useState(0); // incrementa quando os chats são limpos

  // Tema escuro persistente
  useEffect(() => {
    document.body.classList.toggle('dark-mode', oscuro);
    setTemaOscuro(oscuro);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', oscuro ? '#5b21b6' : '#7c3aed');
  }, [oscuro]);

  // Marca o body quando há sessão (a barra de abas inferior no celular precisa de espaço)
  useEffect(() => {
    document.body.classList.toggle('logado', !!user);
  }, [user]);

  // Limpeza diária dos chats (checa ao abrir e a cada minuto)
  useEffect(() => {
    const checar = () => limparChatsSeNovoDia() && setTick((t) => t + 1);
    checar();
    const id = setInterval(checar, 60000);
    return () => clearInterval(id);
  }, []);

  // Permissão de notificações
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Carrega pontos/foto ao trocar de usuário
  useEffect(() => {
    if (!user) return;
    setPontos(getPontos(user.telefone));
    setFoto(getFoto(user.telefone));
    setInfracoes(getInfracoes(user.telefone));
  }, [user?.telefone]);

  // Sincroniza pontos entre abas
  useEffect(() => {
    const onStorage = (e) => {
      if (!user) return;
      if (e.key === 'puntos_' + user.telefone) setPontos(getPontos(user.telefone));
      if (e.key === 'infracoes_' + user.telefone) setInfracoes(getInfracoes(user.telefone));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [user]);

  const entrar = (usuario) => {
    setUser(usuario);
    setAba('chat');
  };

  const sair = () => {
    limparSessao();
    setUser(null);
  };

  const atualizarUser = (novo) => {
    salvarUsuario(novo);
    setUser(novo);
  };

  // Ajusta pontos/infrações de qualquer usuário (autor de um relato votado, por exemplo)
  const ajustarConta = (tel, { pontos: dPontos = 0, infracao = 0 }) => {
    const novosPontos = dPontos ? ajustarPontos(tel, dPontos) : null;
    const novasInfracoes = infracao ? ajustarInfracoes(tel, infracao) : null;
    if (user && tel === user.telefone) {
      if (novosPontos !== null) setPontos(novosPontos);
      if (novasInfracoes !== null) setInfracoes(novasInfracoes);
    }
  };

  const alternarDemo = (ativo) => {
    salvarDemo(ativo);
    setDemo(ativo);
  };

  const limparInfracoes = () => {
    zerarInfracoes(user.telefone);
    setInfracoes(0);
  };

  const resgatar = (custo, nome) => {
    const atuais = getPontos(user.telefone);
    if (atuais < custo) {
      alert(`⚠️ Pontos insuficientes! Você precisa de ${custo} pontos.`);
      return;
    }
    const restantes = atuais - custo;
    salvarPontos(user.telefone, restantes);
    setPontos(restantes);
    const cupom = 'SAP-' + Math.floor(10000 + Math.random() * 90000);
    alert(`🎉 Resgate confirmado!\nPrêmio: ${nome}\nCódigo do Cupom: ${cupom}\nSaldo restante: ${restantes} pts`);
  };

  const trocarFoto = (dataUrl) => {
    salvarFoto(user.telefone, dataUrl);
    setFoto(dataUrl);
  };

  return (
    <>
      <Header
        logado={!!user}
        aba={aba}
        onAba={setAba}
        onSair={sair}
        onReglas={() => setReglasAbertas(true)}
        oscuro={oscuro}
        onTema={() => setOscuro((o) => !o)}
      />

      <main>
        {!user && <Autenticacao onEntrar={entrar} />}

        {user && (
          <>
            {/* O chat fica montado (apenas oculto) para manter sala, rascunho e GPS ao trocar de aba */}
            <Chat
              visivel={aba === 'chat'}
              user={user}
              onAtualizarUser={atualizarUser}
              pontos={pontos}
              onAjustarConta={ajustarConta}
              onIrParaPremios={() => setAba('recompensas')}
              tick={tick}
              fotoUsuario={foto}
              demo={demo}
              infracoes={infracoes}
            />
            {aba === 'recompensas' && <Recompensas pontos={pontos} onResgatar={resgatar} />}
            {aba === 'perfil' && (
              <Perfil
                user={user}
                pontos={pontos}
                foto={foto}
                onTrocarFoto={trocarFoto}
                demo={demo}
                onDemo={alternarDemo}
                infracoes={infracoes}
                onZerarInfracoes={limparInfracoes}
              />
            )}
          </>
        )}
      </main>

      <ModalReglas aberto={reglasAbertas} onFechar={() => setReglasAbertas(false)} />

      <footer>
        <p>© 2026 Sapōto. Todos os direitos reservados.</p>
      </footer>
    </>
  );
}
