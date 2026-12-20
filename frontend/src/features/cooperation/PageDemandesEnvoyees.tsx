import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bouton } from '@/shared/ui';
import { FormulaireDemande } from './FormulaireDemande';
import { OngletsCooperation } from './OngletsCooperation';
import { TableauDemandes } from './TableauDemandes';
import { DEMANDES_ENVOYEES } from './donneesExemple';
import type { DemandeExemple, NouvelleDemande } from './donneesExemple';
import './cooperation.css';

/** Référence suivante, au format COOP-AAAA-NNNN. Le backend la donnera en 5.8. */
function referenceSuivante(demandes: DemandeExemple[], annee: number): string {
  const numeros = demandes.map((d) => Number(d.reference.split('-').at(-1)) || 0);
  const suivant = Math.max(0, ...numeros) + 1;
  return `COOP-${annee}-${String(suivant).padStart(4, '0')}`;
}

/**
 * Demandes envoyées aux autres commissariats (5.6), avec le formulaire d'envoi (5.8).
 * Les données sont écrites à la main ; la tâche 5.7 les remplacera par la route GET /api/cooperations.
 */
export function PageDemandesEnvoyees() {
  const { t } = useTranslation();
  const [demandes, setDemandes] = useState<DemandeExemple[]>(DEMANDES_ENVOYEES);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [message, setMessage] = useState('');

  const envoyer = (nouvelle: NouvelleDemande) => {
    const aujourdhui = new Date();
    const demande: DemandeExemple = {
      ...nouvelle,
      reference: referenceSuivante(demandes, aujourdhui.getFullYear()),
      date: aujourdhui.toISOString().slice(0, 10),
      statut: 'EN_ATTENTE',
    };
    setDemandes([demande, ...demandes]);
    setMessage(t('cooperation.nouvelle.envoyee', { reference: demande.reference }));
    setFormulaireOuvert(false);
  };

  return (
    <main className="cooperation">
      <OngletsCooperation />
      <header className="cooperation__entete">
        <div>
          <h1>{t('cooperation.envoyees.titre')}</h1>
          <p>{t('cooperation.envoyees.sousTitre')}</p>
        </div>
        {!formulaireOuvert && (
          <Bouton
            onClick={() => {
              setMessage('');
              setFormulaireOuvert(true);
            }}
          >
            {t('cooperation.nouvelle.bouton')}
          </Bouton>
        )}
      </header>

      {formulaireOuvert && <FormulaireDemande onEnvoyer={envoyer} onAnnuler={() => setFormulaireOuvert(false)} />}

      {message && (
        <p className="cooperation__message" role="status">
          {message}
        </p>
      )}

      <TableauDemandes demandes={demandes} />

      <p className="cooperation__note">{t('cooperation.donneesExemple')}</p>
    </main>
  );
}
