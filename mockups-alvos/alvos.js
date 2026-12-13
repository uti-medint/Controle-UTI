/* Mockup: card informativo de alvos de sinais vitais (só computador, só evolução médica, nunca imprime).
   Dados fictícios. Os alvos abaixo são rascunho para revisão da equipe. */

/* tipo "alvo" = meta de diretriz (entra na comparação); "ref" = faixa de referência / informativo (comparação neutra) */
const PERFIS = {
  sepse:{nome:"Sepse / choque séptico", curto:"Sepse", fonte:"Surviving Sepsis Campaign 2021",
    p:{ pam:{lo:65,tipo:"alvo",nota:"vasopressor se abaixo"},
        sat:{lo:92,hi:96,tipo:"alvo",nota:"evitar hiperóxia"},
        glic:{lo:144,hi:180,tipo:"alvo",nota:"insulina se ≥ 180"},
        diu:{lo:0.5,tipo:"alvo"},
        temp:{tipo:"ref",txt:"sem alvo",nota:"não resfriar de rotina"} },
    extra:[["Lactato","em queda a cada 2–4 h"],["TEC","≤ 3 s"]] },
  neuro:{nome:"Neurocrítico", curto:"Neuro", sub:"TCE grave", subs:["TCE grave","AVC isquêmico","AVCi pós-trombólise","AVC hemorrágico","HSA"],
    fonte:"Brain Trauma Foundation 2016",
    p:{ pas:{lo:110,tipo:"alvo",nota:"≥ 100 se 50–69 a"},
        pam:{lo:80,tipo:"alvo",nota:"sem PIC (PPC ≥ 60)"},
        sat:{lo:94,tipo:"alvo",nota:"nunca < 90"},
        temp:{hi:37.5,tipo:"alvo",nota:"normotermia"},
        glic:{lo:140,hi:180,tipo:"alvo"} },
    extra:[["PPC","60–70 mmHg"],["PIC","< 22 mmHg"],["PaCO2","35–45 mmHg"],["Na","135–145 (até 155 em osmoterapia)"],["Hb","≥ 7 g/dL"],["Cabeceira","30°"]] },
  hemo:{nome:"Choque hemorrágico", curto:"Hemorrágico", fonte:"Diretriz europeia de trauma 2023",
    p:{ pas:{lo:80,hi:90,tipo:"alvo",nota:"até controlar o sangramento, sem TCE"},
        pam:{lo:50,hi:60,tipo:"alvo",nota:"idem · com TCE: ≥ 80"},
        temp:{lo:36,tipo:"alvo",nota:"evitar hipotermia"} },
    extra:[["Hb","7–9 g/dL"],["Ca iônico","≥ 1,1 mmol/L"],["Fibrinogênio","≥ 1,5 g/L"]] },
  pcr:{nome:"Pós-parada (PCR)", curto:"Pós-PCR", fonte:"ERC/ESICM 2021 · AHA 2025",
    p:{ pam:{lo:65,tipo:"alvo"}, pas:{lo:90,tipo:"alvo"},
        sat:{lo:94,hi:98,tipo:"alvo"},
        temp:{hi:37.7,tipo:"alvo",nota:"evitar febre por 72 h"},
        glic:{lo:140,hi:180,tipo:"alvo"}, diu:{lo:0.5,tipo:"alvo"} },
    extra:[["PaCO2","35–45 mmHg"]] },
  ic:{nome:"IC / congesto", curto:"IC", fonte:"ESC Insuficiência cardíaca 2021/2023",
    p:{ pas:{lo:90,tipo:"alvo"}, pam:{lo:65,tipo:"alvo"},
        sat:{lo:90,tipo:"alvo",nota:"O2 se abaixo"},
        fr:{hi:25,tipo:"ref",nota:"> 25: considerar VNI"},
        fc:{hi:110,tipo:"ref",nota:"se FA"},
        diu:{tipo:"ref",txt:"100–150 mL/h",nota:"nas 6 h após o diurético"} },
    extra:[["Natriurese","≥ 50–70 mEq/L em 2 h"]] },
  geral:{nome:"Paciente geral", curto:"Geral", fonte:"SSC 2021 · BTS 2017 · NICE-SUGAR · KDIGO",
    p:{ pam:{lo:65,tipo:"alvo"},
        fc:{lo:60,hi:100,tipo:"ref"}, fr:{lo:12,hi:20,tipo:"ref"},
        sat:{lo:92,hi:96,tipo:"alvo",nota:"88–92 se DPOC com retenção"},
        temp:{lo:36,hi:37.9,tipo:"ref",nota:"febre ≥ 38,3"},
        glic:{lo:140,hi:180,tipo:"alvo"}, diu:{lo:0.5,tipo:"alvo"} },
    extra:[] }
};
const ORDEM=["sepse","neuro","hemo","pcr","ic","geral"];
const PARAM=[["pam","PAM","mmHg"],["pas","PAS","mmHg"],["fc","FC","bpm"],["fr","FR","irpm"],["sat","SatO2","%"],["temp","Temp.","°C"],["glic","Glicemia","mg/dL"],["diu","Diurese","mL/kg/h"]];

