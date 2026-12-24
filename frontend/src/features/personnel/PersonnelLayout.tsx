import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { Link } from "react-router";
import vector2 from "./Vector/vector-2.svg";
import rectangle from "./Vector/rectangle.png";
import vector3 from "./Vector/vector-3.svg";
import vector4 from "./Vector/vector-4.svg";
import vector5 from "./Vector/vector-5.svg";
import vector6 from "./Vector/vector-6.svg";
import vector7 from "./Vector/vector-7.svg";
import "./Departement.css";
import "./Employes.css";

interface PersonnelLayoutProps {
  titre?: string;
  description?: string;
  sectionActive?: "effectifs" | "departements";
  afficherEntete?: boolean;
  classeShell?: string;
  children: ReactNode;
}

export function PersonnelLayout({
  titre = "",
  description = "",
  sectionActive = "effectifs",
  afficherEntete = true,
  classeShell = "",
  children,
}: PersonnelLayoutProps): ReactElement {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const resizeCanvas = () => {
      const availableWidth = document.documentElement.clientWidth;
      setScale(Math.max(availableWidth / 1440, 320 / 1440));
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
        className={`dpartements-chef employes-shell ${classeShell}`}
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

        <div
          className={`text-wrapper ${
            sectionActive === "departements"
              ? "departements-actif"
              : "effectifs-actif"
          }`}
        >
          {sectionActive === "departements" ? "Départements" : "Effectifs"}
        </div>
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
        <Link className="text-wrapper-4 personnel-home-link" to="/">
          Accueil
        </Link>
        <div className="text-wrapper-5">Affaires</div>
        <div className="text-wrapper-6">Coopération</div>
        <div className="text-wrapper-7">ST</div>
        <div className="text-wrapper-8">Samia Ben Youssef</div>
        <div className="text-wrapper-9">Administrateur</div>

        <main className="liste-des">
          {afficherEntete && (
            <>
              <h1 className="text-wrapper-10">{titre}</h1>
              <p className="p">{description}</p>
            </>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
