// Regénère public/atelier-idees.json depuis la page de l'Atelier d'idées du hub.
// Usage : node scripts/sync-atelier.mjs <chemin>/50-idees-logiciels-decouverte.html
import fs from 'node:fs';
import vm from 'node:vm';
const src = process.argv[2];
if (!src) { console.error('Chemin de 50-idees-logiciels-decouverte.html requis'); process.exit(1); }
const L = fs.readFileSync(src, 'utf8').split('\n');
const debut = L.findIndex((l) => l.includes('const GROUPES = ['));
const fin = L.findIndex((l) => l.includes('const sautsEl'));
const code = L.slice(debut, fin).join('\n') + '\n;globalThis.__o={GROUPES,IDEES,UNIV_NOM:typeof UNIV_NOM!=="undefined"?UNIV_NOM:null};';
const ctx = {}; vm.createContext(ctx); vm.runInContext(code, ctx);
const { GROUPES, IDEES } = ctx.__o;
const groupes = Object.fromEntries(GROUPES.map((g) => [g.id, g.titre]));
const idees = IDEES.map((x) => ({ n: x.n, a: x.aff ?? x.n, u: x.u || 'd', g: x.g, t: x.t, q: x.q, i: x.i, o: x.o, p: x.p }));
fs.writeFileSync('public/atelier-idees.json', JSON.stringify({ total: idees.length, groupes, idees }));
console.log(idees.length, 'idées,', Object.keys(groupes).length, 'groupes');
