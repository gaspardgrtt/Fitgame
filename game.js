// Le jeu : tout est calculé à partir des séances déjà enregistrées. Rien n'est modifié dans les données.
(() => {
const F = () => window.__fonte || {}, all = () => (F().S && F().S.workouts) || [];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = v => Math.round(v).toLocaleString('fr-FR');
const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : 0; };
const day = d => new Date(d).toLocaleDateString('sv');
const monday = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return day(x); };
const at = w => w.endedAt || w.startedAt;
const weekNo = k => Math.floor((Date.parse(k + 'T12:00:00Z') / 864e5 + 3) / 7);
const KEY = 'fonte-game';
let G; try { G = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { G = {}; }
G.ko = G.ko || {}; G.own = G.own || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} };

/* ── Règles ── */
const setDmg = s => (s.t != null || s.d != null) ? Math.max(num(s.t) * 40, num(s.d) * 200) : num(s.r) * (num(s.w) > 0 ? num(s.w) : 20);
const nSets = w => Math.max(w.setCount || 0, (w.exercises || []).reduce((n, x) => n + (x.sets || []).length, 0));
const dmg = w => { const d = (w.exercises || []).reduce((n, x) => n + (x.sets || []).reduce((m, s) => m + setDmg(s), 0), 0); return Math.round(d || (w.setCount || 0) * 250); };
const muscleOf = x => { const e = F().exById && F().exById(x.exId); return (e && e.muscle) || x.muscle || ''; };
// Pouvoir équipé : augmente les dégâts de la semaine en cours seulement
const skillOn = () => G.skill && G.own['p:' + G.skill] ? G.skill : null;
const mult = (sk, x, z, i, si) => sk === 'echauffe' ? (i === 0 ? 1.5 : 1) : sk === 'jambes' ? (muscleOf(x) === 'jambes' ? 1.5 : 1) : sk === 'cardio' ? (z.t != null || z.d != null ? 2 : 1) : sk === 'combo' ? (si >= 1 ? 1.25 : 1) : sk === 'haut' ? (/^(pecs|dos)$/.test(muscleOf(x)) ? 1.25 : 1) : sk === 'titan' ? 1.2 : 1;
const power = (w, si, sk) => sk && dmg(w) ? Math.round((w.exercises || []).reduce((n, x) => n + (x.sets || []).reduce((m, z, i) => m + setDmg(z) * mult(sk, x, z, i, si), 0), 0) || dmg(w)) : dmg(w);
const BOSSES = [
  ['Flemmosaure', '#4FBF6B', '#2C7A43', 'Il adore quand tu restes au lit.', 'dino'],
  ['Gravitor', '#9A6BFF', '#5B32B8', 'Il rend tout plus lourd.', 'horn'],
  ['Courbatus', '#FF6B5E', '#B32D2D', 'Il attaque toujours le lendemain.', 'spike'],
  ['Le Canapé', '#F09A45', '#A85A17', 'Confortable, donc dangereux.', 'sofa'],
  ['Kilozilla', '#35C2C1', '#13757A', 'Il mange des disques de 20 au petit-déj.', 'dino'],
  ['Docteur Excuse', '#A9B4C8', '#5E6A82', '« Promis, j’irai demain. »', 'ghost'],
  ['Crampador', '#F5CB3D', '#B0850C', 'Il frappe quand tu oublies de boire.', 'spike'],
  ['Baron Plateau', '#5B8DEF', '#2A4FA3', 'Il bloque tes charges depuis des semaines.', 'crown']
];
const QUESTS = [
  ['Faire 3 séances', 3, W => W.length], ['Valider 45 séries', 45, W => W.reduce((n, w) => n + nSets(w), 0)],
  ['Travailler 5 muscles différents', 5, W => mus(W).size], ['Battre un record', 1, W => W.reduce((n, w) => n + (w.prs || []).length, 0)],
  ['Faire travailler tes jambes', 1, W => mus(W).has('jambes') ? 1 : 0], ['Travailler ton dos et tes épaules', 2, W => ['dos', 'epaules'].filter(m => mus(W).has(m)).length]
];
function mus(W) { const s = new Set(); W.forEach(w => (w.exercises || []).forEach(x => { const m = muscleOf(x); if (m && m !== 'cardio' && (x.sets || []).length) s.add(m); })); return s; }
const questsOf = k => { const n = weekNo(k); return [QUESTS[n % 2], QUESTS[2 + n % 2], QUESTS[4 + n % 2]]; };
const bossOf = k => BOSSES[weekNo(k) % BOSSES.length];
const goal = () => (F().S && F().S.settings.weekGoal) || 3;
// Points de vie : environ une semaine normale pour cette personne
function hpOf(k, sorted) {
  const p = sorted.filter(w => monday(at(w)) < k).map(dmg).filter(Boolean).slice(-8);
  return p.length ? Math.max(2000, Math.round(p.reduce((a, b) => a + b, 0) / p.length * goal() * .95 / 100) * 100) : 6000;
}
const RANK = ['Recrue', 'Apprenti', 'Régulier', 'Costaud', 'Athlète', 'Machine', 'Titan', 'Légende'];
const rankI = l => Math.min(RANK.length - 1, Math.floor((l - 1) / 3)), rank = l => RANK[rankI(l)];
const MR = [['À éveiller', '#7C8496', 0], ['Bronze', '#C88452', 1], ['Argent', '#B9C3D3', 30], ['Or', '#F2C14B', 80], ['Platine', '#55D3C4', 180], ['Diamant', '#6FA8FF', 350], ['Titan', '#C77BFF', 700]];
const ML = { pecs: 'Pectoraux', dos: 'Dos', epaules: 'Épaules', biceps: 'Biceps', triceps: 'Triceps', avantbras: 'Avant-bras', jambes: 'Jambes', abdos: 'Abdos' };
const mRank = n => { let i = 0; MR.forEach((r, j) => { if (n >= r[2]) i = j; }); return i; };

function stats(W, before) { // before : état avant la séance, sans la victoire de cette semaine
  W = W || all(); const now = monday(Date.now()), N = (window.nutriStats && window.nutriStats()) || [];
  const sorted = W.slice().sort((a, b) => at(a) - at(b)), weeks = {};
  sorted.forEach(w => { const k = monday(at(w)); (weeks[k] = weeks[k] || []).push(w); });
  const cnt = k => (weeks[k] || []).length;
  let streak = 0; const d = new Date(); if (cnt(monday(d)) < 3) d.setDate(d.getDate() - 7);
  while (cnt(monday(d)) >= 3) { streak++; d.setDate(d.getDate() - 7); }
  let best = streak, run = 0; const ks = Object.keys(weeks).sort();
  if (ks.length) { const c = new Date(ks[0] + 'T12:00:00'); while (day(c) <= now) { run = cnt(day(c)) >= 3 ? run + 1 : 0; best = Math.max(best, run); c.setDate(c.getDate() + 7); } }
  const ko = {}, sk = skillOn(); let quests = 0;
  Object.keys(weeks).forEach(k => { if (weeks[k].reduce((n, w) => n + dmg(w), 0) >= hpOf(k, sorted)) ko[k] = 1; quests += questsOf(k).filter(q => q[2](weeks[k]) >= q[1]).length; });
  Object.keys(G.ko).forEach(k => { if (k !== now || !before) ko[k] = 1; });
  const muscles = {}; Object.keys(ML).forEach(m => muscles[m] = 0);
  W.forEach(w => (w.exercises || []).forEach(x => { const m = muscleOf(x); if (m in muscles) muscles[m] += (x.sets || []).length; }));
  const prs = W.reduce((n, w) => n + (w.prs || []).length, 0), sets = W.reduce((n, w) => n + nSets(w), 0), kos = Object.keys(ko).length;
  const xpOf = kos => W.reduce((n, w) => n + 100 + Math.min(nSets(w), 25) * 4 + (w.prs || []).length * 50, 0) + N.reduce((n, x) => n + (x.prot ? 40 : 0) + (x.eau ? 15 : 0) + (x.crea ? 10 : 0) + (x.n ? 10 : 0), 0) + kos * 200 + quests * 50;
  const hp = hpOf(now, sorted), hit = (weeks[now] || []).reduce((n, w, i) => n + power(w, i, sk), 0);
  const out = xp => { const lvl = Math.floor(Math.sqrt(xp / 150)) + 1;
  return { W, prs, sets, streak, ko, kos, quests, muscles, xp, lvl, base: 150 * (lvl - 1) ** 2, next: 150 * lvl ** 2, now, week: weeks[now] || [], hp, hit, best, left: ko[now] ? 0 : Math.max(0, hp - hit),
    prot: N.filter(x => x.prot).length, crea: N.filter(x => x.crea).length, today: N.find(x => x.k === day(Date.now())) || {}, nutri: !!window.nutriStats,
    trained: W.some(w => day(at(w)) === day(Date.now())), tons: W.reduce((n, w) => n + (w.exercises || []).reduce((a, x) => a + (x.sets || []).reduce((b, s) => b + num(s.w) * num(s.r), 0), 0), 0) / 1000 }; };
  if (hit >= hp && !ko[now] && !before) { ko[now] = 1; return Object.assign(out(xpOf(kos + 1)), { kos: kos + 1 }); }
  return out(xpOf(kos));
}
const BADGES = [['🏁', 'Première séance', s => s.W.length, 1], ['🔟', '10 séances', s => s.W.length, 10], ['🎖️', '50 séances', s => s.W.length, 50], ['💯', '100 séances', s => s.W.length, 100],
  ['👊', 'Premier boss vaincu', s => s.kos, 1], ['⚔️', '5 boss vaincus', s => s.kos, 5], ['👑', '20 boss vaincus', s => s.kos, 20], ['🏆', '5 records', s => s.prs, 5], ['🚀', '50 records', s => s.prs, 50],
  ['🧱', '500 séries', s => s.sets, 500], ['🏗️', '2000 séries', s => s.sets, 2000], ['🐘', '100 tonnes', s => Math.floor(s.tons), 100], ['🔥', '4 semaines d’affilée', s => s.best, 4], ['🌋', '12 semaines d’affilée', s => s.best, 12],
  ['🥇', '3 muscles en Or', s => Object.values(s.muscles).filter(n => mRank(n) >= 3).length, 3], ['🍗', '7 jours de protéines atteintes', s => s.prot, 7], ['💊', '30 jours de créatine', s => s.crea, 30]];

