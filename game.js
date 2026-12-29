(() => {
const day=d=>new Date(d).toLocaleDateString('sv');
const monday=d=>{const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return day(x)};
function stats(){const W=window.__fonte?.S.workouts||[],N=window.nutriStats?.()||[];
 const prs=W.reduce((n,w)=>n+(w.prs||[]).length,0),sets=W.reduce((n,w)=>n+(w.setCount||0),0);
 const weeks={};W.forEach(w=>{const k=monday(w.startedAt);weeks[k]=(weeks[k]||0)+1});
 // semaines d'affilée à 3 séances ou plus
 let streak=0;const d=new Date();if((weeks[monday(d)]||0)<3)d.setDate(d.getDate()-7);
 while((weeks[monday(d)]||0)>=3){streak++;d.setDate(d.getDate()-7)}
 const prot=N.filter(x=>x.prot).length,crea=N.filter(x=>x.crea).length;
 const xp=W.reduce((n,w)=>n+100+Math.min(w.setCount||0,25)*4+(w.prs||[]).length*50,0)+N.reduce((n,x)=>n+(x.prot?40:0)+(x.eau?15:0)+(x.crea?10:0)+(x.n?10:0),0);
 const lvl=Math.floor(Math.sqrt(xp/150))+1;
 const today=N.find(x=>x.k===day(Date.now()))||{},trained=W.some(w=>day(w.startedAt)===day(Date.now()));
 return{W,prs,sets,streak,prot,crea,xp,lvl,today,trained,week:weeks[monday(Date.now())]||0,base:150*(lvl-1)**2,next:150*lvl**2};}
const RANK=['Recrue','Apprenti','Régulier','Costaud','Athlète','Machine','Titan','Légende'];
const rank=l=>RANK[Math.min(RANK.length-1,Math.floor((l-1)/3))];
const BADGES=[['🏁','Première séance',s=>s.W.length,1],['🔟','10 séances',s=>s.W.length,10],['💯','100 séances',s=>s.W.length,100],['🏆','5 records',s=>s.prs,5],['🧱','500 séries',s=>s.sets,500],['🔥','4 semaines d’affilée',s=>s.streak,4],['🍗','7 jours de protéines atteintes',s=>s.prot,7],['💊','30 jours de créatine',s=>s.crea,30]];
const bar=(v,m)=>`<i class="gbar"><u style="width:${Math.min(100,v/m*100)}%"></u></i>`;
function draw(){let o=document.getElementById('game');if(!o){o=document.createElement('div');o.id='game';document.body.appendChild(o)}
 const s=stats();const q=[['Faire ta séance (ou repos prévu)',s.trained,'+100 XP et plus'],['Atteindre tes protéines',s.today.prot,'+40 XP'],['Boire assez',s.today.eau,'+15 XP'],['Prendre ta créatine',s.today.crea,'+10 XP']];
 o.innerHTML=`<div class="ghead"><h2>Mon perso</h2><button data-g="close">Fermer</button></div>
 <section class="gc ghero"><div class="glvl">${s.lvl}</div><b>${rank(s.lvl)}</b><small>${s.xp} XP · encore ${s.next-s.xp} XP pour le niveau ${s.lvl+1}</small>${bar(s.xp-s.base,s.next-s.base)}</section>
 <section class="gc"><h3>Quêtes du jour</h3>${q.map(([t,ok,x])=>`<p class="${ok?'gok':''}"><span>${ok?'✅':'⬜'} ${t}</span><small>${x}</small></p>`).join('')}</section>
 <section class="gc"><h3>Défi de la semaine</h3><p><span>4 séances</span><small>${s.week}/4</small></p>${bar(s.week,4)}<p><span>Série en cours</span><small>🔥 ${s.streak} sem.</small></p></section>
 <section class="gc"><h3>Badges</h3><div class="gbad">${BADGES.map(([e,n,f,m])=>`<div class="${f(s)>=m?'':'off'}"><span>${e}</span>${n}<small>${Math.min(f(s),m)}/${m}</small></div>`).join('')}</div></section>`;}
window.gameCard=()=>{const w=document.querySelector('#app')?.firstElementChild;if(!w?.lastElementChild)return;const s=stats();
 w.lastElementChild.insertAdjacentHTML('beforebegin',`<button class="gcard" data-g="open"><span>🎮 Niveau ${s.lvl} · ${rank(s.lvl)}<small>${s.xp} XP · 🔥 ${s.streak} sem.</small>${bar(s.xp-s.base,s.next-s.base)}</span></button>`);};
document.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;if(b.dataset.g==='open')draw();else document.getElementById('game').remove();});
const st=document.createElement('style');st.textContent=`#game{position:fixed;inset:0;z-index:999;overflow:auto;background:var(--bg);color:var(--fg);padding:calc(12px + env(safe-area-inset-top)) 16px calc(40px + env(safe-area-inset-bottom))}
.gc,.gcard{background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:16px;margin:12px auto;max-width:520px;color:var(--fg)}
.gcard{display:block;width:100%;box-sizing:border-box;font:inherit;font-weight:600;text-align:left}.gcard small,.ghero small{display:block;color:var(--muted);font-weight:400}
.ghead,.gc p{display:flex;justify-content:space-between;align-items:center;gap:8px}.gc h3{margin:0}.gc small{color:var(--muted)}.gok span{color:var(--up)}
#game button{background:var(--surface-2);color:var(--fg);border:0;border-radius:12px;padding:10px 14px;font:inherit}
.ghero{text-align:center}.glvl{width:96px;height:96px;margin:0 auto 8px;border-radius:50%;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;font-size:40px;font-weight:800}
.gbar{display:block;height:8px;background:var(--surface-3);border-radius:8px;overflow:hidden;margin-top:8px}.gbar u{display:block;height:100%;background:var(--accent)}
.gbad{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}.gbad div{background:var(--surface-2);border-radius:14px;padding:12px;text-align:center;font-size:13px}.gbad span{display:block;font-size:28px}.gbad small{display:block}.gbad .off{opacity:.4;filter:grayscale(1)}`;
document.head.appendChild(st);window.__fonte?.render();
})();
