import { useEffect, useRef, useState } from "react";
import { CAPACITES_INFO } from "../capacites.js";
import "../css/FiltresCartes.css";

// Boîte des filtres à droite sous le titre : repliée sur son bouton, elle grandit à partir de celui-ci
export default function FiltresCartes({
    sousTitre, nomCarte, setNomCarte, rarete, setRarete, mana, setMana, dmg, setDmg, vie, setVie,
    valeurMin, setValeurMin, valeurMax, setValeurMax, capacite, setCapacite
}) {
    const [ouvert, setOuvert] = useState(false)
    const conteneur = useRef(null)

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

    // nombre de filtres remplis, affiché sur le bouton pour les voir même quand la boîte est fermée
    const nbActifs = [nomCarte, rarete, mana, dmg, vie, valeurMin, valeurMax, capacite].filter((valeur) => valeur !== "").length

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
                        aria-controls="filtres-cartes-contenu"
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

                <div id="filtres-cartes-contenu" className="filtres-cartes__corps">
                    <div className="filtres-cartes__defilement">
                        <div className="filtres-cartes__champs">
                            <div className="field">
                                <label className="label" htmlFor="filtre-nom">Carte</label>
                                <div className="control">
                                    <input id="filtre-nom" className="input" type="text" placeholder="Nom de la carte" value={nomCarte} onChange={(e) => setNomCarte(e.target.value)} />
                                </div>
                            </div>
                            <div className="field">
                                <label className="label" htmlFor="filtre-rarete">Rareté</label>
                                <div className="control">
                                    <div className="select is-fullwidth">
                                        <select id="filtre-rarete" value={rarete} onChange={(e) => setRarete(e.target.value)}>
                                            <option value="">Toutes</option>
                                            {/* value de 1-4 pour check comme dans la bd */}
                                            <option value="1">Commun</option>
                                            <option value="2">Rare</option>
                                            <option value="3">Epique</option>
                                            <option value="4">Légendaire</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="filtres-cartes__stats">
                                <div>
                                    <label className="label" htmlFor="filtre-mana">Mana</label>
                                    <input id="filtre-mana" className="input" type="number" min="0" max="10" value={mana} onChange={(e) => setMana(e.target.value)} />
                                </div>
                                <div>
                                    <label className="label" htmlFor="filtre-attaque">Attaque</label>
                                    <input id="filtre-attaque" className="input" type="number" min="0" max="1000" value={dmg} onChange={(e) => setDmg(e.target.value)} />
                                </div>
                                <div>
                                    <label className="label" htmlFor="filtre-vie">Vie</label>
                                    <input id="filtre-vie" className="input" type="number" min="1" max="1000" value={vie} onChange={(e) => setVie(e.target.value)} />
                                </div>
                            </div>
                            <div className="filtres-cartes__stats filtres-cartes__stats--deux">
                                <div>
                                    <label className="label" htmlFor="filtre-valeur-min">Valeur min</label>
                                    <input id="filtre-valeur-min" className="input" type="number" min="0" max="1000" value={valeurMin} onChange={(e) => setValeurMin(e.target.value)} />
                                </div>
                                <div>
                                    <label className="label" htmlFor="filtre-valeur-max">Valeur max</label>
                                    <input id="filtre-valeur-max" className="input" type="number" min="0" max="1000" value={valeurMax} onChange={(e) => setValeurMax(e.target.value)} />
                                </div>
                            </div>
                            <div className="field">
                                <label className="label" htmlFor="filtre-capacite">Capacité</label>
                                <div className="control">
                                    <div className="select is-fullwidth">
                                        <select id="filtre-capacite" value={capacite} onChange={(e) => setCapacite(e.target.value)}>
                                            <option value="">Toutes</option>
                                            {Object.entries(CAPACITES_INFO).map(([id, info]) => (
                                                <option key={id} value={id}>{info.icone} {info.nom}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
