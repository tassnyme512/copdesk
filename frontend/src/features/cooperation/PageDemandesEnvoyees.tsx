import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bouton } from '@/shared/ui';
import {
  envoyerDemande,
  listerAffairesDuCommissariat,
  listerCommissariats,
  transfererAffaire,
} from '@/services/cooperationService';
import type { Choix, Demande, NouvelleDemande } from '@/services/cooperationService';
import { FenetreTransfert } from './FenetreTransfert';
import { FormulaireDemande } from './FormulaireDemande';
import { ListeDemandes } from './ListeDemandes';
import { useDemandes } from './useDemandes';
import './cooperation.css';

/** Demandes envoyées aux autres commissariats (5.7), avec le formulaire d'envoi (5.8) et le transfert d'affaire (F5). */
export function PageDemandesEnvoyees() {
  const { t } = useTranslation();
  const { demandes, chargement, erreur, ajouter, remplacer } = useDemandes('ENVOYEE');
  const [commissariats, setCommissariats] = useState<Choix[]>([]);
  const [affaires, setAffaires] = useState<Choix[]>([]);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [message, setMessage] = useState('');
  const [erreurAction, setErreurAction] = useState(false);
  const [aTransferer, setATransferer] = useState<Demande | null>(null);
  const fermerTransfert = useCallback(() => setATransferer(null), []);

  useEffect(() => {
    listerAffairesDuCommissariat().then(setAffaires).catch(() => setAffaires([]));
    listerCommissariats().then(setCommissariats).catch(() => setCommissariats([]));
  }, []);

  const envoyer = async (nouvelle: NouvelleDemande) => {
    const demande = await envoyerDemande(nouvelle);
    ajouter(demande);
    setMessage(t('cooperation.nouvelle.envoyee', { reference: demande.reference }));
    setFormulaireOuvert(false);
  };

  const transferer = async (demande: Demande, departementId: number) => {
    setATransferer(null);
    try {
      remplacer(await transfererAffaire(demande.id, departementId));
      setErreurAction(false);
      setMessage(t('cooperation.transfert.reussi', { affaire: demande.affaire, commissariat: demande.commissariat }));
    } catch {
      setErreurAction(true);
      setMessage(t('cooperation.erreurAction'));
    }
  };

  return (
    <ListeDemandes
      page="envoyees"
      demandes={demandes}
      chargement={chargement}
      erreur={erreur}
      actions={(d) =>
        d.statut === 'ACCEPTEE' && !d.transferee ? (
          <div className="cooperation__actions">
            {d.departementsImpliques.length > 0 ? (
              <Bouton variante="secondaire" onClick={() => setATransferer(d)}>
                {t('cooperation.transfert.bouton')}
              </Bouton>
            ) : (
              <span className="cooperation__departements">{t('cooperation.transfert.attente')}</span>
            )}
          </div>
        ) : null
      }
      bouton={
        !formulaireOuvert && (
          <Bouton
            onClick={() => {
              setMessage('');
              setFormulaireOuvert(true);
            }}
          >
            {t('cooperation.nouvelle.bouton')}
          </Bouton>
        )
      }
    >
      {formulaireOuvert && (
        <FormulaireDemande
          commissariats={commissariats}
          affaires={affaires}
          onEnvoyer={envoyer}
          onAnnuler={() => setFormulaireOuvert(false)}
        />
      )}

      {message && (
        <p className={`cooperation__message${erreurAction ? ' cooperation__message--erreur' : ''}`} role="status">
          {message}
        </p>
      )}

      {aTransferer && (
        <FenetreTransfert
          key={aTransferer.id}
          demande={aTransferer}
          onTransferer={(departementId) => void transferer(aTransferer, departementId)}
          onAnnuler={fermerTransfert}
        />
      )}
    </ListeDemandes>
  );
}
