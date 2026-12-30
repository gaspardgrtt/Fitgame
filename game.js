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
  ['🥇', '3 muscles en Or', s => Object.values(s.muscles).filter(n => mRank(n) >= 3).length, 3], ['🍗', '7 jours de protéines atteintes', s => s.prot, 7], ['💊', '30 jours de créatine', s => s.crea, 30],
  ['🍔', 'Arène : vague 5', () => G.ar.best, 5], ['🎮', 'Arène : vague 10', () => G.ar.best, 10], ['👾', 'Arène : vague 20', () => G.ar.best, 20]];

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
  tenue: ['Tenue', [['debardeur', 'Débardeur'], ['noir', 'Total black', 'Atteins le niveau 3', s => s.lvl, 3], ['rayures', 'Vieux costaud', 'Fais 10 séances', s => s.W.length, 10], ['kimono', 'Kimono', 'Atteins le niveau 7', s => s.lvl, 7], ['heros', 'Super-héros', 'Bats 10 records', s => s.prs, 10], ['armure', 'Armure d’or', '3 muscles au rang Or', muscleGold, 3], ['galaxie', 'Galaxie', 'Atteins le niveau 18', s => s.lvl, 18], ['gladia', 'Gladiateur', 'Arène : passe la vague 10', () => G.ar.best, 10], ['costard', 'Costard', 'Boutique de l’Arène', () => 0, 1, 300]]],
  tete: ['Tête', [['bandeau', 'Bandeau'], ['rien', 'Rien'], ['casquette', 'Casquette', 'Atteins le niveau 2', s => s.lvl, 2], ['bonnet', 'Bonnet', 'Fais 5 séances', s => s.W.length, 5], ['lunettes', 'Lunettes', 'Atteins le niveau 5', s => s.lvl, 5], ['viking', 'Casque viking', 'Bats 3 boss', s => s.kos, 3], ['ninja', 'Ninja', 'Bats 8 boss', s => s.kos, 8], ['couronne', 'Couronne', 'Bats 20 boss', s => s.kos, 20], ['chat', 'Oreilles de chat', 'Boutique de l’Arène', () => 0, 1, 200], ['cornes', 'Cornes', 'Boutique de l’Arène', () => 0, 1, 350]]],
  main: ['Main', [['rien', 'Rien'], ['haltere', 'Haltère', 'Fais ta 1re séance', s => s.W.length, 1], ['shaker', 'Shaker', 'Valide 200 séries', s => s.sets, 200], ['epee', 'Épée', 'Bats 5 boss', s => s.kos, 5], ['marteau', 'Marteau', 'Soulève 100 tonnes', s => Math.floor(s.tons), 100], ['trophee', 'Trophée', 'Bats 30 records', s => s.prs, 30], ['sabre', 'Sabre laser', 'Boutique de l’Arène', () => 0, 1, 600]]],
  dos: ['Dos', [['rien', 'Rien'], ['cape', 'Cape', 'Atteins le niveau 4', s => s.lvl, 4], ['sac', 'Sac de sport', 'Fais 20 séances', s => s.W.length, 20], ['ailes', 'Ailes', 'Bats 10 boss', s => s.kos, 10], ['demon', 'Ailes de démon', 'Atteins le niveau 15', s => s.lvl, 15], ['jet', 'Jetpack', 'Boutique de l’Arène', () => 0, 1, 500]]],
  aura: ['Aura', [['rien', 'Aucune'], ['bleue', 'Énergie', 'Atteins le niveau 6', s => s.lvl, 6], ['feu', 'Flammes', '4 semaines d’affilée', s => s.best, 4], ['or', 'Lumière d’or', 'Fais 50 séances', s => s.W.length, 50], ['arc', 'Arc-en-ciel', 'Atteins le niveau 22', s => s.lvl, 22], ['foudre', 'Foudre', 'Arène : passe la vague 20', () => G.ar.best, 20], ['neant', 'Néant', 'Boutique de l’Arène', () => 0, 1, 900]]],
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
  const T = { debardeur: ['var(--accent)', '#20232C'], noir: ['#23262F', '#14161C'], rayures: ['#F4F1EA', '#8E1F2D'], kimono: ['#F7F7F4', '#ECECE6'], heros: ['#2558D9', '#C9242F'], armure: ['#E8B23A', '#9C6A14'], galaxie: ['#37206E', '#1C1140'], gladia: ['#A8552C', '#7A2F1C'], costard: ['#1E2433', '#141824'] }[k.tenue] || ['var(--accent)', '#20232C'];
  const p = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const aura = { foudre: '<g class="gaura" fill="#FFE14D"><ellipse cx="100" cy="118" rx="84" ry="104" opacity=".2"/><path d="M22 30l22 40-14 2 20 44-38-52 15-2zM178 30l-22 40 14 2-20 44 38-52-15-2zM18 140l24 24-10 4 22 30-40-32 10-4zM182 140l-24 24 10 4-22 30 40-32-10-4z"/></g>', neant: '<g class="gaura"><ellipse cx="100" cy="118" rx="94" ry="110" fill="#7A2BFF" opacity=".35"/><ellipse cx="100" cy="118" rx="74" ry="92" fill="#12061F" opacity=".75"/><g fill="#D9B3FF"><circle cx="34" cy="62" r="4"/><circle cx="168" cy="84" r="5"/><circle cx="26" cy="160" r="5"/><circle cx="172" cy="172" r="4"/><circle cx="140" cy="26" r="3"/></g></g>', bleue: '<g class="gaura"><ellipse cx="100" cy="120" rx="86" ry="104" fill="#3FA9FF" opacity=".20"/><ellipse cx="100" cy="120" rx="68" ry="90" fill="#6FD0FF" opacity=".26"/></g>',
    feu: '<g class="gaura"><path d="M100 2c14 28 44 34 46 72 14-6 14-18 12-28 26 34 30 78 10 116-14 28-38 44-68 44s-54-16-68-44C12 124 16 80 42 46c-2 10-2 22 12 28 2-38 32-44 46-72z" fill="#FF6A2B" opacity=".55"/><path d="M100 44c10 22 34 34 38 66 10 44-12 84-38 84s-48-40-38-84c4-32 28-44 38-66z" fill="#FFC23D" opacity=".6"/></g>',
    or: `<g class="gaura">${Array.from({ length: 12 }, (_, i) => `<path d="M100 112L92 0h16z" transform="rotate(${i * 30} 100 112)" fill="#FFD75E" opacity=".34"/>`).join('')}<circle cx="100" cy="112" r="66" fill="#FFE79A" opacity=".3"/></g>`,
    arc: `<g class="gaura" fill="none" stroke-width="9" opacity=".75">${['#FF5B5B', '#FFA63D', '#FFE14D', '#4FD27A', '#4FA8FF', '#B06BFF'].map((c, i) => `<ellipse cx="100" cy="118" rx="${94 - i * 8}" ry="${108 - i * 8}" stroke="${c}"/>`).join('')}</g>` }[k.aura] || '';
  const back = { jet: `<rect x="${L - 10}" y="96" width="30" height="66" rx="14" fill="#8A95A9"/><rect x="${R - 20}" y="96" width="30" height="66" rx="14" fill="#8A95A9"/><path d="M${L - 4} 160h18l-9 36zM${R - 14} 160h18l-9 36z" fill="#FF8A2B"/><path d="M${L} 160h10l-5 20zM${R - 10} 160h10l-5 20z" fill="#FFE27A"/><path d="M${L - 10} 112h30M${R - 20} 112h30" stroke="#E5484D" stroke-width="6"/>`, cape: `<path d="M${L + 8} 92Q100 78 ${R - 8} 92L${R + 14} 204q-14-8-26 0-16-8-29 0-14-8-29 0-12-8-26 0z" fill="#C4233A"/><path d="M${L + 14} 100L${L + 4} 198M${R - 14} 100L${R - 4} 198" stroke="${dk}" stroke-width="5"/>`,
    sac: `<rect x="${L - 12}" y="104" width="34" height="58" rx="12" fill="#2F6F5E"/><rect x="${R - 22}" y="104" width="34" height="58" rx="12" fill="#2F6F5E"/>`,
    ailes: `<g fill="#F5F8FF" stroke="#C3D0EA" stroke-width="2"><path d="M${L + 14} 100C${L - 20} 50 ${L - 50} 60 4 40c-4 34 6 50 18 58-8 2-10 0-14-2 4 24 18 34 32 34-4 4-8 4-12 4 14 16 34 14 52-4z"/><path d="M${R - 14} 100C${R + 20} 50 ${R + 50} 60 196 40c4 34-6 50-18 58 8 2 10 0 14-2-4 24-18 34-32 34 4 4 8 4 12 4-14 16-34 14-52-4z"/></g>`,
    demon: `<g fill="#5A1230" stroke="#2B0716" stroke-width="2"><path d="M${L + 14} 104L30 34Q26 60 2 66q16 14 10 40 16-8 26 6 8-12 22-2 6-6 14 4z"/><path d="M${R - 14} 104L170 34q4 26 28 32-16 14-10 40-16-8-26 6-8-12-22-2-6-6-14 4z"/></g>` }[k.dos] || '';
  const hairBack = k.tete === 'ninja' ? '' : { long: `<path d="M70 50c0-26 60-26 60 0l4 52q-14 8-20-4H86q-6 12-20 4z" fill="${hc}"/>`, afro: `<circle cx="100" cy="44" r="38" fill="${hc}"/>` }[k.coupe] || '';
  const hat = ['casquette', 'bonnet', 'viking', 'ninja'].includes(k.tete);
  const hair = hat || k.coupe === 'chauve' ? '' : k.coupe === 'crete' ? `<path d="M90 36l-4-22 10 8 4-16 6 16 10-8-4 22z" fill="${hc}"/>` : `<path d="M74 54c-4-34 56-34 52 0-4-10-12-14-26-14s-22 4-26 14z" fill="${hc}"/>`;
  const head = { chat: '<path d="M76 40l-2-30 22 16zM124 40l2-30-22 16z" fill="#2A2D38"/><path d="M80 33l0-14 10 8zM120 33l0-14-10 8z" fill="#FF9DBB"/>', cornes: '<path d="M80 38C62 34 60 16 66 4c4 14 14 18 24 22zM120 38c18-4 20-22 14-34-4 14-14 18-24 22z" fill="#D92B3F"/>', bandeau: '<rect x="75" y="42" width="50" height="8" rx="4" fill="#fff"/><path d="M75 44l-10 3 9 5z" fill="#fff"/>', casquette: '<path d="M74 50c-2-32 54-32 52 0z" fill="var(--accent)"/><path d="M98 50h42q2-9-14-9H98z" fill="#1D2029"/><circle cx="100" cy="27" r="3" fill="#1D2029"/>',
    bonnet: '<path d="M74 48c-4-36 56-36 52 0z" fill="#D9483B"/><rect x="72" y="42" width="56" height="11" rx="5.5" fill="#F5EFE4"/><circle cx="100" cy="17" r="7" fill="#F5EFE4"/>', lunettes: '<path d="M78 54h20v6q0 9-10 9t-10-9zM102 54h20v6q0 9-10 9t-10-9z" fill="#111319"/><path d="M76 56h48" stroke="#111319" stroke-width="4"/><path d="M83 57l6 0-5 7z" fill="#fff" opacity=".45"/>',
    viking: '<path d="M76 38Q54 34 56 8q8 12 24 14zM124 38q22-4 20-30-8 12-24 14z" fill="#F3E7CE"/><path d="M73 50c-3-38 57-38 54 0z" fill="#8D99AE"/><rect x="72" y="43" width="56" height="8" rx="3" fill="#D6A93B"/><rect x="96" y="20" width="8" height="26" rx="3" fill="#D6A93B"/>',
    ninja: '<path d="M73 60c-4-44 58-44 54 0-1 16-10 27-27 27S74 76 73 60z" fill="#1B1E27"/><path d="M126 46l18-8-4 10 8 6z" fill="#C4233A"/><rect x="73" y="36" width="54" height="8" fill="#C4233A"/>' + `<rect x="79" y="51" width="42" height="16" rx="8" fill="${skin}"/>`,
    couronne: '<path d="M76 40l-5-28 16 13 13-18 13 18 16-13-5 28z" fill="#F5C542"/><rect x="76" y="35" width="48" height="7" rx="2" fill="#D89B1E"/><circle cx="100" cy="28" r="4" fill="#E5484D"/><circle cx="85" cy="30" r="3" fill="#4FA8FF"/><circle cx="115" cy="30" r="3" fill="#4FA8FF"/>' }[k.tete] || '';
  const hand = { sabre: `<g transform="translate(${hx} ${hy}) rotate(14)"><rect x="-8" y="-82" width="16" height="72" rx="8" fill="#3CFF9E" opacity=".4"/><rect x="-4" y="-78" width="8" height="68" rx="4" fill="#E9FFF4"/><rect x="-6" y="-12" width="12" height="28" rx="4" fill="#8A95A9"/></g>`, haltere: `<g transform="translate(${hx + 5} ${hy - 2})"><rect x="-24" y="-3" width="48" height="6" rx="3" fill="#C9D1DF"/><rect x="-27" y="-13" width="12" height="26" rx="4" fill="#E5484D"/><rect x="15" y="-13" width="12" height="26" rx="4" fill="#E5484D"/></g>`,
    shaker: `<g transform="translate(${hx} ${hy - 14})"><path d="M-10-20h20l-3 34H-7z" fill="#DDE6F5"/><path d="M-9-8H9L7 14H-7z" fill="#B98757"/><rect x="-12" y="-28" width="24" height="9" rx="3" fill="var(--accent)"/></g>`,
    epee: `<g transform="translate(${hx} ${hy}) rotate(12)"><path d="M-5-10V-66L0-76l5 10v56z" fill="#DCE6F7"/><path d="M0-10v-62" stroke="#9FB0CC" stroke-width="2"/><rect x="-15" y="-13" width="30" height="7" rx="3" fill="#E0A92E"/><rect x="-3" y="-8" width="6" height="22" rx="3" fill="#6B3E1E"/></g>`,
    marteau: `<g transform="translate(${hx} ${hy}) rotate(10)"><rect x="-4" y="-46" width="8" height="64" rx="4" fill="#7A4A26"/><rect x="-24" y="-66" width="48" height="26" rx="5" fill="#8A95A9"/><rect x="-24" y="-66" width="48" height="8" rx="4" fill="#B7C1D2"/></g>`,
    trophee: `<g transform="translate(${hx} ${hy - 10})" fill="#F5C542"><path d="M-14-34h28q0 24-14 26-14-2-14-26z"/><path d="M-14-30q-12 0-8 10 4 6 12 6M14-30q12 0 8 10-4 6-12 6" fill="none" stroke="#F5C542" stroke-width="4"/><rect x="-3" y="-10" width="6" height="12"/><rect x="-10" y="0" width="20" height="6" rx="2" fill="#D89B1E"/></g>` }[k.main] || '';
  const torso = `M${L + 4} 96Q100 84 ${R - 4} 96L${100 + wa} 150H${100 - wa}Z`;
  const deco = { gladia: `<path d="M${L + 6} 96L${100 + wa - 4} 148" stroke="#E8B23A" stroke-width="9"/><circle cx="100" cy="121" r="8" fill="#F5D06B"/><path d="M${100 - wa} 140h${wa * 2}" stroke="#5E2414" stroke-width="5"/>`, costard: '<path d="M86 90l14 34 14-34z" fill="#fff"/><path d="M97 94h6l3 22-6 8-6-8z" fill="#D9334A"/><circle cx="100" cy="136" r="2.5" fill="#8892A8"/>', noir: `<path d="M${100 - wa} 136h${wa * 2}" stroke="#fff" stroke-width="4"/>`, rayures: [104, 118, 132, 146].map(y => `<path d="M${100 - wa - 2} ${y}h${wa * 2 + 4}" stroke="#C4303F" stroke-width="6"/>`).join(''),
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
  <span class="gc-f"><span>Quêtes ${qd}/3</span>${n ? `<span class="gnew">${n} nouveauté${n > 1 ? 's' : ''}</span>` : ''}<span class="gnew">Jouer ›</span></span></button>`);
};

/* ── Page du jeu ── */
const V = { tab: 'arene', slot: 'tenue' };
const TABS = [['arene', 'Arène'], ['combat', 'Boss'], ['perso', 'Perso'], ['quetes', 'Quêtes'], ['trophees', 'Trophées']];
const line = (t, ok, x, v, m) => `<div class="gq ${ok ? 'gok' : ''}"><p><span><i class="gck">${ok ? '✓' : ''}</i>${t}</span><small>${x}</small></p>${m > 1 && !ok ? bar(v, m) : ''}</div>`;
const PAGES = {
  arene: s => arenaPage(s),
  combat: s => { const b = bossOf(s.now); return `${stage(s, 158, 148)}<p class="gsay">${s.left ? b[3] : 'Vaincu ! Repose-toi, le prochain boss arrive lundi.'}</p>
    <section class="gc"><h3>Ton pouvoir</h3><small class="gsub">Un seul à la fois. Il augmente tes dégâts contre le boss.</small>${POWERS.map(p => { const ok = hasP(p, s), on = ok && G.skill === p[0], v = p[5](s); return `<button class="gpow ${on ? 'on' : ''} ${ok ? '' : 'lock'}" data-g="power" data-v="${p[0]}" aria-pressed="${on}" ${ok ? '' : 'disabled'}><span class="ge">${p[1]}</span><span class="gt"><b>${p[2]}${G.own['p:' + p[0]] === 1 ? '<i class="gdotn"></i>' : ''}</b><small>${ok ? p[3] : `${p[3]}<br>${p[4]} (${nf(Math.min(v, p[6]))}/${nf(p[6])})`}</small></span><span class="gs">${on ? 'Équipé' : ok ? 'Équiper' : LOCK}</span></button>`; }).join('')}</section>
    <p class="ghow">Dégâts = kilos × répétitions. La vie du boss suit ta semaine habituelle : tes séances normales suffisent, pas besoin d’en faire trop.</p>`; },
  perso: s => { const k = lookNow(), items = SLOTS[V.slot][1], open = Object.values(SLOTS).flatMap(([, l], i) => l.map(it => has(Object.keys(SLOTS)[i], it, s))), sw = V.slot === 'peau' || V.slot === 'teinte';
    return `<span class="gstage gsolo"><span class="gduo">${heroSvg(s.lvl, 196, null, G.pop ? 'pop' : '')}</span><span class="gname"><b>${rank(s.lvl)}</b><small>${rankI(s.lvl) < RANK.length - 1 ? `Plus musclé au niveau ${(rankI(s.lvl) + 1) * 3 + 1}` : 'Physique au maximum'} · ${open.filter(Boolean).length}/${open.length} objets</small></span></span>
    <div class="gslots" role="group" aria-label="Catégories">${Object.entries(SLOTS).map(([id, [n]]) => `<button data-g="slot" data-v="${id}" class="${V.slot === id ? 'on' : ''}" aria-pressed="${V.slot === id}">${n}${fresh(id) ? '<i class="gdotn"></i>' : ''}</button>`).join('')}</div>
    <div class="gitems">${items.map(it => { const ok = has(V.slot, it, s), on = k[V.slot] === it[0], v = it[3] ? Math.min(it[3](s), it[4]) : 0; return `<button data-g="${ok || !it[5] ? 'wear' : 'ar-buy'}" data-v="${ok || !it[5] ? it[0] : V.slot + ':' + it[0]}" class="${on ? 'on' : ''} ${ok ? '' : 'lock'}" aria-pressed="${on}" ${ok || it[5] && G.ar.coins >= it[5] ? '' : 'disabled'}>${heroSvg(s.lvl, 84, Object.assign({}, k, { [V.slot]: it[0] }, V.slot === 'coupe' || V.slot === 'teinte' ? { tete: 'rien' } : {}))}${G.own[V.slot + ':' + it[0]] === 1 ? '<i class="gdotn"></i>' : ''}<b>${it[1]}</b>${ok ? `<small>${on ? 'Équipé' : 'Équiper'}</small>` : `<small>${it[2]}</small>${it[5] ? `<small><b>${nf(it[5])} ${CO}</b></small>` : bar(v, it[4])}<span class="glk">${LOCK}</span>`}</button>`; }).join('')}</div>`; },
  quetes: s => { const tq = [['Faire ta séance du jour', s.trained, '+100 XP et plus']].concat(s.nutri ? [['Atteindre tes protéines', s.today.prot, '+40 XP'], ['Boire assez', s.today.eau, '+15 XP'], ['Prendre ta créatine', s.today.crea, '+10 XP']] : []);
    const nx = []; Object.entries(SLOTS).forEach(([k, [, l]]) => l.forEach(it => { if (!it[5] && !has(k, it, s)) nx.push([it[1], it[2], it[3](s), it[4], k, it[0]]); })); nx.sort((a, b) => b[2] / b[3] - a[2] / a[3]);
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

/* ── L'Arène : le mode où on joue vraiment ──
   Un seul doigt pour bouger, le perso tire tout seul. La force vient des séances ; rien n'est écrit dans les séances. */
G.ar = Object.assign({ best: 0, score: 0, coins: 0, runs: 0, up: {}, day: '', snd: null }, G.ar);
const AR = G.ar;
const CO = '<svg class="gco" width="16" height="16" viewBox="0 0 20 20" role="img" aria-label="pièces"><circle cx="10" cy="10" r="9.500" fill="#C98A12"/><circle cx="10" cy="10" r="8" fill="#FFD34D"/><path d="M5 10h10M6.500 7v6M13.500 7v6" stroke="#A86E08" stroke-width="2" stroke-linecap="round"/></svg>';
const PERMA = [['force', '💪', 'Gros bras', '+8 % de dégâts par niveau', [60, 140, 280, 500, 800]], ['coeur', '❤️', 'Grand cœur', '+1 cœur au départ par niveau', [150, 500]], ['rage', '🔥', 'Sang chaud', 'Mode Bête prêt 15 % plus vite par niveau', [80, 180, 350]],
  ['aimant', '🧲', 'Aimant', 'Attire les pièces de plus loin', [50, 120, 250]], ['relance', '🔁', 'Pas fini !', 'Te relève une fois par partie', [400]], ['tirage', '🎲', 'Autre tirage', 'Change tes 3 cartes, une fois par niveau et par partie', [120, 300, 600]]];
const pl = k => AR.up[k] || 0;
const CARDS = [['multi', '🏋️', 'Haltère en plus', 'Tu lances un haltère de plus', 4, 1], ['cad', '⚡', 'Cadence', 'Tu lances 22 % plus vite', 6, 0], ['force', '💪', 'Surcharge', '+30 % de dégâts', 9, 0], ['crit', '🎯', 'Œil vif', '+12 % de coups critiques (× 2,5)', 5, 0],
  ['perce', '📌', 'Perforant', 'Tes haltères traversent un ennemi de plus', 3, 0], ['orbe', '💿', 'Disque tournant', 'Un disque tourne autour de toi', 4, 1], ['boum', '💥', 'Explosif', 'Les ennemis explosent en mourant', 3, 1], ['tete', '🧭', 'Tête chercheuse', 'Tes haltères visent tout seuls', 2, 1],
  ['bouclier', '🛡️', 'Bouclier', 'Bloque un coup, revient tout seul', 3, 1], ['soin', '🍗', 'Poulet-riz', 'Rend 2 cœurs', 99, 0], ['coeur', '❤️', 'Cœur en plus', '+1 cœur maximum, et soigné', 3, 1], ['lent', '🧊', 'Bain froid', 'Tirs ennemis 15 % plus lents', 3, 0], ['rage', '🔥', 'Pré-workout', 'Mode Bête 35 % plus vite prêt', 3, 0]];
const MODES = [['geant', '🏔️', 'Géants', 'Tout est plus gros. Toi aussi.', 6], ['fragile', '💔', 'Un seul cœur', 'Pas droit à l’erreur, mais pièces × 2.', 4], ['rush', '👹', 'Boss à la chaîne', 'Un boss toutes les 2 vagues.', 6]];
const dailyOf = () => MODES[Math.floor(Date.parse(day(Date.now()) + 'T12:00:00Z') / 864e5) % MODES.length];
// La fiche de combat, calculée depuis les séances
function fiche(s) {
  const r = m => mRank(s.muscles[m]), sk = skillOn();
  return { dmg: 10 * (1 + .05 * Math.min(30, s.lvl - 1)) * (1 + .03 * (r('pecs') + r('dos'))) * (1 + .08 * pl('force')) * (sk === 'titan' ? 1.15 : 1), rate: 3 * (1 + .03 * (r('biceps') + r('triceps') + r('avantbras'))) * (sk === 'cardio' ? 1.12 : 1),
    hp: 3 + (r('jambes') >= 2 ? 1 : 0) + (r('jambes') >= 4 ? 1 : 0) + pl('coeur') + (sk === 'jambes' ? 1 : 0), crit: .05 + .015 * (r('abdos') + r('epaules')) + (sk === 'combo' ? .1 : 0), sh: sk === 'haut' ? 1 : 0, rage: sk === 'echauffe' ? 100 : 0 };
}
const FO = { burger: ['🍔', 20, 19, 44, 10], pizza: ['🍕', 17, 17, 52, 12], soda: ['🥤', 11, 15, 96, 12], donut: ['🍩', 26, 19, 42, 14], mini: ['🍩', 8, 11, 78, 5], tel: ['📱', 24, 17, 60, 18], frites: ['🍟', 36, 19, 52, 24], canape: ['🛋️', 95, 29, 24, 40] };
const FROM = [['burger', 1], ['pizza', 2], ['soda', 2], ['donut', 3], ['tel', 4], ['canape', 6], ['frites', 7]];
const BP = [['fan', 'spawn', 'rain'], ['slam', 'ring', 'fan'], ['spiral', 'fan', 'spawn'], ['slam', 'spawn', 'rain'], ['rain', 'slam', 'ring'], ['ring', 'spiral', 'spawn'], ['fan', 'spiral', 'rain'], ['ring', 'fan', 'slam']];
const DECOR = [['#1A2140', '#0C1022', '#5C7BFF'], ['#2C1443', '#120820', '#FF5CD0'], ['#40180F', '#190807', '#FF8A3C'], ['#0B3036', '#04141A', '#3CE6C8'], ['#17171F', '#050508', '#F2C14B']];
const W0 = 360, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), pickOf = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
let R = null, cv = null, cx = null, SC = 1, raf = 0, lastT = 0, ptr = null, keys = {}, spr = {}, still = false;

/* Sons : très courts, coupables, et sans arrêter la musique quand le téléphone le permet */
let ac = null; const sndOn = () => AR.snd == null ? !!(navigator.audioSession || !/iP(hone|ad|od)/.test(navigator.userAgent)) : AR.snd; let sT = {};
function audio() { if (!sndOn()) return; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} }
function sfx(n) {
  if (!ac || !sndOn() || ac.state !== 'running') return; const t = ac.currentTime; if (sT[n] && t - sT[n] < .05) return; sT[n] = t;
  const L = { kill: [[320, 90, .09, 'triangle', .1]], coin: [[980, 1500, .07, 'sine', .05]], hurt: [[190, 50, .28, 'sawtooth', .13]], rage: [[110, 700, .5, 'sawtooth', .1], [220, 1400, .5, 'square', .04]], boss: [[90, 60, .7, 'sawtooth', .13]], pick: [[520, 520, .08, 'sine', .09], [780, 780, .14, 'sine', .09, .08]], win: [[523, 523, .11, 'triangle', .11], [659, 659, .11, 'triangle', .11, .1], [784, 784, .11, 'triangle', .11, .2], [1046, 1046, .3, 'triangle', .11, .3]], over: [[400, 90, .7, 'triangle', .13]], block: [[700, 300, .12, 'square', .05]] }[n] || [];
  L.forEach(([a, b, d, ty, v, w]) => { const o = ac.createOscillator(), g = ac.createGain(), z = t + (w || 0); o.type = ty; o.frequency.setValueAtTime(a, z); o.frequency.exponentialRampToValueAtTime(Math.max(20, b), z + d); g.gain.setValueAtTime(v, z); g.gain.exponentialRampToValueAtTime(.0008, z + d); o.connect(g).connect(ac.destination); o.start(z); o.stop(z + d); });
}

/* Images préparées une fois, pour que ça reste fluide */
function emo(e, z) { const k = e + z; if (spr[k]) return spr[k]; const c = document.createElement('canvas'), q = Math.ceil(z * 7); c.width = c.height = q; const x = c.getContext('2d'); x.font = `${z * 5}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, q / 2, q / 2 + z * .3); c.z = z * 2.8; return spr[k] = c; }
function orb(col, z) { const k = col + z; if (spr[k]) return spr[k]; const c = document.createElement('canvas'), q = z * 6; c.width = c.height = q; const x = c.getContext('2d'), g = x.createRadialGradient(q / 2, q / 2, z * .5, q / 2, q / 2, q / 2); g.addColorStop(0, col); g.addColorStop(.36, col); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, q, q); x.fillStyle = '#fff'; x.beginPath(); x.arc(q / 2, q / 2, z * 1.05, 0, TAU); x.fill(); c.z = q / 2; return spr[k] = c; }
function svgImg(key, svg, w, h) {
  if (spr[key]) return; const css = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#FF4D5E', c = document.createElement('canvas'), im = new Image(); c.width = w * 3; c.height = h * 3; c.w = w; c.h = h; spr[key] = c;
  im.onload = () => { try { c.getContext('2d').drawImage(im, 0, 0, w * 3, h * 3); } catch (e) {} };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/width="[\d.]+" height="[\d.]+"/, `width="${w * 3}" height="${h * 3}"`).replace(/var\(--accent\)/g, css));
}
const DUMB = '<svg width="1" height="1" viewBox="0 0 60 30"><rect x="14" y="12" width="32" height="6" rx="3" fill="#E8EDF7"/><rect x="4" y="3" width="13" height="24" rx="4" fill="#F2C14B"/><rect x="43" y="3" width="13" height="24" rx="4" fill="#F2C14B"/></svg>';
const SABRE = '<svg width="1" height="1" viewBox="0 0 60 30"><rect x="2" y="9" width="56" height="12" rx="6" fill="#5CFFB1" opacity=".45"/><rect x="6" y="12" width="48" height="6" rx="3" fill="#fff"/></svg>';

