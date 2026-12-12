# Remote kill switch para o eConsular Monitor

## Resposta curta

Sim, dá para bloquear este app Electron remotamente. O desenho recomendado é:

- **GitHub** guarda o código e aciona o deploy.
- **Vercel** hospeda a API/controlador que informa se o app está liberado ou bloqueado.
- **Um armazenamento persistente** ligado ao Vercel guarda o estado atual. Uma Function do Vercel não deve depender de uma variável em memória, pois pode reiniciar ou executar em instâncias diferentes.
- **O app desktop** consulta a API por HTTPS, valida a resposta assinada e aplica a decisão no servidor local e na interface.

O WebSocket que já existe neste projeto continua sendo a comunicação local entre a interface React e o servidor Node/Electron. Ele não é, sozinho, o controlador remoto.

## O que significa “bloquear o app”

Com o comportamento escolhido para este projeto, o programa ainda abre, mas apresenta uma tela/aviso como **“Aplicativo bloqueado pelo administrador”**. Enquanto a política remota disser `blocked: true`:

1. A interface desabilita o formulário e mostra o aviso.
2. O servidor local rejeita qualquer ação `START`.
3. Se houver monitoramento ativo, o servidor chama `MonitorService.stop()` e tenta fechar o navegador automatizado.
4. A ação local `STOP` continua permitida para que o usuário sempre consiga parar o trabalho em andamento.
5. O bloqueio só é removido após receber e validar uma política assinada que diga `blocked: false`.

Isso não desinstala nem termina o processo do Electron. Também não é uma proteção inviolável contra alguém que controla o próprio computador: uma pessoa com acesso à máquina pode alterar o programa, apagar dados locais ou bloquear a conexão. É um controle operacional remoto para instalações que você administra.

## Arquitetura proposta

```text
Você (administrador)
       |
       | login protegido + ação bloquear/liberar
       v
Painel/rota administrativa no Vercel
       |
       | grava estado + auditoria
       v
Armazenamento persistente conectado ao Vercel
       ^
       | HTTPS: política assinada, consultada periodicamente
       |
App Electron
  ├─ servidor Node local: valida política e protege START
  ├─ React: mostra estado e bloqueia os controles
  └─ WebSocket local: React <-> servidor Node
```

### GitHub ou Vercel: para que serve cada um?

O **GitHub é o lugar do código**: API, painel administrativo, testes e histórico de mudanças. A integração GitHub → Vercel pode publicar automaticamente o controlador quando houver um deploy aprovado.

O **Vercel é o lugar do controle em tempo real**: o app consulta uma rota HTTPS, por exemplo `https://controle.seudominio.com/api/v1/policy`, e recebe o estado atual. A rota administrativa grava a mudança no armazenamento persistente.

Não recomendo usar um arquivo `kill-switch.json` no GitHub como mecanismo principal. Alterar um arquivo exige commit/deploy, pode haver cache ou atraso, o repositório pode ficar público por engano e o commit não é uma boa autenticação para uma ação administrativa imediata. GitHub Actions pode ser uma forma de acionar uma rota protegida, mas a rota e o armazenamento no Vercel continuam sendo o controlador.

## O que criar

Uma possível organização no repositório:

```text
api/
  v1/
    policy.js             # política pública, assinada, para os apps
  admin/
    policy.js             # alterar/consultar estado; exige autenticação
lib/
  policy-store.js         # acesso ao armazenamento persistente
  policy-signing.js       # assinatura da política
server/
  remote-policy.js        # consulta, valida, guarda e acompanha a política
  remote-policy.test.js   # testes de bloqueio, assinatura e modo offline
```

Os nomes são uma sugestão; a API do Vercel pode ficar em um projeto/pasta separado se você preferir não misturá-la com o app.

### Controlador/API

O controlador precisa:

- Ter uma rota somente de leitura para os clientes consultarem a política.
- Ter uma rota administrativa para bloquear/liberar, protegida por autenticação forte (idealmente login de administrador com MFA).
- Salvar `blocked`, uma mensagem, a versão e quem/quando alterou o estado em um armazenamento persistente.
- Gravar um registro de auditoria para cada mudança.
- Assinar digitalmente a resposta da política.
- Recusar métodos HTTP e formatos inesperados; validar que `blocked` é realmente booleano.

Para produção, use um armazenamento persistente integrado ao projeto Vercel (por exemplo, uma base Redis/KV oferecida ou conectada pelo Vercel). Não guarde o estado em uma variável global de Function e não use o histórico de commits como banco de dados.

Exemplo ilustrativo de rota Vercel para publicar a política assinada:

```js
// api/v1/policy.js — esboço; getPolicy e a chave vêm da configuração do servidor.
import { createPrivateKey, sign } from "node:crypto";
import { getPolicy } from "../../lib/policy-store.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }

  const current = await getPolicy();
  const payload = {
    scope: "global",
    blocked: current.blocked,
    message: current.blocked ? current.message : "",
    version: current.version,
    issuedAt: new Date().toISOString(),
  };

  // Assina os bytes exatos do payload codificado; o app verifica antes de usar.
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const privateKey = createPrivateKey(
    process.env.POLICY_SIGNING_PRIVATE_KEY.replace(/\\n/g, "\n"),
  );
  const signature = sign(
    null,
    Buffer.from(encodedPayload),
    privateKey,
  ).toString("base64url");

  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({ payload: encodedPayload, signature });
}
```

