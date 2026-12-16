// pagina.ts — verde-escuro e âmbar: barras de sobras empilhadas
// (igualitária + horas) e a roda de papéis rotativos.

export const PAGINA = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 232 · Cooperativas Digitais</title>
<style>
:root{--bg:#07130d;--vidro:rgba(46,229,157,.07);--borda:rgba(46,229,157,.25);
--texto:#eafff3;--mut:#9fd8bb;--verde:#2ee59d;--ambar:#ffb52e}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:var(--texto);min-height:100vh;
background:radial-gradient(900px 520px at 90% -10%,#0d3d24 0,transparent 60%),
radial-gradient(700px 500px at -10% 110%,#3d2c07 0,transparent 55%),var(--bg)}
header{display:flex;gap:14px;align-items:center;padding:22px 30px;flex-wrap:wrap}
.logo{width:52px;height:52px;border-radius:16px;background:linear-gradient(135deg,var(--verde),var(--ambar));
display:grid;place-items:center;font-weight:900;color:#07130d;font-size:20px}
h1{margin:0;font-size:26px}header p{margin:2px 0 0;color:var(--mut)}
nav{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
nav span{padding:8px 14px;border:1px solid var(--borda);border-radius:999px;background:var(--vidro);font-size:14px}
nav span.ativo{background:var(--ambar);color:#07130d;font-weight:700;border-color:transparent}
main{display:grid;grid-template-columns:1fr 380px;gap:20px;padding:6px 30px 34px;max-width:1380px;margin:auto}
@media(max-width:900px){main{grid-template-columns:1fr}}
.cartao{background:var(--vidro);border:1px solid var(--borda);border-radius:24px;padding:22px;backdrop-filter:blur(10px)}
h2{margin:0 0 14px;font-size:19px}.mut{color:var(--mut)}
.grande{font-size:52px;font-weight:900;line-height:1.05;color:var(--ambar)}
.membro{padding:13px 0;border-bottom:1px dashed var(--borda)}
.membro .linha{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
.barra{display:flex;height:20px;border-radius:99px;overflow:hidden;background:#0c2417;margin:9px 0 5px}
.barra i{display:block;height:100%}
.igual{background:var(--ambar)}.horas{background:var(--verde)}
.fundos{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:14px}
.fundo{border:1px solid var(--borda);border-radius:18px;padding:14px;background:rgba(7,19,13,.45)}
.fundo b{font-size:20px;display:block}
.ciclo{display:grid;gap:8px;padding:12px 0;border-bottom:1px dashed var(--borda)}
.pilula{display:inline-block;padding:5px 12px;border-radius:999px;border:1px solid var(--borda);
font-size:13px;margin:2px 4px 2px 0;background:rgba(255,181,46,.10)}
.pilula b{color:var(--ambar)}
textarea{width:100%;min-height:200px;background:#05100a;color:var(--texto);border:1px solid var(--borda);
border-radius:16px;padding:12px;font-family:ui-monospace,monospace;font-size:13px}
button{margin-top:12px;background:linear-gradient(90deg,var(--verde),var(--ambar));border:0;color:#07130d;
font-weight:800;padding:12px 20px;border-radius:999px;cursor:pointer}
</style></head><body>
<header><div class="logo">232</div>
<div><h1>Cooperativas Digitais</h1><p>Organização coletiva e divisão justa — local, nada sai da máquina.</p></div>
<nav><span class="ativo">Sobras</span><span>Membros</span><span>Papéis</span><span>Fundos</span></nav></header>
<main>
<section style="display:grid;gap:20px;align-content:start">
<div class="cartao"><h2 id="coop">Sobras do período</h2>
<div class="grande" id="distribuivel">–</div>
<p class="mut" id="resumo"></p>
<div class="fundos">
<div class="fundo"><span class="mut">Reserva</span><b id="reserva">–</b></div>
<div class="fundo"><span class="mut">Fundo de educação</span><b id="fundo">–</b></div>
<div class="fundo"><span class="mut">Maior/menor parte</span><b id="razao">–</b></div>
</div></div>
<div class="cartao"><h2>Divisão por membro</h2><div id="membros"></div>
<p class="mut"><span style="color:var(--ambar)">■</span> parte igualitária ·
<span style="color:var(--verde)">■</span> parte pelas horas · fechamento exato ao centavo</p></div>
</section>
<aside style="display:grid;gap:20px;align-content:start">
<div class="cartao"><h2>Papéis rotativos</h2><div id="papeis"></div></div>
<div class="cartao"><h2>Sua cooperativa (JSON)</h2>
<textarea id="entrada" aria-label="Cooperativa em JSON"></textarea>
<button id="dividir">Dividir as sobras</button>
<p class="mut">Segredos no texto são mascarados. Simulação interna — vale o estatuto da cooperativa.</p></div>
</aside></main>
<script>
const $=id=>document.getElementById(id);
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function mostrar(r){
 $('coop').textContent=r.cooperativa+(r.periodo?' — '+r.periodo:'');
 $('distribuivel').textContent=brl(r.distribuivel);
 $('resumo').textContent='de '+brl(r.sobras)+' de sobras, depois dos fundos';
 $('reserva').textContent=brl(r.reserva);$('fundo').textContent=brl(r.fundo_educacao);
 $('razao').textContent=r.razao_maior_menor+'×';
 const maior=Math.max(...r.membros.map(m=>m.total));
 $('membros').innerHTML=r.membros.map(m=>'<div class="membro"><div class="linha">'+
  '<b>'+m.nome+'</b><span class="mut">'+m.horas+'h · '+m.percentual+'%</span>'+
  '<b>'+brl(m.total)+'</b></div><div class="barra">'+
  '<i class="igual" style="width:'+(m.parte_igualitaria/maior*100)+'%"></i>'+
  '<i class="horas" style="width:'+(m.parte_horas/maior*100)+'%"></i></div>'+
  '<span class="mut">igual '+brl(m.parte_igualitaria)+' + horas '+brl(m.parte_horas)+'</span></div>').join('');
 $('papeis').innerHTML=r.escala_papeis.map(c=>'<div class="ciclo"><b>Ciclo '+c.ciclo+'</b><div>'+
  c.atribuicoes.map(a=>'<span class="pilula">'+a.papel+' → <b>'+a.membro+'</b></span>').join('')+
  '</div></div>').join('');
}
async function demo(){const r=await (await fetch('/api/demo')).json();mostrar(r.resultado);
 $('entrada').value=JSON.stringify(r.caso,null,2);}
$('dividir').onclick=async()=>{try{const caso=JSON.parse($('entrada').value);
 const resp=await fetch('/api/dividir',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(caso)});
 const r=await resp.json();if(!resp.ok)throw new Error(r.erro||'erro');mostrar(r);}
 catch(e){$('resumo').textContent='Não deu: '+e.message;}};
demo();
</script></body></html>
`;
