# Card de alvos de sinais vitais — plano aprovado (executar na madrugada)

Mockups de referência: `opcao-B-rolagem-minimizado.png` (barra) e `opcao-B-card-na-gaveta.png` (card aberto).
Alvos e fontes: exatamente como em `alvos.js` (revisados pela equipe).

## Card de alvos
1. **Barra "Alvos" sempre fixa** no topo da coluna direita da evolução médica, recolhida por padrão.
   - Âmbar "N fora" · verde "no alvo" · cinza "escolher" (sem perfil). Sem piscar nem animação.
   - Só computador (some em celular/tablet), só evolução médica, nunca na impressão/relatório/boletim.
   - Cabe na coluna lateral (~260 px): o editor continua centralizado como hoje.
2. **Clique na barra → o card abre na gaveta da direita** (mesmo padrão de Labs/Imagem). Com a gaveta aberta a barra some.
3. **Botão "Alvos" na barra de atalhos** com contador de itens fora do alvo (acesso quando falta largura).
4. **Conteúdo do card**
   - Perfis: Sepse, Neurocrítico (subtipos: TCE grave, AVC isquêmico, AVCi pós-trombólise, AVC hemorrágico, HSA), Choque hemorrágico, Pós-PCR, IC/congesto, Paciente geral.
   - Sugestão automática pela lista de problemas: Sepse/Choque séptico → Sepse; TCE/AVC/HSA/Encefalopatia/Crise convulsiva → Neuro;
     Choque hemorrágico → Hemorrágico; Pós-parada → Pós-PCR; Insuficiência cardíaca/Edema agudo de pulmão → IC.
   - Os 6 perfis sempre clicáveis, mesmo sem sugestão.
   - Vários perfis: vale o alvo mais restritivo, conflito destacado.
   - Comparação com o registrado nas últimas 24h (PAM, PAS, FC, FR, SatO2, Tmáx, HGT, diurese mL/kg/h); "outros alvos" só como referência; fontes no rodapé.
5. Grava apenas o perfil escolhido do paciente. Nada muda nos registros, relatório ou boletim.

## Retirar itens obstétricos/ginecológicos das listas
- Problemas: Pré-eclâmpsia grave, Eclâmpsia, Síndrome HELLP, Hemorragia pós-parto, Atonia uterina, Acretismo placentário,
  Histerectomia puerperal, Corioamnionite, Endometrite, Pós-operatório de cesariana, Neoplasia ginecológica.
- Imagem: USG obstétrica.
- Procedimentos: Cesariana, Histerectomia subtotal, Histerectomia total abdominal.
- Retirar de `DEFAULT_LISTS` **e** limpeza única em `SHARED.lists` (as listas ficam salvas no banco).
- Pacientes que já têm esses itens registrados ficam como estão.
