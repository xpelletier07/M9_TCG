import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Card from "../components/Card";
import "../css/Bazaar.css";
import { io } from "socket.io-client";
import { API_BASE_URL } from "../config"
import { VentesModal } from "../components/ModalVente";
import FiltresCartes from "../components/FiltresCartes";
import useFiltresCartes from "../hooks/useFiltresCartes";

export default function VentesBazaar() {
    const { user } = useAuth()
    const [inventaire, setInventaire] = useState([])
    const { cartesFiltres, proprietes } = useFiltresCartes(inventaire)
    const [carteSelectionnee, setCarteSelectionnee] = useState(null)
    const [offres, setOffres] = useState([])
    const [activeTab, setActiveTab] = useState("vendre")
    const [sellOffers, setSellOffers] = useState([])
    const token = localStorage.getItem("token")

    // changer la version relance le chargement de l'inventaire et des offres de ventes
    const [version, setVersion] = useState(0)
    const rafraichir = useCallback(() => setVersion((v) => v + 1), [])

    // fonction pour retirer une offre de vente (utilisé dans le tab "offres")
    async function deleteSellOffer(idOffre) {
        await fetch(`${API_BASE_URL}/venteBazaar/${idOffre}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
        })
        // refresh même en cas d'échec : l'offre a peut-être été vendue entre-temps
        rafraichir()
    }

    // fetch les cartes de l'inventaire & les offres de ventes du joueur
    useEffect(() => {
        // ignore les réponses d'un chargement remplacé par un plus récent
        let annule = false
        const headers = { Authorization: `Bearer ${token}` }

        async function getSaleOffers() {
            const rep = await fetch(`${API_BASE_URL}/venteBazaar/me`, { headers })
            if (rep.ok) {
                const data = await rep.json()
                if (!annule) setSellOffers(data)
            }
        }

        async function getInventaire() {
            const rep = await fetch(`${API_BASE_URL}/inventaire/${user.id}`, { headers })
            if (rep.ok) {
                const data = await rep.json()
                const entrees = data.cartes || []
                const cartes = await Promise.all(
                    entrees.map(async (entree) => {
                        const reponseCarte = await fetch(`${API_BASE_URL}/api/card/${entree.id_carte}`, { headers })
                        if (!reponseCarte.ok) return null
                        const carte = await reponseCarte.json()
                        return { ...carte, quantite: entree.quantite }
                    })
                )
                if (!annule) setInventaire(cartes.filter((carte) => carte !== null))
            }
        }

        getSaleOffers()
        getInventaire()
        return () => { annule = true }
    }, [token, user.id, version])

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

        function handleBazaarUpdate({ id_carte }) {
            // une de nos offres a pu être créée, retirée ou achetée
            rafraichir()
            // Recharge les prix seulement si l'événement concerne la carte ouverte.
            if (Number(id_carte) === Number(idCarteSelectionnee)) {
                getOffresCarte(id_carte)
            }
        }

        socket.on("bazaar:updated", handleBazaarUpdate)
        return () => {
            socket.off("bazaar:updated", handleBazaarUpdate)
            socket.disconnect()
        }
    }, [carteSelectionnee?.id_carte, getOffresCarte, rafraichir])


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
                                    <a onClick={() => { setActiveTab("offres"); rafraichir() }}>Mes offres de vente</a>
                                </li>
                            </ul>
                        </div>
                        {/* Boîte des filtres, seulement dans l'onglet pour vendre ses cartes */}
                        {activeTab === "vendre" && <FiltresCartes sousTitre="VENTES" {...proprietes} />}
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
                                <VentesModal key={carteSelectionnee?.id_carte} carte={carteSelectionnee} token={token} onClose={() => setCarteSelectionnee(null)} onVente={rafraichir} offres={offres} />
                            </div>
                        }
                    </div>

                    {activeTab === "vendre" && inventaire.length > 0 && cartesFiltres.length === 0 &&
                        <p className="has-text-centered">Aucune carte ne correspond aux filtres.</p>
                    }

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

