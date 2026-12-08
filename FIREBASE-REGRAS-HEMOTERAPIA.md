# Pedido de transfusão: configuração no Firebase

O módulo **Solicitação de transfusão** grava cada pedido na coleção **`hemo`** do Firestore,
separada dos dados da UTI (`parts`, `arquivo`, `config`). O login da hemoterapia lê só essa coleção.
Para ativar o módulo, faça os 3 passos abaixo no console do Firebase (projeto `controle-uti-8a9b6`).

## 1. Criar o login da hemoterapia

Em **Authentication → Users → Add user**:

- E-mail: `hemoterapia@uti.local` (na tela de login do site, basta digitar `hemoterapia`)
- Senha: escolha uma e entregue ao serviço de hemoterapia.

**Não** inclua este login na lista de acesso (`config/acesso`) da UTI. Ele fica de fora de propósito:
assim as regras que já existem continuam bloqueando o acesso dele a todos os outros dados.

## 2. Conferir as regras atuais

Em **Firestore Database → Regras**, confira se as regras de `parts`, `arquivo` e `config` liberam
**só quem está na lista de acesso** e não qualquer usuário logado (por exemplo, `if request.auth != null`).
Se alguma delas libera qualquer usuário logado, acrescente `&& !ehHemo()` nela. Sem isso, a
hemoterapia conseguiria ler os dados da UTI.

## 3. Acrescentar a regra da coleção `hemo`

Dentro de `match /databases/{database}/documents { ... }`, acrescente o bloco abaixo **sem apagar
nada do que já existe**. Em `ehEquipe()`, use a **mesma condição** que hoje libera a coleção `parts`
para a equipe da UTI. O exemplo considera uma lista de e-mails no campo `lista` de `config/acesso`:
ajuste para o nome real do campo.

```
    function ehHemo() {
      return request.auth != null && request.auth.token.email == 'hemoterapia@uti.local';
    }
    function ehEquipe() {
      // MESMA condição usada hoje em /parts (exemplo):
      return request.auth != null
        && request.auth.token.email in get(/databases/$(database)/documents/config/acesso).data.lista;
    }

    match /hemo/{id} {
      allow read: if ehEquipe() || ehHemo();
      allow create, delete: if ehEquipe();
      // a UTI altera tudo; a hemoterapia só o andamento e a mensagem
      allow update: if ehEquipe()
        || (ehHemo() && request.resource.data.diff(resource.data).affectedKeys()
              .hasOnly(['st', 'stEm', 'stPor', 'obs', 'hist']));
    }
```

Clique em **Publicar**.

## Como funciona

- O médico ou residente faz o pedido em **Menu → Solicitação de transfusão** ou no botão **Pedir transfusão**
  do leito, no passômetro médico. Ao enviar, a hemoterapia recebe o pedido na hora e a UTI imprime a
  ficha, a guia do plano e, quando há gatilho, o relatório médico, para assinatura.
- A hemoterapia vê a ficha, o cadastro do paciente, a lista de problemas, a guia e o relatório, e marca o
  andamento: Recebido → Em preparo → Liberado (ou Cancelado, com motivo). Também pode mandar uma mensagem.
  Um pedido novo toca um aviso sonoro, que se repete a cada minuto até alguém clicar em "Recebido".
- Cada mudança feita pela hemoterapia aparece como aviso no canto da tela dos médicos e da enfermagem,
  até alguém clicar em "Ciente".
- Na alta (Limpar leito), o pedido sai da lista e vai para o **Histórico**, onde continua guardado.
