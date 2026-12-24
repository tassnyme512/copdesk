import { useNavigate } from 'react-router';
import { FormulairePersonne } from './FormulairePersonne';

export function PageNouvellePersonne() {
  const navigate = useNavigate();
  const retour = () => navigate('/personnes');

  return <FormulairePersonne onRetour={retour} onEnregistree={retour} />;
}