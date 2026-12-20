import { useId, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Bouton } from '@/shared/ui';
import { AFFAIRES_EXEMPLE, COMMISSARIATS_EXEMPLE } from './donneesExemple';
import type { NouvelleDemande } from './donneesExemple';
import './cooperation.css';

interface FormulaireDemandeProps {
  onEnvoyer: (demande: NouvelleDemande) => void;
  onAnnuler: () => void;
}

type Erreurs = Partial<Record<keyof NouvelleDemande, string>>;

/** Tâche 5.8 : commissariat à contacter, affaire et motif. Les trois sont obligatoires. */
export function FormulaireDemande({ onEnvoyer, onAnnuler }: FormulaireDemandeProps) {
  const { t } = useTranslation();
  const id = useId();
  const [valeurs, setValeurs] = useState<NouvelleDemande>({ commissariat: '', affaire: '', motif: '' });
  const [erreurs, setErreurs] = useState<Erreurs>({});

  const changer = (champ: keyof NouvelleDemande, valeur: string) => {
    setValeurs((v) => ({ ...v, [champ]: valeur }));
    setErreurs((e) => ({ ...e, [champ]: undefined }));
  };

  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    const nouvellesErreurs: Erreurs = {};
    for (const champ of ['commissariat', 'affaire', 'motif'] as const) {
      if (!valeurs[champ].trim()) nouvellesErreurs[champ] = t('cooperation.nouvelle.obligatoire');
    }
    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0) return;
    onEnvoyer({ ...valeurs, motif: valeurs.motif.trim() });
  };

  /** Mêmes classes que le composant Champ, pour une liste ou une zone de texte. */
  const attributs = (champ: keyof NouvelleDemande) => ({
    id: `${id}-${champ}`,
    className: 'champ__saisie',
    value: valeurs[champ],
    'aria-invalid': erreurs[champ] ? true : undefined,
    'aria-describedby': erreurs[champ] ? `${id}-${champ}-erreur` : undefined,
  });

  const blocChamp = (champ: keyof NouvelleDemande, saisie: ReactNode) => (
    <div className={`champ${erreurs[champ] ? ' champ--erreur' : ''}`}>
      <label className="champ__titre" htmlFor={`${id}-${champ}`}>
        {t(`cooperation.nouvelle.${champ}`)}
      </label>
      {saisie}
      <span id={`${id}-${champ}-erreur`} className="champ__erreur" role={erreurs[champ] ? 'alert' : undefined}>
        {erreurs[champ]}
      </span>
    </div>
  );

  return (
    <form className="cooperation__formulaire" onSubmit={envoyer} noValidate>
      <h2>{t('cooperation.nouvelle.titre')}</h2>

      {blocChamp(
        'commissariat',
        <select {...attributs('commissariat')} onChange={(e) => changer('commissariat', e.target.value)}>
          <option value="">{t('cooperation.nouvelle.choisir')}</option>
          {COMMISSARIATS_EXEMPLE.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>,
      )}

      {blocChamp(
        'affaire',
        <select {...attributs('affaire')} onChange={(e) => changer('affaire', e.target.value)}>
          <option value="">{t('cooperation.nouvelle.choisir')}</option>
          {AFFAIRES_EXEMPLE.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>,
      )}

      {blocChamp(
        'motif',
        <textarea {...attributs('motif')} onChange={(e) => changer('motif', e.target.value)} />,
      )}

      <div className="cooperation__boutons">
        <Bouton variante="secondaire" onClick={onAnnuler}>
          {t('commun.annuler')}
        </Bouton>
        <Bouton type="submit">{t('cooperation.nouvelle.envoyer')}</Bouton>
      </div>
    </form>
  );
}