Esse trecho mostra o formato e a assinatura; não é a API completa. `getPolicy()` deve ler o banco/KV persistente, e a rota administrativa deve autenticar o administrador, validar a alteração e registrar auditoria antes de responder sucesso. Não coloque a chave privada no GitHub, no app desktop ou em variáveis `VITE_*`.

Exemplo do conteúdo lógico devolvido depois de validar a assinatura:

```json
{
  "scope": "global",
  "blocked": true,
  "message": "Pausa administrativa.",
  "version": 42,
  "issuedAt": "2026-12-11T20:00:00.000Z"
}
```

`scope: "global"` significa que o controle afeta todas as instalações que consultam esse controlador. Se no futuro precisar bloquear uma instalação específica, será necessário criar cadastro/autenticação de dispositivo e decidir como proteger essa identidade; um ID aleatório por si só não é segredo nem prova de identidade.

### Por que assinar a política?

HTTPS protege a conexão, mas a assinatura também permite ao app verificar que a política veio do controlador autorizado e não foi alterada. Gere um par de chaves Ed25519:

- **Chave privada:** somente no ambiente de produção do Vercel, como variável secreta `POLICY_SIGNING_PRIVATE_KEY`.
- **Chave pública:** embutida no código do servidor local do app; ela só serve para verificar assinaturas.

O app verifica a assinatura usando a chave pública antes de interpretar ou salvar a política. Se a assinatura for inválida, a resposta não é confiável: registre erro e não a trate como uma liberação. Separe a autenticação de administrador da chave de assinatura; são credenciais diferentes e devem ser rotacionáveis.

### App desktop: cliente de política

Crie um módulo Node, por exemplo `server/remote-policy.js`, que:

1. Consulte a rota HTTPS do Vercel na inicialização e periodicamente (por exemplo, a cada 60 segundos, com timeout).
2. Verifique a resposta HTTP, a assinatura Ed25519 e os campos/versão antes de aceitar o payload.
3. Guarde em disco a última política válida e o horário da última consulta bem-sucedida.
4. Em caso de bloqueio válido, notifique o servidor WebSocket local; ele para o monitor e impede novos `START`.
5. Em caso de erro de rede, use a política válida em cache por no máximo 24 horas, contadas desde a última consulta válida.
6. Se nunca conseguiu uma política válida ou se o cache permitido expirou, mantenha o app bloqueado com uma mensagem como **“Não foi possível validar o controle remoto; conecte à internet para continuar”**.

Uma resposta inválida, HTTP 500 ou falha de rede **não** deve ser interpretada como `blocked: false`. Se a última política válida era bloqueada, permaneça bloqueado até receber uma liberação válida. Se a última política válida permitia uso, o app pode continuar por até 24 horas offline; depois disso, bloqueia até conseguir validar novamente.

Pseudocódigo da verificação no Node:

```js
const response = await fetch(POLICY_URL, { signal: AbortSignal.timeout(5000) });
if (!response.ok) throw new Error(`Controle remoto respondeu HTTP ${response.status}`);

const envelope = await response.json();
const valid = verify(
  null,
  Buffer.from(envelope.payload),
  PUBLIC_KEY,
  Buffer.from(envelope.signature, "base64url"),
);
if (!valid) throw new Error("Assinatura da política remota inválida");

const policy = JSON.parse(
  Buffer.from(envelope.payload, "base64url").toString("utf8"),
);
if (typeof policy.blocked !== "boolean" || policy.scope !== "global") {
  throw new Error("Formato da política remota inválido");
}
// Persistir policy e horário local da consulta válida; só então aplicá-la.
```

No código real, importe `verify` de `node:crypto`, use a chave pública configurada no módulo e valide também versão, datas, tamanho da resposta e formato da mensagem. Trate erros de consulta separadamente da decisão: reporte o problema e aplique a regra de cache offline; nunca transforme uma exceção em liberação.

## Onde isso se conecta ao projeto atual

- **[electron-main.js](./electron-main.js):** inicia o servidor local no Electron. Pode iniciar o serviço de política e manter o resultado disponível ao servidor/interface.
- **[server.js](./server.js):** também inicia o servidor fora da janela Electron. Se esse modo continuar suportado, ele precisa inicializar e aplicar a mesma política, não apenas o executável desktop.
- **[server/websocket.js](./server/websocket.js):** é o ponto obrigatório de enforcement no servidor. Antes de aceitar `START`, confira a política; quando chegar um bloqueio remoto, chame `stop()` na instância ativa. Mantenha `STOP` permitido mesmo bloqueado.
- **[src/hooks/useSocket.js](./src/hooks/useSocket.js):** recebe e encaminha o estado do servidor local à interface. O WebSocket aqui é local; evite colocar credenciais administrativas nele.
- **[src/App.jsx](./src/App.jsx) e [src/components/ConfigForm.jsx](./src/components/ConfigForm.jsx):** exibem o aviso, desabilitam o formulário e impedem a interface de oferecer ações bloqueadas.
- **[server/monitor.js](./server/monitor.js):** `MonitorService.stop()` já interrompe o loop e fecha o Chromium. O bloqueio deve chamar essa função e considerar ações de automação que já estejam em andamento.

