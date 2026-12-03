import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import Card from "../components/Card";
import "../css/Bazaar.css";
import { io } from "socket.io-client";
import { API_BASE_URL } from "../config"

function VentesBazaar() {
    const { user } = useAuth()
    const serveur = API_BASE_URL
    const [cartesFiltres, setCartesFiltres] = useState(null)
    const [inventaire, setInventaire] = useState([])
    const [nomCarte, setNomCarte] = useState("")
    const [mana, setMana] = useState("")
    const [dmg, setDmg] = useState("")
    const [rarete, setRarete] = useState("")
    const [vie, setVie] = useState("")
    const [carteSelectionnee, setCarteSelectionnee] = useState(null)
    const [offres, setOffres] = useState([])
    const [quantites, setQuantites] = useState({})
    const token = localStorage.getItem("token")



    const getOffresCarte = useCallback(async (idCarte) => {
        const reponse = await fetch(
            `${serveur}/venteBazaar/${idCarte}`,
            { headers: { Authorization: `Bearer ${token}` } })
        if (!reponse.ok) return
        const nouvellesOffres = await reponse.json()
        setOffres((offresActuelles) => [
            ...offresActuelles.filter(
                (offre) => Number(offre.id_carte) !== Number(idCarte)
            ),
            ...nouvellesOffres
        ])

    }, [serveur, token])

    // connexion socket.io pour le Bazaar
    useEffect(() => {
        const socket = io(API_BASE_URL)
        // fonction lorsqu'une update arrive du backend, update toutes les infos d'une carte à la fois
        function handleBazaarUpdate({ id_carte }) { getOffresCarte(id_carte) }
        // lorsqu'on recoit une update du côté backend, lance l'update
        socket.on("bazaar:updated", handleBazaarUpdate)
        // gère lorsqu'un utilisateur quitte la page, ferme la connection et le déconnecte
        return () => {
            socket.off("bazaar:updated", handleBazaarUpdate)
            socket.disconnect()
        }
    }, [getOffresCarte])

    // useEffect pour récuperer les cartes du bazaar au chargement de la page
    useEffect(() => {
        async function chargerCartes() {
            await getCartes()
        }
        chargerCartes()
    }, [getCartes])

    // offres de la carte sélectionnée, triées du moins cher au plus cher (à prix égal : la plus ancienne d'abord)
    const offresCarte = carteSelectionnee
        ? offres
            .filter((o) => o.id_carte === carteSelectionnee.id_carte)
            .sort((a, b) => a.prix_unitaire - b.prix_unitaire || new Date(a.cree_le) - new Date(b.cree_le))
        : []

    function quantiteChoisie(offre) {
        return Math.min(offre.quantite, Math.max(1, quantites[offre.id_offre] ?? 1))
    }

    // useEffect pour filtrer les cartes de l'inventaire, change lorsqu'un des filtres est changé
    useEffect(() => {
        function filtrerCartes() {
            // si pas encore loadé, return pour ne pas faire crash
            if (inventaire === null) return

            let resultats = inventaire

            // applique les filtres de toutes les options en premier, puis le nom
            if (mana !== "") { resultats = resultats.filter((a) => a.mana == mana) }
            if (dmg !== "") { resultats = resultats.filter((a) => a.damage == dmg) }
            if (rarete !== "") { resultats = resultats.filter((a) => a.rarete == rarete) }
            if (vie !== "") { resultats = resultats.filter((a) => a.health == vie) }

            // cherche tous les cartes qui ont le nom choisi, appliqué par dessus les autres filtres
            if (nomCarte !== "") { resultats = resultats.filter((a) => a.nom_carte.toLowerCase().includes(nomCarte.toLowerCase())) }
            setCartesFiltres(resultats)
        }
        filtrerCartes()
    }, [nomCarte, mana, dmg, rarete, vie, allCartes])

    return (
        <>
        </>
    )
}
export default VentesBazaar