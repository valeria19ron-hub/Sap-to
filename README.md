# Sapōto (React + Vite)

## Requisitos
- Node.js 18 ou superior

## Como rodar
```bash
npm install
npm run dev        # abre em http://localhost:5173
```

Outros comandos:
- `npm start`    → igual ao dev, mas acessível na rede local (útil para testar no celular)
- `npm run build`   → gera a versão de produção em `dist/`
- `npm run preview` → serve a pasta `dist/` localmente

## Estrutura
```
public/          logo.jpg e demais imagens
src/
  App.jsx        estado global (sessão, aba, tema, pontos, foto)
  components/    Header, Registro, Chat, Gps, Recompensas, Perfil, ModalReglas
  utils/storage.js   acesso ao localStorage (mesmas chaves do protótipo)
  ajustes.css    estilos do protótipo
```
Observação: o GPS só funciona em `localhost` ou HTTPS. Pelo IP da rede (http), o navegador bloqueia.

## Testar no celular
1. Rode `npm start` e abra no celular o endereço "Network" que aparece no terminal (celular e PC na mesma rede Wi-Fi).
2. O GPS e as notificações exigem HTTPS; em `http://IP:5173` o navegador do celular os bloqueia. Para testar essas partes, use um túnel HTTPS (ex.: `npx localtunnel --port 5173`) ou publique o build.
3. No Chrome do PC, o modo "dispositivo móvel" (F12 → Ctrl+Shift+M) já mostra o layout do celular.