/* ── Dessins ── */
function bossSvg(b, mood, sz) { // mood : ok, hurt, ko
  const [, c, d, , t] = b, D = `fill="${d}"`;
  const back = { dino: `<path d="M34 34l6-16 9 12 9-17 9 17 9-12 6 16z" ${D}/>`, horn: `<path d="M34 40C18 34 18 18 24 10c3 11 11 16 20 18zM86 40c16-6 16-22 10-30-3 11-11 16-20 18z" ${D}/>`,
    spike: `<path d="M60 8l8 14 15-7 1 16 17 3-9 14 13 11-14 8 6 15-17 1-4 16-20-6-20 6-4-16-17-1 6-15L7 59l13-11-9-14 17-3 1-16 15 7z" ${D}/>`,
    sofa: `<rect x="22" y="20" width="76" height="44" rx="15" ${D}/>`, ghost: '', crown: '' }[t];
  const body = t === 'sofa' ? `<rect x="26" y="42" width="68" height="46" rx="12" fill="${c}"/><rect x="12" y="46" width="21" height="46" rx="10" ${D}/><rect x="87" y="46" width="21" height="46" rx="10" ${D}/>`
    : t === 'ghost' ? `<path d="M26 98V54a34 34 0 0 1 68 0v44l-11-9-11 9-12-9-12 9-11-9z" fill="${c}"/>` : `<rect x="26" y="26" width="68" height="70" rx="32" fill="${c}"/>`;
  const arms = t === 'sofa' ? '' : `<circle cx="20" cy="68" r="11" ${D}/><circle cx="100" cy="68" r="11" ${D}/>`;
  const feet = t === 'ghost' ? '' : `<rect x="36" y="90" width="18" height="12" rx="6" ${D}/><rect x="66" y="90" width="18" height="12" rx="6" ${D}/>`;
  const X = (x, y) => `<path d="M${x - 6} ${y - 6}l12 12m0-12l-12 12" stroke="#14161C" stroke-width="4" stroke-linecap="round"/>`;
  const eye = (x, y, p) => `<circle cx="${x}" cy="${y}" r="8.5" fill="#fff"/><circle cx="${x + p}" cy="${y + 1}" r="4" fill="#14161C"/>`;
  const face = mood === 'ko' ? X(46, 56) + X(74, 56) + '<path d="M50 78q10-8 20 0" stroke="#14161C" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M62 75q8 2 6 11-6 1-8-9z" fill="#FF7A96"/>'
    : eye(46, 56, 2) + eye(74, 56, -2) + (mood === 'hurt' ? '<path d="M36 44l16-4M84 44l-16-4" stroke="#14161C" stroke-width="4" stroke-linecap="round"/><path d="M48 79q4-6 8 0t8 0 8 0" stroke="#14161C" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M90 40q5 8 0 11-5-3 0-11z" fill="#8FD3FF"/>'
      : '<path d="M36 41l17 7M84 41l-17 7" stroke="#14161C" stroke-width="4.5" stroke-linecap="round"/><path d="M44 73h32q-3 13-16 13T44 73z" fill="#14161C"/><path d="M49 73l4 6 4-6zM63 73l4 6 4-6z" fill="#fff"/>');
  const top = t === 'crown' ? '<path d="M38 30l-4-22 14 10 12-14 12 14 14-10-4 22z" fill="#F5C542"/><circle cx="60" cy="21" r="3.5" fill="#E5484D"/>' : t === 'ghost' ? '<g fill="none" stroke="#14161C" stroke-width="3"><circle cx="46" cy="56" r="13"/><circle cx="74" cy="56" r="13"/></g>' : '';
  return `<svg class="gboss ${mood}" width="${sz}" height="${sz}" viewBox="0 0 120 108" aria-hidden="true"><ellipse cx="60" cy="102" rx="36" ry="5" fill="#000" opacity=".25"/>${back}${arms}${feet}${body}${t === 'sofa' ? '' : '<ellipse cx="46" cy="38" rx="13" ry="6" fill="#fff" opacity=".28" transform="rotate(-24 46 38)"/>'}${face}${top}</svg>`;
}
/* ── Perso : tenues, objets, auras ── */
const HAIRC = { noir: '#1B1B20', brun: '#5B3A25', blond: '#E2B75A', roux: '#C4592A', bleu: '#3E7BFA', rose: '#F272B0' };
const SKINC = { s1: '#F6D2B3', s2: '#E3AE84', s3: '#C58757', s4: '#94603A', s5: '#5E3B25' };
const muscleGold = s => Object.values(s.muscles).filter(n => mRank(n) >= 3).length;
// [identifiant, nom, condition, valeur, objectif] ; sans condition = disponible dès le début
const SLOTS = {
  tenue: ['Tenue', [['debardeur', 'Débardeur'], ['noir', 'Total black', 'Atteins le niveau 3', s => s.lvl, 3], ['rayures', 'Vieux costaud', 'Fais 10 séances', s => s.W.length, 10], ['kimono', 'Kimono', 'Atteins le niveau 7', s => s.lvl, 7], ['heros', 'Super-héros', 'Bats 10 records', s => s.prs, 10], ['armure', 'Armure d’or', '3 muscles au rang Or', muscleGold, 3], ['galaxie', 'Galaxie', 'Atteins le niveau 18', s => s.lvl, 18]]],
  tete: ['Tête', [['bandeau', 'Bandeau'], ['rien', 'Rien'], ['casquette', 'Casquette', 'Atteins le niveau 2', s => s.lvl, 2], ['bonnet', 'Bonnet', 'Fais 5 séances', s => s.W.length, 5], ['lunettes', 'Lunettes', 'Atteins le niveau 5', s => s.lvl, 5], ['viking', 'Casque viking', 'Bats 3 boss', s => s.kos, 3], ['ninja', 'Ninja', 'Bats 8 boss', s => s.kos, 8], ['couronne', 'Couronne', 'Bats 20 boss', s => s.kos, 20]]],
  main: ['Main', [['rien', 'Rien'], ['haltere', 'Haltère', 'Fais ta 1re séance', s => s.W.length, 1], ['shaker', 'Shaker', 'Valide 200 séries', s => s.sets, 200], ['epee', 'Épée', 'Bats 5 boss', s => s.kos, 5], ['marteau', 'Marteau', 'Soulève 100 tonnes', s => Math.floor(s.tons), 100], ['trophee', 'Trophée', 'Bats 30 records', s => s.prs, 30]]],
  dos: ['Dos', [['rien', 'Rien'], ['cape', 'Cape', 'Atteins le niveau 4', s => s.lvl, 4], ['sac', 'Sac de sport', 'Fais 20 séances', s => s.W.length, 20], ['ailes', 'Ailes', 'Bats 10 boss', s => s.kos, 10], ['demon', 'Ailes de démon', 'Atteins le niveau 15', s => s.lvl, 15]]],
  aura: ['Aura', [['rien', 'Aucune'], ['bleue', 'Énergie', 'Atteins le niveau 6', s => s.lvl, 6], ['feu', 'Flammes', '4 semaines d’affilée', s => s.best, 4], ['or', 'Lumière d’or', 'Fais 50 séances', s => s.W.length, 50], ['arc', 'Arc-en-ciel', 'Atteins le niveau 22', s => s.lvl, 22]]],
  coupe: ['Cheveux', [['court', 'Courts'], ['long', 'Longs'], ['afro', 'Afro'], ['crete', 'Crête', 'Bats ton 1er boss', s => s.kos, 1], ['chauve', 'Rasés']]],
  teinte: ['Couleur', [['noir', 'Noir'], ['brun', 'Brun'], ['blond', 'Blond'], ['roux', 'Roux'], ['bleu', 'Bleu', 'Réussis 5 quêtes', s => s.quests, 5], ['rose', 'Rose', 'Réussis 10 quêtes', s => s.quests, 10]]],
  peau: ['Peau', [['s1', 'Teinte 1'], ['s2', 'Teinte 2'], ['s3', 'Teinte 3'], ['s4', 'Teinte 4'], ['s5', 'Teinte 5'], ['alien', 'Alien', 'Bats 12 boss', s => s.kos, 12], ['robot', 'Robot', 'Fais 100 séances', s => s.W.length, 100]]]
};
const BASE = { tenue: 'debardeur', tete: 'bandeau', main: 'rien', dos: 'rien', aura: 'rien', coupe: 'court', teinte: 'noir', peau: 's2' };
const POWERS = [['echauffe', '⚡', 'Départ canon', '1re série de chaque exercice : dégâts × 1,5', 'Atteins le niveau 2', s => s.lvl, 2],
  ['jambes', '🦵', 'Jambes de feu', 'Exercices de jambes : dégâts × 1,5', 'Jambes au rang Argent', s => s.muscles.jambes, 30],
  ['cardio', '🫀', 'Second souffle', 'Cardio : dégâts × 2', 'Atteins le niveau 5', s => s.lvl, 5],
  ['combo', '🔗', 'Enchaînement', 'Dès la 2e séance de la semaine : dégâts × 1,25', 'Bats 5 boss', s => s.kos, 5],
  ['haut', '🛡️', 'Torse d’acier', 'Pecs et dos : dégâts × 1,25', 'Pecs et dos au rang Or', s => Math.min(s.muscles.pecs, s.muscles.dos), 80],
  ['titan', '💥', 'Force de titan', 'Toutes les séries : dégâts × 1,2', 'Atteins le niveau 15', s => s.lvl, 15]];