Não basta esconder/desabilitar o botão no React: qualquer cliente pode tentar enviar `{ "action": "START" }` diretamente ao WebSocket local. A regra precisa ser verificada no lado Node antes de criar/iniciar `MonitorService`. Também não basta fazer a checagem apenas no Electron se `server.js` continuar sendo um ponto de execução suportado.

## Passo a passo para construir e publicar

1. **Defina o alcance:** comece com uma política global para todas as instalações. Defina quem pode administrar e qual mensagem aparece ao bloquear.
2. **Crie o projeto Vercel conectado ao GitHub:** mantenha as rotas do controlador no repositório e deixe o deploy publicar a API. Proteja a branch principal e limite quem pode fazer merge.
3. **Configure armazenamento persistente:** use um serviço Redis/KV/banco conectado ao Vercel. Crie um registro inicial com `blocked: false` e uma versão. Não dependa de memória da Function.
4. **Implemente a rota administrativa:** permita somente administradores autenticados alterar `blocked` e `message`; valide a entrada e grave uma trilha de auditoria. Para uso individual, uma chamada autenticada feita pelo terminal do administrador pode ser a primeira interface; depois pode haver um painel web privado.
5. **Implemente a rota de política:** leia o estado persistido, monte um payload pequeno e assine-o. Configure cache HTTP como `no-store` para não entregar estado antigo por cache intermediário.
6. **Gere e configure as chaves:** mantenha a privada no ambiente secreto do Vercel; adicione somente a pública ao módulo Node do app. Nunca inclua a chave administrativa ou privada no bundle React, no instalador, no Git ou em variável `VITE_*` — valores `VITE_*` são incorporados ao frontend.
7. **Implemente `server/remote-policy.js`:** consulta periódica, validação da assinatura, cache local, regra de 24 horas e eventos de mudança de estado. No Electron, prefira guardar o cache em uma pasta de dados do usuário, não dentro da pasta de instalação.
8. **Aplique no servidor e na interface:** bloqueie `START` no `server/websocket.js`, pare a instância ativa em caso de bloqueio válido e envie o estado para a interface. Mostre o aviso e desabilite os controles em React. Deixe `STOP` disponível.
9. **Teste antes de distribuir:** teste bloqueio enquanto o monitor está rodando, liberação, resposta inválida/não assinada, estado inicial sem conexão, queda de internet antes/depois das 24 horas, reinício com cache, falha do armazenamento e tentativa de mandar `START` manualmente pelo WebSocket local.
10. **Publique e opere:** faça deploy pelo GitHub → Vercel, teste a rota em produção, distribua uma nova versão do app com a chave pública e monitore auditoria/erros. Para bloquear, use a rota/painel administrativo; para liberar, envie outra mudança autenticada e assinada. Não é necessário recompilar o app a cada bloqueio.

## Segurança e limites que não devem ser ignorados

- A chave privada de assinatura e credenciais administrativas ficam somente no servidor/controlador; o desktop contém apenas a chave pública de verificação.
- Não coloque token secreto num app desktop distribuído: qualquer usuário pode inspecionar os arquivos. Um segredo compartilhado no cliente não autentica uma instalação.
- Use HTTPS, autenticação administrativa forte, MFA, proteção contra abuso e auditoria com usuário, data, estado anterior e novo estado.
- Aceite apenas uma política assinada e com formato/versão esperados. Não aceite comandos de shell, código JavaScript remoto, URLs de execução ou ações arbitrárias. A política deve conter somente dados, como bloqueado/liberado e uma mensagem limitada.
- O período de 24 horas é uma tolerância para uma falha de internet, não uma garantia inviolável: quem controla a máquina pode alterar relógio, arquivos ou o próprio programa. Se o computador estiver desligado, nenhum comando remoto chega até ele reconectar.
- Ao bloquear durante uma navegação/ação de agendamento, o app pode parar o Chromium e impedir novas etapas, mas uma requisição já enviada ao site não pode ser desfeita. O bloqueio remoto não deve ser descrito como cancelamento garantido de uma ação que já começou.
- Se a chave privada for comprometida, rotacione-a e distribua a nova chave pública por uma atualização confiável do app. Planeje a rotação antes de distribuir muitas instalações.

## Recomendação final

Para este projeto, eu usaria **GitHub + Vercel + armazenamento persistente + política Ed25519 assinada**. GitHub versiona o controlador; Vercel fornece a API e a administração; o app consulta por HTTPS e continua usando o WebSocket local apenas para controlar a interface e o processo de monitoramento. Essa divisão permite bloquear/liberar sem novo instalador e evita confiar em um arquivo de Git como sinal remoto.