/* ── Une partie ── */
function start(mode) {
  const s = stats(), f = fiche(s), m = MODES.find(x => x[0] === mode) || null, lk = lookNow();
  let o = document.getElementById('gar'); if (!o) { o = document.createElement('div'); o.id = 'gar'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'L’Arène'); document.body.appendChild(o);
    o.addEventListener('touchmove', e => { if (!e.target.closest('.ga-ov')) e.preventDefault(); e.stopPropagation(); }, { passive: false }); o.addEventListener('touchstart', e => e.stopPropagation(), { passive: true }); }
  o.innerHTML = `<canvas aria-label="Zone de jeu"></canvas><div class="ga-hud"><div class="ga-l"><div class="ga-h" role="img"></div><div class="ga-w"></div></div><div class="ga-r"><b class="ga-s">0</b><span class="ga-c"></span></div><button class="ga-p" data-g="ar-pause" aria-label="Pause"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1.500"/><rect x="14" y="4" width="5" height="16" rx="1.500"/></svg></button></div>
  <button class="ga-b" aria-label="Mode Bête"><i></i><span>🔥</span></button><div class="ga-ov" hidden></div>`;
  cv = o.querySelector('canvas'); cx = cv.getContext('2d'); still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  spr = {}; svgImg('hero', heroSvg(s.lvl, 80), 74, 89); svgImg('coin', CO, 18, 18); svgImg('shot', lk.main === 'sabre' ? SABRE : DUMB, 26, 13);
  size(); const H = cv.H, hp = mode === 'fragile' ? 1 : f.hp;
  R = { mode, m, st: 'play', t: 0, w: 0, H, h: { x: W0 / 2, y: H - 150, hp, max: hp, inv: 0, fire: 0, lean: 0, hit: 0 }, f, up: {}, sh: f.sh, shT: 0, foes: [], shots: [], bul: [], drops: [], parts: [], txt: [], warn: [], q: [], qT: 0, score: 0, combo: 0, best: 0, coins: 0, kills: 0, rage: f.rage, beast: 0, turbo: 0, shake: 0, slow: 0, flash: 0, ban: null, end: 0, col: 0, relance: pl('relance'), tir: pl('tirage'), x2: (s.trained ? 2 : 1) * (mode === 'fragile' ? 2 : 1), big: mode === 'geant' ? 1.35 : 1, shotImg: { epee: '🗡️', marteau: '🔨', trophee: '🏆' }[lk.main] || null, bw: weekNo(s.now), hint: AR.runs < 2 ? 5 : 0 };
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / SC, y: (e.clientY - r.top) / SC }; };
  cv.onpointerdown = e => { e.preventDefault(); audio(); if (ptr) return; const p = pos(e); ptr = { id: e.pointerId, x: p.x, y: p.y }; try { cv.setPointerCapture(e.pointerId); } catch (z) {} R.hint = Math.min(R.hint, 1); };
  cv.onpointermove = e => { if (!ptr || e.pointerId !== ptr.id || !R || R.st !== 'play') return; const p = pos(e); moveBy((p.x - ptr.x) * 1.2, (p.y - ptr.y) * 1.2); ptr.x = p.x; ptr.y = p.y; };
  cv.onpointerup = cv.onpointercancel = e => { if (ptr && e.pointerId === ptr.id) ptr = null; };
  o.querySelector('.ga-b').onpointerdown = e => { e.preventDefault(); beast(); }; o.querySelector('.ga-b').onclick = e => { if (!e.detail) beast(); };
  ptr = null; keys = {}; HUD = {}; AR.runs++; save(); audio(); nextWave(); lastT = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}