const lookNow = () => Object.assign({}, BASE, G.look);
const has = (key, it, s) => !it[3] || G.own[key + ':' + it[0]] || it[3](s) >= it[4];
const hasP = (p, s) => G.own['p:' + p[0]] || p[5](s) >= p[6];
function unlocks(s) { // une chose débloquée le reste
  const L = []; Object.entries(SLOTS).forEach(([k, [, items]]) => items.forEach(it => { if (it[3] && it[3](s) >= it[4]) L.push([k + ':' + it[0], it[1], k, it[0]]); }));
  POWERS.forEach(p => { if (p[5](s) >= p[6]) L.push(['p:' + p[0], p[2], 'p', p[0]]); });
  let n = 0; L.forEach(([id]) => { if (!G.own[id]) { G.own[id] = 1; n++; } }); if (n) save(); return L;
}
const fresh = slot => Object.keys(G.own).filter(k => G.own[k] === 1 && (!slot || k.split(':')[0] === slot)).length;

function heroSvg(l, sz, look, cls) {
  const k = look || lookNow(), r = rankI(l), m = r * 1.7, sw = 35 + m, wa = 22 + m * .25, L = 100 - sw, R = 100 + sw, hx = R + 16, hy = 78;
  const skin = k.peau === 'alien' ? '#7BD36A' : k.peau === 'robot' ? '#A9B7CC' : SKINC[k.peau] || SKINC.s2, dk = 'rgba(0,0,0,.16)', hc = HAIRC[k.teinte] || HAIRC.noir;
  const T = { debardeur: ['var(--accent)', '#20232C'], noir: ['#23262F', '#14161C'], rayures: ['#F4F1EA', '#8E1F2D'], kimono: ['#F7F7F4', '#ECECE6'], heros: ['#2558D9', '#C9242F'], armure: ['#E8B23A', '#9C6A14'], galaxie: ['#37206E', '#1C1140'] }[k.tenue] || ['var(--accent)', '#20232C'];
  const p = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const aura = { bleue: '<g class="gaura"><ellipse cx="100" cy="120" rx="86" ry="104" fill="#3FA9FF" opacity=".20"/><ellipse cx="100" cy="120" rx="68" ry="90" fill="#6FD0FF" opacity=".26"/></g>',
    feu: '<g class="gaura"><path d="M100 2c14 28 44 34 46 72 14-6 14-18 12-28 26 34 30 78 10 116-14 28-38 44-68 44s-54-16-68-44C12 124 16 80 42 46c-2 10-2 22 12 28 2-38 32-44 46-72z" fill="#FF6A2B" opacity=".55"/><path d="M100 44c10 22 34 34 38 66 10 44-12 84-38 84s-48-40-38-84c4-32 28-44 38-66z" fill="#FFC23D" opacity=".6"/></g>',
    or: `<g class="gaura">${Array.from({ length: 12 }, (_, i) => `<path d="M100 112L92 0h16z" transform="rotate(${i * 30} 100 112)" fill="#FFD75E" opacity=".34"/>`).join('')}<circle cx="100" cy="112" r="66" fill="#FFE79A" opacity=".3"/></g>`,
    arc: `<g class="gaura" fill="none" stroke-width="9" opacity=".75">${['#FF5B5B', '#FFA63D', '#FFE14D', '#4FD27A', '#4FA8FF', '#B06BFF'].map((c, i) => `<ellipse cx="100" cy="118" rx="${94 - i * 8}" ry="${108 - i * 8}" stroke="${c}"/>`).join('')}</g>` }[k.aura] || '';
  const back = { cape: `<path d="M${L + 8} 92Q100 78 ${R - 8} 92L${R + 14} 204q-14-8-26 0-16-8-29 0-14-8-29 0-12-8-26 0z" fill="#C4233A"/><path d="M${L + 14} 100L${L + 4} 198M${R - 14} 100L${R - 4} 198" stroke="${dk}" stroke-width="5"/>`,
    sac: `<rect x="${L - 12}" y="104" width="34" height="58" rx="12" fill="#2F6F5E"/><rect x="${R - 22}" y="104" width="34" height="58" rx="12" fill="#2F6F5E"/>`,
    ailes: `<g fill="#F5F8FF" stroke="#C3D0EA" stroke-width="2"><path d="M${L + 14} 100C${L - 20} 50 ${L - 50} 60 4 40c-4 34 6 50 18 58-8 2-10 0-14-2 4 24 18 34 32 34-4 4-8 4-12 4 14 16 34 14 52-4z"/><path d="M${R - 14} 100C${R + 20} 50 ${R + 50} 60 196 40c4 34-6 50-18 58 8 2 10 0 14-2-4 24-18 34-32 34 4 4 8 4 12 4-14 16-34 14-52-4z"/></g>`,
    demon: `<g fill="#5A1230" stroke="#2B0716" stroke-width="2"><path d="M${L + 14} 104L30 34Q26 60 2 66q16 14 10 40 16-8 26 6 8-12 22-2 6-6 14 4z"/><path d="M${R - 14} 104L170 34q4 26 28 32-16 14-10 40-16-8-26 6-8-12-22-2-6-6-14 4z"/></g>` }[k.dos] || '';
  const hairBack = k.tete === 'ninja' ? '' : { long: `<path d="M70 50c0-26 60-26 60 0l4 52q-14 8-20-4H86q-6 12-20 4z" fill="${hc}"/>`, afro: `<circle cx="100" cy="44" r="38" fill="${hc}"/>` }[k.coupe] || '';
  const hat = ['casquette', 'bonnet', 'viking', 'ninja'].includes(k.tete);
  const hair = hat || k.coupe === 'chauve' ? '' : k.coupe === 'crete' ? `<path d="M90 36l-4-22 10 8 4-16 6 16 10-8-4 22z" fill="${hc}"/>` : `<path d="M74 54c-4-34 56-34 52 0-4-10-12-14-26-14s-22 4-26 14z" fill="${hc}"/>`;
  const head = { bandeau: '<rect x="75" y="42" width="50" height="8" rx="4" fill="#fff"/><path d="M75 44l-10 3 9 5z" fill="#fff"/>', casquette: '<path d="M74 50c-2-32 54-32 52 0z" fill="var(--accent)"/><path d="M98 50h42q2-9-14-9H98z" fill="#1D2029"/><circle cx="100" cy="27" r="3" fill="#1D2029"/>',
    bonnet: '<path d="M74 48c-4-36 56-36 52 0z" fill="#D9483B"/><rect x="72" y="42" width="56" height="11" rx="5.5" fill="#F5EFE4"/><circle cx="100" cy="17" r="7" fill="#F5EFE4"/>', lunettes: '<path d="M78 54h20v6q0 9-10 9t-10-9zM102 54h20v6q0 9-10 9t-10-9z" fill="#111319"/><path d="M76 56h48" stroke="#111319" stroke-width="4"/><path d="M83 57l6 0-5 7z" fill="#fff" opacity=".45"/>',
    viking: '<path d="M76 38Q54 34 56 8q8 12 24 14zM124 38q22-4 20-30-8 12-24 14z" fill="#F3E7CE"/><path d="M73 50c-3-38 57-38 54 0z" fill="#8D99AE"/><rect x="72" y="43" width="56" height="8" rx="3" fill="#D6A93B"/><rect x="96" y="20" width="8" height="26" rx="3" fill="#D6A93B"/>',
    ninja: '<path d="M73 60c-4-44 58-44 54 0-1 16-10 27-27 27S74 76 73 60z" fill="#1B1E27"/><path d="M126 46l18-8-4 10 8 6z" fill="#C4233A"/><rect x="73" y="36" width="54" height="8" fill="#C4233A"/>' + `<rect x="79" y="51" width="42" height="16" rx="8" fill="${skin}"/>`,
    couronne: '<path d="M76 40l-5-28 16 13 13-18 13 18 16-13-5 28z" fill="#F5C542"/><rect x="76" y="35" width="48" height="7" rx="2" fill="#D89B1E"/><circle cx="100" cy="28" r="4" fill="#E5484D"/><circle cx="85" cy="30" r="3" fill="#4FA8FF"/><circle cx="115" cy="30" r="3" fill="#4FA8FF"/>' }[k.tete] || '';
  const hand = { haltere: `<g transform="translate(${hx + 5} ${hy - 2})"><rect x="-24" y="-3" width="48" height="6" rx="3" fill="#C9D1DF"/><rect x="-27" y="-13" width="12" height="26" rx="4" fill="#E5484D"/><rect x="15" y="-13" width="12" height="26" rx="4" fill="#E5484D"/></g>`,
    shaker: `<g transform="translate(${hx} ${hy - 14})"><path d="M-10-20h20l-3 34H-7z" fill="#DDE6F5"/><path d="M-9-8H9L7 14H-7z" fill="#B98757"/><rect x="-12" y="-28" width="24" height="9" rx="3" fill="var(--accent)"/></g>`,
    epee: `<g transform="translate(${hx} ${hy}) rotate(12)"><path d="M-5-10V-66L0-76l5 10v56z" fill="#DCE6F7"/><path d="M0-10v-62" stroke="#9FB0CC" stroke-width="2"/><rect x="-15" y="-13" width="30" height="7" rx="3" fill="#E0A92E"/><rect x="-3" y="-8" width="6" height="22" rx="3" fill="#6B3E1E"/></g>`,
    marteau: `<g transform="translate(${hx} ${hy}) rotate(10)"><rect x="-4" y="-46" width="8" height="64" rx="4" fill="#7A4A26"/><rect x="-24" y="-66" width="48" height="26" rx="5" fill="#8A95A9"/><rect x="-24" y="-66" width="48" height="8" rx="4" fill="#B7C1D2"/></g>`,
    trophee: `<g transform="translate(${hx} ${hy - 10})" fill="#F5C542"><path d="M-14-34h28q0 24-14 26-14-2-14-26z"/><path d="M-14-30q-12 0-8 10 4 6 12 6M14-30q12 0 8 10-4 6-12 6" fill="none" stroke="#F5C542" stroke-width="4"/><rect x="-3" y="-10" width="6" height="12"/><rect x="-10" y="0" width="20" height="6" rx="2" fill="#D89B1E"/></g>` }[k.main] || '';
  const torso = `M${L + 4} 96Q100 84 ${R - 4} 96L${100 + wa} 150H${100 - wa}Z`;
  const deco = { noir: `<path d="M${100 - wa} 136h${wa * 2}" stroke="#fff" stroke-width="4"/>`, rayures: [104, 118, 132, 146].map(y => `<path d="M${100 - wa - 2} ${y}h${wa * 2 + 4}" stroke="#C4303F" stroke-width="6"/>`).join(''),
    kimono: '<path d="M84 88l18 34 14-34M102 122l-8 30" stroke="#23262F" stroke-width="5" fill="none" stroke-linejoin="round"/>', heros: '<path d="M100 98l6 12 13 2-9.500 9 2 13-11.500-6-11.500 6 2-13-9.500-9 13-2z" fill="#FFD23F"/>',
    armure: `<path d="M100 92v56M${100 - wa} 122h${wa * 2}" stroke="#9C6A14" stroke-width="3.500"/><circle cx="100" cy="112" r="7" fill="#E5484D"/>`, galaxie: '<g fill="#fff"><circle cx="86" cy="106" r="2.200"/><circle cx="112" cy="100" r="1.700"/><circle cx="104" cy="124" r="2.600"/><circle cx="90" cy="134" r="1.700"/><circle cx="116" cy="136" r="2"/></g><path d="M80 126q20-20 40-14" stroke="#C77BFF" stroke-width="4" fill="none" opacity=".8"/>' }[k.tenue]
    || `<path d="M${100 - wa} 110q${wa * .5} 12 ${wa} 2q${wa * .5} 10 ${wa} -2" stroke="${dk}" stroke-width="3" fill="none"/>`;
  const aw = 17 + m * .75, sleeve = ['kimono', 'heros', 'galaxie'].includes(k.tenue) ? T[0] : null, belt = k.tenue === 'kimono' ? '#23262F' : r >= 2 ? '#F2C14B' : T[1];
  return `<svg class="ghs ${cls || ''}" width="${sz}" height="${Math.round(sz * 1.2)}" viewBox="0 -10 200 240" aria-hidden="true"><ellipse cx="100" cy="220" rx="54" ry="8" fill="#000" opacity=".28"/>${aura}<g class="gbody">${back}
  ${p('M87 168L83 204M113 168L117 204', skin, 17 + m * .5)}<rect x="66" y="203" width="30" height="16" rx="8" fill="#F4F6FA"/><rect x="104" y="203" width="30" height="16" rx="8" fill="#F4F6FA"/><path d="M68 216h26M106 216h26" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/>
  <path d="M${100 - wa} 146h${wa * 2}l4 38h-24l-2-14-2 14H${96 - wa}z" fill="${T[1]}" stroke="${T[1]}" stroke-width="5" stroke-linejoin="round"/>
  ${p(`M${L} 102L${L - 13} 128L${L - 3} 152`, skin, aw)}${p(`M${R} 102L${R + 18} 114L${hx} ${hy + 6}`, skin, aw)}<circle cx="${R + 7}" cy="103" r="${8 + m * .55}" fill="${skin}"/>
  ${sleeve ? p(`M${L} 102L${L - 8} 118`, sleeve, aw + 3) + p(`M${R} 102L${R + 10} 109`, sleeve, aw + 3) : ''}
  ${hairBack}<rect x="89" y="74" width="22" height="22" rx="8" fill="${skin}"/><path d="${torso}" fill="${T[0]}" stroke="${T[0]}" stroke-width="12" stroke-linejoin="round"/>${deco}${k.tenue === 'armure' ? `<circle cx="${L}" cy="98" r="${13 + m * .5}" fill="#F3C95C"/><circle cx="${R}" cy="98" r="${13 + m * .5}" fill="#F3C95C"/>` : ''}
  <rect x="${95 - wa}" y="146" width="${wa * 2 + 10}" height="9" rx="3" fill="${belt}"/>
  <circle cx="74" cy="60" r="6" fill="${skin}"/><circle cx="126" cy="60" r="6" fill="${skin}"/><rect x="75" y="32" width="50" height="54" rx="23" fill="${skin}"/>${k.peau === 'robot' ? '<path d="M100 32V14" stroke="#7B8AA3" stroke-width="4"/><circle cx="100" cy="12" r="5" fill="#FF5C5C"/>' : ''}
  ${hair}${k.tete === 'ninja' ? head : ''}<circle cx="90" cy="59" r="3.800" fill="#16181F"/><circle cx="110" cy="59" r="3.800" fill="#16181F"/><circle cx="91.200" cy="57.800" r="1.300" fill="#fff"/><circle cx="111.200" cy="57.800" r="1.300" fill="#fff"/>
  ${k.tete === 'ninja' ? '' : `<path d="M84 51l9 2M116 51l-9 2" stroke="#16181F" stroke-width="3" stroke-linecap="round"/><path d="M91 72q9 7 18 0" stroke="#16181F" stroke-width="3" fill="none" stroke-linecap="round"/>${head}`}
  ${hand}<circle cx="${L - 3}" cy="154" r="${10 + m * .25}" fill="${skin}"/><circle cx="${hx}" cy="${hy}" r="${10 + m * .25}" fill="${skin}"/></g></svg>`;
}
const bar = (v, m, c) => `<i class="gbar ${c || ''}"><u style="width:${Math.max(0, Math.min(100, v / m * 100))}%"></u></i>`;
const mood = (left, hp) => left <= 0 ? 'ko' : left < hp / 2 ? 'hurt' : 'ok';
const stage = (s, hs, bs) => { const b = bossOf(s.now); return `<span class="gstage" style="--b1:${b[1]};--b2:${b[2]}"><span class="ghp"><b>${b[0]}</b><small>${s.left ? `${nf(s.left)} / ${nf(s.hp)} PV` : 'K.O. !'}</small>${bar(s.left, s.hp, 'hp')}</span><span class="gduo">${heroSvg(s.lvl, hs)}${bossSvg(b, mood(s.left, s.hp), bs)}</span></span>`; };

