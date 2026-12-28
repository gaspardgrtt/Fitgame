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
Eau,0,0,0,0,250
Galette des rois,440,7,36,30,80
Frangipane,430,8,30,31,60
Éclair au chocolat,260,6,30,13,100
Chou à la crème,290,6,28,17,80
Millefeuille,310,4,35,17,110
Tarte aux pommes,250,3,35,11,120
Tarte au citron,330,4,40,17,110
Tiramisu,290,5,28,17,120
Mousse au chocolat,230,6,24,12,100
Crème brûlée,300,4,20,22,120
Flan pâtissier,200,5,30,7,130
Far breton,220,6,35,6,120
Broyé du Poitou,490,6,62,24,40
Riz au lait,120,3,20,3,150
Cheesecake,320,6,26,21,110
Brownie,430,5,50,23,60
Muffin,390,6,47,20,90
Donut,420,6,45,24,60
Gaufre,370,7,45,18,70
Madeleine,440,6,52,23,25
Financier,450,7,45,27,30
Macaron,420,8,50,21,15
Quatre-quarts,420,6,48,23,60
Chausson aux pommes,340,4,40,18,100
Pain aux raisins,340,6,48,14,110
Chouquette,350,8,40,17,12
Bûche de Noël,330,5,40,17,90
Chocolatine,430,8,46,23,70
Bonbons,350,5,80,0,30
Kinder,560,9,53,35,21
Oreo,480,5,69,20,33
BN,460,6,70,17,36
Prince,465,7,69,17,40
Granola,450,9,62,18,60
Fromage râpé,390,27,1,31,30
Chèvre,270,17,1,22,40
Roquefort,370,19,1,32,30
Saucisson,420,26,1,35,40
Pâté,330,13,2,30,50
Rillettes,420,15,1,40,40
Foie gras,460,7,4,46,40
Chorizo,450,24,2,38,30
Jambon cru,230,28,0,13,50
Huîtres,70,9,4,2,100
Saumon fumé,180,22,0,10,60
Cacahuètes apéro,620,26,12,50,30
Crackers,470,9,62,20,30
Olives,150,1,3,15,30
Guacamole,160,2,4,15,50
Houmous,290,7,12,23,50
Pop-corn,450,9,60,18,40
Nachos,500,7,60,26,80
Hot-dog,270,10,23,15,150
Wrap poulet,210,11,23,8,220
Nems,220,8,22,11,70
Samoussa,260,8,28,13,60
Raviolis,100,4,14,3,300
Gratin dauphinois,150,4,12,9,250
Tartiflette,190,9,11,12,350
Fondue savoyarde,260,13,10,17,250
Choucroute,120,7,4,8,400
Cassoulet,170,10,11,9,350
Blanquette de veau,120,12,4,6,350
Bœuf bourguignon,130,14,4,6,300
Poulet curry,130,12,5,7,300
Chili con carne,120,9,10,5,350
Tartare de bœuf,180,19,1,11,180
Poisson pané,220,13,17,11,100
Moules,120,18,5,3,200
Salade César,160,9,7,11,300
Taboulé,160,4,22,6,200
Galette bretonne,190,10,18,9,200
Crêpe au Nutella,340,6,42,17,100
Nouilles instantanées,450,9,60,19,85
Ramen,90,5,11,3,500
Burrito,200,10,23,8,350
Big Mac,230,12,19,12,215
McNuggets,260,15,17,15,100
Potatoes,210,3,28,10,150
Dinde rôtie,160,29,0,5,150
Chapon,220,27,0,12,150
Marrons,180,3,35,2,80
Ananas,52,0.5,12,0.1,150
Mangue,65,0.8,14,0.3,150
Pêche,40,0.9,9,0.3,150
Melon,35,0.8,7,0.2,200
Pastèque,32,0.6,7,0.2,250
Dattes,280,2,65,0.4,30
Champagne,80,0.3,1.5,0,125
Pastis,270,0,3,0,30
Cidre,45,0,3,0,250
Cocktail,150,0,18,0,200
Smoothie,60,0.8,13,0.3,250
Chocolat chaud,80,3.5,11,2.5,250
Sirop à l'eau,30,0,7.5,0,250
Thé glacé,30,0,7,0,330
Semoule cuite,120,4,24,0.5,200
Quinoa cuit,120,4.4,19,1.9,180
Boulgour cuit,110,3.5,22,0.4,180
Gnocchi,170,4,35,1,200
Purée,90,2,13,3,200
Pain de mie,270,8,49,4,60
Pain complet,245,10,42,3,60
Croissant,420,8,45,22,60
Pain au chocolat,430,8,46,23,70
Crêpe,210,6,28,8,60
Céréales,390,8,78,5,50
Muesli,390,10,62,10,60
Brioche,370,8,50,15,50
Escalope panée,260,17,17,13,120
Cordon bleu,240,14,16,13,125
Nuggets,270,14,18,16,120
Saucisse,290,14,2,25,100
Merguez,300,16,1,26,100
Lardons,270,16,1,22,75
Côte de porc,230,27,0,14,140
Rôti de porc,190,28,0,8,120
Bavette,170,27,0,7,150
Cabillaud,90,20,0,1,130
Crevettes,100,23,0,1,100
Sardines,200,22,0,12,90
Surimi,110,9,11,3,90
Tofu,125,13,2,7,125
Pois chiches,140,8,19,2.5,180
Haricots rouges,115,8,16,0.5,180
Mozzarella,250,18,1,19,60
Camembert,280,20,0,22,30
Comté,415,27,0,34,30
Feta,265,15,1,22,50
Crème fraîche,290,2.4,3,30,30
Petit suisse,140,9,3,10,60
Crème dessert,125,3,19,4,125
Compote,70,0.3,16,0.2,100
Orange,47,0.9,9,0.1,160
Clémentine,47,0.8,9,0.2,70
Fraise,30,0.7,6,0.3,150
Raisin,70,0.7,16,0.2,150
Kiwi,60,1.1,11,0.6,80
Poire,55,0.4,12,0.3,150
Avocat,170,2,2,17,100
Tomate,19,0.9,3,0.3,120
Carotte,36,0.8,7,0.3,100
Ratatouille,55,1.2,5,3,200
Soupe,40,1.2,6,1,300
Noix de cajou,590,18,27,46,30
Cacahuètes,620,26,12,50,30
Miel,320,0.4,80,0,20
Confiture,250,0.4,60,0.1,20
Sucre,400,0,100,0,5
Mayonnaise,700,1,1,77,15
Ketchup,110,1.2,24,0.2,15
Pesto,450,5,6,45,30
Sauce tomate,60,1.6,8,2,100
Vinaigrette,450,0.5,4,48,15
Lasagnes,140,8,12,7,350
Pâtes bolognaise,140,7,17,5,350
Pâtes carbonara,190,8,20,9,350
Hachis parmentier,120,7,11,5,350
Couscous,140,8,16,5,400
Riz cantonais,170,6,24,5,300
Paella,150,8,20,4,350
Sushi,145,6,28,1,200
Tacos,240,11,23,12,450
Sandwich jambon beurre,265,11,32,10,220
Panini,250,11,30,9,200
Croque-monsieur,260,13,20,14,160
Quiche,270,9,19,18,200
Omelette,160,11,1,12,150
Raclette,300,15,15,20,350
Glace,210,3.5,25,11,100
Gâteau au chocolat,420,6,45,24,80
Cookie,480,5,62,23,40
Barre protéinée,370,33,35,11,60
Chips,540,6,50,34,40
Jus de pomme,45,0.1,11,0,250
Lait d'amande,24,0.5,3,1.1,250
Boisson énergisante,45,0,11,0,250
Vin,85,0.1,2.6,0,125`.split('\n').map(l=>{const [n,k,p,g,l_,q]=l.split(',');return{n,k:+k,p:+p,g:+g,l:+l_,q:+q}});
const DRINK=/^(Eau|Lait|Jus|Soda|Café|Bière|Vin$|Boisson|Champagne|Pastis|Cidre|Cocktail|Smoothie|Chocolat chaud|Sirop|Thé glacé)/;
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
 text.split(/[;+\n]|,(?!\d)|\bet\b|\bavec\b|\baux? (?=poulet|thon|saumon|jambon|boeuf)/i).map(x=>norm(x).trim()).filter(Boolean).forEach(x=>{
  const one=t=>t.replace(/(\w{3,})[sx]\b/g,'$1'),core=b=>one(norm(b.n).replace(/\(.*\)| cuite?s?\b| nature\b| 3%| 5%/g,'').trim()),sx=one(x);
  let a=BASE.filter(b=>new RegExp('\\b'+core(b)+'\\b').test(sx)).sort((m,n)=>core(n).length-core(m).length)[0];
  if(!a){const al=ALIAS.find(([r])=>new RegExp('\\b(?:'+r+')').test(x));if(!al)return miss.push(x);a=BASE.find(b=>b.n.startsWith(al[1]));}
  const g=x.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|cl|l)\b/);
  const m=x.match(/^(\d+(?:[.,]\d+)?|une?|deux|trois|quatre|cinq|six|demi)\b/);
  const n=m?(NB[m[1]]??parseFloat(m[1].replace(',','.'))):null;
  const u=UNITS.find(([r])=>new RegExp('\\b(?:'+r+')\\b').test(x));
  const size=/petit/.test(x)?.7:/gros|grand|enorme/.test(x)?1.4:1;
  let q;
  if(g)q=parseFloat(g[1].replace(',','.'))*({kg:1000,l:1000,cl:10}[g[2]]||1);
  else if(u)q=(u[1]||(a.n==='Jambon blanc'?40:35))*(n||1)*size;
  else{const unit={'Madeleine':25,'Macaron':15,'Kinder':21,'Oreo':11,'BN':18,'Chouquette':12,'Nems':70,'Huîtres':12,'Nuggets':20,'Merguez':50,'Saucisse':60,'Sushi':30,'Cookie':40,'Œuf (1 = 55 g)':55,'Banane':120,'Pomme':150,'Yaourt nature':125}[a.n];
   q=unit&&n?unit*n*size:(n||size!==1?a.q*(n||1)*size:(D.last?.[a.n]||a.q));}
  if(/^(Vin|Champagne)$/.test(a.n)&&/verre|coupe/.test(x))q=125*(n||1);
  out.push({...a,q:Math.round(q)});});
 return{out,miss};}
let found=[];
function draw(){let o=$('#nutri');if(!o){o=document.createElement('div');o.id='nutri';document.body.appendChild(o);}
 const G=goals();let h=`<div class="nh"><h2>Nutrition</h2><button data-n="close">Fermer</button></div>`;
 if(!G||D.edit){const P=D.p||{};h+=`<p>Pour calculer tes objectifs :</p>${[['kg','Poids (kg)'],['cm','Taille (cm)'],['age','Âge']].map(([i,l])=>`<label>${l}<input id="n-${i}" inputmode="decimal" value="${P[i]||''}"></label>`).join('')}
 <label>Sexe<select id="n-sexe"><option value="h">Homme</option><option value="f"${P.sexe==='f'?' selected':''}>Femme</option></select></label>
 <label>Activité (séances comprises)<select id="n-act">${[[1.4,'Plutôt assis'],[1.55,'Modérée'],[1.7,'Très active']].map(([v,l])=>`<option value="${v}"${(P.act||1.55)==v?' selected':''}>${l}</option>`).join('')}</select></label><button class="main" data-n="prof">Valider</button>`;}
 else{const T=tot(),d=day(),pc=i=>Math.min(100,Math.round(T[i]/G[i]*100));
 h+=`<section class="nc nhero"><div class="nring" style="--p:${pc('k')}"><div><b>${Math.round(T.k)}</b><small>/ ${G.k} kcal</small></div></div>
 <div class="nmac">${[['Protéines','p'],['Glucides','g'],['Lipides','l']].map(([l,i])=>`<div><small>${l}</small><b>${Math.round(T[i])}<em> / ${G[i]} g</em></b><i><u style="width:${pc(i)}%"></u></i></div>`).join('')}</div></section>
 <section class="nc"><div class="nr"><span><b>Boissons</b><small>${(T.e/1000).toFixed(2)} / ${(G.e/1000).toFixed(1)} L</small></span><button data-n="water">+ 250 ml</button></div><i><u style="width:${pc('e')}%"></u></i>
 <div class="nr"><span><b>Créatine</b><small>3 à 5 g par jour</small></span><button data-n="crea" class="${d.crea?'ok':''}">${d.crea?'✓ Prise':'Marquer prise'}</button></div></section>
 <section class="nc"><h3>Ajouter</h3><div class="nchips">${Object.keys(D.last||{}).filter(x=>x!=='Eau').slice(-8).reverse().map(x=>`<button data-n="quick" data-f="${esc(x)}">+ ${esc(x.replace(/ \(.*/,''))}</button>`).join('')}</div><input id="n-txt" placeholder="Ex. assiette de pâtes, poulet, 2 œufs"><button class="main" data-n="guess">Estimer</button>
 <input id="n-q" placeholder="Ou un aliment, un code-barres"><button data-n="off">Chercher un produit du commerce</button><div id="n-res"></div></section>
 <section class="nc"><h3>Quoi faire</h3>${advice().filter(a=>!/réatine/.test(a)).map(a=>`<p>${a}</p>`).join('')}</section>
 <section class="nc"><h3>Aujourd’hui</h3>${d.f.map((f,i)=>`<div class="nr"><span>${esc(f.n)}<small>${f.q} ${f.drink?'ml':'g'} · ${Math.round(f.k*f.q/100)} kcal</small></span><button data-n="del" data-i="${i}" aria-label="Supprimer">✕</button></div>`).join('')||'<p>Rien pour l’instant.</p>'}</section>
 <div class="nfoot"><button data-n="edit">Modifier mon profil</button><button data-n="exp">Copier mes données</button></div>`;}
 o.innerHTML=h;if($('#n-q'))results();}
function results(list){const q=($('#n-q').value||'').toLowerCase();found=list||[...D.mine,...BASE].filter(a=>a.n.toLowerCase().includes(q)).slice(0,q?8:5);
 $('#n-res').innerHTML=found.map((a,i)=>`<div class="nr"><span>${esc(a.n)}<small>${Math.round(a.k)} kcal · ${a.p} g prot. /100</small></span><input id="n-q${i}" inputmode="decimal" value="${a.q}"><button data-n="add" data-i="${i}">+</button></div>`).join('')||'<p>Pas dans la liste : lance la recherche produit.</p>';}
async function lookup(q){const code=/^\d{8,14}$/.test(q);
 const j=await(await fetch(code?`https://world.openfoodfacts.org/api/v2/product/${q}.json`:`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=8`)).json();
 const l=(code?[j.product]:j.products||[]).filter(x=>x&&x.nutriments&&x.nutriments['energy-kcal_100g']!=null).map(x=>{const n=x.nutriments;return{n:(x.product_name_fr||x.product_name||'Produit')+(x.brands?' ('+x.brands.split(',')[0]+')':''),k:+n['energy-kcal_100g'],p:+n.proteins_100g||0,g:+n.carbohydrates_100g||0,l:+n.fat_100g||0,q:+x.serving_quantity||100,drink:/beverages/.test((x.categories_tags||[]).join())}});
 return l;}
