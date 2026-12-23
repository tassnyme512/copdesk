import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ROLES, STATUTS_AFFAIRE, STATUTS_DEMANDE } from '@/shared/constants/enums';
import type { RoleCompte } from '@/shared/constants/enums';
import { BarreNavigation, Bouton, Champ, FenetreConfirmation, PastilleStatut } from '@/shared/ui';

/** Page d'essai des composants communs (tâches 5.1 à 5.5). */
export function PageComposants() {
  const { t } = useTranslation();
  const [role, setRole] = useState<RoleCompte>('OFFICIER');
  const [ouverte, setOuverte] = useState(false);
  const [resultat, setResultat] = useState('');
  const [valeur, setValeur] = useState('');

  return (
    
    <>
      <BarreNavigation role={role} onDeconnexion={() => undefined} />
      <main style={{ padding: '2rem', display: 'grid', gap: '2rem', maxWidth: '48rem' }}>
        <h1>{t('composants.titre')}</h1>

        <section>
          <h2>{t('composants.navigation')}</h2>
          <label>
            {t('composants.roleAffiche')}{' '}
            <select value={role} onChange={(e) => setRole(e.target.value as RoleCompte)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {t(`roles.${r}`)}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section>
          <h2>{t('composants.boutons')}</h2>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Bouton variante="principal">{t('composants.principal')}</Bouton>
            <Bouton variante="secondaire">{t('composants.secondaire')}</Bouton>
            <Bouton variante="danger">{t('composants.danger')}</Bouton>
          </div>
        </section>

        <section>
          <h2>{t('composants.champ')}</h2>
          <Champ
            titre={t('composants.champTitre')}
            value={valeur}
            onChange={(e) => setValeur(e.target.value)}
            erreur={valeur === '' ? t('composants.champErreur') : undefined}
          />
        </section>

        <section>
          <h2>{t('composants.statutsAffaire')}</h2>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {STATUTS_AFFAIRE.map((s) => (
              <PastilleStatut key={s} statut={s} />
            ))}
          </div>
          <h2>{t('composants.statutsDemande')}</h2>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {STATUTS_DEMANDE.map((s) => (
              <PastilleStatut key={s} statut={s} />
            ))}
          </div>
        </section>

        <section>
          <h2>{t('composants.confirmation')}</h2>
          <Bouton onClick={() => setOuverte(true)}>{t('composants.ouvrirConfirmation')}</Bouton>
          <p role="status">{resultat}</p>
          <FenetreConfirmation
            ouverte={ouverte}
            texte={t('composants.texteConfirmation')}
            onConfirmer={() => {
              setResultat(t('composants.resultatConfirme'));
              setOuverte(false);
            }}
            onAnnuler={() => setOuverte(false)}
          />
        </section>
      </main>
    </>
  );
}
