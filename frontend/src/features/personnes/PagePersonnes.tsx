import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { BarreNavigation, Bouton } from '@/shared/ui';
import { rechercherPersonnes, type Personne as PersonneApi } from '@/services/personnesService';
import { PERSONNES_FICTIVES, ROLES } from './donneesFictives';
import './personnes.css';

type Ligne = (typeof PERSONNES_FICTIVES)[number];

const TAILLE_PAGE = 7;
const TOTAL_MAQUETTE = 9;

interface PropsPagePersonnes {
  onAjouter?: () => void;
  onConsulter?: (id: number) => void;
  onModifier?: (id: number) => void;
}

function IconeLoupe() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function IconeOeil() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconeCrayon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 20h4L19 9l-4-4L4 16v4Z" />
    </svg>
  );
}

function IconeChevron({ sens }: { sens: 'droite' | 'gauche' }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={sens === 'droite' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6'} />
    </svg>
  );
}

/** Adapte une personne de la base à la forme de la liste. */
function depuisApi(p: PersonneApi): Ligne {
  return {
    id: p.id,
    nom: `${p.prenom} ${p.nom}`.trim(),
    type: 'physique',
    role: '—',
    telephone: p.telephone ?? '—',
    email: p.email ?? '—',
    affaires: '—',
    actif: p.actif !== false,
  };
}

