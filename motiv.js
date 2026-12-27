(() => {
const SET=['Belle série. Garde ce rythme.','Tu es là et tu le fais, c’est ça qui compte.','Qualité avant quantité, et là tu as les deux.','Encore un pas vers la version plus costaud.','Propre. La suivante, encore mieux 💪','Une de plus dans la banque.','Contrôle la descente, c’est là que ça compte.','Tu construis, série après série.','Solide. Respire, récupère.','Technique d’abord, l’ego après.','Les pecs ont reçu le message 🔥','Régulier comme ça, ça va payer.'];
const APP=['Petit à petit, les charges montent.','Aujourd’hui aussi, ça compte.','Les gros changements viennent de petites séances répétées.','Le plus dur, c’est de venir. Le reste suit.','La régularité bat la motivation.','Bien manger et bien dormir, ça fait aussi partie du programme.','Un repos prévu, c’est pas un jour perdu.','Compare-toi à toi d’il y a un mois.'];
const pick=l=>{let seen=[];try{seen=JSON.parse(localStorage.getItem('fonte-motiv-vus'))||[]}catch(e){}
 let left=l.filter(m=>!seen.includes(m));if(!left.length){seen=seen.filter(m=>!l.includes(m));left=l;}
 const m=left[Math.floor(Math.random()*left.length)];localStorage.setItem('fonte-motiv-vus',JSON.stringify([...seen,m]));return m;};
let last=0,count=0,session;
let timer;
function show(t){ if(localStorage.getItem('fonte-motiv-off'))return;
 document.getElementById('motiv')?.remove();
 const d=document.createElement('div');d.id='motiv';
 d.style.cssText='position:fixed;left:16px;right:16px;top:calc(12px + env(safe-area-inset-top));z-index:998;background:var(--surface);color:var(--fg);border:1px solid var(--line-strong);border-left:4px solid var(--accent);border-radius:12px;padding:12px 14px;display:flex;gap:10px;align-items:center;justify-content:space-between';
 const s=document.createElement('span');s.textContent=t;
 const b=document.createElement('button');b.textContent='Couper';b.style.cssText='background:none;border:0;color:var(--muted);font:inherit';
 b.onclick=()=>{localStorage.setItem('fonte-motiv-off','1');d.remove();};
 d.append(s,b);document.body.appendChild(d);clearTimeout(timer);timer=setTimeout(()=>d.remove(),3500);}
const done=()=>(window.__fonte?.S.active?.exercises||[]).reduce((n,x)=>n+(x.sets||[]).filter(s=>s.done).length,0);
document.addEventListener('click',e=>{if(!e.target.closest('[data-a="set-done"]'))return;const before=done();
 setTimeout(()=>{const n=done();const id=window.__fonte?.S.active?.startedAt;if(id!==session){session=id;count=0;}
  if(n>before&&n>=3&&count<2&&Date.now()-last>9e5&&Math.random()<.3){last=Date.now();count++;show(pick(SET));}},50);},true);
setTimeout(()=>{if(Date.now()-(+localStorage.getItem('fonte-motiv-last')||0)>72e6){localStorage.setItem('fonte-motiv-last',Date.now());show(pick(APP));}},1500);
})();
