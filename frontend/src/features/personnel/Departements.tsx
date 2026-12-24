import vector2 from "./Vector/vector-2.svg";
import rectangle from "./Vector/rectangle.png";
import vector3 from "./Vector/vector-3.svg";
import vector4 from "./Vector/vector-4.svg";
import vector5 from "./Vector/vector-5.svg";
import vector6 from "./Vector/vector-6.svg";
import vector7 from "./Vector/vector-7.svg";
import { Bouton } from "@/shared/ui";
import "./Departement.css";
import { getDepartements, type Departement } from "../../services/departementService";

import React, { useEffect, useState } from "react";

const Departements = (): React.ReactElement => {
  const [scale, setScale] = useState(1);
  const [departements, setDepartements] = useState<Departement[]>([]);
  const [erreur, setErreur] = useState("");
  const hauteurTableau = Math.min(
    540,
    Math.max(130, 85 + departements.length * 58),
  );

  // Charger les départements depuis le backend
  useEffect(() => {
    getDepartements()
      .then((data) => {
        setDepartements(data);
      })
      .catch(() => {
        setErreur("Impossible de charger les départements.");
      });
  }, []);

  // Adapter la maquette à la largeur de l'écran
  useEffect(() => {
    const resizeCanvas = () => {
      const availableWidth = document.documentElement.clientWidth;
      const nextScale = availableWidth / 1440;
      setScale(Math.max(nextScale, 320 / 1440));
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    return () => window.removeEventListener("resize", resizeCanvas);
  }, []);

  return (
    <div
      className="dpartements-stage"
      style={{ width: 1440 * scale, height: 900 * scale }}
    >
      <div
        className="dpartements-chef"
        style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}
      >
        <div className="background" />

        <img className="vector-decoratif-haut-gauche" alt="" src={vector2} />
        <img className="rectangle" alt="Logo Copdesk" src={rectangle} />

        <div className="barre-lumineuse">
          <img className="barre-bleue" alt="" src={vector3} />
          <img className="barre-rouge" alt="" src={vector4} />
        </div>

        <img className="vector-5" alt="" src={vector5} />
        <img className="vector-6" alt="" src={vector6} />
        <img className="vector-7" alt="" src={vector7} />

        <div className="text-wrapper departements-actif">Départements</div>
        <div className="div">FR</div>

        <a
          className="text-wrapper-2"
          href="https://www.figma.com/proto/1T5kKJprKLuunQy02b9bP4/Copdesk?page-id=4%3A2&amp;node-id=368-281"
          rel="noopener noreferrer"
          target="_blank"
        >
          AR
        </a>

        <div className="text-wrapper-3">Copdesk</div>
        <div className="text-wrapper-4">Accueil</div>
        <div className="text-wrapper-5">Affaires</div>
        <div className="text-wrapper-6">Coopération</div>
        <div className="text-wrapper-7">ST</div>
        <div className="text-wrapper-8">Samia Trabelsi</div>
        <div className="text-wrapper-9">Chef de commissariat</div>

        <div className="liste-des">
          <div className="text-wrapper-10">DÉPARTEMENTS</div>

          <p className="p">
            Départements du commissariat et composition des équipes
          </p>

          <Bouton
            variante="principal"
            className="ajouter-un"
            aria-label="Ajouter un département"
          >
            <span className="ajouter-un-plus" aria-hidden="true">+</span>
            <span className="text-wrapper-11">Ajouter un département</span>
          </Bouton>

          <div className="tableau-des" style={{ height: hauteurTableau }}>
            <div className="text-wrapper-12">Département</div>
            <div className="text-wrapper-13">Chef</div>
            <div className="text-wrapper-14">Agents</div>
            <div className="text-wrapper-15">Affaires en cours</div>
            <div className="text-wrapper-16">Action</div>

            {erreur && (
              <p className="departements-erreur" role="alert">
                {erreur}
              </p>
            )}

            {departements.map((departement, index) => (
              <div
                className="navbar"
                key={departement.id}
                style={{ top: 55 + index * 58 }}
              >
                <div className="sparateur" />

                <div className="text-wrapper-17">{departement.nom}</div>
                <div className="text-wrapper-18">—</div>
                <div className="text-wrapper-19">—</div>
                <div className="text-wrapper-20">—</div>

                <Bouton
                  variante="secondaire"
                  className="modifier-departement"
                  aria-label="Modifier"
                  title="Modifier"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M14.7 5.3a1 1 0 0 1 1.4 0l2.6 2.6a1 1 0 0 1 0 1.4l-8.1 8.1-3.8.8.8-3.8 7.1-9.1Z" />
                    <path d="M13.5 6.5l4 4" />
                  </svg>
                </Bouton>

                <Bouton
                  variante="secondaire"
                  className="voir-lquipe"
                  aria-label="Voir l’équipe"
                  title="Voir l’équipe"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                </Bouton>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Departements;