export function PagePersonnes({ onAjouter, onConsulter, onModifier }: PropsPagePersonnes = {}) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const langue = i18n.resolvedLanguage === 'fr' ? 'fr' : 'ar';
  const sens = langue === 'ar' ? 'rtl' : 'ltr';

  const libelleType: Record<Ligne['type'], string> = {
    physique: t('personnesImpliquees.typePhysique'),
    morale: t('personnesImpliquees.typeMorale'),
  };

  const [recherche, setRecherche] = useState('');
  const [type, setType] = useState('tous');
  const [role, setRole] = useState('tous');
  const [statut, setStatut] = useState('tous');
  const [page, setPage] = useState(1);
  const [onglet, setOnglet] = useState<'affaires' | 'personnes'>('personnes');
  // Personnes de la base, ou null si l'API ne répond pas (non connecté)
  const [distant, setDistant] = useState<Ligne[] | null>(null);

  useEffect(() => {
    let annule = false;
    rechercherPersonnes(recherche)
      .then((resultats) => {
        if (!annule) setDistant(resultats.map(depuisApi));
      })
      .catch(() => {
        if (!annule) setDistant(null);
      });
    return () => {
      annule = true;
    };
  }, [recherche]);

  const source: Ligne[] = distant ?? PERSONNES_FICTIVES;

  const filtrees = useMemo(() => {
    const q = recherche.trim();
    return source.filter(
      (p) =>
        (q === '' || p.nom.includes(q)) &&
        (type === 'tous' || p.type === type) &&
        (role === 'tous' || p.role === role) &&
        (statut === 'tous' || (statut === 'actif') === p.actif),
    );
  }, [source, recherche, type, role, statut]);

  const nbPages = Math.max(1, Math.ceil(filtrees.length / TAILLE_PAGE));
  const pageCourante = Math.min(page, nbPages);
  const visibles = filtrees.slice((pageCourante - 1) * TAILLE_PAGE, pageCourante * TAILLE_PAGE);

  const nbPersonnes = distant ? distant.length : TOTAL_MAQUETTE;
  const filtreActif = recherche.trim() !== '' || type !== 'tous' || role !== 'tous' || statut !== 'tous';
  const total = filtreActif ? filtrees.length : nbPersonnes;
  const debut = visibles.length > 0 ? (pageCourante - 1) * TAILLE_PAGE + 1 : 0;
  const fin = (pageCourante - 1) * TAILLE_PAGE + visibles.length;

  const reinitialiser = () => {
    setRecherche('');
    setType('tous');
    setRole('tous');
    setStatut('tous');
    setPage(1);
  };

  return (
    <div className="pi-page" lang={langue} dir={sens}>
      <div className="pi-barre-decor" aria-hidden="true" />

      <div className="pi-conteneur">
        {/* TEMPORAIRE : le rôle viendra de la connexion (lot 1) */}
        <BarreNavigation role="OFFICIER" onDeconnexion={() => undefined} />

        <div className="pi-entete">
          <div>
            <p className="pi-fil">{t('personnesImpliquees.fil')}</p>
            <h1 className="pi-titre">{t('personnesImpliquees.titre')}</h1>
            <p className="pi-sous-titre">{t('personnesImpliquees.sousTitre')}</p>
          </div>
          <div className="pi-action">
            <Bouton
              className="pi-bouton-principal"
              onClick={() => (onAjouter ? onAjouter() : navigate('/personnes/nouveau'))}
            >
              {t('personnesImpliquees.ajouter')}
            </Bouton>
            <p className="pi-compteur">{t('personnesImpliquees.compteur', { total: nbPersonnes })}</p>
          </div>
        </div>

        <div className="pi-ligne-onglets">
          <div className="pi-onglets" role="tablist">
            <button
              type="button"
              role="tab"
              className="pi-onglet"
              aria-selected={onglet === 'affaires'}
              onClick={() => navigate('/affaires')}
            >
              {t('personnesImpliquees.ongletAffaires', { n: 12 })}
            </button>
            <button
              type="button"
              role="tab"
              className="pi-onglet"
              aria-selected={onglet === 'personnes'}
              onClick={() => setOnglet('personnes')}
            >
              {t('personnesImpliquees.ongletPersonnes', { n: nbPersonnes })}
            </button>
          </div>
          <p className="pi-note">{t('personnesImpliquees.note')}</p>
        </div>

        <div className="pi-filtres">
          <div className="pi-recherche">
            <input
              type="search"
              className="pi-champ"
              placeholder={t('personnesImpliquees.recherche')}
              aria-label={t('personnesImpliquees.recherche')}
              value={recherche}
              onChange={(e) => {
                setRecherche(e.target.value);
                setPage(1);
              }}
            />
            <span className="pi-icone-recherche">
              <IconeLoupe />
            </span>
          </div>

          <select
            className="pi-champ pi-select"
            aria-label={t('personnesImpliquees.typeColonne')}
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
          >
            <option value="tous">{t('personnesImpliquees.typeTous')}</option>
            <option value="physique">{t('personnesImpliquees.typePhysique')}</option>
            <option value="morale">{t('personnesImpliquees.typeMorale')}</option>
          </select>

          <select
            className="pi-champ pi-select"
            aria-label={t('personnesImpliquees.roleLabel')}
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
          >
            <option value="tous">{t('personnesImpliquees.role')}</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            className="pi-champ pi-select"
            aria-label={t('personnesImpliquees.statutColonne')}
            value={statut}
            onChange={(e) => {
              setStatut(e.target.value);
              setPage(1);
            }}
          >
            <option value="tous">{t('personnesImpliquees.statut')}</option>
            <option value="actif">{t('personnesImpliquees.actif')}</option>
            <option value="inactif">{t('personnesImpliquees.inactif')}</option>
          </select>

          <Bouton variante="secondaire" className="pi-reinitialiser" onClick={reinitialiser}>
            {t('personnesImpliquees.reinitialiser')}
          </Bouton>
        </div>

        <div className="pi-panneau">
          <div className="pi-tableau-conteneur">
            <table className="pi-tableau">
              <thead>
                <tr>
                  <th scope="col">{t('personnesImpliquees.nom')}</th>
                  <th scope="col">{t('personnesImpliquees.typeColonne')}</th>
                  <th scope="col">{t('personnesImpliquees.roleLabel')}</th>
                  <th scope="col">{t('personnesImpliquees.telephone')}</th>
                  <th scope="col">{t('personnesImpliquees.email')}</th>
                  <th scope="col">{t('personnesImpliquees.affairesLiees')}</th>
                  <th scope="col">{t('personnesImpliquees.statutColonne')}</th>
                  <th scope="col">{t('personnesImpliquees.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {visibles.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="pi-vide">
                      {t('personnesImpliquees.vide')}
                    </td>
                  </tr>
                ) : (
                  visibles.map((p) => (
                    <tr key={p.id}>
                      <td className="pi-or">
                        <Link to={`/personnes/${p.id}`}>{p.nom}</Link>
                      </td>
                      <td className="pi-secondaire">{libelleType[p.type]}</td>
                      <td className="pi-secondaire">{p.role}</td>
                      <td>
                        <span dir="ltr" className="pi-tel">{p.telephone}</span>
                      </td>
                      <td>
                        <span dir="ltr" className="pi-email">{p.email}</span>
                      </td>
                      <td className="pi-or">{p.affaires}</td>
                      <td>
                        <span className={p.actif ? 'pi-statut' : 'pi-statut pi-inactif'}>
                          {p.actif ? t('personnesImpliquees.actif') : t('personnesImpliquees.inactif')}
                        </span>
                      </td>
                      <td>
                        <div className="pi-actions">
                          <button
                            type="button"
                            className="pi-btn-icone"
                            aria-label={t('personnesImpliquees.voir')}
                            onClick={() => (onConsulter ? onConsulter(p.id) : navigate(`/personnes/${p.id}`))}
                          >
                            <IconeOeil />
                          </button>
                          <button
                            type="button"
                            className="pi-btn-icone"
                            aria-label={t('personnesImpliquees.modifier')}
                            onClick={() => (onModifier ? onModifier(p.id) : navigate(`/personnes/${p.id}/modifier`))}
                          >
                            <IconeCrayon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <nav className="pi-pagination" aria-label={t('personnesImpliquees.navigation')}>
            <p className="pi-compteur-pages">
              {t('personnesImpliquees.affichage', { debut, fin, total })}
            </p>
            <div className="pi-pages">
              <button
                type="button"
                aria-label={t('personnesImpliquees.precedente')}
                disabled={pageCourante <= 1}
                onClick={() => setPage(pageCourante - 1)}
              >
                <IconeChevron sens={langue === 'ar' ? 'droite' : 'gauche'} />
              </button>
              <button
                type="button"
                aria-current={pageCourante === 1 ? 'page' : undefined}
                onClick={() => setPage(1)}
              >
                1
              </button>
              <button
                type="button"
                aria-current={pageCourante === 2 ? 'page' : undefined}
                disabled={nbPages < 2}
                onClick={() => setPage(2)}
              >
                2
              </button>
              <button
                type="button"
                aria-label={t('personnesImpliquees.suivante')}
                disabled={pageCourante >= nbPages}
                onClick={() => setPage(pageCourante + 1)}
              >
                <IconeChevron sens={langue === 'ar' ? 'gauche' : 'droite'} />
              </button>
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}