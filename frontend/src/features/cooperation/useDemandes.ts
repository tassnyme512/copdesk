import { useEffect, useState } from 'react';
import { listerDemandes } from '@/services/cooperationService';
import type { Demande } from '@/services/cooperationService';

/** Les demandes envoyées ou reçues par le commissariat du chef connecté. */
export function useDemandes(sens: Demande['sens']) {
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    listerDemandes()
      .then((liste) => setDemandes(liste.filter((d) => d.sens === sens)))
      .catch(() => setErreur(true))
      .finally(() => setChargement(false));
  }, [sens]);

  /** Remplace une demande par la version renvoyée par le serveur. */
  const remplacer = (demande: Demande) =>
    setDemandes((liste) => liste.map((d) => (d.id === demande.id ? demande : d)));

  /** Ajoute en tête une demande qui vient d'être envoyée. */
  const ajouter = (demande: Demande) => setDemandes((liste) => [demande, ...liste]);

  return { demandes, chargement, erreur, remplacer, ajouter };
}
