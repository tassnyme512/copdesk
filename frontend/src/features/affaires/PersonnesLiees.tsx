import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import type { AffaireDetail } from '@/services/affairesService';
import { useAuth } from '@/shared/auth';
import { Bouton } from '@/shared/ui';
import { FormulaireLien } from './FormulaireLien';

interface PersonnesLieesProps {
  affaire: AffaireDetail;
  /** Relit l'affaire après l'ajout d'une personne. */
  onLiee: () => Promise<void>;
}

/** Les personnes impliquées dans l'affaire, et le bouton pour en lier une autre. */
export function PersonnesLiees({ affaire, onLiee }: PersonnesLieesProps) {
  const { t } = useTranslation();
  const role = useAuth().utilisateur?.role;
  /** Laissé par la page « Nouvelle personne » : la personne créée pour cette affaire. */
  const creee: number | undefined = useLocation().state?.personneId;
  const [ouvert, setOuvert] = useState(creee !== undefined && !affaire.personnes.some((p) => p.id === creee));

  const voitFiches = role === 'OFFICIER' || role === 'CHEF_DEPARTEMENT';
  const peutLier = affaire.peutTraiter || affaire.peutAffecter;

  return (
    <section className="af-panneau">
      <h2>{t('app.personnes')}</h2>
      {affaire.personnes.length === 0 && <p className="af-discret">{t('app.aucun')}</p>}
      <ul className="af-liste">
        {affaire.personnes.map((p) => (
          <li key={p.id} className="af-carte">
            <div>
              <strong>
                <bdi>{voitFiches ? <Link to={`/personnes/${p.id}`}>{p.nom}</Link> : p.nom}</bdi>
              </strong>
              <small>
                {t(`app.rolesPersonne.${p.role}`)}
                {p.remarque && (
                  <>
                    {' · '}
                    <bdi>{p.remarque}</bdi>
                  </>
                )}
              </small>
            </div>
          </li>
        ))}
      </ul>

      {peutLier && !ouvert && (
        <Bouton variante="secondaire" onClick={() => setOuvert(true)}>
          {t('app.lierPersonne')}
        </Bouton>
      )}
      {peutLier && ouvert && (
        <FormulaireLien
          affaire={affaire}
          personneId={creee}
          onLiee={() => onLiee().then(() => setOuvert(false))}
          onAnnuler={() => setOuvert(false)}
        />
      )}
    </section>
  );
}