/* paciente de exemplo (fictício): problemas "Choque séptico" e "TCE grave" */
const PAC={leito:"Leito 07",nome:"Paciente Exemplo",idade:"58 a",peso:78,
  problemas:["Choque séptico","TCE grave","Pneumonia associada à ventilação"],
  sv:{feb:"sim",tmax:"38,4",fc:"88 – 124",fr:"16 – 24",pamin:"92 × 54",pamax:"148 × 82",sat:"93 – 99",hgt:"sim",hgtX:"3",diu:"1450",bh:"+820",evac:"nao"}};
/* registrado → faixa numérica [mín, máx] (como o site já calcula a PAM) */
const fx=s=>{const m=String(s||"").match(/(\d+(?:[.,]\d+)?)\D+(\d+(?:[.,]\d+)?)/);return m?[+m[1].replace(",","."),+m[2].replace(",",".")]:null;};
const pa=s=>{const m=String(s||"").match(/(\d{2,3})\D+(\d{2,3})/);return m?[+m[1],+m[2]]:null;};
function registrado(){ const sv=PAC.sv, a=pa(sv.pamin), b=pa(sv.pamax), pm=x=>Math.round((x[0]+2*x[1])/3);
  return { pam:[pm(a),pm(b)], pas:[a[0],b[0]], fc:fx(sv.fc), fr:fx(sv.fr), sat:fx(sv.sat),
    temp:sv.feb==="sim"?{txt:"Tmáx "+sv.tmax,v:[null,+sv.tmax.replace(",",".")]}:{txt:"≤ 38",v:[null,38]},
    glic:sv.hgt==="sim"?{txt:"> 150 ("+sv.hgtX+"×)",indet:true}:{txt:"≤ 150",v:[null,150]},
    diu:[+(sv.diu/PAC.peso/24).toFixed(2)] }; }

/* junta os perfis ativos: vale o mais restritivo (maior mínimo, menor máximo) */
function juntar(ativos){
  const out={};
  PARAM.forEach(([k])=>{
    const xs=ativos.map(id=>({id,...(PERFIS[id].p[k]||{})})).filter(x=>x.tipo);
    if(!xs.length){ out[k]=null; return; }
    const al=xs.filter(x=>x.tipo==="alvo"), base=al.length?al:xs;
    const los=base.filter(x=>x.lo!=null), his=base.filter(x=>x.hi!=null);
    const lo=los.length?Math.max(...los.map(x=>x.lo)):null, hi=his.length?Math.min(...his.map(x=>x.hi)):null;
    const difs=new Set(base.map(x=>(x.lo??"")+"|"+(x.hi??"")+"|"+(x.txt||""))).size>1;
    const dono=base.find(x=>(lo==null||x.lo===lo)&&(hi==null||x.hi===hi))||base[0];
    out[k]={lo,hi,tipo:al.length?"alvo":"ref",txt:base.length===1?base[0].txt:null,nota:dono.nota,
      conflito:difs?base.map(x=>[PERFIS[x.id].curto,faixa(x)]):null,impossivel:lo!=null&&hi!=null&&lo>hi};
  });
  return out;
}
const nf=v=>String(v).replace(".",",");
function faixa(a){ if(!a) return "—"; if(a.txt) return a.txt;
  if(a.lo!=null&&a.hi!=null) return nf(a.lo)+"–"+nf(a.hi); if(a.lo!=null) return "≥ "+nf(a.lo); if(a.hi!=null) return "≤ "+nf(a.hi); return "—"; }
