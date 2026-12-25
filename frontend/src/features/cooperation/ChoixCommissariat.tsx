import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { listerCommissariats } from '@/services/cooperationService';
import type { Choix } from '@/services/cooperationService';
import { IconeChevron } from './Icones';
import './cooperation.css';

interface ChoixCommissariatProps {
  commissariatId: number | null;
  onChanger: (id: number) => void;
  /** La liste chargée, pour que la page n'ait pas à la redemander. */
  onCharge?: (commissariats: Choix[]) => void;
  onErreur?: () => void;
}

/** Liste « Mon commissariat », en attendant la connexion. */
export function ChoixCommissariat({
  commissariatId,
  onChanger,
  onCharge,
  onErreur,
}: ChoixCommissariatProps) {
  const { t } = useTranslation();
  const id = useId();
  const [commissariats, setCommissariats] = useState<Choix[]>([]);

  useEffect(() => {
    listerCommissariats()
      .then((liste) => {
        setCommissariats(liste);
        onCharge?.(liste);
        if (commissariatId === null && liste.length > 0) onChanger(liste[0].id);
      })
      .catch(() => onErreur?.());
    // Chargé une seule fois, à l'ouverture de la page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (commissariats.length === 0) return null;

  return (
    <div className="cooperation__choix-commissariat">
      <label htmlFor={id}>{t('cooperation.commissariatActuel')}</label>
      <div className="cooperation__saisie cooperation__filtre" title={t('cooperation.commissariatActuelAide')}>
        <select id={id} value={commissariatId ?? ''} onChange={(e) => onChanger(Number(e.target.value))}>
          {commissariats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.libelle}
            </option>
          ))}
        </select>
        <IconeChevron />
      </div>
    </div>
  );
}
