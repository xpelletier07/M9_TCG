import { useEffect, useId, useRef, useState } from "react";
import "../css/FiltresCartes.css";

// Boîte de filtres réutilisable (cartes, historique...) : repliée sur son bouton, elle grandit à partir de celui-ci.
// `nbActifs` : nombre de filtres remplis, affiché sur le bouton quand la boîte est fermée.
// `children` : les champs de filtre.
export default function BoiteFiltres({ sousTitre, nbActifs, children }) {
    const [ouvert, setOuvert] = useState(false)
    const conteneur = useRef(null)
    const idContenu = useId()

    // ferme la boîte lorsqu'on clique à l'extérieur ou qu'on appuie sur Échap
    useEffect(() => {
        if (!ouvert) return

        function clicExterieur(e) {
            if (!conteneur.current.contains(e.target)) setOuvert(false)
        }
        function toucheEchap(e) {
            if (e.key === "Escape") setOuvert(false)
        }
        document.addEventListener("pointerdown", clicExterieur)
        document.addEventListener("keydown", toucheEchap)
        return () => {
            document.removeEventListener("pointerdown", clicExterieur)
            document.removeEventListener("keydown", toucheEchap)
        }
    }, [ouvert])

    return (
        <div className="filtres-cartes">
            <div className={`filtres-cartes__boite${ouvert ? " is-ouverte" : ""}`} ref={conteneur}>
                {/* en-tête comme celui de la sidebar : emblème, titre et bouton pour ouvrir / replier */}
                <div className="filtres-cartes__entete">
                    <div className="filtres-cartes__marque" aria-hidden={!ouvert}>
                        <div className="tcg-brand-badge">
                            <i className="fa-solid fa-sliders" aria-hidden="true"></i>
                        </div>
                        <div className="tcg-brand-info">
                            <span className="tcg-brand-title">Filtres</span>
                            <span className="tcg-brand-subtitle">{sousTitre}</span>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="filtres-cartes__bouton"
                        aria-expanded={ouvert}
                        aria-controls={idContenu}
                        aria-label={ouvert ? "Fermer les filtres" : "Ouvrir les filtres"}
                        title={ouvert ? "Fermer les filtres" : "Ouvrir les filtres"}
                        onClick={() => setOuvert(!ouvert)}
                    >
                        <i className={`fa-solid fa-${ouvert ? "angle-up" : "filter"}`} aria-hidden="true"></i>
                        {!ouvert && nbActifs > 0 &&
                            <span className="filtres-cartes__compte">{nbActifs}</span>
                        }
                    </button>
                </div>

                <div id={idContenu} className="filtres-cartes__corps">
                    <div className="filtres-cartes__defilement">
                        <div className="filtres-cartes__champs">
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
