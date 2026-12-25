import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bouton } from '@/shared/ui';
import { envoyerDemande, listerAffairesDuCommissariat } from '@/services/cooperationService';
import type { Choix, NouvelleDemande } from '@/services/cooperationService';
import { FormulaireDemande } from './FormulaireDemande';
import { ListeDemandes } from './ListeDemandes';
import { useCommissariatActuel } from './useCommissariatActuel';
import { useDemandes } from './useDemandes';
import './cooperation.css';

/** Demandes envoyées aux autres commissariats (5.7), avec le formulaire d'envoi (5.8). */
export function PageDemandesEnvoyees() {
  const { t } = useTranslation();
  const { commissariatId, changer } = useCommissariatActuel();
  const { demandes, chargement, erreur, ajouter } = useDemandes(commissariatId, 'ENVOYEE');
  const [commissariats, setCommissariats] = useState<Choix[]>([]);
  const [affaires, setAffaires] = useState<Choix[]>([]);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (commissariatId === null) return;
    listerAffairesDuCommissariat(commissariatId)
      .then(setAffaires)
      .catch(() => setAffaires([]));
  }, [commissariatId]);

  const envoyer = async (nouvelle: NouvelleDemande) => {
    if (commissariatId === null) return;
    const demande = await envoyerDemande(commissariatId, nouvelle);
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
      commissariatId={commissariatId}
      onChangerCommissariat={(id) => {
        setFormulaireOuvert(false);
        setMessage('');
        changer(id);
      }}
      onCommissariats={setCommissariats}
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
          key={commissariatId}
          commissariats={commissariats.filter((c) => c.id !== commissariatId)}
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
