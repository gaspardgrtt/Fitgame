(() => {
const K='fonte-nutri', $=s=>document.querySelector(s);
let D={p:null,days:{},mine:[]}; try{D=Object.assign(D,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(D))}catch(e){alert('Stockage plein : repas non enregistré')}};
const key=(d=new Date())=>d.toLocaleDateString('sv');
const day=()=>D.days[key()]||(D.days[key()]={f:[],crea:false});
// nom, kcal, protéines, glucides, lipides (pour 100 g ou 100 ml), portion par défaut ; valeurs moyennes
const BASE=`Blanc de poulet cuit,150,31,0,2.5,150
Steak haché 5% cuit,155,26,0,5,125
Dinde cuite,135,29,0,2,120
Thon au naturel,110,25,0,1,100
Saumon cuit,210,23,0,13,120
Jambon blanc,115,20,1,3.5,80
Œuf (1 = 55 g),145,12.5,1,10,110
Riz cuit,135,2.8,29,0.4,200
Pâtes cuites,150,5.5,30,0.9,200
Pomme de terre cuite,80,2,17,0.1,250
Lentilles cuites,115,9,17,0.4,200
Pain (baguette),265,9,53,1.3,80
Flocons d'avoine,370,13,60,7,60
Skyr nature,63,11,4,0.2,150
Fromage blanc 3%,75,8,4,3,150
Yaourt nature,60,4,5,2.5,125
Emmental,375,28,0,29,30
Lait demi-écrémé,46,3.3,4.8,1.6,250
Whey (poudre),390,78,8,6,30
Banane,90,1.1,20,0.3,120
Pomme,53,0.3,12,0.2,150
Légumes cuits,35,2,5,0.3,200
Huile d'olive,900,0,0,100,10
Beurre,745,0.7,0.8,82,10
Amandes,620,21,9,53,30
Beurre de cacahuète,610,25,15,50,20
Pâte à tartiner,540,6,57,31,20
Pizza,250,11,30,9,350
Frites,300,3.5,38,15,150
Burger,250,13,24,11,220
Kebab,230,13,20,11,400
Chocolat,550,6,52,34,25
Biscuits,480,6,65,21,30
Jus d'orange,45,0.7,10,0.2,250
Soda,42,0,10.5,0,330
Café / thé sans sucre,1,0,0,0,150
Bière,43,0.5,3.5,0,330
Eau,0,0,0,0,250`.split('\n').map(l=>{const [n,k,p,g,l_,q]=l.split(',');return{n,k:+k,p:+p,g:+g,l:+l_,q:+q}});
const DRINK=/^(Eau|Lait|Jus|Soda|Café|Bière)/;
const workouts=()=>(window.__fonte?.S.workouts||[]).filter(w=>key(new Date(w.startedAt))===key());
function goals(){const P=D.p;if(!P)return null;
 const mb=10*P.kg+6.25*P.cm-5*P.age+(P.sexe==='f'?-161:5);
 const k=Math.round((mb*P.act+300)/10)*10,p=Math.round(P.kg*1.8),l=Math.round(P.kg),g=Math.round((k-4*p-9*l)/4);
 return{k,p,g,l,e:Math.round((P.kg*35+(workouts().length?500:0))/100)*100};}
const tot=()=>day().f.reduce((t,f)=>{const r=f.q/100;t.k+=f.k*r;t.p+=f.p*r;t.g+=f.g*r;t.l+=f.l*r;if(f.drink)t.e+=f.q;return t},{k:0,p:0,g:0,l:0,e:0});
function advice(){const G=goals(),T=tot(),h=new Date().getHours(),w=workouts(),d=day(),out=[];
 const rp=Math.round(G.p-T.p),rk=Math.round(G.k-T.k);
 out.push(d.crea?'✅ Créatine prise.':'💊 Créatine : 3 à 5 g aujourd’hui, à l’heure qui t’arrange (avec un repas pour ne pas oublier), jours de repos compris.');
 const after=w.length&&!d.f.some(f=>/whey/i.test(f.n)&&f.t>w[w.length-1].startedAt);
 if(rp<=10)out.push('✅ Protéines atteintes, pas besoin de whey.');
 else if(after&&rp>=20)out.push(`🥤 Séance faite : 30 g de whey maintenant (≈ 23 g de protéines), ou un vrai repas protéiné si c’est l’heure.`);
 else if(h>=20)out.push(`🥛 Il manque ${rp} g de protéines : ${rp>25?'skyr (250 g) + 30 g de whey':'un skyr ou du fromage blanc'} ce soir.`);
 else out.push(`🍗 Encore ${rp} g de protéines, soit environ ${Math.max(1,Math.round(rp/30))} prise(s) de 30 g d’ici ce soir. La whey sert seulement si tes repas ne suffisent pas.`);
 if(rk>400)out.push(`🍚 Encore ${rk} kcal pour ta prise de masse : ajoute féculents, fruits, oléagineux.`);
 else if(rk<-300)out.push(`⚖️ ${-rk} kcal au-dessus de l’objectif, rien de grave sur une journée.`);
 if(G.e-T.e>500&&h>=12)out.push(`💧 Bois encore environ ${((G.e-T.e)/1000).toFixed(1)} L.`);
 return out;}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>s.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const ALIAS=[['pate a tartiner|nutella','Pâte à tartiner'],['pomme de terre|patate','Pomme de terre'],['beurre de cac','Beurre de cacah'],['fromage blanc','Fromage blanc'],['jus','Jus'],['poulet','Blanc de poulet'],['steak|boeuf','Steak'],['dinde','Dinde'],['thon','Thon'],['saumon','Saumon'],['jambon','Jambon'],['oeuf','Œuf'],['riz','Riz'],['pates?\\b','Pâtes'],['lentille','Lentilles'],['pain','Pain'],['avoine','Flocons'],['skyr','Skyr'],['yaourt','Yaourt'],['emmental|fromage|gruyere','Emmental'],['lait','Lait'],['whey','Whey'],['banane','Banane'],['pomme','Pomme'],['legume|haricot|brocoli|salade','Légumes'],['huile','Huile'],['beurre','Beurre'],['amande|noix','Amandes'],['pizza','Pizza'],['frite','Frites'],['burger','Burger'],['kebab','Kebab'],['chocolat','Chocolat'],['biscuit|gateau','Biscuits'],['coca|soda','Soda'],['cafe|the\\b','Café'],['biere','Bière'],['eau\\b','Eau']];
const UNITS=[['cuillere?s? a soupe|c\\.? ?a ?s',15],['cuillere?s? a cafe|c\\.? ?a ?c',5],['poignees?',30],['tranches?',0],['verres?',250],['canettes?',330],['bols?',250],['doses?|scoops?',30]];
const NB={un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,demi:.5};
function parse(text){const out=[],miss=[];
 text.split(/[;+\n]|,(?!\d)|\bet\b|\bavec\b/i).map(x=>norm(x).trim()).filter(Boolean).forEach(x=>{
  const al=ALIAS.find(([r])=>new RegExp('\\b(?:'+r+')').test(x));if(!al)return miss.push(x);
  const a=BASE.find(b=>b.n.startsWith(al[1]));
  const g=x.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|cl|l)\b/);
  const m=x.match(/^(\d+(?:[.,]\d+)?|une?|deux|trois|quatre|cinq|six|demi)\b/);
  const n=m?(NB[m[1]]??parseFloat(m[1].replace(',','.'))):null;
  const u=UNITS.find(([r])=>new RegExp('\\b(?:'+r+')\\b').test(x));
  const size=/petit/.test(x)?.7:/gros|grand|enorme/.test(x)?1.4:1;
  let q;
  if(g)q=parseFloat(g[1].replace(',','.'))*({kg:1000,l:1000,cl:10}[g[2]]||1);
  else if(u)q=(u[1]||(a.n==='Jambon blanc'?40:35))*(n||1)*size;
  else{const unit={'Œuf (1 = 55 g)':55,'Banane':120,'Pomme':150,'Yaourt nature':125}[a.n];
   q=unit&&n?unit*n*size:(n||size!==1?a.q*(n||1)*size:(D.last?.[a.n]||a.q));}
  out.push({...a,q:Math.round(q)});});
 return{out,miss};}
