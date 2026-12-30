(function(){
const CATS={v:["🥬","Sin carne"],c:["🥩","Con carne"],p:["🍗","Pollo"],m:["🐟","Atún y latas"],h:["🔥","Al horno"],f:["🥗","Frías"],s:["🍲","Sopas y guisos"],o:["🥟","Ravioles y ñoquis"]};
const COSTO={1:"Baratísima",2:"Barata",3:"Un gustito"};
const L=R.map((r,i)=>({id:i+1,name:r[0],e:r[1],t:r[2],c:r[3],cat:r[4],ing:r[5],steps:r[6]}));
const $=s=>document.querySelector(s);
const app=$("#app");
const store={
  get(k,d){try{return JSON.parse(localStorage.getItem("pastas_"+k))??d}catch(e){return d}},
  set(k,v){localStorage.setItem("pastas_"+k,JSON.stringify(v))}
};
let favs=store.get("favs",[]), cart=store.get("cart",[]);
let F={q:"",cat:"",cost:0,rapida:false,fav:false};
const pad=n=>String(n).padStart(3,"0");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const $$=s=>"$".repeat(s);

function foto(r,cls){
  return `<div class="${cls} c-${r.cat}"><span class="em">${r.e}</span><img loading="lazy" alt="${esc(r.name)}" src="img/${pad(r.id)}.jpg" onerror="this.remove()"></div>`;
}
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),1800)}
function badge(){$("#nCompra").textContent=cart.length}

/* ---------- inicio ---------- */
function filtrar(){
  const q=norm(F.q.trim());
  return L.filter(r=>
    (!F.cat||r.cat===F.cat)&&(!F.cost||r.c===F.cost)&&(!F.rapida||r.t<=20)&&(!F.fav||favs.includes(r.id))&&
    (!q||norm(r.name+" "+r.ing.join(" ")).includes(q)));
}
function tarjetas(){
  const l=filtrar();
  $("#cuenta").textContent=l.length+(l.length===1?" receta":" recetas");
  $("#grid").innerHTML=l.length?l.map(r=>`
    <a class="card" href="#/receta/${r.id}">
      <span class="num">#${r.id}</span>
      <button class="fav" data-f="${r.id}" aria-label="Favorita">${favs.includes(r.id)?"❤️":"🤍"}</button>
      ${foto(r,"foto")}
      <div class="info"><h3>${esc(r.name)}</h3>
        <div class="meta"><span>⏱ ${r.t} min</span><span class="pl">${$$(r.c)} ${COSTO[r.c]}</span><span>${CATS[r.cat][1]}</span></div>
      </div></a>`).join(""):`<div class="vacio">😅 No hay recetas con eso. Prueba otro filtro.</div>`;
}
function inicio(){
  document.title="100 Pastas — ricas, fáciles y baratas";
  app.innerHTML=`
  <section class="hero">
    <h1>${L.length} pastas <em>ricas</em>, fáciles y baratas</h1>
    <p>Cada receta con fotos, pasos cortitos y su lista de compras. Nada de salsas italianas de 3 horas.</p>
    <div class="buscar"><input id="q" type="search" placeholder="Busca por nombre o ingrediente (atún, queso, pollo…)" value="${esc(F.q)}"></div>
    <div class="stats"><span class="stat">⏱ La mayoría en 20 min</span><span class="stat">💸 Para 2 personas</span><span class="stat">🛒 Lista de compras lista</span></div>
  </section>
  <section class="filtros">
    <div class="chips" id="chCat"></div>
    <div class="chips" id="chOtros"></div>
  </section>
  <div class="cuenta" id="cuenta"></div>
  <div class="grid" id="grid"></div>`;
  const chCat=$("#chCat");
  chCat.innerHTML=`<button class="chip ${F.cat?"":"on"}" data-cat="">Todas</button>`+Object.entries(CATS).map(([k,v])=>`<button class="chip ${F.cat===k?"on":""}" data-cat="${k}">${v[0]} ${v[1]}</button>`).join("");
  $("#chOtros").innerHTML=`<button class="chip verde ${F.rapida?"on":""}" data-o="rapida">⚡ Menos de 20 min</button>`+
    [1,2,3].map(c=>`<button class="chip verde ${F.cost===c?"on":""}" data-cost="${c}">${$$(c)} ${COSTO[c]}</button>`).join("")+
    `<button class="chip ${F.fav?"on":""}" data-o="fav">❤️ Mis favoritas</button>`;
  $("#q").addEventListener("input",e=>{F.q=e.target.value;tarjetas()});
  tarjetas();
  window.scrollTo(0,0);
}

