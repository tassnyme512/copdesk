import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { listerProcedures } from '@/services/affairesService';
import type { Procedure } from '@/services/affairesService';
import { afficherDateHeure } from './dates';

/** Toutes les procédures d'une affaire, dans l'ordre des dates. */
export function Historique({ affaireId }: { affaireId: number }) {
  const { t } = useTranslation();
  const [procedures, setProcedures] = useState<Procedure[] | null>(null);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    listerProcedures(affaireId)
      .then(setProcedures)
      .catch(() => setErreur(true));
  }, [affaireId]);

  return (
    <section className="af-panneau af-historique">
      <h2>{t('affaires.historique.titre')}</h2>
      {erreur && (
        <p className="af-erreur" role="alert">
          {t('affaires.historique.erreur')}
        </p>
      )}
      {procedures?.length === 0 && <p className="af-discret">{t('affaires.historique.vide')}</p>}
      <ol className="af-liste">
        {procedures?.map((p) => (
          <li key={p.id} className="af-procedure">
            <div className="af-procedure__entete">
              <strong>{t(`affaires.historique.types.${p.type}`)}</strong>
              <time dateTime={p.dateProcedure} dir="ltr">
                {afficherDateHeure(p.dateProcedure)}
              </time>
            </div>
            <p className="af-texte" dir="auto">
              {p.description}
            </p>
            <p className="af-discret">
              {t('affaires.historique.officier')} <bdi>{p.officier}</bdi>
              {p.personne && (
                <>
                  {' · '}
                  {t('affaires.historique.personne')} <bdi>{p.personne}</bdi>
                </>
              )}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