let found=[];
function draw(){let o=$('#nutri');if(!o){o=document.createElement('div');o.id='nutri';document.body.appendChild(o);}
 const G=goals();let h=`<div class="nh"><h2>Nutrition</h2><button data-n="close">Fermer</button></div>`;
 if(!G||D.edit){const P=D.p||{};h+=`<p>Pour calculer tes objectifs :</p>${[['kg','Poids (kg)'],['cm','Taille (cm)'],['age','Âge']].map(([i,l])=>`<label>${l}<input id="n-${i}" inputmode="decimal" value="${P[i]||''}"></label>`).join('')}
 <label>Sexe<select id="n-sexe"><option value="h">Homme</option><option value="f"${P.sexe==='f'?' selected':''}>Femme</option></select></label>
 <label>Activité (séances comprises)<select id="n-act">${[[1.4,'Plutôt assis'],[1.55,'Modérée'],[1.7,'Très active']].map(([v,l])=>`<option value="${v}"${(P.act||1.55)==v?' selected':''}>${l}</option>`).join('')}</select></label><button class="main" data-n="prof">Valider</button>`;}
 else{const T=tot(),d=day();
 h+=[['Calories','k','kcal'],['Protéines','p','g'],['Glucides','g','g'],['Lipides','l','g'],['Boissons','e','ml']].map(([l,i,u])=>`<div class="nb"><span>${l}</span><b>${Math.round(T[i])} / ${G[i]} ${u}</b><i><u style="width:${Math.min(100,T[i]/G[i]*100)}%"></u></i></div>`).join('');
 h+=`<h3>Quoi faire</h3>${advice().map(a=>`<p class="na">${a}</p>`).join('')}
 <button data-n="crea">${d.crea?'Annuler la créatine':'J’ai pris ma créatine'}</button> <button data-n="water">+ 250 ml d’eau</button>
 <h3>Qu’est-ce que tu as mangé ou bu ?</h3><input id="n-txt" placeholder="ex. une assiette de pâtes avec poulet, 2 œufs"><button class="main" data-n="guess">Estimer</button><input id="n-q" placeholder="Nom ou code-barres"><button data-n="off">Chercher un produit du commerce</button><div id="n-res"></div>
 <h3>Aujourd’hui</h3>${d.f.map((f,i)=>`<div class="nr"><span>${esc(f.n)} · ${f.q} ${f.drink?'ml':'g'} · ${Math.round(f.k*f.q/100)} kcal</span><button data-n="del" data-i="${i}">✕</button></div>`).join('')||'<p>Rien pour l’instant.</p>'}
 <button data-n="edit">Modifier mon profil</button> <button data-n="exp">Copier mes données nutrition</button>`;}
 o.innerHTML=h;if($('#n-q'))results();}