let HUD = {};
function size() { const o = document.getElementById('gar'); if (!o || !cv) return; const w = Math.min(o.clientWidth, o.clientHeight * .62), h = o.clientHeight, q = Math.min(2.5, devicePixelRatio || 1); cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = w * q; cv.height = h * q; SC = w / W0; cv.H = h / SC; cv.q = q; o.style.setProperty('--gw', w + 'px'); if (R) { R.H = cv.H; moveBy(0, 0); } }
addEventListener('resize', size);
function moveBy(dx, dy) { const h = R.h; h.x = clamp(h.x + dx, 20, W0 - 20); h.y = clamp(h.y + dy, R.H * .34, R.H - 62); h.lean = clamp(h.lean + dx * .03, -.32, .32); }
const U = k => R.up[k] || 0, isBoss = n => R.mode === 'rush' ? n % 2 === 0 : n % 5 === 0;
const scale = n => (1 + .17 * (n - 1) + .022 * (n - 1) ** 2) * Math.pow(1.075, Math.max(0, n - 7));

function nextWave() {
  const n = ++R.w; R.st = 'play'; R.q = []; R.qT = 1.1; R.loops = 0; R.done = 0; R.bul = []; R.col = Math.floor((n - 1) / 5) % DECOR.length;
  if (isBoss(n)) { const i = ((R.mode === 'rush' ? n / 2 : n / 5) - 1 + R.bw) % BOSSES.length, b = BOSSES[i]; svgImg('b' + i, bossSvg(b, 'ok', 120), 124, 112); svgImg('h' + i, bossSvg(b, 'hurt', 120), 124, 112); R.q = [['boss', i]]; R.ban = [b[0], 'Boss', 2, b[1]]; sfx('boss'); shake(5); return; }
  R.ban = [`Vague ${n}`, n === 1 ? 'Glisse ton doigt pour bouger' : isBoss(n + 1) ? 'Le boss arrive juste après' : '', n === 1 ? 2.4 : 1.4, '#fff'];
  let left = Math.min(52, 6 + 2 * n); const av = FROM.filter(x => x[1] <= n).map(x => x[0]), nw = FROM.filter(x => x[1] === n).map(x => x[0]);
  while (left > 0) { const t = nw.length && Math.random() < .5 ? pickOf(nw) : pickOf(av), hv = t === 'canape' || t === 'frites' || t === 'tel', k = Math.min(left, hv ? (n > 17 ? 3 : n > 9 ? 2 : 1) : Math.floor(rnd(2, 4 + Math.min(2, n / 5)))); R.q.push([t, k, pickOf(['line', 'v', 'col', 'solo'])]); left -= k * (t === 'canape' ? 3 : hv ? 2 : 1); }
}
function foe(t, x, y, ex) { const [e, hp, r, sp, sc] = FO[t], b = R.big, elite = R.w > 6 && t !== 'mini' && Math.random() < .07, v = hp * scale(R.w) * (elite ? 3 : 1); const f = Object.assign({ t, e, x, y, r: r * b * (elite ? 1.3 : 1), hp: v, max: v, sp: sp * (1 + Math.min(.6, R.w * .022)), sc: sc * (elite ? 3 : 1), a: rnd(0, 6), hit: 0, cd: rnd(1, 2.2), hov: t === 'tel' || t === 'frites' ? rnd(125, 235) : 0, elite, x0: x }, ex); R.foes.push(f); return f; }
function spawn([t, k, form]) {
  if (t === 'boss') { const i = k, n = R.w, v = 900 * scale(n) * (R.mode === 'rush' ? .62 : 1); R.foes.push({ boss: 1, i, b: BOSSES[i], x: W0 / 2, y: -90, r: 46 * Math.min(1.15, R.big), hp: v, max: v, sc: 250 + 50 * n, a: 0, hit: 0, cd: 1.8, pi: 0, mv: 0, sh: v }); return; }
  const x0 = rnd(60, W0 - 60); for (let j = 0; j < k; j++) { let x, y = -30; if (form === 'line') x = W0 * (j + 1) / (k + 1); else if (form === 'v') { x = W0 / 2 + (j - (k - 1) / 2) * 58; y = -30 - Math.abs(j - (k - 1) / 2) * 34; } else if (form === 'col') { x = x0; y = -30 - j * 48; } else { x = rnd(30, W0 - 30); y = -30 - rnd(0, 120); } foe(t, clamp(x, 26, W0 - 26), y); }
}
const shot = (x, y, a, v, z) => { if (R.bul.length < 150) R.bul.push({ x, y, vx: Math.cos(a) * v * (1 - .15 * U('lent')), vy: Math.sin(a) * v * (1 - .15 * U('lent')), r: (z || 5) * (R.big > 1 ? 1.2 : 1) }); };
const aim = f => Math.atan2(R.h.y - f.y, R.h.x - f.x), bv = () => Math.min(290, 126 + 5 * R.w);
const calm = () => Math.max(.45, 1.05 - .025 * R.w);
const PAT = {
  fan: (f, mad) => { const k = mad ? 7 : 5, a = aim(f); for (let i = 0; i < k; i++) shot(f.x, f.y + 20, a + (i - (k - 1) / 2) * .23, bv()); return mad ? 1 : 1.35; },
  ring: (f, mad) => { const k = mad ? 18 : 13, a = rnd(0, 1); for (let i = 0; i < k; i++) shot(f.x, f.y, a + i / k * TAU, bv() * .8); return mad ? 1.2 : 1.6; },
  spiral: (f, mad) => { f.spin = { n: mad ? 34 : 24, t: 0, a: rnd(0, 6) }; return 2.9; },
  rain: (f, mad) => { const g = Math.floor(rnd(0, 6)); for (let i = 0; i < 7; i++) if (i !== g && i !== g + 1) R.warn.push({ x: W0 * (i + .5) / 7, w: 30, t: .85, rain: 1 }); return mad ? 1.6 : 2.2; },
  slam: f => { f.slam = { t: .8, x: R.h.x }; R.warn.push({ x: R.h.x, w: 92, t: .8 }); return 2.7; },
  spawn: (f, mad) => { const n = mad ? 4 : 3; for (let i = 0; i < n; i++) foe(R.w > 9 ? 'soda' : 'mini', clamp(f.x + (i - (n - 1) / 2) * 46, 24, W0 - 24), f.y + 40); return 1.5; }
};
function shake(v) { if (!still) R.shake = Math.max(R.shake, v); }
function burst(x, y, c, n, v) { for (let i = 0; i < n && R.parts.length < 170; i++) { const a = rnd(0, TAU), s = rnd(.3, 1) * v; R.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: rnd(.25, .6), m: .6, c, z: rnd(2, 4.5) }); } }
function say(x, y, t, c, z) { if (R.txt.length > 26) R.txt.shift(); R.txt.push({ x, y, t, c, z: z || 13, l: .7 }); }
function hurtFoe(f, d, cr, quiet) {
  if (f.dead || f.y < -25 && !f.boss) return; f.hp -= d; f.hit = .09; if (!quiet) say(f.x + rnd(-1, 1) * (f.boss ? 46 : 10), f.boss ? f.y + rnd(20, 52) : f.y - f.r, nf(d), cr ? '#FFE27A' : '#fff', cr ? 19 : 12);
  if (f.boss) R.rage = Math.min(100, R.rage + (R.beast > 0 ? 0 : 130 * d / f.max * (1 + .35 * U('rage') + .15 * pl('rage'))));
  if (f.hp > 0) return; f.dead = 1; R.kills++; R.combo++; R.best = Math.max(R.best, R.combo); const mu = 1 + Math.min(4, Math.floor(R.combo / 10) * .5); R.score += Math.round(f.sc * mu); if (R.beast <= 0) R.rage = Math.min(100, R.rage + (f.t === 'mini' ? 1.5 : 4) * (1 + .35 * U('rage') + .15 * pl('rage')));
  if (R.combo % 10 === 0) say(R.h.x, R.h.y - 60, `Combo ${R.combo} !`, '#FFE27A', 20);
  burst(f.x, f.y, f.boss ? f.b[1] : pickOf(['#FFB84D', '#FF6B5E', '#FFE27A']), f.boss ? 70 : 9, f.boss ? 330 : 150); sfx('kill');
  const c = f.boss ? 14 + R.w : f.elite ? 5 : Math.random() < .3 ? 1 : 0; for (let i = 0; i < c; i++) drop('coin', f.x + rnd(-1, 1) * f.r, f.y + rnd(-1, 1) * f.r * .6);
  if (!f.boss) { const q = Math.random(); if (R.h.hp < R.h.max && q < .018 || f.elite && q < .3) drop('soin', f.x, f.y); else if (q > .982) drop('turbo', f.x, f.y); }
  if (!f.boss && !f.hov && R.w > 11 && R.beast <= 0 && f.y < R.h.y - 90 && Math.random() < Math.min(.6, (R.w - 11) * .05)) shot(f.x, f.y, aim(f), bv() * .85);
  if (f.t === 'donut') { foe('mini', f.x - 16, f.y, { elite: 0 }); foe('mini', f.x + 16, f.y, { elite: 0 }); }
  if (U('boum') && !f.boss) { const r = 44 + 16 * U('boum'); R.parts.push({ x: f.x, y: f.y, ring: r, t: .28, m: .28, c: '#FFB84D' }); R.foes.slice().forEach(g => { if (g !== f && !g.dead && d2(g, f) < (r + g.r) ** 2) hurtFoe(g, R.f.dmg * (.7 + .5 * U('boum')), 0, 1); }); }
  if (f.boss) { R.bul = []; R.warn = []; R.foes.forEach(g => { if (g !== f && !g.dead) { g.dead = 1; burst(g.x, g.y, '#FFB84D', 6, 120); } }); if (!still) R.slow = .8; R.flash = .35; shake(16); sfx('win'); }
}
const drop = (k, x, y) => R.drops.push({ k, x: clamp(x, 12, W0 - 12), y, vy: rnd(-90, -30), t: 0 });
function hurt() {
  const h = R.h; if (h.inv > 0 || R.beast > 0) return; if (R.sh > 0) { R.sh--; R.shT = 0; h.inv = .8; burst(h.x, h.y, '#8FD3FF', 16, 180); say(h.x, h.y - 50, 'Bloqué !', '#8FD3FF', 16); sfx('block'); return; }
  h.hp--; h.inv = 1.7; h.hit = .3; R.combo = 0; R.flash = .18; shake(12); burst(h.x, h.y, '#FF4D5E', 20, 200); sfx('hurt'); R.bul = R.bul.filter(b => d2(b, h) > 8100);
  if (h.hp > 0) return; if (R.relance) { R.relance = 0; h.hp = Math.min(2, h.max); h.inv = 3; R.bul = []; R.ban = ['Pas fini !', 'Tu te relèves', 1.4, '#FFE27A']; sfx('rage'); return; }
  R.st = 'dying'; R.end = .9; R.slow = still ? 0 : .9; sfx('over');
}
function beast() { if (!R || R.st !== 'play' || R.rage < 100 || R.beast > 0) return; R.rage = 0; R.beast = 5.5; R.ban = ['MODE BÊTE', '', .9, '#FFB23D']; R.bul = []; shake(12); R.flash = .25; sfx('rage'); R.parts.push({ x: R.h.x, y: R.h.y, ring: 300, t: .45, m: .45, c: '#FFB23D' }); R.foes.slice().forEach(f => hurtFoe(f, R.f.dmg * (f.boss ? 8 : 5), 1)); }

