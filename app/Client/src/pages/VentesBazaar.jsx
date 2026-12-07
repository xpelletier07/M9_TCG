import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Card from "../components/Card";
import "../css/Bazaar.css";
import { io } from "socket.io-client";
import { API_BASE_URL } from "../config"
import { VentesModal } from "../components/ModalVente";

export default function VentesBazaar() {
    const { user } = useAuth()
    const [cartesFiltres, setCartesFiltres] = useState([])
    const [inventaire, setInventaire] = useState([])
    const [nomCarte, setNomCarte] = useState("")
    const [mana, setMana] = useState("")
    const [dmg, setDmg] = useState("")
    const [rarete, setRarete] = useState("")
    const [vie, setVie] = useState("")
    const [carteSelectionnee, setCarteSelectionnee] = useState(null)
    const [offres, setOffres] = useState([])
    const [activeTab, setActiveTab] = useState("vendre")
    const [sellOffers, setSellOffers] = useState([])
    const token = localStorage.getItem("token")

    async function getSaleOffers() {
        const rep = await fetch(`${API_BASE_URL}/venteBazaar/me`, { headers: { Authorization: `Bearer ${token}` } })
        if (rep.ok) {
            const data = await rep.json()
            setSellOffers(data)
        }
    }

    // fonction pour retirer une offre de vente (utilisé dans le tab "offres")
    async function deleteSellOffer(idOffre) {
        const rep = await fetch(`${API_BASE_URL}/venteBazaar/${idOffre}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
        })
        if (rep.ok) {
            // refresh les offres de ventes lorsqu'on annule une offre
            getSaleOffers()
        }
    }

    // doit peut etre ajouter qqch pour re-fetch quand on vends une carte pour updater l'inventaire
    // fetch les cartes de l'inventaire & les offres de ventes du joueur 
    useEffect(() => {
        async function getInventaire() {
            const rep = await fetch(`${API_BASE_URL}/inventaire/${user.id}`, { headers: { Authorization: `Bearer ${token}` } })
            if (rep.ok) {
                const data = await rep.json()
                const entrees = data.cartes || []
                const cartes = await Promise.all(
                    entrees.map(async (entree) => {
                        const reponseCarte = await fetch(`${API_BASE_URL}/api/card/${entree.id_carte}`, {
                            headers: { Authorization: `Bearer ${token}` }
                        })
                        if (!reponseCarte.ok) return null
                        const carte = await reponseCarte.json()
                        return { ...carte, quantite: entree.quantite }
                    })
                )
                setInventaire(cartes.filter((carte) => carte !== null))
            }
        }
        // call de la fonction pour obtenir les offres de ventes
        getSaleOffers()
        getInventaire()
    }, [token, user.id])

    // fonction pour fetch les offres d'une carte avec son id
    const getOffresCarte = useCallback(async (idCarte) => {
        const rep = await fetch(`${API_BASE_URL}/venteBazaar/${idCarte}`, { headers: { Authorization: `Bearer ${token}` } })
        if (rep.ok) {
            const data = await rep.json()
            setOffres(Array.isArray(data) ? data : [])
        }
    }, [token])


    // connexion socket.io pour le Bazaar
    useEffect(() => {
        const socket = io(API_BASE_URL)
        const idCarteSelectionnee = carteSelectionnee?.id_carte

        // Recharge les prix seulement si l'événement concerne la carte ouverte.
        function handleBazaarUpdate({ id_carte }) {
            if (Number(id_carte) === Number(idCarteSelectionnee)) {
                getOffresCarte(id_carte)
            }
        }

        socket.on("bazaar:updated", handleBazaarUpdate)
        return () => {
            socket.off("bazaar:updated", handleBazaarUpdate)
            socket.disconnect()
        }
    }, [carteSelectionnee?.id_carte, getOffresCarte])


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
        <main className="content-left-spacing">
            <div className="container">
                <div className="section">
                    <div className="columns">
                        <div className="column has-text-centered">
                            <h1 className="title">Bazaar | Ventes</h1><br />
                            <Link to="/bazaar" className="button mb-4">← Retour au Bazaar</Link>
                        </div>
                    </div>
                    <div>
                        <div className="tabs is-boxed mb-4">
                            <ul>
                                <li className={activeTab === "vendre" ? "is-active" : ""}>
                                    <a onClick={() => setActiveTab("vendre")}>Vendre mes cartes</a>
                                </li>
                                <li className={activeTab === "offres" ? "is-active" : ""}>
                                    <a onClick={() => setActiveTab("offres")}>Mes offres de vente</a>
                                </li>
                            </ul>
                        </div>
                        {/* Si l'on est dans l'onglet pour vendre ses cartes */}
                        {activeTab === "vendre" && (
                            <>
                                {/* label et filtre pour le nom de la carte */}
                                <div className="columns">
                                    <div className="field is-horizontal">
                                        <div className="field-label is-normal">
                                            <label className="label">Carte</label>

                                        </div>
                                        <div className="field-body">
                                            <div className="field">
                                                <p className="control is-expanded">
                                                    <input className="input" type="text" placeholder="Nom de la carte" onChange={(e) => setNomCarte(e.target.value)} />
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {/* label et filtre pour la rareté de la carte */}
                                <div className="field is-horizontal" style={{ paddingLeft: "20px" }}>
                                    <div className="field-label is-normal">
                                        <label className="label">Rareté</label>
                                    </div>
                                    <div className="field-body">
                                        <div className="field">
                                            <div className="control" style={{ minWidth: "100px" }}>
                                                <div className="select is-fullwidth">
                                                    <select onChange={(e) => setRarete(e.target.value)}>
                                                        <option></option>
                                                        {/* value de 1-4 pour check comme dans la bd */}
                                                        <option value={1}>Commun</option>
                                                        <option value={2}>Rare</option>
                                                        <option value={3}>Epique</option>
                                                        <option value={4}>Légendaire</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {/* label et filtre pour le mana de la carte */}
                                <div className="field is-horizontal" style={{ paddingLeft: "20px" }}>
                                    <div className="field-label is-normal">
                                        <label className="label">Mana</label>
                                    </div>
                                    <div className="field-body">
                                        <div className="field">
                                            <div className="control" style={{ minWidth: "75px" }}>
                                                <div className="is-fullwidth">
                                                    <input className="input" type="number" min={"0"} max={"10"} onChange={(e) => setMana(e.target.value)} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {/* label et filtre pour l'attaque de la carte */}
                                <div className="field is-horizontal" style={{ paddingLeft: "20px" }}>
                                    <div className="field-label is-normal">
                                        <label className="label">Attaque</label>
                                    </div>
                                    <div className="field-body">
                                        <div className="field">
                                            <div className="control" style={{ minWidth: "75px" }}>
                                                <div className="is-fullwidth">
                                                    <input className="input" type="number" min={"0"} max={"100"} onChange={(e) => setDmg(e.target.value)} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {/* label et filtre pour la vie de la carte */}
                                <div className="field is-horizontal" style={{ paddingLeft: "20px" }}>
                                    <div className="field-label is-normal">
                                        <label className="label">Vie</label>
                                    </div>
                                    <div className="field-body">
                                        <div className="field">
                                            <div className="control" style={{ minWidth: "75px" }}>
                                                <div className="is-fullwidth">
                                                    <input className="input" type="number" min={"1"} max={"100"} onChange={(e) => setVie(e.target.value)} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>)}
                        {cartesFiltres != null && activeTab === "vendre" &&
                            <div className="inventory-cards-grid">
                                {cartesFiltres.map((carte) => (
                                    <Card
                                        key={carte.id_carte}
                                        carte={carte}
                                        onClick={() => {
                                            setOffres([])
                                            setCarteSelectionnee(carte)
                                            getOffresCarte(carte.id_carte)
                                        }}
                                    />
                                ))}
                                {/* si l'on sélection une carte, le modal s'ouvre */}
                                <VentesModal carte={carteSelectionnee} token={token} onClose={() => setCarteSelectionnee(null)} offres={offres} />
                            </div>
                        }
                    </div>

                    {/* Onglet pour voir ses offres actives */}
                    {activeTab === "offres" && sellOffers !== null && (
                        // check si l'utilisateur a des offres de ventes actives
                        sellOffers.length !== 0 ? (
                            <table className="table is-fullwidth is-hoverable is-striped">
                                <thead>
                                    <tr>
                                        <th>Carte</th>
                                        <th>Prix</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sellOffers.map((o) => {
                                        return (
                                            <tr key={o.id_transaction}>
                                                <td>{o.nom_carte}</td>
                                                <td>{o.prix}</td>
                                                <td><button onClick={() => { deleteSellOffer(o.id_transaction) }}><i className="fa-solid fa-trash"></i></button></td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        ) : (
                            <h1 className="title is-4">Aucune offre de vente active de votre part</h1>
                        )
                    )}

                </div>
            </div>
        </main >
    )
}

