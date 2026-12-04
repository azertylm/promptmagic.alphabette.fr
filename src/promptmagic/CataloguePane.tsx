/**
 * CataloguePane.tsx — Les 20 idées d'applications responsives utiles à l'humain.
 * Un clic charge l'idée (brief + 3 prompts + maquette) dans l'atelier.
 */
import { useEffect, useMemo, useState } from 'react';
import { IDEES_HUMAINES, type IdeeHumaine } from './data';
import { usePM } from './store';
import {
  UNIVERS,
  chargerAtelier,
  versIdeeHumaine,
  type DonneesAtelier,
} from './atelier';

const PAGE = 48;


function ideeFiltre(idee: IdeeHumaine, requete: string): boolean {
  if (!requete) return true;
  const cible = [idee.titre, idee.probleme, idee.domaine, ...idee.fonctions].join(' ').toLowerCase();
  return cible.includes(requete);
}


function AtelierSection() {
  const { chargerIdee } = usePM();
  const [donnees, setDonnees] = useState<DonneesAtelier | null>(null);
  const [erreur, setErreur] = useState(false);
  const [univers, setUnivers] = useState('tous');
  const [requete, setRequete] = useState('');
  const [visibles, setVisibles] = useState(PAGE);

  useEffect(() => {
    chargerAtelier().then(setDonnees).catch(() => setErreur(true));
  }, []);

  const liste = useMemo(() => {
    if (!donnees) return [];
    const r = requete.trim().toLowerCase();
    return donnees.idees.filter(
      (i) =>
        (univers === 'tous' || i.u === univers) &&
        (!r || `${i.t} ${i.q} ${i.i} ${i.o} ${i.p}`.toLowerCase().includes(r)),
    );
  }, [donnees, univers, requete]);

  useEffect(() => setVisibles(PAGE), [univers, requete]);

  return (
    <div className="pm-carte">
      <div className="pm-tete-section">
        <div>
          <span className="pm-etiquette">🧰 Atelier d'idées Alphabette</span>
          <h2 className="pm-titre" style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>
            {donnees ? donnees.total.toLocaleString('fr-FR') : '1 440'} idées et leurs prompts
          </h2>
          <p className="pm-chapeau">
            Tous les prompts de l'Atelier d'idées, répartis en 12 univers. Un clic charge l'idée
            dans l'atelier avec ses 3 prompts.
          </p>
        </div>
        <input
          className="pm-champ"
          style={{ maxWidth: '16rem' }}
          type="search"
          placeholder="Chercher dans les 1 440 idées…"
          aria-label="Chercher dans les idées de l'Atelier"
          value={requete}
          onChange={(e) => setRequete(e.target.value)}
        />
      </div>

      <div className="pm-filtres" role="group" aria-label="Univers de l'Atelier">
        <button
          type="button"
          className={`pm-puce${univers === 'tous' ? ' pm-puce--active' : ''}`}
          onClick={() => setUnivers('tous')}
        >
          Tous
          {donnees && <span className="pm-puce-compteur">{donnees.total}</span>}
        </button>
        {UNIVERS.map((u) => (
          <button
            key={u.id}
            type="button"
            className={`pm-puce${univers === u.id ? ' pm-puce--active' : ''}`}
            onClick={() => setUnivers(u.id)}
          >
            {u.emoji} {u.nom}
            {donnees && (
              <span className="pm-puce-compteur">
                {donnees.idees.filter((i) => i.u === u.id).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {erreur ? (
        <div className="pm-vide">L'Atelier n'a pas pu être chargé. Rechargez la page.</div>
      ) : !donnees ? (
        <div className="pm-vide">Chargement des 1 440 idées…</div>
      ) : liste.length === 0 ? (
        <div className="pm-vide">Aucune idée ne correspond à cette recherche.</div>
      ) : (
        <>
          <div className="pm-idees">
            {liste.slice(0, visibles).map((c) => {
              const u = UNIVERS.find((x) => x.id === c.u);
              return (
                <button
                  key={c.n}
                  type="button"
                  className="pm-idee"
                  onClick={() => chargerIdee(versIdeeHumaine(c, donnees.groupes))}
                >
                  <div>
                    <div className="pm-idee-tete">
                      <span className="pm-idee-badge">
                        {u?.emoji} #{c.a} · {u?.nom}
                      </span>
                    </div>
                    <h3 className="pm-idee-titre">{c.t}</h3>
                    <p className="pm-idee-probleme">{c.q}</p>
                  </div>
                  <div className="pm-idee-pied">
                    <span>Charger le prompt</span>
                    <span aria-hidden="true">↗</span>
                  </div>
                </button>
              );
            })}
          </div>
          {visibles < liste.length && (
            <div className="pm-boutons" style={{ marginTop: '1rem', justifyContent: 'center' }}>
              <button type="button" className="pm-bouton" onClick={() => setVisibles((v) => v + PAGE)}>
                Voir {Math.min(PAGE, liste.length - visibles)} idées de plus ({liste.length - visibles} restantes)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function CataloguePane() {
  const { chargerIdee, setOnglet } = usePM();
  const [domaine, setDomaine] = useState('Tous');
  const [requete, setRequete] = useState('');

  const domaines = useMemo(() => ['Tous', ...Array.from(new Set(IDEES_HUMAINES.map((i) => i.domaine)))], []);

  const ideeAffichees = useMemo(() => {
    const r = requete.trim().toLowerCase();
    return IDEES_HUMAINES.filter(
      (i) => (domaine === 'Tous' || i.domaine === domaine) && ideeFiltre(i, r),
    );
  }, [domaine, requete]);

  const auHasard = () => {
    const idee = IDEES_HUMAINES[Math.floor(Math.random() * IDEES_HUMAINES.length)];
    chargerIdee(idee, true);
  };

  return (
    <div className="pm-section">
      {/* Bannière d'ambition */}
      <div className="pm-carte">
        <span className="pm-etiquette">🤍 Tech for Good · Conception web & mobile-first</span>
        <h1 className="pm-titre" style={{ marginTop: '0.6rem' }}>
          Créez des applications qui{' '}
          <span className="pm-titre--accent">changent vraiment</span> le quotidien.
        </h1>
        <p className="pm-chapeau">
          Explorez <strong>20 idées d'applications citoyennes et humaines</strong> déjà intégrées,
          descendez jusqu'à 20 niveaux de précision thématique dans l'explorateur, puis générez
          d'un clic le cahier des charges, le prompt développeur et un aperçu de maquette
          (mobile, tablette, bureau). Prompt Magic écrit des prompts : il ne fabrique pas l'application.
        </p>
        <div className="pm-boutons" style={{ marginTop: '0.9rem' }}>
          <button type="button" className="pm-bouton pm-bouton--principal" onClick={auHasard}>
            ✨ Inspirer une app utile au hasard
          </button>
          <button type="button" className="pm-bouton" onClick={() => setOnglet('catalogue')}>
            📚 Parcourir les 20 idées
          </button>
          <button type="button" className="pm-bouton" onClick={() => setOnglet('explorateur')}>
            🌳 Arbre de catégories
          </button>
        </div>

        <div className="pm-grille-stats">
          <div className="pm-stat">
            <div className="pm-stat-lib">🧠 Idées intégrées</div>
            <div className="pm-stat-valeur">20 apps</div>
            <p className="pm-stat-detail">Cahier des charges & prompts prêts en 1 clic</p>
          </div>
          <div className="pm-stat">
            <div className="pm-stat-lib">🌳 Arborescence</div>
            <div className="pm-stat-valeur">20 niveaux</div>
            <p className="pm-stat-detail">Des sous-thèmes de plus en plus précis</p>
          </div>
          <div className="pm-stat">
            <div className="pm-stat-lib">📱 Responsive</div>
            <div className="pm-stat-valeur">Mobile-first</div>
            <p className="pm-stat-detail">Simulateur visuel mobile, tablette & bureau</p>
          </div>
          <div className="pm-stat">
            <div className="pm-stat-lib">🔒 Sans compte</div>
            <div className="pm-stat-valeur">Dans votre navigateur</div>
            <p className="pm-stat-detail">
              Modèles intégrés sans IA ; Mistral AI seulement si vous ajoutez votre clé
            </p>
          </div>
        </div>
      </div>

      {/* Catalogue */}
      <div className="pm-carte">
        <div className="pm-tete-section">
          <div>
            <span className="pm-etiquette">🧳 Catalogue intégré</span>
            <h2 className="pm-titre" style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>
              20 Idées d'applications responsives utiles à l'humain
            </h2>
            <p className="pm-chapeau">
              Cliquez sur une idée pour charger automatiquement son <strong>Brief</strong>, ses{' '}
              <strong>3 Prompts Architectes</strong> (MVP, Standard, Cahier des charges complet) et
              sa <strong>Maquette Mobile/Tablette/Bureau</strong>.
            </p>
          </div>
          <input
            className="pm-champ"
            style={{ maxWidth: '16rem' }}
            type="search"
            placeholder="Filtrer les 20 idées…"
            aria-label="Filtrer les idées"
            value={requete}
            onChange={(e) => setRequete(e.target.value)}
          />
        </div>

        <div className="pm-filtres" role="tablist" aria-label="Filtres de domaine">
          {domaines.map((d) => (
            <button
              key={d}
              type="button"
              className={`pm-puce${d === domaine ? ' pm-puce--active' : ''}`}
              onClick={() => setDomaine(d)}
            >
              {d}
              <span className="pm-puce-compteur">
                {d === 'Tous' ? IDEES_HUMAINES.length : IDEES_HUMAINES.filter((i) => i.domaine === d).length}
              </span>
            </button>
          ))}
        </div>

        {ideeAffichees.length === 0 ? (
          <div className="pm-vide">
            Aucune idée ne correspond à ce filtre.{' '}
            <button
              type="button"
              className="pm-silent"
              onClick={() => {
                setDomaine('Tous');
                setRequete('');
              }}
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="pm-idees">
            {ideeAffichees.map((idee, index) => (
              <button
                key={idee.id}
                type="button"
                className="pm-idee"
                style={{ animationDelay: `${index * 25}ms` }}
                onClick={() => chargerIdee(idee)}
              >
                <div>
                  <div className="pm-idee-tete">
                    <span className="pm-idee-badge">
                      {idee.emoji} #{idee.id} · {idee.domaine}
                    </span>
                  </div>
                  <h3 className="pm-idee-titre">{idee.titre}</h3>
                  <p className="pm-idee-probleme">{idee.probleme}</p>
                  <div>
                    {idee.fonctions.slice(0, 3).map((f) => (
                      <span key={f} className="pm-idee-fonction">
                        • {f}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="pm-idee-pied">
                  <span>Charger Brief + 3 Prompts</span>
                  <span aria-hidden="true">↗</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <AtelierSection />
    </div>
  );
}
