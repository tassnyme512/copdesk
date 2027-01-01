import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { affairesDePersonne, lirePersonne } from '@/services/personnesService';
import { useAuth } from '@/shared/auth';
import { Ecran } from '@/shared/ui';
import { useChargement } from '@/shared/useChargement';

const CHAMPS = ['cin', 'dateNaissance', 'nationalite', 'telephone', 'email', 'adresse', 'observations'] as const;
/** Cachés par le serveur quand le grade ne suffit pas (voir Grades.java). */
const SENSIBLES: readonly string[] = ['cin', 'dateNaissance', 'telephone', 'adresse'];
const MASQUE = '••••';

export function PageFichePersonne() {
  const id = Number(useParams().id);
  const { t } = useTranslation();
  const { donnees, erreur } = useChargement(() => Promise.all([lirePersonne(id), affairesDePersonne(id)]), id);
  const [p, affaires] = donnees ?? [null, []];
  const role = useAuth().utilisateur?.role;
  const peutModifier = role === 'OFFICIER' || role === 'CHEF_DEPARTEMENT';

  return (
    <Ecran titre={p ? `${p.type === 'MORALE' ? '' : p.prenom} ${p.nom}` : t('app.personnes')} erreur={erreur}>
      {p && (
        <>
          <section className="carte">
            {p.masquee && <p className="sous-titre aide">{t('app.donneesMasquees')}</p>}
            <dl className="grille">
              <div>
                <dt>{t('app.statutPersonne')}</dt>
                <dd>{t(p.actif ? 'app.personneActive' : 'app.personneArchivee')}</dd>
              </div>
              {CHAMPS.map((c) => (
                <div key={c}>
                  <dt>{t(`app.${c}`)}</dt>
                  <dd>{p[c] || (p.masquee && SENSIBLES.includes(c) ? MASQUE : '—')}</dd>
                </div>
              ))}
            </dl>
            {peutModifier && (
              <Link className="bouton bouton--principal" to={`/personnes/${id}/modifier`}>{t('app.modifier')}</Link>
            )}
          </section>
          <section className="carte">
            <h2>{t('app.affairesLiees')}</h2>
            {affaires.length === 0 && <p>{t('app.aucun')}</p>}
            {affaires.map((a) => (
              <p key={a.reference}>
                <bdi>{a.reference}</bdi> · {a.description} · {t(`statuts.${a.statut}`)} · {t(`app.rolesPersonne.${a.role}`)}
              </p>
            ))}
          </section>
        </>
      )}
    </Ecran>
  );
}
