import { useTranslation } from 'react-i18next';
import type { StatutAffaire, StatutDemande } from '@/shared/constants/enums';
import './ui.css';

interface PastilleStatutProps {
  statut: StatutAffaire | StatutDemande;
}

/** Affiche un statut avec une couleur et un texte (français ou arabe selon la langue). */
export function PastilleStatut({ statut }: PastilleStatutProps) {
  const { t } = useTranslation();
  return <span className={`pastille pastille--${statut}`}>{t(`statuts.${statut}`)}</span>;
}
