# Pedido de transfusão: configuração no Firebase (planejamento)

> Rascunho para aprovação. Nada disto foi aplicado no Firebase nem no site.

O módulo **Solicitação de transfusão** grava cada pedido na coleção **`hemo`** do Firestore,
separada dos dados da UTI (`parts`, `arquivo`, `config`). O login da hemoterapia lê só essa coleção.
O documento `hemo/_config` guarda as logos que saem na ficha impressa.

## 1. Criar o login da hemoterapia

Em **Authentication → Users → Add user**:

- E-mail: `hemoterapia@uti.local` (na tela de login do site, basta digitar `hemoterapia`)
- Senha: escolha uma e entregue ao serviço de hemoterapia.

**Não** inclua este login na lista de acesso (`config/acesso`) da UTI. Ele fica de fora de propósito:
assim as regras que já existem continuam bloqueando o acesso dele a todos os outros dados.

## 2. Lista de coordenadores

Em `config/acesso`, crie o campo **`coordenadores`** (tipo *array*) com o e-mail de login de cada coordenador,
por exemplo `ava.martins@uti.local` e `wandervan.azevedo@uti.local`.
Só quem está nessa lista consegue trocar ou remover a logo do serviço de hemoterapia.
No site, o botão "Configurações" aparece para quem tem perfil de coordenador; a lista do Firebase deve
ter as mesmas pessoas.

## 3. Conferir as regras atuais

Em **Firestore Database → Regras**, confira se as regras de `parts`, `arquivo` e `config` liberam
**só quem está na lista de acesso** e não qualquer usuário logado (por exemplo, `if request.auth != null`).
Se alguma delas libera qualquer usuário logado, acrescente `&& !ehHemo()` nela. Sem isso, a
hemoterapia conseguiria ler os dados da UTI.

## 4. Acrescentar as regras da coleção `hemo`

Dentro de `match /databases/{database}/documents { ... }`, acrescente o bloco abaixo **sem apagar
nada do que já existe**. Em `ehEquipe()`, use a **mesma condição** que hoje libera a coleção `parts`
para a equipe da UTI. O exemplo considera uma lista de e-mails no campo `lista` de `config/acesso`:
ajuste para o nome real do campo.

```
    function acesso() {
      return get(/databases/$(database)/documents/config/acesso).data;
    }
    function ehHemo() {
      return request.auth != null && request.auth.token.email == 'hemoterapia@uti.local';
    }
    function ehEquipe() {
      // MESMA condição usada hoje em /parts (exemplo):
      return request.auth != null && request.auth.token.email in acesso().lista;
    }
    function ehCoord() {
      return ehEquipe() && request.auth.token.email in acesso().get('coordenadores', []);
    }

    // logos da ficha impressa
    match /hemo/_config {
      allow read: if ehEquipe() || ehHemo();
      // logo do serviço: só coordenadores; a logo do sistema (logoSis) é copiada por qualquer pessoa da equipe
      allow create, update: if ehCoord()
        || (ehEquipe() && request.resource.data.diff(resource == null ? {} : resource.data).affectedKeys().hasOnly(['logoSis']));
      allow delete: if false;
    }

    // pedidos de transfusão
    match /hemo/{id} {
      allow read: if id != '_config' && (ehEquipe() || ehHemo());
      // a UTI cria, altera e apaga (o pedido é apagado na alta do paciente)
      allow create, delete: if id != '_config' && ehEquipe();
      // a hemoterapia só muda o andamento e manda mensagem
      allow update: if id != '_config' && (ehEquipe()
        || (ehHemo() && request.resource.data.diff(resource.data).affectedKeys()
              .hasOnly(['st', 'stEm', 'stPor', 'obs', 'hist'])));
    }
```

Clique em **Publicar**.

## Como funciona

- O médico ou residente faz o pedido em **Menu → Solicitação de transfusão** ou no botão **Pedir transfusão**
  do leito, no passômetro médico. Ao enviar, a hemoterapia recebe o pedido na hora e a UTI imprime a
  ficha, a guia do plano e, quando há gatilho, o relatório médico, para assinatura.
- A hemoterapia vê a ficha, o cadastro do paciente, a lista de problemas, a guia e o relatório, e marca o
  andamento: Recebido → Em preparo → Liberado (ou Cancelado, com motivo). Também pode mandar mensagem.
- A UTI registra o **Transfundido** (técnico, nº das bolsas, início e término, reação transfusional).
- **Alertas da hemoterapia:** pedido novo toca um som e repete a cada 5 min (extrema urgência: a cada 1 min,
  com faixa vermelha) até clicarem em "Recebido". Reação transfusional e cancelamento pela UTI também geram aviso.
- **Avisos da UTI (médicos e enfermagem):** cada mudança feita pela hemoterapia, e o aviso de pedido sem
  "Recebido" após 15 min (extrema urgência: 5 min), pedindo para ligar para o serviço. O aviso pode ser
  minimizado e reabre sozinho quando chega outro.
- **Alta:** no "Limpar leito", o pedido é apagado do sistema. A via impressa e assinada é o registro definitivo.