function step(dt) {
  const h = R.h; R.t += dt; if (R.ban && (R.ban[2] -= dt) <= 0) R.ban = null; if (R.hint > 0) R.hint -= dt;
  if (R.st === 'dying') { R.end -= dt; if (R.end <= 0) return over(); }
  const v = 260 * dt; if (R.st === 'play') { const kx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ky = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); if (kx || ky) moveBy(kx * v, ky * v); }
  h.lean *= Math.pow(.002, dt); h.inv -= dt; h.hit -= dt; R.beast -= dt; R.turbo -= dt; R.flash -= dt; R.shake *= Math.pow(.004, dt);
  const smax = U('bouclier') + R.f.sh; if (R.sh < smax && (R.shT += dt) > 14 - 2 * U('bouclier')) { R.sh++; R.shT = 0; }
  // vague
  if (R.st === 'play') { if (R.q.length) { if ((R.qT -= dt) <= 0) { spawn(R.q.shift()); R.qT = Math.max(.8, 1.9 - .06 * R.w); if (R.foes.length > 16) R.qT += .8; } else if (!R.foes.length && R.t > 2) R.qT = Math.min(R.qT, .35); }
    else if (!R.foes.length && (R.done += dt) > (isBoss(R.w) ? 1.9 : .9)) return cleared(); }
  // tir
  h.fire -= dt; if (h.fire <= 0 && R.st === 'play') { const n = 1 + U('multi'), B = R.beast > 0; h.fire = 1 / (R.f.rate * (1 + .22 * U('cad')) * (R.turbo > 0 ? 1.7 : 1) * (B ? 1.8 : 1)); for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2; R.shots.push({ x: h.x + o * 13, y: h.y - 34, vx: o * 26, vy: -520, p: U('perce') + (B ? 2 : 0), s: new Set(), a: rnd(0, 3), z: (B ? 1.6 : 1) * R.big }); } h.kick = .08; }
  h.kick = (h.kick || 0) - dt; const dm = R.f.dmg * (1 + .3 * U('force')) * (R.beast > 0 ? 1.8 : 1) / Math.pow(1 + U('multi'), .22), cr = R.f.crit + .12 * U('crit');
  R.shots.forEach(s => { if (U('tete')) { let b = null, bd = 32000; R.foes.forEach(f => { if (f.dead || f.y > s.y || s.s.has(f)) return; const q = d2(f, s); if (q < bd) { bd = q; b = f; } }); if (b) s.vx += clamp((b.x - s.x) * 9, -900, 900) * dt * U('tete'); s.vx = clamp(s.vx, -330, 330); }
    s.x += s.vx * dt; s.y += s.vy * dt; s.a += 11 * dt; for (const f of R.foes) { if (f.dead || s.dead || s.s.has(f)) continue; const rr = f.r + 9 * s.z; if (d2(f, s) < rr * rr) { const c = Math.random() < cr; hurtFoe(f, dm * (c ? 2.5 : 1) * rnd(.92, 1.08), c); R.parts.length < 150 && R.parts.push({ x: s.x, y: s.y, vx: rnd(-60, 60), vy: rnd(20, 90), t: .2, m: .2, c: '#fff', z: 3 }); s.s.add(f); if (s.p-- <= 0) s.dead = 1; } } if (s.y < -30 || s.x < -30 || s.x > W0 + 30) s.dead = 1; });
  // disques tournants
  const no = U('orbe'); R.orbs = Array.from({ length: no }, (_, i) => { const a = R.t * 3.4 + i / no * TAU; return { x: h.x + Math.cos(a) * 54, y: h.y + Math.sin(a) * 54 }; });
  R.orbs.forEach(o => { R.foes.forEach(f => { if (!f.dead && !(f.oT > R.t) && d2(f, o) < (f.r + 13) ** 2) { f.oT = R.t + .28; hurtFoe(f, dm * 1.5, 0); } }); });
  // ennemis
  R.foes.slice().forEach(f => { if (f.dead) return; f.hit -= dt; f.a += dt; f.boss ? bossStep(f, dt) : foeStep(f, dt); if (!f.dead && R.st === 'play' && d2(f, h) < (f.r * .78 + 12) ** 2) { if (R.beast > 0) { if (!(f.oT > R.t)) { f.oT = R.t + .25; hurtFoe(f, dm * 4, 1); } } else { const was = h.inv; hurt(); if (was <= 0 && !f.boss) hurtFoe(f, dm * 6, 0); } } });
  R.warn.forEach(w => { if ((w.t -= dt) <= 0 && w.rain) for (let i = 0; i < 3; i++) R.bul.push({ x: w.x, y: -10 - i * 34, vx: 0, vy: 330 * (1 - .15 * U('lent')), r: 6 }); }); R.warn = R.warn.filter(w => w.t > 0);
  R.bul.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (R.st === 'play' && d2(b, h) < (b.r + 8) ** 2) { b.dead = 1; hurt(); } else if (R.orbs.some(o => d2(o, b) < 260)) b.dead = 1; if (b.y > R.H + 20 || b.y < -140 || b.x < -20 || b.x > W0 + 20) b.dead = 1; });
  const mg = 58 + 45 * pl('aimant'); R.drops.forEach(d => { d.t += dt; d.vy = Math.min(125, d.vy + 260 * dt); const q = Math.sqrt(d2(d, h)); if (q < mg || !R.foes.length && !R.q.length && d.t > .3) { const z = Math.min(1, 460 * dt / Math.max(1, q)); d.x += (h.x - d.x) * z; d.y += (h.y - d.y) * z; } else d.y += d.vy * dt;
    if (q < 26 && R.st === 'play') { d.dead = 1; if (d.k === 'coin') { R.coins += R.x2; sfx('coin'); } else if (d.k === 'soin') { h.hp = Math.min(h.max, h.hp + 1); say(h.x, h.y - 50, '+1 ❤️', '#7CF29A', 17); sfx('pick'); } else { R.turbo = 7; say(h.x, h.y - 50, 'Créatine !', '#8FD3FF', 18); sfx('pick'); } } if (d.y > R.H + 20) d.dead = 1; });
  R.parts.forEach(p => { p.t -= dt; if (p.ring) return; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .96; p.vy *= .96; }); R.txt.forEach(t => { t.l -= dt; t.y -= 42 * dt; });
  const al = x => !x.dead; R.foes = R.foes.filter(al); R.shots = R.shots.filter(al); R.bul = R.bul.filter(al); R.drops = R.drops.filter(al); R.parts = R.parts.filter(p => p.t > 0); R.txt = R.txt.filter(t => t.l > 0);
}
function foeStep(f, dt) {
  if (f.hov) { if (f.y < f.hov) f.y += f.sp * 1.6 * dt; else { f.x = clamp(f.x + Math.sin(f.a * 1.1 + f.x0) * 42 * dt, 24, W0 - 24); if ((f.cd -= dt) <= 0) { const a = aim(f); if (f.t === 'tel') { shot(f.x, f.y + 12, a, bv()); f.cd = rnd(1.7, 2.5) * calm(); } else { [-.22, 0, .22].forEach(o => shot(f.x, f.y + 12, a + o, bv() * .9)); f.cd = rnd(2.1, 2.9) * calm(); } f.hit = .06; } if (f.a > 24) f.hov = 0; } return; }
  f.y += f.sp * dt; if (f.t === 'pizza') f.x = clamp(f.x0 + Math.sin(f.a * 2.4) * 58, 20, W0 - 20); else if (f.t === 'soda' && f.y < R.h.y) f.x += clamp((R.h.x - f.x) * 1.5, -72, 72) * dt; else if (f.t === 'mini') f.x = clamp(f.x + Math.sin(f.a * 4) * 40 * dt, 14, W0 - 14);
  if (f.y > R.H + 34) { if (f.back) f.dead = 1; else { f.back = 1; f.y = -34; f.x0 = f.x = clamp(R.h.x + rnd(-70, 70), 26, W0 - 26); } }
}
function bossStep(f, dt) {
  if (f.y < 158 && !f.slam && !f.up) { f.y += 95 * dt; f.x = W0 / 2; if (f.y < 148) return; } const mad = f.hp < f.max / 2; if (mad && !f.mad) { f.mad = 1; R.ban = ['Il s’énerve !', '', 1, f.b[1]]; shake(8); sfx('boss'); }
  if (f.slam) { f.slam.t -= dt; if (f.slam.t > .25) f.x += (f.slam.x - f.x) * Math.min(1, 7 * dt); else if (f.slam.t <= 0) { f.y += 820 * dt; if (f.y > R.H - 80) { f.slam = null; f.up = 1; shake(14); burst(f.x, R.H - 50, f.b[1], 24, 240); for (let i = -2; i <= 2; i++) if (i) shot(f.x, R.H - 60, -Math.PI / 2 + i * .55, bv() * .8); } } return; }
  if (f.up) { f.y -= 300 * dt; if (f.y <= 158) { f.y = 158; f.up = 0; f.mv = Math.asin(clamp((f.x - W0 / 2) / 95, -1, 1)); } return; }
  f.mv += dt * (mad ? 1.15 : .8); f.x += (W0 / 2 + Math.sin(f.mv) * 95 - f.x) * Math.min(1, 4 * dt); f.y = 158 + Math.sin(f.a * 2) * 6;
  if (f.spin) { if ((f.spin.t -= dt) <= 0) { f.spin.t = .075; f.spin.a += .42; shot(f.x, f.y, f.spin.a, bv() * .82); shot(f.x, f.y, f.spin.a + Math.PI, bv() * .82); if (--f.spin.n <= 0) f.spin = null; } }
  if ((f.cd -= dt) <= 0 && R.st === 'play') { const L = BP[f.i], p = L[f.pi++ % L.length]; f.cd = PAT[p](f, mad) * (.35 + .65 * calm()); }
}