function results(list){const q=($('#n-q').value||'').toLowerCase();found=list||[...D.mine,...BASE].filter(a=>a.n.toLowerCase().includes(q)).slice(0,q?8:5);
 $('#n-res').innerHTML=found.map((a,i)=>`<div class="nr"><span>${esc(a.n)}<small>${Math.round(a.k)} kcal · ${a.p} g prot. /100</small></span><input id="n-q${i}" inputmode="decimal" value="${a.q}"><button data-n="add" data-i="${i}">+</button></div>`).join('')||'<p>Pas dans la liste : lance la recherche produit.</p>';}
async function off(){const q=$('#n-q').value.trim();if(!q)return;$('#n-res').textContent='Recherche…';
 try{const code=/^\d{8,14}$/.test(q);
 const j=await(await fetch(code?`https://world.openfoodfacts.org/api/v2/product/${q}.json`:`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=8`)).json();
 const l=(code?[j.product]:j.products||[]).filter(x=>x&&x.nutriments&&x.nutriments['energy-kcal_100g']!=null).map(x=>{const n=x.nutriments;return{n:(x.product_name_fr||x.product_name||'Produit')+(x.brands?' ('+x.brands.split(',')[0]+')':''),k:+n['energy-kcal_100g'],p:+n.proteins_100g||0,g:+n.carbohydrates_100g||0,l:+n.fat_100g||0,q:+x.serving_quantity||100,drink:/beverages/.test((x.categories_tags||[]).join())}});
 if(l.length)results(l);else $('#n-res').textContent='Aucun résultat avec valeurs nutritionnelles.';
 }catch(e){$('#n-res').textContent='Recherche indisponible, réessaie dans un instant.';}}