/* ── Accueil ── */
window.gameCard = () => {
  const w = document.querySelector('#app') && document.querySelector('#app').firstElementChild; if (!w || !w.lastElementChild) return;
  const s = stats(); unlocks(s); if (!s.left && !G.ko[s.now]) { G.ko[s.now] = 1; save(); }
  const qd = questsOf(s.now).filter(x => x[2](s.week) >= x[1]).length, n = fresh();
  const ref = w.querySelector(':scope > .wk-card') || w.lastElementChild;
  ref.insertAdjacentHTML('beforebegin', `<button class="gcard" data-g="open" aria-label="Ouvrir le jeu">${stage(s, 124, 112)}<span class="gc-top"><span class="ghex">${s.lvl}</span><span class="gc-n"><span><b>${rank(s.lvl)}</b><small>${nf(s.next - s.xp)} XP avant niv. ${s.lvl + 1}</small></span>${bar(s.xp - s.base, s.next - s.base, 'xp')}</span></span>
  <span class="gc-f"><span>Quêtes ${qd}/3</span>${n ? `<span class="gnew">${n} nouveauté${n > 1 ? 's' : ''}</span>` : '<span>Jouer ›</span>'}</span></button>`);
};

/* ── Page du jeu ── */
const V = { tab: 'combat', slot: 'tenue' };
const TABS = [['combat', 'Combat'], ['perso', 'Perso'], ['quetes', 'Quêtes'], ['trophees', 'Trophées']];
const line = (t, ok, x, v, m) => `<div class="gq ${ok ? 'gok' : ''}"><p><span><i class="gck">${ok ? '✓' : ''}</i>${t}</span><small>${x}</small></p>${m > 1 && !ok ? bar(v, m) : ''}</div>`;
const PAGES = {
  combat: s => { const b = bossOf(s.now); return `${stage(s, 158, 148)}<p class="gsay">${s.left ? b[3] : 'Vaincu ! Repose-toi, le prochain boss arrive lundi.'}</p>
    <section class="gc"><h3>Ton pouvoir</h3><small class="gsub">Un seul à la fois. Il augmente tes dégâts contre le boss.</small>${POWERS.map(p => { const ok = hasP(p, s), on = ok && G.skill === p[0], v = p[5](s); return `<button class="gpow ${on ? 'on' : ''} ${ok ? '' : 'lock'}" data-g="power" data-v="${p[0]}" aria-pressed="${on}" ${ok ? '' : 'disabled'}><span class="ge">${p[1]}</span><span class="gt"><b>${p[2]}${G.own['p:' + p[0]] === 1 ? '<i class="gdotn"></i>' : ''}</b><small>${ok ? p[3] : `${p[3]}<br>${p[4]} (${nf(Math.min(v, p[6]))}/${nf(p[6])})`}</small></span><span class="gs">${on ? 'Équipé' : ok ? 'Équiper' : LOCK}</span></button>`; }).join('')}</section>
    <p class="ghow">Dégâts = kilos × répétitions. La vie du boss suit ta semaine habituelle : tes séances normales suffisent, pas besoin d’en faire trop.</p>`; },
  perso: s => { const k = lookNow(), items = SLOTS[V.slot][1], open = Object.values(SLOTS).flatMap(([, l], i) => l.map(it => has(Object.keys(SLOTS)[i], it, s))), sw = V.slot === 'peau' || V.slot === 'teinte';
    return `<span class="gstage gsolo"><span class="gduo">${heroSvg(s.lvl, 196, null, G.pop ? 'pop' : '')}</span><span class="gname"><b>${rank(s.lvl)}</b><small>${rankI(s.lvl) < RANK.length - 1 ? `Plus musclé au niveau ${(rankI(s.lvl) + 1) * 3 + 1}` : 'Physique au maximum'} · ${open.filter(Boolean).length}/${open.length} objets</small></span></span>
    <div class="gslots" role="group" aria-label="Catégories">${Object.entries(SLOTS).map(([id, [n]]) => `<button data-g="slot" data-v="${id}" class="${V.slot === id ? 'on' : ''}" aria-pressed="${V.slot === id}">${n}${fresh(id) ? '<i class="gdotn"></i>' : ''}</button>`).join('')}</div>
    <div class="gitems">${items.map(it => { const ok = has(V.slot, it, s), on = k[V.slot] === it[0], v = it[3] ? Math.min(it[3](s), it[4]) : 0; return `<button data-g="wear" data-v="${it[0]}" class="${on ? 'on' : ''} ${ok ? '' : 'lock'}" aria-pressed="${on}" ${ok ? '' : 'disabled'}>${heroSvg(s.lvl, 84, Object.assign({}, k, { [V.slot]: it[0] }, V.slot === 'coupe' || V.slot === 'teinte' ? { tete: 'rien' } : {}))}${G.own[V.slot + ':' + it[0]] === 1 ? '<i class="gdotn"></i>' : ''}<b>${it[1]}</b>${ok ? `<small>${on ? 'Équipé' : 'Équiper'}</small>` : `<small>${it[2]}</small>${bar(v, it[4])}<span class="glk">${LOCK}</span>`}</button>`; }).join('')}</div>`; },
  quetes: s => { const tq = [['Faire ta séance du jour', s.trained, '+100 XP et plus']].concat(s.nutri ? [['Atteindre tes protéines', s.today.prot, '+40 XP'], ['Boire assez', s.today.eau, '+15 XP'], ['Prendre ta créatine', s.today.crea, '+10 XP']] : []);
    const nx = []; Object.entries(SLOTS).forEach(([k, [, l]]) => l.forEach(it => { if (!has(k, it, s)) nx.push([it[1], it[2], it[3](s), it[4], k, it[0]]); })); nx.sort((a, b) => b[2] / b[3] - a[2] / a[3]);
    return `<section class="gc"><h3>Cette semaine</h3>${questsOf(s.now).map(q => { const v = q[2](s.week); return line(q[0], v >= q[1], v >= q[1] ? '+50 XP' : `${v}/${q[1]}`, v, q[1]); }).join('')}</section>
    <section class="gc"><h3>Aujourd’hui</h3>${tq.map(q => line(q[0], q[1], q[2])).join('')}<p class="ghow">Un jour de repos ne te fait rien perdre.</p></section>
    ${nx.length ? `<section class="gc"><h3>Bientôt débloqué</h3>${nx.slice(0, 3).map(n => `<div class="gnx">${heroSvg(s.lvl, 62, Object.assign(lookNow(), { [n[4]]: n[5] }))}<div><b>${n[0]}</b><small>${n[1]} (${nf(n[2])}/${nf(n[3])})</small>${bar(n[2], n[3])}</div></div>`).join('')}</section>` : ''}`; },
  trophees: s => { const b = bossOf(s.now), beaten = new Set(Object.keys(s.ko).map(k => bossOf(k)[0])), M = Object.entries(s.muscles).sort((x, y) => y[1] - x[1]), col = {}; M.forEach(([m, n]) => col[m] = MR[mRank(n)][1]);
    const art = F().bodyArt ? F().bodyArt(new Set(M.filter(x => x[1]).map(x => x[0])), col) : '';
    return `<div class="g3"><div><b>${s.kos}</b>boss vaincus</div><div><b>${s.best}</b>sem. d’affilée (record)</div><div><b>${s.prs}</b>records</div></div>
    <section class="gc"><h3>Rang de tes muscles</h3>${art ? `<div class="gart">${art}</div>` : ''}${M.map(([m, n]) => { const i = mRank(n), nx = MR[i + 1]; return `<div class="gm"><p><span><i class="gdot" style="background:${MR[i][1]}"></i>${ML[m]}</span><small>${MR[i][0]}${nx ? ` · ${nx[0]} dans ${nx[2] - n} série${nx[2] - n > 1 ? 's' : ''}` : ''}</small></p>${nx ? `<i class="gbar"><u style="width:${(n - MR[i][2]) / (nx[2] - MR[i][2]) * 100}%;background:${nx[1]}"></u></i>` : ''}</div>`; }).join('')}</section>
    <section class="gc"><h3>Boss rencontrés</h3><div class="gdex">${BOSSES.map(x => `<div class="${beaten.has(x[0]) ? '' : x === b ? 'cur' : 'off'}">${bossSvg(x, beaten.has(x[0]) ? 'ko' : 'ok', 60)}<span>${beaten.has(x[0]) || x === b ? x[0] : '???'}</span></div>`).join('')}</div></section>
    <section class="gc"><h3>Badges</h3><div class="gbad">${BADGES.filter(x => s.nutri || !/protéines|créatine/.test(x[1])).map(([e, n, f, m]) => `<div class="${f(s) >= m ? '' : 'off'}"><span>${e}</span>${n}<small>${nf(Math.min(f(s), m))}/${nf(m)}</small></div>`).join('')}</div></section>`; }
};
const LOCK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" aria-label="Verrouillé"><rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function draw(top) {
  let o = document.getElementById('game'); const y = o && !top ? o.scrollTop : 0, sx = o && o.querySelector('.gslots') ? o.querySelector('.gslots').scrollLeft : 0;
  if (!o) { o = document.createElement('div'); o.id = 'game'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Le jeu'); document.body.appendChild(o); document.body.style.overflow = 'hidden'; }
  const s = stats(); unlocks(s); const dot = { combat: fresh('p'), perso: fresh() - fresh('p') };
  o.innerHTML = `<div class="ghead"><span class="ghex">${s.lvl}</span><div class="gc-n"><span><b>Niveau ${s.lvl}</b><small>${nf(s.xp - s.base)} / ${nf(s.next - s.base)} XP</small></span>${bar(s.xp - s.base, s.next - s.base, 'xp')}</div><button class="gx" data-g="close" aria-label="Fermer le jeu"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="gwrap">${PAGES[V.tab](s)}</div>
  <div class="gtabs">${TABS.map(([k, n]) => `<button data-g="tab" data-v="${k}" class="${V.tab === k ? 'on' : ''}" aria-pressed="${V.tab === k}">${n}${dot[k] ? '<i class="gdotn"></i>' : ''}</button>`).join('')}</div>`;
  o.scrollTop = y; const sl = o.querySelector('.gslots'); if (sl) sl.scrollLeft = sx; G.pop = 0;
}
const seen = slot => { let n = 0; Object.keys(G.own).forEach(k => { if (G.own[k] === 1 && k.split(':')[0] === slot) { G.own[k] = 2; n++; } }); if (n) save(); };

