import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '@/services/api';
import { Bouton, Ecran } from '@/shared/ui';
import { useChargement } from '@/shared/useChargement';

interface Fiche {
  nom: string;
  adresse: string | null;
  telephone: string | null;
}

export function PageCommissariat() {
  const { t } = useTranslation();
  const { donnees, erreur, agir } = useChargement(() => api<Fiche>('/commissariats/moi'));
  if (!donnees) return <Ecran titre={t('menu.commissariat')} erreur={erreur}>{null}</Ecran>;
  return <Formulaire initial={donnees} erreur={erreur} agir={agir} />;
}

function Formulaire({ initial, erreur, agir }: {
  initial: Fiche;
  erreur: string;
  agir: (action: () => Promise<unknown>) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const [f, setF] = useState(initial);

  return (
    <Ecran titre={t('menu.commissariat')} erreur={erreur}>
      <form
        className="carte"
        onSubmit={(e) => {
          e.preventDefault();
          void agir(() => api<Fiche>('/commissariats/moi', { method: 'PUT', body: JSON.stringify(f) }));
        }}
      >
        <div className="grille">
          <label className="saisie">
            {t('app.nom')}
            <input required maxLength={150} value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} />
          </label>
          <label className="saisie">
            {t('app.adresse')}
            <input maxLength={255} value={f.adresse ?? ''} onChange={(e) => setF({ ...f, adresse: e.target.value })} />
          </label>
          <label className="saisie">
            {t('app.telephone')}
            <input maxLength={30} value={f.telephone ?? ''} onChange={(e) => setF({ ...f, telephone: e.target.value })} />
          </label>
        </div>
        <div className="rangee"><Bouton type="submit">{t('app.enregistrer')}</Bouton></div>
      </form>
    </Ecran>
  );
}