/* ---------- receta ---------- */
function receta(id){
  const r=L.find(x=>x.id===id); if(!r){location.hash="#/";return}
  document.title=r.name+" · 100 Pastas";
  const comprar=r.ing.filter(i=>!i.startsWith("~")), desp=r.ing.filter(i=>i.startsWith("~")).map(i=>i.slice(1));
  const enCarro=cart.includes(r.id);
  const prev=L[(id+L.length-2)%L.length], next=L[id%L.length];
  const done=store.get("hecho_"+id,{ing:[],pasos:[]});
  app.innerHTML=`<article class="receta">
    <a class="volver" href="#/">← Todas las pastas</a>
    ${foto(r,"portada")}
    <h1>${esc(r.name)}</h1>
    <div class="datos">
      <div class="dato">⏱<div>${r.t} min<small>tiempo</small></div></div>
      <div class="dato">💸<div>${$$(r.c)} ${COSTO[r.c]}<small>costo</small></div></div>
      <div class="dato">🍽<div>2 porciones<small>rinde</small></div></div>
      <div class="dato">${CATS[r.cat][0]}<div>${CATS[r.cat][1]}<small>tipo</small></div></div>
    </div>
    <div class="acciones">
      <button class="btn verde" id="btnAdd">${enCarro?"✓ En mi compra":"🛒 Agregar a mi compra"}</button>
      <button class="btn ghost" id="btnFav">${favs.includes(r.id)?"❤️ Favorita":"🤍 Guardar"}</button>
    </div>
    <div class="cols">
      <section class="caja">
        <h2>🛒 Lista de compras <small>(2 porciones)</small></h2>
        <div class="sub">Compra</div>
        <ul class="lista" id="lComprar">${comprar.map((i,k)=>`<li data-k="${k}" class="${done.ing.includes(k)?"hecho":""}"><input type="checkbox" ${done.ing.includes(k)?"checked":""}><span>${esc(i)}</span></li>`).join("")}</ul>
        ${desp.length?`<div class="sub">Seguro ya tienes en casa</div><ul class="lista" style="opacity:.8">${desp.map(i=>`<li style="cursor:default"><span>✔ ${esc(i)}</span></li>`).join("")}</ul>`:""}
      </section>
      <section class="caja">
        <h2>👩‍🍳 Paso a paso <small>(toca cada paso al terminarlo)</small></h2>
        <ol class="pasos" id="pasos">${r.steps.map((s,k)=>`<li data-k="${k}" class="${done.pasos.includes(k)?"hecho":""}"><span>${esc(s)}</span></li>`).join("")}</ol>
      </section>
    </div>
    <div class="nav"><a class="btn ghost" href="#/receta/${prev.id}">← ${esc(prev.name)}</a><a class="btn ghost" href="#/receta/${next.id}">${esc(next.name)} →</a></div>
  </article>`;
  window.scrollTo(0,0);
  const save=()=>store.set("hecho_"+id,done);
  $("#lComprar").addEventListener("click",e=>{const li=e.target.closest("li");if(!li)return;const k=+li.dataset.k;
    const i=done.ing.indexOf(k);i<0?done.ing.push(k):done.ing.splice(i,1);li.classList.toggle("hecho");li.querySelector("input").checked=i<0;save();e.preventDefault()});
  $("#pasos").addEventListener("click",e=>{const li=e.target.closest("li");if(!li)return;const k=+li.dataset.k;
    const i=done.pasos.indexOf(k);i<0?done.pasos.push(k):done.pasos.splice(i,1);li.classList.toggle("hecho");save()});
  $("#btnAdd").onclick=()=>{toggleCart(r.id);$("#btnAdd").textContent=cart.includes(r.id)?"✓ En mi compra":"🛒 Agregar a mi compra"};
  $("#btnFav").onclick=()=>{toggleFav(r.id);$("#btnFav").textContent=favs.includes(r.id)?"❤️ Favorita":"🤍 Guardar"};
}