async function off(){const q=$('#n-q').value.trim();if(!q)return;$('#n-res').textContent='Recherche…';
 try{const l=await lookup(q);if(l.length)results(l);else $('#n-res').textContent='Aucun résultat avec valeurs nutritionnelles.';}catch(e){$('#n-res').textContent='Recherche indisponible, réessaie dans un instant.';}}
async function guess(){const r=parse($('#n-txt').value),miss=[];if(r.miss.length)$('#n-res').textContent='Recherche des aliments inconnus…';
 for(const m of r.miss){const name=m.replace(/^([\d.,]+\s*(g|ml)?|une?|des|du)\s+(de |d')?/,'');let p;try{p=(await lookup(name))[0]}catch(e){}
  if(p){const g=m.match(/(\d+)\s*(g|ml)\b/);r.out.push({...p,q:g?+g[1]:p.q,n:p.n+' ⚠️ à vérifier'});}else miss.push(m);}
 if(!$('#n-res'))return;results(r.out);
 $('#n-res').insertAdjacentHTML('beforeend',`${miss.length?`<p>Introuvable : ${esc(miss.join(', '))}</p>`:''}${r.out.length?'<p>Vérifie les quantités.</p><button class="main" data-n="all">Tout ajouter</button>':''}`);}
const push=(a,q)=>{day().f.push({n:a.n,k:a.k,p:a.p,g:a.g,l:a.l,q,drink:a.drink||DRINK.test(a.n),t:Date.now()});(D.last||(D.last={}))[a.n]=q;if(!BASE.some(b=>b.n===a.n))D.mine=[a,...D.mine.filter(m=>m.n!==a.n)].slice(0,40);save();draw();};
const num=id=>parseFloat(($(id).value||'').replace(',','.'));
document.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;const n=b.dataset.n,i=+b.dataset.i;
 if(n==='open')draw();if(n==='close'){delete D.edit;$('#nutri').remove();window.__fonte?.render();}
 if(n==='prof'){const P={kg:num('#n-kg'),cm:num('#n-cm'),age:num('#n-age'),sexe:$('#n-sexe').value,act:+$('#n-act').value};if(!(P.kg>30&&P.cm>100&&P.age>10))return alert('Vérifie poids, taille et âge.');D.p=P;delete D.edit;save();draw();}
 if(n==='edit'){D.edit=1;draw();} if(n==='crea'){day().crea=!day().crea;save();draw();}
 if(n==='water')push(BASE.find(a=>a.n==='Eau'),250);
 if(n==='add'){const q=num('#n-q'+i);if(q>0)push(found[i],q);}
 if(n==='del'){day().f.splice(i,1);save();draw();} if(n==='off')off();
 if(n==='guess')guess();
 if(n==='quick'){const f=[...D.mine,...BASE].find(f=>f.n===b.dataset.f);if(f)push(f,D.last?.[f.n]||f.q);}
 if(n==='all')found.map((a,j)=>[a,num('#n-q'+j)]).forEach(([a,q])=>{if(q>0)push(a,q);});
 if(n==='exp')navigator.clipboard.writeText(JSON.stringify(D)).then(()=>alert('Copié.'));});
