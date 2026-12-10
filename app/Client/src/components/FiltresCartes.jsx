import { CAPACITES_INFO } from "../capacites.js";
import BoiteFiltres from "./BoiteFiltres";

// Filtres de cartes (nom/ID, rareté, stats, valeur, capacité) dans la boîte de filtres partagée
export default function FiltresCartes({
    sousTitre, nomCarte, setNomCarte, rarete, setRarete, mana, setMana, dmg, setDmg, vie, setVie,
    valeurMin, setValeurMin, valeurMax, setValeurMax, capacite, setCapacite
}) {
    // nombre de filtres remplis, affiché sur le bouton pour les voir même quand la boîte est fermée
    const nbActifs = [nomCarte, rarete, mana, dmg, vie, valeurMin, valeurMax, capacite].filter((valeur) => valeur !== "").length

    return (
        <BoiteFiltres sousTitre={sousTitre} nbActifs={nbActifs}>
            <div className="field">
                <label className="label" htmlFor="filtre-nom">Carte</label>
                <div className="control">
                    <input id="filtre-nom" className="input" type="text" placeholder="Nom ou ID de la carte" value={nomCarte} onChange={(e) => setNomCarte(e.target.value)} />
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
        </BoiteFiltres>
    )
}