/* ---------- favoritas y compra ---------- */
function toggleFav(id){favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];store.set("favs",favs);toast(favs.includes(id)?"Guardada ❤️":"Quitada de favoritas")}
function toggleCart(id){cart=cart.includes(id)?cart.filter(x=>x!==id):[...cart,id];store.set("cart",cart);badge();toast(cart.includes(id)?"Agregada a tu compra 🛒":"Quitada de tu compra")}
function textoCompra(){
  const m=new Map();
  cart.forEach(id=>{const r=L.find(x=>x.id===id);r.ing.filter(i=>!i.startsWith("~")).forEach(i=>{if(!m.has(i))m.set(i,[]);m.get(i).push(r.name)})});
  return m;
}
function abrirCompra(){
  const rs=cart.map(id=>L.find(x=>x.id===id)), m=textoCompra();
  const checks=store.get("compra_ok",[]);
  $("#notaCompra").textContent=cart.length?`${cart.length} receta${cart.length>1?"s":""} · ${m.size} cosas para comprar`:"";
  $("#cuerpoCompra").innerHTML=cart.length?`
    <div class="rec-cart">${rs.map(r=>`<span>${r.e} ${esc(r.name)} <button data-q="${r.id}" aria-label="Quitar">✕</button></span>`).join("")}</div>
    <ul class="lista" id="lCompra">${[...m].map(([i,w])=>`<li class="${checks.includes(i)?"hecho":""}" data-i="${esc(i)}"><input type="checkbox" ${checks.includes(i)?"checked":""}><span>${esc(i)}${w.length>1?` <b style="color:var(--tomate)">× ${w.length} recetas</b>`:""}</span></li>`).join("")}</ul>
    <div class="acciones"><button class="btn" id="bCopiar">📋 Copiar</button><button class="btn ghost" id="bImp">🖨 Imprimir</button><button class="btn ghost" id="bVaciar">🗑 Vaciar</button></div>
    <p class="nota">Los ingredientes de despensa (sal, pimienta, orégano…) no se incluyen.</p>`
    :`<p style="font-size:1.1rem;margin-top:24px">Tu lista está vacía 🍝<br>Entra a una receta y toca «Agregar a mi compra».</p>`;
  $("#panel").classList.add("on");
}
$("#btnCompra").onclick=abrirCompra;
$("#cerrar").onclick=$("#velo").onclick=()=>$("#panel").classList.remove("on");
$("#cuerpoCompra").addEventListener("click",e=>{
  const q=e.target.closest("[data-q]");
  if(q){toggleCart(+q.dataset.q);abrirCompra();return}
  const li=e.target.closest("#lCompra li");
  if(li){const i=li.dataset.i;let c=store.get("compra_ok",[]);c=c.includes(i)?c.filter(x=>x!==i):[...c,i];store.set("compra_ok",c);li.classList.toggle("hecho");li.querySelector("input").checked=c.includes(i);return}
  if(e.target.id==="bCopiar"){
    const t="🛒 Lista de compras\n\n"+[...textoCompra()].map(([i])=>"• "+i).join("\n");
    navigator.clipboard.writeText(t).then(()=>toast("Lista copiada 📋"),()=>toast("No se pudo copiar"));
  }
  if(e.target.id==="bImp"){document.body.classList.add("imprimiendo");window.print();setTimeout(()=>document.body.classList.remove("imprimiendo"),500)}
  if(e.target.id==="bVaciar"&&confirm("¿Vaciar la lista de compras?")){cart=[];store.set("cart",cart);store.set("compra_ok",[]);badge();abrirCompra()}
});
$("#btnSorpresa").onclick=()=>{location.hash="#/receta/"+(1+Math.floor(Math.random()*L.length))};

/* ---------- eventos de inicio ---------- */
app.addEventListener("click",e=>{
  const f=e.target.closest("[data-f]");
  if(f){e.preventDefault();e.stopPropagation();const id=+f.dataset.f;toggleFav(id);f.textContent=favs.includes(id)?"❤️":"🤍";if(F.fav)tarjetas();return}
  const c=e.target.closest("[data-cat]");
  if(c){F.cat=c.dataset.cat;document.querySelectorAll("#chCat .chip").forEach(x=>x.classList.toggle("on",x===c));tarjetas();return}
  const co=e.target.closest("[data-cost]");
  if(co){const v=+co.dataset.cost;F.cost=F.cost===v?0:v;document.querySelectorAll("[data-cost]").forEach(x=>x.classList.toggle("on",+x.dataset.cost===F.cost));tarjetas();return}
  const o=e.target.closest("[data-o]");
  if(o){const k=o.dataset.o;F[k]=!F[k];o.classList.toggle("on",F[k]);tarjetas()}
});

function ruta(){
  const m=location.hash.match(/^#\/receta\/(\d+)/);
  m?receta(+m[1]):inicio();
}
window.addEventListener("hashchange",ruta);
badge();ruta();
})();
