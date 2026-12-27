import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { suivreOfficiers } from '@/services/affairesService';
import { api } from '@/services/api';
import type { OfficierDepartement } from '@/services/departementService';
import { Ecran } from '@/shared/ui';
import { useChargement } from '@/shared/useChargement';

export function PageMonEquipe() {
  const { t } = useTranslation();
  const { donnees, erreur } = useChargement(() => api<OfficierDepartement[]>('/departements/mon-equipe'));

  const suivi = useChargement(suivreOfficiers);

  return (
    <Ecran titre={t('menu.equipe')} erreur={erreur}>
      <section className="carte">
        <table className="liste">
          <thead>
            <tr><th>{t('app.nom')}</th><th>{t('app.matricule')}</th><th>{t('app.grade')}</th><th>{t('app.telephone')}</th></tr>
          </thead>
          <tbody>
            {donnees?.map((o) => (
              <tr key={o.id}>
                <td>{o.prenom} {o.nom}</td><td>{o.matricule}</td><td>{o.grade}</td><td>{o.telephone ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {donnees?.length === 0 && <p>{t('app.aucun')}</p>}
      </section>
      <section className="carte">
        <h2>{t('plus.avancement')}</h2>
        {suivi.erreur && <p className="message-erreur">{suivi.erreur}</p>}
        {suivi.donnees?.length === 0 && <p>{t('app.aucun')}</p>}
        {suivi.donnees?.map((s) => (
          <p key={s.officierId}>
            <strong>{s.officier}</strong> :{' '}
            {s.affaires.length === 0 && t('app.aucun')}
            {s.affaires.map((a) => (
              <span key={a.id}>
                <Link to={`/affaires/${a.id}`}><bdi>{a.reference}</bdi></Link> ({t(`statuts.${a.statut}`)}){' '}
              </span>
            ))}
          </p>
        ))}
      </section>
    </Ecran>
  );
}