document.addEventListener('input',e=>{if(e.target.id==='n-q')results();});
window.nutriCard=()=>{const w=$('#app').firstElementChild;if(!w)return;const G=goals(),T=tot();
 const html=`<button class="ncard" data-n="open"><span>🍽️ Nutrition<small>${G?`${Math.round(T.k)} / ${G.k} kcal · ${Math.round(T.p)} / ${G.p} g de protéines`:'Configurer mes objectifs'}</small></span><b>›</b></button>`;
 w.lastElementChild?w.lastElementChild.insertAdjacentHTML('beforebegin',html):w.insertAdjacentHTML('beforeend',html);};
const st=document.createElement('style');st.textContent=`#nutri{position:fixed;inset:0;z-index:999;overflow:auto;overscroll-behavior:contain;background:var(--bg);color:var(--fg);padding:calc(12px + env(safe-area-inset-top)) 16px calc(40px + env(safe-area-inset-bottom))}
#nutri>*{max-width:520px;margin-left:auto;margin-right:auto}
.nc,.ncard{background:var(--surface);border:1px solid var(--line);border-radius:20px}.nc{padding:16px;margin-top:12px}
#nutri h2,#nutri h3{margin:0 0 4px}#nutri p{margin:8px 0;line-height:1.45}
#nutri button{background:var(--surface-2);color:var(--fg);border:0;border-radius:12px;padding:10px 14px;font:inherit;font-weight:600}
#nutri button.main{background:var(--accent);color:var(--accent-ink);width:100%;margin-bottom:12px}#nutri button.ok{background:var(--accent-soft);color:var(--accent)}
#nutri input,#nutri select{box-sizing:border-box;width:100%;font-size:16px;padding:12px;border-radius:12px;border:1px solid var(--line-strong);background:var(--surface);color:var(--fg);margin:8px 0}
.nh,.nr,.ncard{display:flex;align-items:center;justify-content:space-between;gap:10px}.nr{padding:8px 0}.nr span{flex:1;min-width:0}
.nr small,.ncard small{display:block;color:var(--muted);font-weight:400}#nutri .nr input{width:72px;margin:0}
.ncard{width:100%;box-sizing:border-box;padding:14px 16px;margin:12px 0;color:var(--fg);font:inherit;font-weight:600;text-align:left}
.nhero{display:flex;flex-direction:column;align-items:center;gap:16px}
.nring{width:150px;height:150px;border-radius:50%;background:conic-gradient(var(--accent) calc(var(--p)*1%),var(--surface-3) 0);display:grid;place-items:center}
.nring>div{width:122px;height:122px;border-radius:50%;background:var(--surface);display:flex;flex-direction:column;align-items:center;justify-content:center}.nring b{font-size:30px}
.nring small,.nmac small{color:var(--muted)}.nmac{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%}.nmac em{font-style:normal;font-weight:400;font-size:12px;color:var(--muted)}.nmac b{display:block}
#nutri i{display:block;height:6px;background:var(--surface-3);border-radius:6px;overflow:hidden;margin-top:4px}#nutri i u{display:block;height:100%;background:var(--accent)}
.nchips{display:flex;gap:8px;overflow-x:auto;margin-top:6px}#nutri .nchips button{white-space:nowrap;border-radius:99px;padding:8px 12px;font-size:14px}
#nutri .nh{position:sticky;top:0;z-index:2;background:var(--bg);padding:8px 0}#n-res .nr{border-bottom:1px solid var(--line)}
.nfoot{display:flex;gap:8px;justify-content:center;margin-top:16px}`;
document.head.appendChild(st);
if(window.__fonte)window.__fonte.render();
})();
window.nutriStats=()=>{const G=goals();return Object.entries(D.days).map(([k,d])=>{const t=d.f.reduce((t,f)=>{t.p+=f.p*f.q/100;if(f.drink)t.e+=f.q;return t},{p:0,e:0});
 return{k,crea:!!d.crea,n:d.f.length,prot:!!G&&t.p>=G.p*.95,eau:!!G&&t.e>=G.e*.9};});};
