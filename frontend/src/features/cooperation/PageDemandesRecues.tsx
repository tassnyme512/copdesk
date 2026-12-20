import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bouton, FenetreConfirmation } from '@/shared/ui';
import { FenetreRefus } from './FenetreRefus';
import { OngletsCooperation } from './OngletsCooperation';
import { TableauDemandes } from './TableauDemandes';
import { DEMANDES_RECUES } from './donneesExemple';
import type { DemandeExemple } from './donneesExemple';
import './cooperation.css';

/**
 * Demandes reçues des autres commissariats (5.6), avec la réponse : accepter ou refuser (5.9).
 * Les données sont écrites à la main ; la tâche 5.7 les remplacera par la route GET /api/cooperations.
 */
export function PageDemandesRecues() {
  const { t } = useTranslation();
  const [demandes, setDemandes] = useState<DemandeExemple[]>(DEMANDES_RECUES);
  const [aAccepter, setAAccepter] = useState<DemandeExemple | null>(null);
  const [aRefuser, setARefuser] = useState<DemandeExemple | null>(null);
  const [message, setMessage] = useState('');

  /** On ne répond qu'une fois : seule une demande « En attente » change de statut. */
  const repondre = (reference: string, changement: Partial<DemandeExemple>) => {
    setDemandes((liste) =>
      liste.map((d) => (d.reference === reference && d.statut === 'EN_ATTENTE' ? { ...d, ...changement } : d)),
    );
  };

  const fermerAcceptation = useCallback(() => setAAccepter(null), []);
  const fermerRefus = useCallback(() => setARefuser(null), []);

  return (
    <main className="cooperation">
      <OngletsCooperation />
      <header className="cooperation__entete">
        <div>
          <h1>{t('cooperation.recues.titre')}</h1>
          <p>{t('cooperation.recues.sousTitre')}</p>
        </div>
      </header>

      {message && (
        <p className="cooperation__message" role="status">
          {message}
        </p>
      )}

      <TableauDemandes
        demandes={demandes}
        actions={(d) =>
          d.statut === 'EN_ATTENTE' && (
            <div className="cooperation__actions">
              <Bouton onClick={() => setAAccepter(d)}>{t('cooperation.reponse.accepter')}</Bouton>
              <Bouton variante="danger" onClick={() => setARefuser(d)}>
                {t('cooperation.reponse.refuser')}
              </Bouton>
            </div>
          )
        }
      />

      <p className="cooperation__note">{t('cooperation.donneesExemple')}</p>

      <FenetreConfirmation
        ouverte={aAccepter !== null}
        texte={
          aAccepter
            ? t('cooperation.reponse.confirmerAcceptation', {
                reference: aAccepter.reference,
                commissariat: aAccepter.commissariat,
              })
            : ''
        }
        onConfirmer={() => {
          if (!aAccepter) return;
          repondre(aAccepter.reference, { statut: 'ACCEPTEE' });
          setMessage(t('cooperation.reponse.acceptee', { reference: aAccepter.reference }));
          setAAccepter(null);
        }}
        onAnnuler={fermerAcceptation}
      />

      {aRefuser && (
        <FenetreRefus
          key={aRefuser.reference}
          reference={aRefuser.reference}
          onRefuser={(motif) => {
            repondre(aRefuser.reference, { statut: 'REFUSEE', motifRefus: motif });
            setMessage(t('cooperation.reponse.refusee', { reference: aRefuser.reference }));
            setARefuser(null);
          }}
          onAnnuler={fermerRefus}
        />
      )}
    </main>
  );
}