const push=(a,q)=>{day().f.push({n:a.n,k:a.k,p:a.p,g:a.g,l:a.l,q,drink:a.drink||DRINK.test(a.n),t:Date.now()});(D.last||(D.last={}))[a.n]=q;if(!BASE.some(b=>b.n===a.n))D.mine=[a,...D.mine.filter(m=>m.n!==a.n)].slice(0,40);save();draw();};
const num=id=>parseFloat(($(id).value||'').replace(',','.'));
document.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;const n=b.dataset.n,i=+b.dataset.i;
 if(n==='open')draw();if(n==='close'){delete D.edit;$('#nutri').remove();}
 if(n==='prof'){const P={kg:num('#n-kg'),cm:num('#n-cm'),age:num('#n-age'),sexe:$('#n-sexe').value,act:+$('#n-act').value};if(!(P.kg>30&&P.cm>100&&P.age>10))return alert('Vérifie poids, taille et âge.');D.p=P;delete D.edit;save();draw();}
 if(n==='edit'){D.edit=1;draw();} if(n==='crea'){day().crea=!day().crea;save();draw();}
 if(n==='water')push(BASE.find(a=>a.n==='Eau'),250);
 if(n==='add'){const q=num('#n-q'+i);if(q>0)push(found[i],q);}
 if(n==='del'){day().f.splice(i,1);save();draw();} if(n==='off')off();
 if(n==='guess'){const r=parse($('#n-txt').value);results(r.out);if(!r.out.length)return;$('#n-res').insertAdjacentHTML('beforeend',`<p>Quantités estimées, corrige si besoin.${r.miss.length?' Non reconnu : '+esc(r.miss.join(', ')):''}</p><button class="main" data-n="all">Tout ajouter</button>`);}
 if(n==='all')found.map((a,j)=>[a,num('#n-q'+j)]).forEach(([a,q])=>{if(q>0)push(a,q);});
 if(n==='exp')navigator.clipboard.writeText(JSON.stringify(D)).then(()=>alert('Copié.'));});
document.addEventListener('input',e=>{if(e.target.id==='n-q')results();});
window.nutriCard=()=>{const a=$('#app');const G=goals(),T=tot();a.insertAdjacentHTML('afterbegin',`<button class="ncard" data-n="open">🍽️ Nutrition <small>${G?`${Math.round(T.k)}/${G.k} kcal · ${Math.round(T.p)}/${G.p} g prot.`:'Configurer'}</small></button>`);};
const st=document.createElement('style');st.textContent=`#nutri{position:fixed;inset:0;z-index:999;overflow:auto;background:var(--bg);color:var(--fg);padding:calc(16px + env(safe-area-inset-top)) 16px 60px}
#nutri button,.ncard{background:var(--surface);color:var(--fg);border:1px solid var(--line-strong);border-radius:12px;padding:10px 14px;font:inherit;margin:4px 0}
.ncard{display:flex;justify-content:space-between;width:calc(100% - 32px);margin:12px 16px;font-weight:600}
#nutri .main{background:var(--accent);color:var(--accent-ink)}
#nutri input,#nutri select{width:100%;font-size:16px;padding:10px;border-radius:10px;border:1px solid var(--line-strong);background:var(--surface);color:var(--fg);margin:4px 0}
.nh,.nr{display:flex;align-items:center;justify-content:space-between;gap:8px}.nr span{flex:1}.nr small{display:block;color:var(--muted)}#nutri .nr input{width:72px}
.nb{display:flex;flex-wrap:wrap;justify-content:space-between;margin:10px 0}.nb i{width:100%;height:8px;background:var(--surface-3);border-radius:8px;overflow:hidden}.nb u{display:block;height:100%;background:var(--accent)}`;
document.head.appendChild(st);
if(window.__fonte)window.__fonte.render();
})();
