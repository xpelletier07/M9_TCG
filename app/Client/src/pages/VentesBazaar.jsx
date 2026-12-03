import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import Card from "../components/Card";
import "../css/Bazaar.css";
import { io } from "socket.io-client";
import { API_BASE_URL } from "../config"

export default function VentesBazaar() {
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

    // doit peut etre ajouter qqch pour re-fetch quand on vends une carte pour updater l'inventaire
    // fetch les cartes de l'inventaire du joueur
    useEffect(() => {
        async function getInventaire() {
            const utilisateur = await fetch(`${serveur}/auth/whoAmI`, { headers: { Authorization: `Bearer ${token}` } })
            if (utilisateur.ok) {
                const userData = await utilisateur.json()
                const rep = await fetch(`${serveur}/inventaire/${userData.id}`, { headers: { Authorization: `Bearer ${token}` } })
                if (rep.ok) {
                    const data = await rep.json()
                    setInventaire(data)
                    setCartesFiltres(data)
                }
            }
        }
        getInventaire()
    }, [token])

    async function getOffresCarte(idCarte) {
        const rep = await fetch(`${serveur}/venteBazaar/${idCarte}`, { headers: { Authorization: `Bearer ${token}` } })
        if (rep.ok){
            const data = await rep.json()
            // si data est vide
            if (Object.keys(data).length === 0 && data.constructor === Object){
                return "Aucune offre de vente pour cette carte"
            }

        }
    }

    /*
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
    */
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


    // useEffect pour filtrer les cartes de l'inventaire, change lorsqu'un des filtres est changé
    useEffect(() => {
        function filtrerCartes() {
            // si pas encore loadé, return pour ne pas faire crash
            if (inventaire === null) return
            // reset le filtre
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
    }, [nomCarte, mana, dmg, rarete, vie, inventaire])

    return (
        <>
        </>
    )
}