/* ── Dessin ── */
function paint() {
  const x = cx, h = R.h, H = R.H, [c1, c2, c3] = DECOR[R.col]; x.setTransform(cv.q * SC, 0, 0, cv.q * SC, 0, 0); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, W0, H);
  if (R.shake > .4) x.translate(rnd(-1, 1) * R.shake * .5, rnd(-1, 1) * R.shake * .5);
  const sp = still ? 0 : R.t * (R.beast > 0 ? 330 : 90); x.strokeStyle = c3; x.globalAlpha = .13; x.lineWidth = 1.5; x.beginPath(); for (let i = 1; i < 6; i++) { x.moveTo(W0 * i / 6, 0); x.lineTo(W0 * i / 6, H); } for (let y = sp % 60 - 60; y < H; y += 60) { x.moveTo(0, y); x.lineTo(W0, y); } x.stroke();
  x.globalAlpha = .4; x.fillStyle = c3; for (let i = 0; i < 22; i++) { const y = (i * 137 + sp * (1.4 + i % 3 * .5)) % (H + 30) - 15; x.fillRect((i * 83) % W0, y, 1.6, 6 + i % 3 * 5); } x.globalAlpha = 1;
  R.warn.forEach(w => { x.fillStyle = `rgba(255,77,94,${.16 + .16 * Math.abs(Math.sin(w.t * 16))})`; x.fillRect(w.x - w.w / 2, 0, w.w, H); });
  R.drops.forEach(d => { if (d.k === 'coin') { x.drawImage(spr.coin, d.x - 9, d.y - 9, 18, 18); return; } const s = emo(d.k === 'soin' ? '🍗' : '⚡', 10); { x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.arc(d.x, d.y, 17, 0, TAU); x.fill(); } im(s, d.x, d.y, s.z); });
  const sh = R.shotImg ? emo(R.shotImg, 10) : spr.shot; R.shots.forEach(s => { x.save(); x.translate(s.x, s.y); x.rotate(R.shotImg ? s.a : spr.shot && lookNow().main === 'sabre' ? -Math.PI / 2 : s.a); if (R.shotImg) x.drawImage(sh, -sh.z / 2 * s.z, -sh.z / 2 * s.z, sh.z * s.z, sh.z * s.z); else x.drawImage(sh, -13 * s.z, -6.5 * s.z, 26 * s.z, 13 * s.z); x.restore(); });
  R.foes.forEach(f => { const pu = f.hit > 0 ? 1.14 : 1; if (f.boss) { const c = spr[(f.mad ? 'h' : 'b') + f.i], w = 124 * f.r / 46 * pu; if (c) x.drawImage(c, f.x - w / 2, f.y - w * .47, w, w * .9); if (f.hit > 0) { x.globalAlpha = .28; x.fillStyle = '#fff'; x.beginPath(); x.arc(f.x, f.y, f.r * .82, 0, TAU); x.fill(); x.globalAlpha = 1; } return; }
    if (f.elite) { x.fillStyle = 'rgba(242,193,75,.32)'; x.beginPath(); x.arc(f.x, f.y, f.r * 1.35, 0, TAU); x.fill(); } const s = emo(f.e, Math.round(f.r * .95)); x.save(); x.translate(f.x, f.y); x.rotate(Math.sin(f.a * 3) * .13); const z = s.z * pu; x.drawImage(s, -z / 2, -z / 2, z, z); x.restore();
    if (f.hp < f.max) { x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(f.x - f.r, f.y + f.r + 3, f.r * 2, 4); x.fillStyle = '#FF5C6C'; x.fillRect(f.x - f.r, f.y + f.r + 3, f.r * 2 * Math.max(0, f.hp / f.max), 4); } });
  // héros
  if (R.st !== 'dying' || Math.floor(R.t * 12) % 2) { const B = R.beast > 0, k = (B ? 1.3 : 1) * R.big ** .5; if (B) { const a = orb('#FFB23D', 26); x.globalAlpha = .5 + .15 * Math.sin(R.t * 14); x.drawImage(a, h.x - 78, h.y - 82, 156, 156); x.globalAlpha = 1; } x.globalAlpha = h.inv > 0 && !B && Math.floor(h.inv * 12) % 2 ? .35 : 1; x.save(); x.translate(h.x, h.y + (h.kick > 0 ? 3 : 0)); x.rotate(h.lean); if (spr.hero) x.drawImage(spr.hero, -37 * k, -50 * k, 74 * k, 89 * k); x.restore(); x.globalAlpha = 1;
    if (R.sh > 0) { x.strokeStyle = '#8FD3FF'; x.lineWidth = 2.5; x.globalAlpha = .75; x.beginPath(); x.arc(h.x, h.y, 45, 0, TAU); x.stroke(); x.globalAlpha = 1; } x.fillStyle = '#fff'; x.beginPath(); x.arc(h.x, h.y, 4, 0, TAU); x.fill(); x.strokeStyle = '#FF4D5E'; x.lineWidth = 2; x.stroke(); }
  (R.orbs || []).forEach(o => { x.fillStyle = '#C4CCDB'; x.beginPath(); x.arc(o.x, o.y, 12, 0, TAU); x.fill(); x.fillStyle = '#E5484D'; x.beginPath(); x.arc(o.x, o.y, 8, 0, TAU); x.fill(); x.fillStyle = '#20232C'; x.beginPath(); x.arc(o.x, o.y, 3, 0, TAU); x.fill(); });
  R.bul.forEach(b => { const s = orb('#FF3B62', Math.round(b.r)); im(s, b.x, b.y, b.r * 5.4); });
  R.parts.forEach(p => { x.globalAlpha = Math.max(0, p.t / p.m); if (p.ring) { x.strokeStyle = p.c; x.lineWidth = 5; x.beginPath(); x.arc(p.x, p.y, p.ring * (1 - p.t / p.m * .8), 0, TAU); x.stroke(); } else { x.fillStyle = p.c; x.fillRect(p.x - p.z / 2, p.y - p.z / 2, p.z, p.z); } }); x.globalAlpha = 1;
  x.textAlign = 'center'; x.lineJoin = 'round'; const T = (t, X, Y, z, c, w) => { x.font = `${w || 800} ${z}px -apple-system,system-ui,sans-serif`; x.lineWidth = z * .22; x.strokeStyle = 'rgba(8,10,20,.75)'; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); };
  R.txt.forEach(t => { x.globalAlpha = Math.min(1, t.l * 3); T(t.t, clamp(t.x, 24, W0 - 24), t.y, t.z, t.c); }); x.globalAlpha = 1;
  const b = R.foes.find(f => f.boss); if (b) { b.sh += (b.hp - b.sh) * .08; const y = R.top + 58; T(b.b[0], W0 / 2, y, 15, '#fff'); x.fillStyle = 'rgba(0,0,0,.55)'; rr(40, y + 7, W0 - 80, 10); x.fillStyle = '#fff'; rr(40, y + 7, (W0 - 80) * Math.max(.02, b.sh / b.max), 10); x.fillStyle = '#FF4D5E'; rr(40, y + 7, (W0 - 80) * Math.max(.02, b.hp / b.max), 10); }
  if (R.combo > 4) { T(`× ${R.combo}`, W0 - 34, R.top + 74, 19, '#FFE27A'); }
  if (R.ban) { x.globalAlpha = Math.min(1, R.ban[2] * 3); T(R.ban[0], W0 / 2, H * .4, R.ban[0].length > 12 ? 34 : 42, R.ban[3], 900); if (R.ban[1]) T(R.ban[1], W0 / 2, H * .4 + 30, 16, '#fff', 700); x.globalAlpha = 1; }
  if (R.flash > 0) { x.globalAlpha = Math.min(.5, R.flash * 1.6); x.fillStyle = h.hit > 0 ? '#FF2B45' : '#fff'; x.fillRect(-20, -20, W0 + 40, H + 40); x.globalAlpha = 1; } hud();
}
function im(s, x, y, z) { cx.drawImage(s, x - z / 2, y - z / 2, z, z); }
function rr(x, y, w, h) { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, h / 2); else cx.rect(x, y, w, h); cx.fill(); }
function hud() {
  const o = document.getElementById('gar'), set = (k, v, f) => { if (HUD[k] !== v) { HUD[k] = v; f(v); } }, q = s => o.querySelector(s); if (R.top == null) R.top = (q('.ga-hud').getBoundingClientRect().top + 6) / SC;
  set('h', R.h.hp + '/' + R.h.max, () => { const e = q('.ga-h'); e.textContent = '❤️'.repeat(Math.max(0, R.h.hp)) + '🖤'.repeat(Math.max(0, R.h.max - R.h.hp)); e.setAttribute('aria-label', `${R.h.hp} cœurs sur ${R.h.max}`); }); set('w', R.w, v => q('.ga-w').textContent = (R.m ? R.m[2] + ' · ' : '') + 'Vague ' + v); set('s', R.score, v => q('.ga-s').textContent = nf(v)); set('c', R.coins, v => q('.ga-c').innerHTML = CO + ' ' + v);
  set('r', R.beast > 0 ? -Math.ceil(R.beast * 10) : Math.floor(R.rage), v => { const b = q('.ga-b'); b.style.setProperty('--p', (v < 0 ? -v / 55 * 100 : v) + '%'); b.classList.toggle('on', v >= 100); });
}
function loop(t) { raf = 0; if (!R || !document.getElementById('gar')) return; const dt = lastT ? Math.min(.034, (t - lastT) / 1000) : .016; lastT = t; if (R.st === 'play' || R.st === 'dying') { if (R.slow > 0) R.slow -= dt; step(dt * (R.slow > 0 ? .3 : 1)); } if (!R) return; paint(); if (R.st === 'play' || R.st === 'dying') raf = requestAnimationFrame(loop); }
function go() { R.st = 'play'; lastT = 0; ov(''); ptr = null; if (!raf) raf = requestAnimationFrame(loop); }
function ov(html) { const o = document.querySelector('#gar .ga-ov'); if (!o) return; o.hidden = !html; o.innerHTML = html; if (html) { const b = o.querySelector('button'); if (b) b.focus({ preventScroll: true }); } }
const bank = () => { AR.coins += R.coins - (R.bk || 0); R.bk = R.coins; };

