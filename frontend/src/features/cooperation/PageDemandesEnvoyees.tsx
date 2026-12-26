import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ReserveAuRole } from '@/shared/auth';
import { Bouton } from '@/shared/ui';
import {
  envoyerDemande,
  listerAffairesDuCommissariat,
  listerAutresCommissariats,
} from '@/services/cooperationService';
import type { Choix, NouvelleDemande } from '@/services/cooperationService';
import { FormulaireDemande } from './FormulaireDemande';
import { ListeDemandes } from './ListeDemandes';
import { useDemandes } from './useDemandes';
import './cooperation.css';

/** Demandes envoyées aux autres commissariats (5.7), avec le formulaire d'envoi (5.8). */
export function PageDemandesEnvoyees() {
  return (
    <ReserveAuRole role="CHEF_COMMISSARIAT">
      <DemandesEnvoyees />
    </ReserveAuRole>
  );
}

function DemandesEnvoyees() {
  const { t } = useTranslation();
  const { demandes, chargement, erreur, ajouter } = useDemandes('ENVOYEE');
  const [commissariats, setCommissariats] = useState<Choix[]>([]);
  const [affaires, setAffaires] = useState<Choix[]>([]);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    listerAutresCommissariats()
      .then(setCommissariats)
      .catch(() => setCommissariats([]));
    listerAffairesDuCommissariat()
      .then(setAffaires)
      .catch(() => setAffaires([]));
  }, []);

  const envoyer = async (nouvelle: NouvelleDemande) => {
    const demande = await envoyerDemande(nouvelle);
    ajouter(demande);
    setMessage(t('cooperation.nouvelle.envoyee', { reference: demande.reference }));
    setFormulaireOuvert(false);
  };

  return (
    <ListeDemandes
      page="envoyees"
      demandes={demandes}
      chargement={chargement}
      erreur={erreur}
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
        <p className="cooperation__message" role="status">
          {message}
        </p>
      )}
    </ListeDemandes>
  );
}
