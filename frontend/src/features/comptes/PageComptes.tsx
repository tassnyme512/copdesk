import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { listerComptes } from '@/services/compteService';
import type { CompteResume } from '@/services/compteService';
import { useAuth } from '@/shared/auth';
import { BarreNavigation } from '@/shared/ui';
import './comptes.css';

type Filtre = 'tous' | 'actifs' | 'inactifs';

/** Tâche 1.8 : la liste des comptes, d'après la maquette Figma « m3-comptes-fr ». */
export function PageComptes() {
  const { t } = useTranslation();
  const { utilisateur, deconnecter } = useAuth();
  const navigate = useNavigate();
  // Message envoyé par « Nouveau compte » après une création réussie (tâche 1.9).
  const succes = (useLocation().state as { message?: string } | null)?.message;
  const [comptes, setComptes] = useState<CompteResume[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [filtre, setFiltre] = useState<Filtre>('tous');

  useEffect(() => {
    listerComptes()
      .then(setComptes)
      .catch(() => setErreur(true));
  }, []);

  const nombres = useMemo(() => {
    const liste = comptes ?? [];
    const actifs = liste.filter((c) => c.actif).length;
    return { tous: liste.length, actifs, inactifs: liste.length - actifs };
  }, [comptes]);

  const visibles = (comptes ?? []).filter(
    (c) => filtre === 'tous' || (filtre === 'actifs' ? c.actif : !c.actif),
  );

  async function seDeconnecter() {
    await deconnecter();
    navigate('/connexion', { replace: true });
  }

  return (
    <div className="cp-page">
      <span className="cp-lumiere" aria-hidden="true" />
      <div className="cp-conteneur">
        {utilisateur && (
          <BarreNavigation
            role={utilisateur.role}
            nom={`${utilisateur.prenom} ${utilisateur.nom}`}
            onDeconnexion={() => void seDeconnecter()}
          />
        )}

        <div className="cp-entete">
          <div>
            <h1 className="cp-titre">{t('comptes.titre')}</h1>
            <p className="cp-sous-titre">{t('comptes.sousTitre')}</p>
          </div>
          <button type="button" className="cp-bouton-or" onClick={() => navigate('/comptes/nouveau')}>
            {t('comptes.nouveau')}
          </button>
        </div>

        {succes && (
          <p className="cp-succes" role="status">
            {succes}
          </p>
        )}

        <div className="cp-filtres" role="group" aria-label={t('comptes.filtrer')}>
          {(['tous', 'actifs', 'inactifs'] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={`cp-filtre cp-filtre--${f}`}
              aria-pressed={filtre === f}
              onClick={() => setFiltre(f)}
            >
              {t(`comptes.filtres.${f}`)} {nombres[f]}
            </button>
          ))}
        </div>

        <section className="cp-panneau">
          {erreur && (
            <p className="cp-message" role="alert">
              {t('comptes.erreur')}
            </p>
          )}
          {!erreur && comptes === null && (
            <p className="cp-message" role="status">
              {t('comptes.chargement')}
            </p>
          )}
          {!erreur && comptes !== null && (
            <>
              <table className="cp-table">
                <thead>
                  <tr>
                    <th scope="col">{t('comptes.colonnes.matricule')}</th>
                    <th scope="col">{t('comptes.colonnes.employe')}</th>
                    <th scope="col">{t('comptes.colonnes.role')}</th>
                    <th scope="col">{t('comptes.colonnes.langue')}</th>
                    <th scope="col">{t('comptes.colonnes.statut')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.map((c) => (
                    <tr key={c.id} onClick={() => navigate(`/comptes/${c.id}`)}>
                      <td className="cp-matricule">
                        {/* Tâche 1.10 : un clic sur la ligne ouvre « Modifier le compte ». */}
                        <Link className="cp-lien" to={`/comptes/${c.id}`} onClick={(e) => e.stopPropagation()}>
                          {c.matricule}
                        </Link>
                      </td>
                      <td>
                        {c.prenom} {c.nom}
                      </td>
                      <td>{t(`roles.${c.role}`)}</td>
                      <td className="cp-discret">{c.langue.toUpperCase()}</td>
                      <td>
                        <span className={`cp-badge ${c.actif ? 'cp-badge--actif' : 'cp-badge--inactif'}`}>
                          {t(c.actif ? 'comptes.actif' : 'comptes.inactif')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {visibles.length === 0 && <p className="cp-message">{t('comptes.vide')}</p>}
              <p className="cp-pied">
                {t('comptes.affichage', { nombre: visibles.length, total: comptes.length })}
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
