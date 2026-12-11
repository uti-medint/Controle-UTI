/* dados de exemplo comuns às três opções (pacientes fictícios) */
const IC={
  dev:'<svg viewBox="0 0 24 24"><path d="M12 3v6"/><path d="M8 9h8l-1 5H9z"/><path d="M12 14v4a3 3 0 0 0 3 3h3"/></svg>',
  atb:'<svg viewBox="0 0 24 24"><rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/></svg>',
  mr:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M12 8v5M12 16v.5"/></svg>',
  nint:'<svg viewBox="0 0 24 24"><path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/></svg>',
  img:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><circle cx="15" cy="10" r="2.5"/><path d="M16.8 11.8L19 14"/></svg>',
  cul:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r="1.6"/><circle cx="14.6" cy="9" r="1.1"/><circle cx="13.4" cy="14.6" r="1.9"/><circle cx="8.6" cy="14.8" r="1"/></svg>'
};
/* tipo: auto (calculado pelo sistema) ou fixo (texto permanente, em rodízio) */
const AVISOS=[
  {id:"dev",tipo:"auto",cor:"warn",ic:IC.dev,tit:"Dispositivos com mais de 15 dias",
   sub:"Avalie a necessidade de manter ou trocar.",
   itens:[["Leito 03","CVC · jugular D","21 dias"],["Leito 08","CDL · femoral E","17 dias"],["Leito 11","Dreno · tórax D","16 dias"]]},
  {id:"atb",tipo:"auto",cor:"info",ic:IC.atb,tit:"Antibióticos para reavaliar",
   sub:"Hoje é dia de reavaliação (D7, D10 ou D14): manter, descalonar ou suspender?",
   itens:[["Leito 05","Meropenem","D7"],["Leito 02","Ceftriaxona","D10"],["Leito 11","Vancomicina","D14"]]},
  {id:"mr",tipo:"auto",cor:"crit",ic:IC.mr,tit:"Cultura multirresistente sem precaução de contato",
   sub:"Marque a precaução de contato no passômetro do leito.",
   itens:[["Leito 09","Klebsiella pneumoniae · KPC","Hemocultura 08/12"]]},
  {id:"nint",tipo:"auto",cor:"warn",ic:IC.nint,tit:"Nº de internação a conferir",
   sub:"O nº de internação tem 5 dígitos e sai em todas as folhas impressas.",
   itens:[["Leito 04","Sem nº de internação","não preenchido"],["Leito 12","“1834”","só 4 dígitos"]]},
  {id:"fnint",tipo:"fixo",cor:"fixo",ic:IC.img,tit:"Onde encontrar o nº de internação",
   sub:"Copie sempre do sistema do hospital, no local indicado abaixo. Não use o prontuário: ele tem campo próprio."},
  {id:"fcul",tipo:"fixo",cor:"fixo",ic:IC.cul,tit:"Registre TODAS as culturas no passômetro",
   sub:"A CCIH usa o registro do passômetro para os indicadores de infecção da UTI."}
];
/* uma entrada de exemplo: até 3 automáticos + 1 fixo (os fixos se alternam a cada plantão) */
const ENTRADA=["dev","atb","mr","fcul"].map(id=>AVISOS.find(a=>a.id===id));
const ENTRADA2=["nint","fnint"].map(id=>AVISOS.find(a=>a.id===id));
const AV=id=>AVISOS.find(a=>a.id===id);