/* compara o registrado com o alvo: ok | fora | ref (neutro) | indet */
function comparar(k,a,r){
  if(!a) return {st:"sem",txt:fmtReg(k,r)};
  const v=r&&r.v?r.v:r; if(!r||r.indet||(!a.lo&&a.lo!==0&&!a.hi&&a.txt)) return {st:r&&r.indet?"indet":"sem",txt:fmtReg(k,r)};
  const mn=v[0], mx=v[v.length-1]; let fora=[];
  if(a.lo!=null&&mn!=null&&mn<a.lo) fora.push("abaixo"); if(a.hi!=null&&mx!=null&&mx>a.hi) fora.push("acima");
  return {st:fora.length?(a.tipo==="alvo"?"fora":"refora"):"ok",txt:fmtReg(k,r),onde:fora.join(" e ")};
}
function fmtReg(k,r){ if(!r) return "—"; if(r.txt) return r.txt; if(r.length===1) return nf(r[0]); return nf(r[0])+"–"+nf(r[1]); }

const ICO={alvo:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
  warn:'<svg viewBox="0 0 24 24"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/></svg>',
  ok:'<svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></svg>',
  info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>'};

/* ---------- o card (colunas laterais e gaveta) ---------- */
function cardAlvos(o){ o=o||{}; const ativos=o.ativos||[], J=juntar(ativos), R=registrado();
  const nFora=PARAM.filter(([k])=>comparar(k,J[k],R[k]).st==="fora").length;
  let h=`<div class="al-card${o.compacto?" compacto":""}"><div class="al-h"><span class="al-ic">${ICO.alvo}</span><div><b>Alvos de sinais vitais</b><small>Informativo · não entra na impressão</small></div></div>`;
  if(o.sugestao!==false&&ativos.length) h+=`<div class="al-sug">${ICO.info}<span>Sugerido pelos problemas: <b>Choque séptico</b> e <b>TCE grave</b>. Clique para trocar.</span></div>`;
  if(!ativos.length) h+=`<div class="al-sug vazio">${ICO.info}<span>Não identifiquei um perfil na lista de problemas. Escolha um ou mais:</span></div>`;
  h+=`<div class="al-chips">${ORDEM.map(id=>`<button class="al-chip${ativos.includes(id)?" on":""}">${ativos.includes(id)?"✓ ":""}${PERFIS[id].curto}</button>`).join("")}</div>`;
  if(ativos.includes("neuro")) h+=`<div class="al-subs"><span>Neurocrítico:</span><select>${PERFIS.neuro.subs.map(s=>`<option${s===PERFIS.neuro.sub?" selected":""}>${s}</option>`).join("")}</select></div>`;
  if(!ativos.length){ h+=`</div>`; return h; }
  const conf=PARAM.filter(([k])=>J[k]&&J[k].conflito);
  if(conf.length) h+=`<div class="al-conf">${ICO.warn}<div><b>Alvos diferentes entre os perfis</b> · vale o mais restritivo<ul>${conf.map(([k,l])=>`<li>${l}: ${J[k].conflito.map(c=>c[0]+" "+c[1]).join(" × ")} → <b>${faixa(J[k])}</b></li>`).join("")}</ul></div></div>`;
  h+=`<table class="al-t"><thead><tr><th>Sinal</th><th>Alvo</th><th>Registrado 24h</th></tr></thead><tbody>`;
  PARAM.forEach(([k,l,u])=>{ const a=J[k], c=comparar(k,a,R[k]);
    h+=`<tr class="st-${c.st}"><td><b>${l}</b><small>${u}</small></td><td>${a?`<span class="al-alvo${a.tipo==="ref"?" ref":""}">${faixa(a)}</span>${a.nota?`<small>${a.nota}</small>`:""}`:`<span class="al-sem">sem alvo</span>`}</td>
      <td><span class="al-reg">${c.st==="ok"?ICO.ok:c.st==="fora"?ICO.warn:""}${c.txt}</span>${c.st==="fora"?`<small class="f">${c.onde} do alvo</small>`:c.st==="refora"?`<small>${c.onde} da referência</small>`:c.st==="indet"?`<small>não dá para saber se passou de 180</small>`:""}</td></tr>`; });
  h+=`</tbody></table>`;
  const ex=ativos.flatMap(id=>PERFIS[id].extra.map(e=>[...e,PERFIS[id].curto]));
  if(ex.length) h+=`<div class="al-ex"><div class="al-st">Outros alvos do perfil <small>(só referência, não comparados)</small></div>${ex.map(e=>`<div><span>${e[0]}</span><b>${e[1]}</b></div>`).join("")}</div>`;
  h+=`<div class="al-ft"><span class="al-res ${nFora?"f":"o"}">${nFora?nFora+" fora do alvo":"Tudo no alvo"}</span><span>Fontes: ${ativos.map(id=>PERFIS[id].fonte).join(" · ")}</span></div></div>`;
  return h;
}

/* ---------- a tela da evolução (simplificada, igual ao site) ---------- */
const lab=(t,r)=>`<label class="lbl${r?" ev-req":""}">${t}</label>`;
const inp=v=>`<input class="txt" value="${v}">`;
const seg=(op,on)=>`<div class="seg">${op.map(o=>`<button class="${o===on?"on":""}">${o}</button>`).join("")}</div>`;
function cardSV(o){ o=o||{}; const sv=PAC.sv, R=registrado(), J=juntar(o.ativos||[]);
  const dica=k=>{ if(!o.inline) return ""; const a=J[k], c=comparar(k,a,R[k]); if(!a) return `<div class="al-in sem">sem alvo</div>`;
    return `<div class="al-in st-${c.st}">${c.st==="fora"?ICO.warn:c.st==="ok"?ICO.ok:""}alvo ${faixa(a)}${c.st==="fora"?" · "+c.onde:""}</div>`; };
  const pam=`${R.pam[0]} – ${R.pam[1]}`;
  return `<div class="card sv${o.realce?" realce":""}"><h3>Últimas 24h — fechamento 07h a 07h</h3>${o.topo||""}
  <div class="g6">
    <div>${lab("Temp. > 38 °C")}${seg(["Não","Sim"],"Sim")}<div style="margin-top:6px">${inp("38,4")}</div>${dica("temp")}</div>
    <div>${lab("FC mín–máx",1)}${inp(sv.fc)}${dica("fc")}</div>
    <div>${lab("FR mín–máx",1)}${inp(sv.fr)}${dica("fr")}</div>
    <div>${lab("PA mínima",1)}${inp(sv.pamin)}${dica("pas")}</div>
    <div>${lab("PA máxima",1)}${inp(sv.pamax)}</div>
    <div>${lab("PAM (mín–máx)")}<div class="ev-calc">${pam}</div>${dica("pam")}</div>
  </div>
  <div class="g6" style="margin-top:10px">
    <div>${lab("SatO2 mín–máx (%)",1)}${inp(sv.sat)}${dica("sat")}</div>
    <div>${lab("HGT > 150")}${seg(["Não","Sim"],"Sim")}<div style="margin-top:6px">${inp("3")}</div>${dica("glic")}</div>
    <div>${lab("Diurese 24h (mL)")}${inp(sv.diu)}<label class="nq"><input type="checkbox"> Não quantificada (sem SVD)</label></div>
    <div>${lab("mL/kg/h (÷ 24h)")}<div class="ev-calc">${nf(R.diu[0])} mL/kg/h</div>${dica("diu")}</div>
    <div>${lab("BH 24h (mL)")}${inp(sv.bh)}</div>
    <div>${lab("Evacuações")}${seg(["Sim","Não"],"Não")}</div>
  </div>${o.rodape||""}</div>`; }

function tela(o){ o=o||{};
  const beds=[["Leito 05","Paciente A · 71 a","Pós-op. laparotomia"],["Leito 06","Paciente B · 44 a","Pancreatite aguda"],["Leito 07","Paciente Exemplo · 58 a","Choque séptico · TCE grave",1],["Leito 08","Paciente C · 66 a","Insuficiência cardíaca"],["Leito 09","Paciente D · 39 a","Pós-PCR"],["Leito 10","Paciente E · 80 a","Pneumonia"]];
  const rail=[["Labs","M5 3h14M8 3v6l-4 9a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-4-9V3"],["Imagem","M4 5h16v14H4zM8 15l3-3 3 3 2-2 4 4"],["Culturas","M9 3h6M10 3v5L5 19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2l-5-11V3"],["Notas","M6 3h9l4 4v14H6zM9 12h7M9 16h5"]];
  if(o.railAlvos) rail.push(["Alvos","",1]);
  return `<header class="top"><b class="logo">Plantão UTI</b><span class="crumb">Evolução médica</span><span class="sp"></span><span class="ev-plantao">Dr. Plantonista · diurno</span><span class="ev-salvo sv-ok">✓ Salvo</span></header>
  <main class="${o.gaveta?"gv-open":""}">
    <nav class="beds"><input class="txt busca" value="" placeholder="Buscar paciente"><div class="group">UTI adulto · 10 leitos</div>
      ${beds.map(b=>`<div class="bed-btn${b[3]?" active":""}"><div class="l1">${b[0]}</div><div class="l2">${b[1]}</div><div class="l3">${b[2]}</div></div>`).join("")}</nav>
    <section class="editor"><div class="wrap ${o.cols||""}">
      ${o.esq?`<aside class="col esq">${o.esq}</aside>`:`<div class="col"></div>`}
      <div class="editor-inner">
        <div class="ev-phead"><div class="bed-title"><h2>${PAC.leito} · ${PAC.nome} <small>${PAC.idade} · ${PAC.peso} kg</small></h2></div>
          <div class="probs">${PAC.problemas.map(p=>`<span>${p}</span>`).join("")}</div></div>
        <div class="ev-tabs"><button>Admissão</button><button>Adendo</button><button class="on">Evolução diurna <small>13/12</small></button><button>Noturna</button></div>
        <div class="card fantasma"><h3>Alertas e reanimação</h3><div class="lin"></div></div>
        ${o.sv}
        <div class="card fantasma"><h3>Exame físico</h3><div class="lin"></div><div class="lin c"></div></div>
      </div>
      ${o.dir?`<aside class="col dir">${o.dir}</aside>`:`<div class="col"></div>`}
    </div></section>
    ${o.gaveta?`<div class="ev-gv"><div class="ev-gv-h"><h3>${o.gaveta[0]}<small>${PAC.leito} · ${PAC.nome}</small></h3><span class="x">✕</span></div><div class="ev-gv-b">${o.gaveta[1]}</div></div>`:""}
    <div class="ev-rail">${rail.map(r=>`<button class="${o.railOn===r[0]?"on":""}"><span class="ic">${r[0]==="Alvos"?ICO.alvo:`<svg viewBox="0 0 24 24"><path d="${r[1]}"/></svg>`}</span>${r[0]}${r[0]==="Alvos"&&o.railAlvos.n?`<span class="n">${o.railAlvos.n}</span>`:""}</button>`).join("")}</div>
  </main>`;
}
if(/noite/.test(location.search)) document.documentElement.classList.add("noite");
