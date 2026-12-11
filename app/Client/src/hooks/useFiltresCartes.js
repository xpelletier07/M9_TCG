import { useState } from "react";
import { aCapacite } from "../capacites.js";
import { correspondCarte } from "../recherche.js";

// État et logique des filtres de cartes (nom, rareté, mana, attaque, vie, valeur, capacité), partagés entre les pages.
// `proprietes` se passe directement au composant FiltresCartes.
export default function useFiltresCartes(cartes) {
    const [nomCarte, setNomCarte] = useState("")
    const [rarete, setRarete] = useState("")
    const [mana, setMana] = useState("")
    const [dmg, setDmg] = useState("")
    const [vie, setVie] = useState("")
    const [valeurMin, setValeurMin] = useState("")
    const [valeurMax, setValeurMax] = useState("")
    const [capacite, setCapacite] = useState("")

    const correspond = (valeur, filtre) => filtre === "" || Number(valeur) === Number(filtre)

    // la valeur se filtre par intervalle (min et/ou max), comme un prix
    const dansIntervalle = (valeur) =>
        (valeurMin === "" || Number(valeur) >= Number(valeurMin))
        && (valeurMax === "" || Number(valeur) <= Number(valeurMax))

    // null tant que les cartes ne sont pas chargées
    const cartesFiltres = cartes === null ? null : cartes.filter((c) =>
        correspond(c.rarete, rarete)
        && correspond(c.mana, mana)
        && correspond(c.damage, dmg)
        && correspond(c.health, vie)
        && dansIntervalle(c.valeur)
        && (capacite === "" || aCapacite(c, capacite))
        && correspondCarte(c.nom_carte, c.id_carte, nomCarte)
    )

    return {
        cartesFiltres,
        proprietes: {
            nomCarte, setNomCarte, rarete, setRarete, mana, setMana, dmg, setDmg, vie, setVie,
            valeurMin, setValeurMin, valeurMax, setValeurMax, capacite, setCapacite
        }
    }
}