/* ── Combat pendant la séance ── */
let fight = { id: null, d: 0 }, lastId = null;
function drawFight() {
  const S = F().S, a = S && S.active, anchor = document.querySelector('#app .wk-prog');
  if (!a || !anchor || document.getElementById('gfight') || a.fillDay || a.fillId) return;
  const s = stats(), b = bossOf(s.now), at2 = s.week.length, sk = skillOn();
  let d = 0, crit = false; const prev = fight.id === a.id ? fight.set : null, set = new Set();
  a.exercises.forEach((x, xi) => { let i = 0; x.sets.forEach((z, zi) => { if (!z.done) return; const k = (x.key || xi) + ':' + zi, mu = mult(sk, x, z, i++, at2); set.add(k); d += setDmg(z) * mu; if (mu > 1 && prev && !prev.has(k)) crit = true; }); });
  d = Math.round(d); const left = Math.max(0, s.left - d), was = prev ? fight.d : d, gain = d - was, old = Math.max(0, s.left - was);
  lastId = a.id; fight = { id: a.id, d, set };
  anchor.insertAdjacentHTML('afterend', `<div id="gfight" class="${gain > 0 ? 'hit' : ''}" style="--b2:${b[2]}">${heroSvg(s.lvl, 46)}<div><p><b>${b[0]}</b><small>${left ? nf(left) + ' PV' : 'K.O. !'}</small></p>${bar(gain > 0 ? old : left, s.hp, 'hp')}</div>${bossSvg(b, mood(left, s.hp), 48)}${gain > 0 ? `<em class="${crit ? 'crit' : ''}">−${nf(gain)}${crit ? ' !' : ''}</em>` : ''}</div>`);
  if (gain > 0) requestAnimationFrame(() => requestAnimationFrame(() => { const u = document.querySelector('#gfight .gbar u'); if (u) u.style.width = left / s.hp * 100 + '%'; }));
}

