import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bouton, FenetreConfirmation } from '@/shared/ui';
import {
  choisirDepartements,
  listerDepartementsDuCommissariat,
  repondreDemande,
} from '@/services/cooperationService';
import type { Demande, DepartementDuCommissariat } from '@/services/cooperationService';
import { FenetreDepartements } from './FenetreDepartements';
import { FenetreRefus } from './FenetreRefus';
import { ListeDemandes } from './ListeDemandes';
import { useCommissariatActuel } from './useCommissariatActuel';
import { useDemandes } from './useDemandes';
import './cooperation.css';

/** Demandes reçues des autres commissariats : réponse (5.9) et départements impliqués (5.10). */
export function PageDemandesRecues() {
  const { t } = useTranslation();
  const { commissariatId, changer } = useCommissariatActuel();
  const { demandes, chargement, erreur, remplacer } = useDemandes(commissariatId, 'RECUE');
  const [aAccepter, setAAccepter] = useState<Demande | null>(null);
  const [aRefuser, setARefuser] = useState<Demande | null>(null);
  const [pourDepartements, setPourDepartements] = useState<Demande | null>(null);
  const [departements, setDepartements] = useState<DepartementDuCommissariat[]>([]);
  const [message, setMessage] = useState<{ texte: string; erreur: boolean } | null>(null);

  const fermerAcceptation = useCallback(() => setAAccepter(null), []);
  const fermerRefus = useCallback(() => setARefuser(null), []);
  const fermerDepartements = useCallback(() => setPourDepartements(null), []);

  /** Lance un appel au serveur et affiche le résultat ; le serveur garde le dernier mot (403, 409…). */
  const executer = async (appel: Promise<Demande>, succes: (d: Demande) => string) => {
    try {
      const demande = await appel;
      remplacer(demande);
      setMessage({ texte: succes(demande), erreur: false });
    } catch {
      setMessage({ texte: t('cooperation.erreurAction'), erreur: true });
    }
  };

  const ouvrirDepartements = async (demande: Demande) => {
    if (commissariatId === null) return;
    try {
      setDepartements(await listerDepartementsDuCommissariat(commissariatId));
      setPourDepartements(demande);
    } catch {
      setMessage({ texte: t('cooperation.erreurAction'), erreur: true });
    }
  };

  return (
    <ListeDemandes
      page="recues"
      demandes={demandes}
      chargement={chargement}
      erreur={erreur}
      commissariatId={commissariatId}
      onChangerCommissariat={(id) => {
        setMessage(null);
        changer(id);
      }}
      actions={(d) => (
        <div className="cooperation__actions">
          {d.statut === 'EN_ATTENTE' && (
            <>
              <Bouton onClick={() => setAAccepter(d)}>{t('cooperation.reponse.accepter')}</Bouton>
              <Bouton variante="danger" onClick={() => setARefuser(d)}>
                {t('cooperation.reponse.refuser')}
              </Bouton>
            </>
          )}
          {d.statut === 'ACCEPTEE' && (
            <Bouton variante="secondaire" onClick={() => void ouvrirDepartements(d)}>
              {t('cooperation.departements.bouton')}
            </Bouton>
          )}
        </div>
      )}
    >
      {message && (
        <p className={`cooperation__message${message.erreur ? ' cooperation__message--erreur' : ''}`} role="status">
          {message.texte}
        </p>
      )}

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
          if (!aAccepter || commissariatId === null) return;
          setAAccepter(null);
          void executer(repondreDemande(commissariatId, aAccepter.id, true), (d) =>
            t('cooperation.reponse.acceptee', { reference: d.reference }),
          );
        }}
        onAnnuler={fermerAcceptation}
      />

      {aRefuser && commissariatId !== null && (
        <FenetreRefus
          key={aRefuser.id}
          reference={aRefuser.reference}
          onRefuser={(motif) => {
            setARefuser(null);
            void executer(repondreDemande(commissariatId, aRefuser.id, false, motif), (d) =>
              t('cooperation.reponse.refusee', { reference: d.reference }),
            );
          }}
          onAnnuler={fermerRefus}
        />
      )}

      {pourDepartements && commissariatId !== null && (
        <FenetreDepartements
          key={pourDepartements.id}
          reference={pourDepartements.reference}
          departements={departements}
          dejaChoisis={pourDepartements.departements}
          onValider={(ids) => {
            setPourDepartements(null);
            void executer(choisirDepartements(commissariatId, pourDepartements.id, ids), (d) =>
              t('cooperation.departements.enregistres', { reference: d.reference }),
            );
          }}
          onAnnuler={fermerDepartements}
        />
      )}
    </ListeDemandes>
  );
}