function cleared() {
  bank(); R.score += 50 * R.w; const d = R.m; if (d && R.w >= d[4] && AR.day !== day(Date.now())) { AR.day = day(Date.now()); AR.coins += 150; R.won = 1; }
  if (!R.m) AR.best = Math.max(AR.best, R.w); save(); choose(isBoss(R.w)); }
function choose(rare) {
  R.st = 'pick'; R.rare = rare; const h = R.h, L = CARDS.filter(c => U(c[0]) < c[4] && !(c[0] === 'soin' && h.hp >= h.max) && !(R.mode === 'fragile' && (c[0] === 'coeur' || c[0] === 'soin'))), out = [];
  while (out.length < 3 && L.length) { const p = L.map(c => c[5] ? (rare ? 3 : .8) : (rare ? .5 : 1.2) * (c[0] === 'soin' && h.hp === 1 ? 2 : 1)); let z = Math.random() * p.reduce((a, b) => a + b, 0), i = 0; while ((z -= p[i]) > 0 && i < L.length - 1) i++; out.push(L.splice(i, 1)[0]); }
  R.out = out; sfx('pick');
  ov(`<div class="ga-in"><h2>${rare ? 'Boss vaincu !' : `Vague ${R.w} passée`}</h2>${R.won === 1 ? '<p class="ga-won">Défi du jour réussi · +150 ${CO}</p>' : ''}<p>Choisis une amélioration</p><div class="ga-cards">${out.map((c, i) => `<button data-g="ar-card" data-v="${c[0]}" class="${c[5] ? 'rare' : ''}" style="animation-delay:${i * 70}ms"><span>${c[1]}</span><b>${c[2]}</b><small>${c[3]}</small>${c[4] < 20 ? `<i>${'●'.repeat(U(c[0]))}<u>${'●'.repeat(c[4] - U(c[0]))}</u></i>` : ''}</button>`).join('')}</div>${R.tir > 0 ? `<button class="ga-2" data-g="ar-roll">🎲 Changer les cartes (${R.tir})</button>` : ''}</div>`); if (R.won) R.won = 2;
}
function over() {
  R.st = 'over'; bank(); const rec = !R.m && R.score > AR.score; if (!R.m) { AR.score = Math.max(AR.score, R.score); AR.best = Math.max(AR.best, R.w - 1); } save();
  const nx = PERMA.map(p => [p, p[4][pl(p[0])]]).filter(x => x[1]).sort((a, b) => a[1] - b[1])[0];
  ov(`<div class="ga-in"><h2>${rec ? 'Nouveau record !' : 'K.O. !'}</h2><p class="ga-big">${nf(R.score)}</p><p>${rec ? 'Ton meilleur score' : R.m ? R.m[2] : `Record : ${nf(AR.score)}`}</p><div class="ga-3"><div><b>${R.w}</b>vague</div><div><b>${R.kills}</b>ennemis</div><div><b>${R.best}</b>combo max</div></div><p class="ga-won">+${R.coins} ${CO}${R.x2 > 1 ? ` (× ${R.x2})` : ''} · tu en as ${nf(AR.coins)}</p>${nx && AR.coins >= nx[1] ? `<p>Tu peux acheter ${nx[0][1]} ${nx[0][2]} à la boutique.</p>` : ''}<button class="ga-1" data-g="ar-again">Rejouer</button><button class="ga-2" data-g="ar-quit">Retour</button></div>`);
}
function pause() { if (!R || R.st !== 'play') return; R.st = 'pause'; ov(`<div class="ga-in"><h2>Pause</h2><p>Vague ${R.w} · ${nf(R.score)} points</p><button class="ga-1" data-g="ar-go">Reprendre</button><button class="ga-2" data-g="ar-snd">Son : ${sndOn() ? 'activé' : 'coupé'}</button><button class="ga-2" data-g="ar-quit">Quitter la partie</button></div>`); }
function arena(k, v) {
  if (k === 'play') start(''); else if (k === 'day') start(dailyOf()[0]); else if (k === 'again') start(R.mode); else if (k === 'pause') pause(); else if (k === 'go') go();
  else if (k === 'snd') { AR.snd = !sndOn(); save(); audio(); R.st = 'play'; pause(); }
  else if (k === 'card') { if (!R || R.st !== 'pick') return; R.up[v] = U(v) + 1; const h = R.h; if (v === 'soin') h.hp = Math.min(h.max, h.hp + 2); if (v === 'coeur') { h.max++; h.hp++; } if (v === 'bouclier') R.sh++; h.inv = 1; sfx('pick'); nextWave(); go(); }
  else if (k === 'roll') { if (R.tir > 0) { R.tir--; choose(R.rare); } }
  else if (k === 'quit') { bank(); if (!R.m) AR.score = Math.max(AR.score, R.score); save(); cancelAnimationFrame(raf); raf = 0; R = null; cv = null; if (ac) ac.suspend(); document.getElementById('gar').remove(); draw(); }
  else if (k === 'up') { const p = PERMA.find(x => x[0] === v), c = p && p[4][pl(v)]; if (c && AR.coins >= c) { AR.coins -= c; AR.up[v] = pl(v) + 1; save(); draw(); } }
  else if (k === 'buy') { const [a, b] = v.split(':'), it = SLOTS[a][1].find(z => z[0] === b); if (it && it[5] && !G.own[v] && AR.coins >= it[5]) { AR.coins -= it[5]; G.own[v] = 2; G.look = Object.assign({}, G.look, { [a]: b }); G.pop = 1; save(); draw(); } }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('keydown', e => { if (!R || !document.getElementById('gar')) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); if (R.st === 'play') pause(); else if (R.st === 'pause') go(); return; } if (/^Arrow/.test(e.key) && R.st === 'play') { keys[e.key] = 1; e.preventDefault(); } if (e.key === ' ' && R.st === 'play') { beast(); e.preventDefault(); } }, true);