/* ── Récompenses en fin de séance ── */
function drawLoot() {
  const h = document.querySelector('#app .sum-hero'); if (!h || document.getElementById('gloot')) return;
  const W = all(), w = W.find(x => x.id === lastId) || W[W.length - 1]; if (!w) return;
  const inWeek = monday(at(w)) === monday(Date.now()), a = stats(), p = stats(W.filter(x => x !== w), inWeek), b = bossOf(a.now), killed = inWeek && !a.left && p.left > 0;
  const L = []; L.push(['⚡', `+${nf(a.xp - p.xp)} XP`, a.lvl > p.lvl ? `Tu passes niveau ${a.lvl} !` : `Encore ${nf(a.next - a.xp)} avant le niveau ${a.lvl + 1}`]);
  if (inWeek && p.left > 0) L.push(['⚔️', `${nf(a.hit - p.hit)} dégâts`, killed ? `${b[0]} est K.O. !` : `Il reste ${nf(a.left)} PV à ${b[0]}`]);
  const had = new Set(cond(p)); unlocks(a); cond(a).filter(id => !had.has(id)).forEach(id => { const [k, v] = id.split(':');
    if (k === 'p') { const q = POWERS.find(z => z[0] === v); L.push([q[1], q[2], 'Pouvoir débloqué', 'power', '', v]); } else { const it = SLOTS[k][1].find(z => z[0] === v); L.push([heroSvg(a.lvl, 44, Object.assign(lookNow(), { [k]: v })), it[1], `${SLOTS[k][0]} · débloqué`, 'wear', k, v]); } });
  Object.keys(ML).forEach(m => { if (mRank(a.muscles[m]) > mRank(p.muscles[m])) L.push(['💪', `${ML[m]} : rang ${MR[mRank(a.muscles[m])][0]}`, 'Nouveau rang de muscle']); });
  if (inWeek) questsOf(a.now).forEach(q => { if (q[2](a.week) >= q[1] && q[2](p.week) < q[1]) L.push(['🎯', q[0], 'Quête réussie · +50 XP']); });
  BADGES.forEach(([e, n, f, m]) => { if (f(a) >= m && f(p) < m) L.push([e, n, 'Nouveau badge']); });
  const lk = lookNow();
  h.insertAdjacentHTML('afterend', `<section id="gloot" class="gc"><h3>Ton butin</h3>${L.map(([e, t, x, act, k, v], i) => { const on = act === 'wear' ? lk[k] === v : act && G.skill === v; return `<div class="gl" style="animation-delay:${i * 90}ms"><span>${e}</span><div><b>${t}</b><small>${x}</small></div>${act ? `<button data-g="${act}" data-k="${k}" data-v="${v}" ${on ? 'disabled' : ''}>${on ? 'Équipé' : 'Équiper'}</button>` : ''}</div>`; }).join('')}${bar(a.xp - a.base, a.next - a.base, 'xp')}</section>`);
  if (G.seen !== w.id && Date.now() - at(w) < 6e5) { G.seen = w.id; if (killed) G.ko[a.now] = 1; save(); if (killed || a.lvl > p.lvl) party(a, b, killed, a.lvl > p.lvl); }
}
const cond = s => { const L = []; Object.entries(SLOTS).forEach(([k, [, l]]) => l.forEach(it => { if (it[3] && it[3](s) >= it[4]) L.push(k + ':' + it[0]); })); POWERS.forEach(p => { if (p[5](s) >= p[6]) L.push('p:' + p[0]); }); return L; };
function party(s, b, killed, up) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, o = document.createElement('div'); o.id = 'gparty'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', killed ? 'Boss vaincu' : 'Niveau supérieur');
  const C = ['#F2C14B', '#FF5C7C', '#55D3C4', '#6FA8FF', '#C77BFF'];
  o.innerHTML = `${still ? '' : Array.from({ length: 36 }, (_, i) => `<i class="gconf" style="left:${Math.random() * 100}%;background:${C[i % 5]};animation-delay:${(Math.random() * .8).toFixed(2)}s;animation-duration:${(1.8 + Math.random() * 1.4).toFixed(2)}s"></i>`).join('')}
  <div class="gp-in"><div class="gduo">${heroSvg(s.lvl, killed ? 150 : 210)}${killed ? bossSvg(b, 'ko', 130) : ''}</div><h2>${killed ? 'Boss vaincu !' : `Niveau ${s.lvl} !`}</h2><p>${killed ? `Tu as mis ${b[0]} K.O. +200 XP${up ? ` et tu passes niveau ${s.lvl}` : ''}.` : `Rang : ${rank(s.lvl)}. Continue comme ça.`}</p><button data-g="party">Continuer</button></div>`;
  document.body.appendChild(o); o.querySelector('button').focus();
}

