import { useState } from "react";

// État et logique des filtres de cartes (nom, rareté, mana, attaque, vie), partagés entre les pages.
// `proprietes` se passe directement au composant FiltresCartes.
export default function useFiltresCartes(cartes) {
    const [nomCarte, setNomCarte] = useState("")
    const [rarete, setRarete] = useState("")
    const [mana, setMana] = useState("")
    const [dmg, setDmg] = useState("")
    const [vie, setVie] = useState("")

    const correspond = (valeur, filtre) => filtre === "" || Number(valeur) === Number(filtre)

    // null tant que les cartes ne sont pas chargées
    const cartesFiltres = cartes === null ? null : cartes.filter((c) =>
        correspond(c.rarete, rarete)
        && correspond(c.mana, mana)
        && correspond(c.damage, dmg)
        && correspond(c.health, vie)
        && c.nom_carte.toLowerCase().includes(nomCarte.toLowerCase())
    )

    return {
        cartesFiltres,
        proprietes: { nomCarte, setNomCarte, rarete, setRarete, mana, setMana, dmg, setDmg, vie, setVie }
    }
}
