import { useState } from 'react';
import { autenticar, buscarPorTelefone, cadastrar } from '../utils/storage';

// Telas: 'escolha' (Entrar ou Criar conta) → 'login' | 'registro'
export default function Autenticacao({ onEntrar }) {
  const [modo, setModo] = useState('escolha');

  const irPara = (novoModo) => setModo(novoModo);

  return (
    <section id="seccion-registro" className="tarjeta-contenedor">
      {modo === 'escolha' && <Escolha onEscolher={irPara} />}
      {modo === 'login' && <Login onEntrar={onEntrar} onVoltar={() => irPara('escolha')} onCriar={() => irPara('registro')} />}
      {modo === 'registro' && <Registro onEntrar={onEntrar} onVoltar={() => irPara('escolha')} onLogin={() => irPara('login')} />}
    </section>
  );
}

function Escolha({ onEscolher }) {
  return (
    <div className="contenido-registro">
      <h2>Bem-vindo ao Sapōto</h2>
      <p>Como você quer continuar?</p>
      <div className="opcoes-auth">
        <button className="btn-primario" onClick={() => onEscolher('login')}>
          Entrar
        </button>
        <button className="btn-secundario" onClick={() => onEscolher('registro')}>
          Criar conta
        </button>
      </div>
    </div>
  );
}

function Login({ onEntrar, onVoltar, onCriar }) {
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  const enviar = (e) => {
    e.preventDefault();
    const user = autenticar(telefone.trim(), senha.trim());
    if (!user) {
      setErro('Telefone ou senha incorretos.');
      return;
    }
    onEntrar(user);
  };

  return (
    <div className="contenido-registro">
      <button type="button" className="link-voltar" onClick={onVoltar}>← Voltar</button>
      <h2>Entrar</h2>
      <p>Use o telefone e a senha da sua conta.</p>

      <form onSubmit={enviar}>
        <div className="grupo-input">
          <label htmlFor="login-telefone">Número de telefone:</label>
          <input id="login-telefone" type="tel" placeholder="Ex: (51) 99999-9999" required
            autoComplete="tel" value={telefone}
            onChange={(e) => { setTelefone(e.target.value); setErro(''); }} />
        </div>
        <div className="grupo-input">
          <label htmlFor="login-senha">Senha:</label>
          <input id="login-senha" type="password" placeholder="Sua senha" required
            autoComplete="current-password" value={senha}
            onChange={(e) => { setSenha(e.target.value); setErro(''); }} />
        </div>
        {erro && <p className="erro-form" role="alert">{erro}</p>}
        <button type="submit" className="btn-primario">Entrar</button>
      </form>

      <p className="troca-modo">
        Ainda não tem conta?{' '}
        <button type="button" className="link-voltar" onClick={onCriar}>Criar conta</button>
      </p>
    </div>
  );
}

function Registro({ onEntrar, onVoltar, onLogin }) {
  const [form, setForm] = useState({ nome: '', telefone: '', senha: '' });
  const [codigoGerado, setCodigoGerado] = useState(null);
  const [codigoDigitado, setCodigoDigitado] = useState('');
  const [erro, setErro] = useState('');
  const [telefoneJaExiste, setTelefoneJaExiste] = useState(false);

  const atualizar = (campo) => (e) => {
    setForm({ ...form, [campo]: e.target.value });
    setErro('');
    setTelefoneJaExiste(false);
    // Mudou os dados depois de pedir o código: o código antigo deixa de valer
    if (campo === 'telefone') setCodigoGerado(null);
  };

  const solicitarCodigo = (e) => {
    e.preventDefault();
    if (buscarPorTelefone(form.telefone)) {
      setErro('Este telefone já tem uma conta.');
      setTelefoneJaExiste(true);
      return;
    }
    const codigo = Math.floor(1000 + Math.random() * 9000).toString();
    setCodigoGerado(codigo);
    setCodigoDigitado('');
    alert(`📲 [SMS Sapōto] Seu código de confirmação de identidade é: ${codigo}`);
  };

  const confirmar = () => {
    if (codigoDigitado.trim() !== codigoGerado) {
      alert('❌ Código incorreto! Verifique o número enviado e tente novamente.');
      return;
    }
    const user = cadastrar({
      nome: form.nome.trim(),
      telefone: form.telefone.trim(),
      senha: form.senha.trim(),
    });
    if (!user) {
      setErro('Este telefone já tem uma conta.');
      setTelefoneJaExiste(true);
      setCodigoGerado(null);
      return;
    }
    onEntrar(user);
  };

  return (
    <div className="contenido-registro">
      <button type="button" className="link-voltar" onClick={onVoltar}>← Voltar</button>
      <h2>Criar conta</h2>
      <p>Preencha seus dados para criar sua conta.</p>

      <form onSubmit={solicitarCodigo}>
        <div className="grupo-input">
          <label htmlFor="reg-nome">Nome completo:</label>
          <input id="reg-nome" type="text" placeholder="Ex: Maria Silva" required
            autoComplete="name" value={form.nome} onChange={atualizar('nome')} />
        </div>
        <div className="grupo-input">
          <label htmlFor="reg-telefone">Número de telefone:</label>
          <input id="reg-telefone" type="tel" placeholder="Ex: (51) 99999-9999" required
            autoComplete="tel" value={form.telefone} onChange={atualizar('telefone')} />
        </div>
        <div className="grupo-input">
          <label htmlFor="reg-senha">Criar uma senha:</label>
          <input id="reg-senha" type="password" placeholder="Sua senha secreta" required
            autoComplete="new-password" value={form.senha} onChange={atualizar('senha')} />
        </div>
        {erro && (
          <p className="erro-form" role="alert">
            {erro}{' '}
            {telefoneJaExiste && (
              <button type="button" className="link-voltar" onClick={onLogin}>Entrar</button>
            )}
          </p>
        )}
        <button type="submit" className="btn-primario">Receber código de confirmação</button>
      </form>

      {codigoGerado && (
        <div className="paso-verificacion">
          <p>Enviamos um código para <strong>{form.telefone}</strong></p>
          <div className="grupo-input">
            <label htmlFor="input-codigo-sms">Digite o código de 4 dígitos:</label>
            <input id="input-codigo-sms" className="input-codigo" type="text" maxLength={4}
              inputMode="numeric" placeholder="0000" value={codigoDigitado}
              onChange={(e) => setCodigoDigitado(e.target.value)} />
          </div>
          <button type="button" className="btn-primario" onClick={confirmar}>
            Confirmar e Entrar
          </button>
        </div>
      )}

      <p className="troca-modo">
        Já tem conta?{' '}
        <button type="button" className="link-voltar" onClick={onLogin}>Entrar</button>
      </p>
    </div>
  );
}