document.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const k = b.dataset.g, v = b.dataset.v, inGame = !!b.closest('#game');
  const redo = () => { if (inGame) draw(); else { const l = document.getElementById('gloot'); if (l) l.remove(); drawLoot(); } };
  if (k === 'open') { V.tab = 'combat'; draw(true); } else if (k === 'party') document.getElementById('gparty').remove();
  else if (k === 'close') { seen('p'); document.getElementById('game').remove(); document.body.style.overflow = ''; if (F().render) F().render(); }
  else if (k === 'tab') { if (V.tab === 'combat') seen('p'); if (V.tab === 'perso') seen(V.slot); V.tab = v; draw(true); }
  else if (k === 'slot') { seen(V.slot); V.slot = v; draw(); }
  else if (k === 'wear') { const sl = b.dataset.k || V.slot; G.look = Object.assign({}, G.look, { [sl]: v }); if (G.own[sl + ':' + v]) G.own[sl + ':' + v] = 2; save(); G.pop = inGame ? 1 : 0; redo(); }
  else if (k === 'power') { G.skill = G.skill === v && inGame ? null : v; if (G.own['p:' + v]) G.own['p:' + v] = 2; save(); redo(); } });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const x = document.querySelector('#gparty [data-g],#game [data-g="close"]'); if (x) x.click(); });

