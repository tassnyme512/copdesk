-- Lot 5 : un compte pour le chef du Commissariat de Sfax (CC-002, créé par V8),
-- pour essayer une demande de coopération des deux côtés.
-- Login CC-002, même mot de passe que les autres comptes d'essai (voir V9).

INSERT INTO compte (login, mot_de_passe_hash, role, employe_id)
SELECT 'CC-002', '$2a$10$uOH8C75dBfJat1fssjf96eTdLnCRp2H/zg4SkvoqrNGwstBqdw0A6', 'CHEF_COMMISSARIAT', e.id
FROM employes e
WHERE e.matricule = 'CC-002'
  AND NOT EXISTS (SELECT 1 FROM compte WHERE login = 'CC-002' OR employe_id = e.id);