document.addEventListener('keyup', e => { delete keys[e.key]; });

/* Onglet Arène */
function arenaPage(s) {
  const f = fiche(s), d = dailyOf(), dn = AR.day === day(Date.now()), S = [['💪', 'Dégâts', nf(f.dmg), 'niveau, pecs, dos'], ['⚡', 'Lancers', f.rate.toFixed(1).replace('.', ',') + '/s', 'bras'], ['❤️', 'Cœurs', f.hp, 'jambes'], ['🎯', 'Critique', Math.round(f.crit * 100) + ' %', 'abdos, épaules']];
  const skins = Object.entries(SLOTS).flatMap(([k, [, l]]) => l.filter(it => it[5]).map(it => [k, it]));
  return `<span class="gstage gsolo garn"><span class="gab"><span>🍔</span><span>📱</span><span>🍩</span><span>🍟</span><span>🥤</span><span>🍕</span></span><span class="gduo">${heroSvg(s.lvl, 150)}</span><span class="gname"><b>L’Arène</b><small>${AR.score ? `Record : ${nf(AR.score)} points · vague ${AR.best}` : 'Glisse ton doigt, esquive, casse tout'}</small></span><button class="gplay" data-g="ar-play">Jouer</button></span>
  <button class="gday ${dn ? 'gok' : ''}" data-g="ar-day"><span>${d[1]}</span><div><b>Défi du jour : ${d[2]}</b><small>${d[3]} ${dn ? 'Réussi aujourd’hui, tu peux le refaire.' : `Passe la vague ${d[4]}.`}</small></div><em>${dn ? '✓' : '+150 ' + CO}</em></button>
  <section class="gc"><h3>Ta force vient de tes séances</h3><div class="gst">${S.map(x => `<div><span>${x[0]}</span><b>${x[2]}</b>${x[1]}<small>${x[3]}</small></div>`).join('')}</div><p class="gx2 ${s.trained ? 'on' : ''}">${s.trained ? '🔥 Séance faite aujourd’hui : pièces × 2' : 'Les jours de séance, tes pièces comptent double.'}</p></section>
  <section class="gc"><h3 class="gsh">Boutique<span>${CO} ${nf(AR.coins)}</span></h3>${PERMA.map(p => { const l = pl(p[0]), c = p[4][l]; return `<div class="gup"><span>${p[1]}</span><div><b>${p[2]}</b><small>${p[3]}</small><i>${'●'.repeat(l)}<u>${'●'.repeat(p[4].length - l)}</u></i></div><button data-g="ar-up" data-v="${p[0]}" ${c && AR.coins >= c ? '' : 'disabled'}>${c ? `${nf(c)} ${CO}` : 'Max'}</button></div>`; }).join('')}</section>
  <section class="gc"><h3>Skins de l’Arène</h3><div class="gitems">${skins.map(([k, it]) => { const id = k + ':' + it[0], own = G.own[id], on = lookNow()[k] === it[0]; return `<button data-g="${own ? 'wear' : 'ar-buy'}" data-k="${k}" data-v="${own ? it[0] : id}" class="${on ? 'on' : ''}" ${own || AR.coins >= it[5] ? '' : 'disabled'}>${heroSvg(s.lvl, 78, Object.assign(lookNow(), { [k]: it[0] }))}<b>${it[1]}</b><small>${on ? 'Équipé' : own ? 'Équiper' : nf(it[5]) + ' ' + CO}</small></button>`; }).join('')}</div></section>`;
}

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
  if (k.startsWith('ar-')) arena(k.slice(3), v); else if (k === 'open') { V.tab = 'arene'; draw(true); } else if (k === 'party') document.getElementById('gparty').remove();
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
.gco{display:inline-block;vertical-align:-.16em;width:1.050em;height:1.050em}
#game .gplay{display:block;width:100%;min-height:60px;margin-top:14px;border-radius:20px;background:#F2C14B;color:#2A1C02;font-size:22px;font-weight:850;letter-spacing:-.01em;box-shadow:0 5px 0 #B07F16;transition:transform .08s,box-shadow .08s}#game .gplay:active{transform:translateY(4px);box-shadow:0 1px 0 #B07F16}
.garn{padding-bottom:22px}.garn .gduo{margin-top:0}.gab{position:absolute!important;inset:0;pointer-events:none}.gab span{position:absolute;font-size:30px;animation:gidle 3s ease-in-out infinite}.gab span:nth-child(1){left:8%;top:9%}.gab span:nth-child(2){right:9%;top:7%;animation-delay:-1s}.gab span:nth-child(3){left:5%;top:32%;animation-delay:-2s}.gab span:nth-child(4){right:6%;top:30%;animation-delay:-.5s}.gab span:nth-child(5){left:22%;top:21%;font-size:22px;animation-delay:-1.500s}.gab span:nth-child(6){right:23%;top:19%;font-size:22px;animation-delay:-2.500s}
#game .gday{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:14px 16px;margin:12px 0}.gday>span{font-size:28px}.gday>div{flex:1;min-width:0}.gday b,.gday small{display:block;line-height:1.350}.gday em{font-style:normal;font-weight:750;font-size:14px;white-space:nowrap}
.gst{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.gst div{background:var(--surface-2);border-radius:16px;padding:10px 3px;text-align:center;font-size:12px;font-weight:600}.gst span{display:block;font-size:20px}.gst b{display:block;font-size:18px;letter-spacing:-.02em}#game .gst small{display:block;font-size:11px;line-height:1.200;margin-top:2px}#game .gx2{justify-content:center;text-align:center;font-size:13.500px;font-weight:600;color:var(--muted);margin-top:12px}#game .gx2.on{color:var(--fg)}
.gsh{display:flex;justify-content:space-between}.gup{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line)}.gsh+.gup{border:0}.gup>span{font-size:25px;width:32px;text-align:center}.gup>div{flex:1;min-width:0}.gup b,.gup small{display:block;line-height:1.300}.gup i,.ga-cards i{font-style:normal;font-size:10px;letter-spacing:2px;color:#F2C14B}.gup u,.ga-cards u{text-decoration:none;opacity:.28;color:var(--fg)}#game .gup button{background:#F2C14B;color:#2A1C02;font-weight:750;font-size:14px;border-radius:20px;min-height:44px;min-width:82px;padding:0 12px;white-space:nowrap}#game .gup button:disabled{background:var(--surface-2);color:var(--muted)}
#game .gtabs{grid-template-columns:repeat(5,auto)}#game .gtabs button{font-size:13.500px;padding:0 4px}
#gar{position:fixed;inset:0;z-index:1001;background:#05060C;color:#fff;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-variant-numeric:tabular-nums}#gar canvas{display:block;margin:0 auto;touch-action:none}#gar button{font:inherit;color:#fff;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}#gar p{margin:0}
.ga-hud{position:absolute;top:calc(8px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:calc(var(--gw) - 24px);display:flex;align-items:flex-start;gap:12px;pointer-events:none;text-shadow:0 1px 3px rgba(0,0,0,.6)}.ga-l{flex:1;min-width:0}.ga-h{font-size:18px;letter-spacing:1px;line-height:1.300}.ga-w{font-size:13px;font-weight:700;opacity:.85}.ga-r{text-align:right}.ga-s{display:block;font-size:22px;font-weight:850;line-height:1.150;letter-spacing:-.02em}.ga-c{font-size:14px;font-weight:700}#gar .ga-p{pointer-events:auto;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.16);display:grid;place-items:center}
#gar .ga-b{position:absolute;right:calc(50% - var(--gw) / 2 + 14px);bottom:calc(18px + env(safe-area-inset-bottom));width:70px;height:70px;border-radius:50%;padding:0;background:conic-gradient(#FF9A2E var(--p,0%),rgba(255,255,255,.16) 0);touch-action:none;opacity:.75}.ga-b i{position:absolute;inset:6px;border-radius:50%;background:#1A1424}.ga-b span{position:relative;font-size:30px;filter:grayscale(.8);opacity:.7}#gar .ga-b.on{opacity:1;animation:gbtn .7s ease-in-out infinite}.ga-b.on i{background:#7A2A08}.ga-b.on span{filter:none;opacity:1}@keyframes gbtn{50%{transform:scale(1.120);box-shadow:0 0 0 9px rgba(255,154,46,.3)}}
.ga-ov{position:absolute;inset:0;display:grid;place-items:center;overflow:auto;touch-action:pan-y;background:rgba(6,8,18,.87);padding:calc(20px + env(safe-area-inset-top)) 18px calc(20px + env(safe-area-inset-bottom));text-align:center}.ga-in{width:100%;max-width:400px;animation:gpop .3s cubic-bezier(.2,1.300,.4,1) both}.ga-in h2{font-size:34px;margin:0 0 6px;letter-spacing:-.03em;color:#fff}.ga-in p{color:rgba(255,255,255,.82);font-weight:600}#gar .ga-won{color:#FFD977;margin:10px 0}.ga-big{font-size:58px;line-height:1.100;letter-spacing:-.04em}#gar .ga-big{color:#fff;font-weight:850}
.ga-cards{display:grid;gap:10px;margin:18px 0 4px}#gar .ga-cards button{display:grid;grid-template-columns:52px 1fr auto;align-items:center;column-gap:10px;text-align:left;background:#20294A;border:2px solid #3B4A7E;border-radius:20px;padding:14px;min-height:80px;animation:gin .3s both}#gar .ga-cards button:active{transform:scale(.97)}#gar .ga-cards .rare{background:#3B2A55;border-color:#C77BFF}.ga-cards span{font-size:34px;grid-row:1/3;text-align:center}.ga-cards b{font-size:17px;align-self:end}.ga-cards small{grid-column:2;font-size:13.500px;color:rgba(255,255,255,.8);align-self:start;line-height:1.300}.ga-cards i{grid-column:3;grid-row:1/3}.ga-cards u{color:#fff}
#gar .ga-1,#gar .ga-2{display:block;width:100%;min-height:54px;border-radius:18px;font-weight:750;margin-top:12px}#gar .ga-1{background:#F2C14B;color:#2A1C02;font-size:19px;margin-top:22px}#gar .ga-2{background:rgba(255,255,255,.13)}.ga-3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:18px;font-size:13px;font-weight:600}.ga-3 div{background:rgba(255,255,255,.1);border-radius:16px;padding:10px 4px}.ga-3 b{display:block;font-size:23px}
@media (max-width:350px){.gst{grid-template-columns:repeat(2,1fr)}#game .gtabs button{font-size:12px;padding:0 1px}}
@media (prefers-reduced-motion:reduce){.gcard *,#game *,#gfight *,#gloot *,#gparty *{animation:none!important;transition:none!important}#gfight em{display:none}}`;
document.head.appendChild(st);

const app = document.getElementById('app'), tick = () => { try { drawFight(); drawLoot(); } catch (e) { console.error('jeu', e); } };
if (app) new MutationObserver(tick).observe(app, { childList: true });
window.__game = { arena: { start, step, paint, beast, arena, get R() { return R; } }, stats, dmg, hpOf, draw, heroSvg, SLOTS, POWERS, V, G };
if (F().render) F().render();
})();