const st = document.createElement('style'); st.textContent = `
#game{position:fixed;inset:0;z-index:999;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--bg);color:var(--fg);padding:0 16px calc(96px + env(safe-area-inset-bottom))}
#game p,#gfight p,#gparty p{margin:0}#game button,#gloot button{font:inherit;color:var(--fg);border:0;cursor:pointer}#game button:disabled{cursor:default}.gwrap,.gtabs{max-width:520px;margin:0 auto}
#game small,.gcard small,#gloot small,#gfight small{color:var(--muted);font-weight:500;font-size:13px}
.gc,.gcard{background:var(--surface);border:1px solid var(--line);border-radius:22px;color:var(--fg)}.gc{padding:18px;margin:12px 0}.gc h3{margin:0 0 8px;font-size:19px;letter-spacing:-.01em}.gsub{display:block;margin:-2px 0 10px}
.ghead{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:12px;max-width:520px;margin:0 auto;padding:calc(10px + env(safe-area-inset-top)) 0 10px;background:var(--bg)}
.ghex{width:44px;height:44px;flex:none;display:grid;place-items:center;font-weight:800;font-size:19px;background:#F2C14B;color:#2A1C02;clip-path:polygon(50% 0,96% 25%,96% 75%,50% 100%,4% 75%,4% 25%)}
.gc-n{flex:1;min-width:0;display:block}.gc-n>span{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}.gc-n b{font-weight:750}#game .gx{width:44px;height:44px;border-radius:50%;background:var(--surface-2);display:grid;place-items:center;flex:none}
.gbar{display:block;height:8px;background:var(--surface-3);border-radius:8px;overflow:hidden;width:100%}.gbar u{display:block;height:100%;background:var(--accent);border-radius:8px;transition:width .6s cubic-bezier(.2,.8,.2,1)}.gbar.xp u{background:#F2C14B}.gbar.hp{height:12px;background:rgba(0,0,0,.38)}.gbar.hp u{background:linear-gradient(180deg,#FF8272,#EE3B4E)}
.gcard{display:block;width:100%;box-sizing:border-box;font:inherit;text-align:left;padding:0;overflow:hidden;cursor:pointer;transition:transform .15s}.gcard:active{transform:scale(.985)}.gcard .gstage{border-radius:0;margin:0}.gcard .gc-top{display:flex;align-items:center;gap:12px;padding:14px 18px 12px}
.gcard .gc-f{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px;font-weight:600;border-top:1px solid var(--line);margin:0 18px;padding:12px 0 14px}.gcard .gc-f span{white-space:nowrap}.gnew{background:#F2C14B;color:#2A1C02;border-radius:20px;padding:3px 11px;font-size:13px;font-weight:700}
.gstage{display:block;position:relative;overflow:hidden;border-radius:24px;padding:14px 16px 12px;color:#fff;background:radial-gradient(75% 62% at 76% 58%,color-mix(in srgb,var(--b1,#6FA8FF) 55%,transparent),transparent),linear-gradient(180deg,#171B2C 0,#232A45 70%,#141828 70.500%,#1B2036 100%)}
.gstage>*{position:relative}.ghp{display:grid;grid-template-columns:1fr auto;align-items:baseline;gap:6px 10px}.ghp b{font-size:20px;font-weight:800;letter-spacing:-.02em}#game .gstage small,.gcard .gstage small{color:rgba(255,255,255,.82);font-weight:600}.ghp .gbar{grid-column:1/-1}
.gduo{display:flex;align-items:flex-end;justify-content:space-around;margin-top:8px}.gduo .gboss{margin-bottom:8px}.gstage .gboss.ok,.gstage .gboss.hurt{animation:gidle 2.600s ease-in-out infinite;transform-origin:50% 100%}.gstage .gbody{animation:gbreath 2.800s ease-in-out infinite;transform-origin:50% 95%}.gaura{animation:gau 2.200s ease-in-out infinite;transform-origin:50% 60%}
.gsolo{--b1:var(--accent);background:radial-gradient(70% 60% at 50% 52%,color-mix(in srgb,var(--accent) 60%,transparent),transparent),linear-gradient(180deg,#171B2C 0,#232A45 78%,#141828 78.500%,#1B2036 100%)}.gname{display:block;text-align:center;margin-top:4px}.gname b{display:block;font-size:22px;font-weight:800;letter-spacing:-.02em}
.gsay{text-align:center;font-weight:600;padding:14px 8px 2px}.ghow{color:var(--muted);font-size:13px;line-height:1.450;padding:6px 4px 0}
#game .gpow{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--surface-2);border-radius:16px;padding:12px;margin-top:8px;border:2px solid transparent;min-height:64px}#game .gpow.on{border-color:#F2C14B}.gpow .ge{font-size:26px;width:34px;text-align:center;flex:none}.gpow .gt{flex:1;min-width:0}.gpow b,.gpow small{display:block;line-height:1.350}.gpow .gs{font-size:13px;font-weight:700;flex:none}.gpow.lock .ge{filter:grayscale(1);opacity:.45}.gpow.lock b,.gpow.lock .gs{color:var(--muted)}
.gslots{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:14px -16px 12px;padding:0 16px}.gslots::-webkit-scrollbar{display:none}#game .gslots button{flex:none;min-height:44px;padding:0 16px;border-radius:22px;background:var(--surface-2);font-weight:650;position:relative}#game .gslots .on{background:var(--fg);color:var(--bg)}
.gitems{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}#game .gitems button{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;background:var(--surface);border:2px solid var(--line);border-radius:20px;padding:10px 6px 12px;text-align:center}#game .gitems .on{border-color:#F2C14B}.gitems svg.ghs{display:block;margin-bottom:6px}.gitems b{font-size:13.500px;line-height:1.200}#game .gitems small{font-size:12px;line-height:1.300;margin-top:3px}.gitems .lock svg.ghs{opacity:.42;filter:grayscale(.7)}.gitems .lock b{color:var(--muted)}.gitems .gbar{height:5px;margin-top:auto;width:80%}.gitems .lock small{margin-bottom:7px}.glk{position:absolute;right:8px;top:8px;color:var(--muted)}
.gdotn{display:inline-block;width:9px;height:9px;border-radius:50%;background:#FF4D5E;margin-left:6px;vertical-align:2px}.gitems .gdotn{position:absolute;left:10px;top:10px;margin:0}
.gtabs .gdotn{position:absolute;top:6px;right:8px;margin:0}.gtabs button{position:relative}.gtabs{position:fixed;left:16px;right:16px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:4;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:var(--surface-2);border:1px solid var(--line-strong);border-radius:26px;padding:5px;box-shadow:0 10px 30px rgba(0,0,0,.28)}#game .gtabs button{min-height:46px;border-radius:21px;background:none;font-weight:650;font-size:14.500px;padding:0;color:var(--muted)}#game .gtabs .on{background:#F2C14B;color:#2A1C02}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:4px;font-size:12.500px;color:var(--muted);text-align:center}.g3>div{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:12px 6px}.g3 b{display:block;font-size:24px;color:var(--fg)}
.gc p{display:flex;justify-content:space-between;align-items:center;gap:10px}.gq{padding:11px 0;border-top:1px solid var(--line)}.gq:first-of-type{border:0}.gq p span{display:flex;align-items:center;gap:10px;font-weight:600}.gq p small{white-space:nowrap}.gq .gbar{margin-top:8px}.gck{width:24px;height:24px;flex:none;border-radius:50%;border:2px solid var(--line-strong);box-sizing:border-box;display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:800}.gok .gck{background:#2FB46A;border-color:#2FB46A;color:#fff}.gok p span{color:var(--muted)}
.gnx{display:flex;align-items:center;gap:12px;padding:8px 0}.gnx>svg{flex:none}.gnx>div{flex:1;min-width:0}.gnx b,.gnx small{display:block}.gnx .gbar{margin-top:7px}
.gart{display:grid;place-items:center;margin:4px 0 12px}.gart svg{width:210px;height:auto}.gm{padding:8px 0}.gm p span{display:flex;align-items:center;gap:9px;font-weight:600}.gm p small{text-align:right}.gm .gbar{height:6px;margin-top:7px}.gdot{width:12px;height:12px;flex:none;border-radius:50%}
.gdex{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.gdex div{text-align:center;font-size:11.500px;font-weight:600;min-width:0}.gdex svg{display:block;margin:0 auto 4px}.gdex .off svg{filter:brightness(0);opacity:.35}.gdex .off span{color:var(--muted)}
.gbad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.gbad div{background:var(--surface-2);border-radius:16px;padding:12px 6px;text-align:center;font-size:12.500px;font-weight:600;line-height:1.250}.gbad span{display:block;font-size:27px;line-height:1.300}.gbad small{display:block;margin-top:3px}.gbad .off span{opacity:.35;filter:grayscale(1)}.gbad .off{color:var(--muted)}
#gfight{position:relative;display:flex;align-items:center;gap:10px;margin-top:10px;padding:5px 10px;color:#fff;background:linear-gradient(90deg,#1B2036,color-mix(in srgb,var(--b2) 65%,#1B2036));border-radius:18px}#gfight>svg{flex:none}#gfight>div{flex:1;min-width:0}#gfight p{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;margin-bottom:5px}#gfight small{color:rgba(255,255,255,.85);font-weight:600;font-variant-numeric:tabular-nums}#gfight .gbar.hp{height:9px}
#gfight em{position:absolute;left:42%;top:-10px;font-style:normal;font-weight:900;font-size:22px;color:#fff;-webkit-text-stroke:4px #D92B3F;paint-order:stroke fill;pointer-events:none;animation:gup 1.200s ease-out both}#gfight em.crit{font-size:28px;color:#FFE27A;-webkit-text-stroke-color:#8A3A00}#gfight.hit .gboss{animation:ghit .45s}#gfight.hit .ghs{animation:gpunch .4s}
#gloot{margin:0}#gloot .gl{display:flex;align-items:center;gap:12px;padding:9px 0;animation:gin .4s both}#gloot .gl>span{font-size:24px;width:44px;text-align:center;flex:none}#gloot .gl svg{display:block}#gloot .gl>div{flex:1;min-width:0}#gloot .gl b,#gloot .gl small{display:block}#gloot button{background:#F2C14B;color:#2A1C02;font-weight:700;font-size:14px;border-radius:20px;min-height:40px;padding:0 15px}#gloot button:disabled{background:var(--surface-2);color:var(--muted)}#gloot>.gbar{margin-top:10px}
#gparty{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;overflow:hidden;background:rgba(8,10,18,.94);color:#fff;text-align:center;padding:24px;--b1:#F2C14B}.gp-in{animation:gpop .5s cubic-bezier(.2,1.400,.4,1) both;width:100%;max-width:340px}#gparty .gduo{justify-content:center}#gparty h2{font-size:38px;margin:14px 0 8px;letter-spacing:-.03em;color:#fff}#gparty button{margin-top:22px;border:0;border-radius:16px;font:inherit;font-weight:700;background:#F2C14B;color:#1A1405;width:100%;min-height:52px}
.gconf{position:absolute;top:-20px;width:9px;height:15px;border-radius:2px;animation:gfall 2s linear both}.ghs.pop{animation:gwear .4s cubic-bezier(.2,1.600,.4,1)}
@keyframes gidle{50%{transform:scale(1.030,.97)}}@keyframes gbreath{50%{transform:scaleY(1.018)}}@keyframes gau{50%{transform:scale(1.050);opacity:.8}}@keyframes gwear{0%{transform:scale(.9)}}@keyframes gpunch{40%{transform:translateX(10px) rotate(6deg)}}@keyframes ghit{20%{transform:translateX(8px) rotate(8deg)}50%{transform:translateX(-5px) rotate(-6deg)}}@keyframes gup{0%{opacity:0;transform:translateY(12px) scale(.6)}20%{opacity:1;transform:scale(1.150)}100%{opacity:0;transform:translateY(-30px)}}@keyframes gin{from{opacity:0;transform:translateY(8px)}}@keyframes gpop{from{opacity:0;transform:scale(.7)}}@keyframes gfall{to{transform:translateY(110vh) rotate(720deg)}}
@media (max-width:350px){.gduo{zoom:.84}.gitems{gap:7px}#game .gtabs button{font-size:13px}.gcard .gc-n small{font-size:12px}}
@media (prefers-reduced-motion:reduce){.gcard *,#game *,#gfight *,#gloot *,#gparty *{animation:none!important;transition:none!important}#gfight em{display:none}}`;
document.head.appendChild(st);

const app = document.getElementById('app'), tick = () => { try { drawFight(); drawLoot(); } catch (e) { console.error('jeu', e); } };
if (app) new MutationObserver(tick).observe(app, { childList: true });
window.__game = { stats, dmg, hpOf, draw, heroSvg, SLOTS, POWERS, V, G };
if (F().render) F().render();
})();
