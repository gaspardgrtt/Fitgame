(() => {
const K='fonte-prepa';
const PH=[
 ['Bloc 1 · Base (sem. 1-4)','3 séries de 8-12 reps, garde 2-3 reps en réserve. Priorité à la technique.'],
 ['Bloc 2 · Volume (sem. 5-8)','4 séries sur le 1er exercice, 3 sur les autres, 8-15 reps, 1-2 reps en réserve.'],
 ['Bloc 3 · Force + volume (sem. 9-12)','1er exercice en 4 × 5-8, le reste en 8-12, 1-2 reps en réserve. Semaine 12 allégée (moitié des séries).']];
const DAYS={
 'poussée a':'Développé couché, développé incliné haltères, développé militaire, élévations latérales, extension triceps poulie',
 'tirage a':'Tractions ou tirage vertical, rowing barre, oiseau, curl barre, presse à cuisses, leg curl',
 'poussée b':'Développé incliné, dips, développé épaules haltères, élévations latérales, barre au front, squat',
 'tirage b':'Rowing haltère, tirage horizontal, face pull, curl incliné, curl marteau, soulevé de terre roumain, mollets'};
let start=+localStorage.getItem(K)||0;
const week=()=>start?Math.floor((Date.now()-start)/6048e5)+1:0;
const phase=()=>PH[Math.min(2,Math.floor((Math.max(1,week())-1)/4))];
const prog=()=>{const w=week();return `**Prépa transfo 12 semaines** ${w?`(semaine ${Math.min(w,12)}${w>12?', terminée : refais un cycle':''})`:''}\n\n**${phase()[0]}** : ${phase()[1]}\n\n`+
 Object.entries(DAYS).map(([n,e])=>`**${n[0].toUpperCase()+n.slice(1)}** : ${e}.`).join('\n\n')+
 `\n\nCardio : 2 × 20 min tranquille. Repos : 2-3 min sur les gros exercices, 60-90 s sur les autres. Quand tu atteins le haut de la fourchette sur toutes les séries, monte la charge d'environ 2,5 %.`+(w?'':'\n\nÉcris « commencer la prépa » pour lancer la semaine 1.');};
const FAQ=[
 [/echauff/,'Échauffement : 5 min de cardio doux, mobilité épaules et hanches, puis 2-3 séries montantes sur le premier exercice.'],
 [/echec/,"Pas besoin d'aller à l'échec partout : garde 1-3 reps en réserve. L'échec, seulement sur une dernière série d'isolation."],
 [/stagn|plateau|progresse (plus|pas)/,'Si tu stagnes 2-3 semaines : vérifie sommeil et calories, puis ajoute 1 ou 2 séries par semaine sur le muscle, ou fais une semaine allégée si tu es cramé.'],
 [/sommeil|dormir/,'Vise 7 à 9 h de sommeil : c’est là que tu récupères.'],
 [/combien de series|volume/,'Pour la masse, vise environ 10 séries ou plus par muscle et par semaine, réparties sur au moins 2 séances.'],
 [/seche|abdos visibles|perdre du gras/,'Termine d’abord ta prise de masse. Une sèche se fait ensuite, doucement, en gardant les charges et les protéines.'],
 [/courbatur/,'Des courbatures ne sont pas un signe de bonne séance. Tu peux t’entraîner léger ; une douleur vive ou articulaire, tu arrêtes et tu fais voir.']];
window.prepaAnswer=s=>{
 if(/commencer (la )?prepa/.test(s)){start=Date.now();localStorage.setItem(K,start);return 'C’est parti, semaine 1.\n\n'+prog();}
 if(/prepa|transfo|programme (complet|12)/.test(s))return prog();
 const f=FAQ.find(([r])=>r.test(s));return f?f[1]:null;};
})();