/* conteúdo de cada aviso (comum às opções) */
function corpo(a){
  if(a.id==="fnint") return `<div class="shot"><div class="shot-bar"><i></i><i></i><i></i><span>Sistema do hospital · Atendimento</span></div>
    <div class="shot-body"><div class="sk w60"></div><div class="sk w40"></div>
    <div class="shot-row"><div><small>Paciente</small><div class="sk w80"></div></div><div class="hl"><small>Nº de internação</small><b>48213</b><em>copie este número</em></div><div><small>Prontuário</small><div class="sk w50"></div></div></div>
    <div class="sk w90"></div><div class="sk w70"></div></div></div>
    <p class="cap">Exemplo: no sistema, a imagem é a do print salvo em Configurações da evolução → Nº de internação.</p>`;
  if(a.id==="fcul") return `<div class="big">No passômetro, registre <b class="p">as positivas</b> <span>e</span> <b class="n">as negativas</b>.</div>
    <div class="flow"><div><i>1</i><b>Colheu?</b><span>Registre no passômetro do leito na hora (fica como <em>aguardando</em>).</span></div>
      <div><i>2</i><b>Saiu o resultado?</b><span>Atualize o mesmo registro, seja qual for o resultado:</span></div></div>
    <div class="cul2">
      <div class="cbox pos"><b>Positiva</b><span>Germe e antibiograma escolhidos na lista.</span><em>Ex.: Hemocultura · Klebsiella pneumoniae · KPC</em></div>
      <div class="cbox neg"><b>Negativa: registre também!</b><span>Marque o resultado como negativo. Não apague o registro.</span><em>Ex.: Urocultura · negativa</em></div></div>
    <div class="why"><b>Por que as negativas importam?</b> A CCIH calcula as taxas de infecção a partir de <u>todas</u> as culturas colhidas. Uma negativa que não foi registrada some do relatório e distorce os indicadores da UTI.</div>`;
  return `<div class="lst">${a.itens.map(([l,t,d])=>`<div class="it"><span class="lt">${l}</span><span class="tx">${t}</span><span class="dd">${d}</span></div>`).join("")}</div>`;
}
const CSS_AVISO=`
.shot{border:1.5px solid var(--line);border-radius:12px;overflow:hidden;background:#fff;color:#1b2a29}
.shot-bar{display:flex;align-items:center;gap:6px;background:#e9eef0;padding:8px 12px;font-size:12px;color:#5f716f}
.shot-bar i{width:9px;height:9px;border-radius:50%;background:#c3ccd0}.shot-bar span{margin-left:8px}
.shot-body{padding:16px 18px;display:grid;gap:10px}
.sk{height:9px;border-radius:5px;background:#e4eaec}.w40{width:40%}.w50{width:50%}.w60{width:60%}.w70{width:70%}.w80{width:80%}.w90{width:90%}
.shot-row{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:14px;align-items:center;margin:6px 0}
.shot-row small{font-size:11px;color:#7a8b88;display:block;margin-bottom:6px}
.hl{position:relative;border:3px solid #e0533d;border-radius:10px;padding:8px 12px;background:#fff6f3}
.hl b{font-size:22px;letter-spacing:.06em}.hl em{position:absolute;right:-6px;top:-14px;transform:translateX(100%);background:#e0533d;color:#fff;font-style:normal;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;white-space:nowrap}
.cap{font-size:12.5px;color:var(--muted);margin:8px 2px 0;font-style:italic}
.cul2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.cbox{border-radius:14px;padding:14px 16px;border:1.5px solid}.cbox b{display:block;font-size:17px;margin-bottom:4px}.cbox span{font-size:14px;display:block}.cbox em{display:block;font-size:12.5px;margin-top:8px;opacity:.8}
.cbox.pos{background:#fdf0ec;border-color:#f2c4b7;color:#8a2f1d}.cbox.neg{background:#e8f5ee;border-color:#b5dcc6;color:#1f6b43}
.big{font-size:21px;font-weight:700;letter-spacing:-.01em;margin:0 0 16px;line-height:1.35}.big b{padding:1px 8px;border-radius:8px}.big .p{background:#fde3de;color:#a3301b}.big .n{background:#d9f0e3;color:#1f6b43}.big span{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:4px}
.flow{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}.flow div{display:grid;grid-template-columns:28px 1fr;column-gap:10px;font-size:14px}.flow i{grid-row:span 2;width:26px;height:26px;border-radius:50%;background:var(--accent);color:#fff;font-style:normal;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center}.flow span{color:var(--muted)}
.why{margin-top:12px;background:#e9f1ef;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.5}
.lst{display:grid;gap:8px}
.it{display:flex;align-items:center;gap:14px;background:#fff;border:1.5px solid #e1e9e6;border-radius:12px;padding:11px 14px}
.lt{font-weight:800;font-size:14px;min-width:66px}.tx{font-size:15px}.dd{margin-left:auto;font-weight:700;font-size:14px;border-radius:999px;padding:3px 11px;background:var(--pill,#eef2f1)}
.c-warn{--pill:#fbf0dc;--pc:#8a5a0b;--hd:#c98a2b}.c-info{--pill:#e3ecf7;--pc:#2c5282;--hd:#3f6fa8}.c-crit{--pill:#fde3de;--pc:#a3301b;--hd:#d1452d}.c-fixo{--pill:#e1f0ed;--pc:#0f6b5e;--hd:#0f6b5e}
.dd{color:var(--pc)}
.badge{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--pc);background:var(--pill);border-radius:999px;padding:3px 10px}
.ic{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--pill);flex:none}
.ic svg{width:26px;height:26px;fill:none;stroke:var(--pc);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
/* noite */
.noite .shot{background:#1d2e3b;color:#e6efed;border-color:#2e4556}.noite .shot-bar{background:#16242f;color:#94aaa6}.noite .sk{background:#2a4050}.noite .hl{background:#2b2226}
.noite .it{background:#1d2e3b;border-color:#2a4050}.noite .why{background:#1d2e3b}.noite .big .p{background:#3a2420;color:#f3b9a8}.noite .big .n{background:#1c3329;color:#9ad9b5}.noite .flow i{background:#ffe7a3;color:#14232f}
.noite .cbox.pos{background:#3a2420;border-color:#5c3329;color:#f3b9a8}.noite .cbox.neg{background:#1c3329;border-color:#2c5541;color:#9ad9b5}
.noite .c-warn{--pill:rgba(201,138,43,.2);--pc:#f0c27a}.noite .c-info{--pill:rgba(63,111,168,.25);--pc:#a9c6ec}.noite .c-crit{--pill:rgba(209,69,45,.25);--pc:#f5a594}.noite .c-fixo{--pill:rgba(26,130,112,.25);--pc:#8fd8c8}
`;
const P=new URLSearchParams(location.hash.slice(1));
const NOITE=P.has("noite"), SLIDE=+(P.get("s")||1)-1, LISTA=P.get("e")==="2"?ENTRADA2:ENTRADA;
if(NOITE) document.documentElement.classList.add("noite");
