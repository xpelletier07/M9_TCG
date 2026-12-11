import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../components/Card";
import { CardModal } from "../components/Modals";
import FiltresCartes from "../components/FiltresCartes";
import useFiltresCartes from "../hooks/useFiltresCartes";
import "../css/Bazaar.css";
import { io } from "socket.io-client";

import { API_BASE_URL } from "../config"

function AchatBazaar() {
    const serveur = API_BASE_URL
    const [allCartes, setAllCartes] = useState(null)
    const [carteSelectionnee, setCarteSelectionnee] = useState(null)
    const [offres, setOffres] = useState([])
    const [quantiteMoinsChers, setQuantiteMoinsChers] = useState(1)
    const [messageAchat, setMessageAchat] = useState(null)
    const [achatEnCours, setAchatEnCours] = useState(false)
    const token = localStorage.getItem("token")
    const { cartesFiltres, proprietes } = useFiltresCartes(allCartes)

    // récupère toutes les cartes du jeu (avec le prix le plus bas) et toutes les offres de vente
    const getCartes = useCallback(async () => {
        const headers = { Authorization: `Bearer ${token}` }
        const [repCartes, repOffres] = await Promise.all([
            fetch(`${serveur}/bazaar/cartes`, { headers }),
            fetch(`${serveur}/bazaar/offres`, { headers })
        ])
        if (repCartes.ok) setAllCartes(await repCartes.json())
        if (repOffres.ok) setOffres(await repOffres.json())
    }, [serveur, token])

    // useEffect pour récuperer les cartes du bazaar au chargement de la page
    useEffect(() => {
        async function chargerCartes() {
            await getCartes()
        }
        chargerCartes()
    }, [getCartes])

    // temps réel : quand quelqu'un achète, met en vente ou retire une offre, on recharge les cartes et les offres
    useEffect(() => {
        const socket = io(serveur)
        socket.on("bazaar:updated", getCartes)
        return () => {
            socket.off("bazaar:updated", getCartes)
            socket.disconnect()
        }
    }, [serveur, getCartes])

    // clic sur une carte : affiche toutes les offres des vendeurs pour cette carte
    function ouvrirCarte(carte) {
        setCarteSelectionnee(carte)
        setMessageAchat(null)
    }

    function fermerAchat() {
        setCarteSelectionnee(null)
        setMessageAchat(null)
    }

    // offres de la carte sélectionnée, triées du moins cher au plus cher (à prix égal : la plus ancienne d'abord)
    const offresCarte = carteSelectionnee
        ? offres
            .filter((o) => o.id_carte === carteSelectionnee.id_carte)
            .sort((a, b) => a.prix_unitaire - b.prix_unitaire || new Date(a.cree_le) - new Date(b.cree_le))
        : []

    // coût des N exemplaires les moins chers, N entre 1 et 5 (les offres sont déjà triées par prix croissant)
    const totalEnVente = offresCarte.reduce((somme, o) => somme + o.quantite, 0)
    const maxMoinsChers = Math.min(5, totalEnVente)
    const nbMoinsChers = Math.min(maxMoinsChers, Math.max(1, quantiteMoinsChers))
    let coutMoinsChers = 0
    let restantCout = nbMoinsChers
    for (const o of offresCarte) {
        const prise = Math.min(restantCout, o.quantite)
        coutMoinsChers += prise * o.prix_unitaire
        restantCout -= prise
    }
    coutMoinsChers = Math.round(coutMoinsChers * 100) / 100

    // achète les N exemplaires les moins chers de la carte, peu importe le vendeur
    async function acheterMoinsChers() {
        setAchatEnCours(true)
        setMessageAchat(null)
        try {
            const reponse = await fetch(`${serveur}/bazaar/acheter-moins-chers`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ id_carte: carteSelectionnee.id_carte, quantite: nbMoinsChers })
            })
            const data = await reponse.json()
            if (reponse.ok) {
                setMessageAchat({ type: "success", texte: `Achat réussi : ${data.quantite} × ${carteSelectionnee.nom_carte} pour ${data.total} crédits.` })
                await getCartes()
            } else {
                setMessageAchat({ type: "danger", texte: data.error || data.errors?.[0]?.msg || "Erreur lors de l'achat" })
            }
        } catch {
            setMessageAchat({ type: "danger", texte: "Erreur de connexion au serveur" })
        } finally {
            setAchatEnCours(false)
        }
    }

    // achète un exemplaire d'une offre précise, au prix fixé par le vendeur
    async function acheter(offre) {
        setAchatEnCours(true)
        setMessageAchat(null)
        try {
            const reponse = await fetch(`${serveur}/bazaar/acheter`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ id_offre: offre.id_offre, quantite: 1 })
            })
            const data = await reponse.json()
            if (reponse.ok) {
                setMessageAchat({ type: "success", texte: `Achat réussi : ${offre.nom_carte} à ${offre.vendeur} pour ${data.total} crédits.` })
                await getCartes()
            } else {
                setMessageAchat({ type: "danger", texte: data.error || data.errors?.[0]?.msg || "Erreur lors de l'achat" })
            }
        } catch {
            setMessageAchat({ type: "danger", texte: "Erreur de connexion au serveur" })
        } finally {
            setAchatEnCours(false)
        }
    }

    return (
        <main className="content-left-spacing">
            <div className="container">
                <div className="section">
                    <Link to="/bazaar" className="button mb-4">← Retour au Bazaar</Link>
                    <div className="columns">
                        <div className="column has-text-centered">
                            <h1 className="title">Bazaar - Acheter des cartes</h1>
                        </div>
                    </div>
                    {/* Boîte des filtres */}
                    <FiltresCartes sousTitre="BAZAAR" {...proprietes} />

                    {/* Affichage de toutes les cartes du jeu */}
                    {cartesFiltres != null &&
                        <div className="inventory-cards-grid">
                            {cartesFiltres.map((carte) => (
                                <div key={carte.id_carte}>
                                    <div className={`bazaar-carte ${carte.quantite_en_vente > 0 ? "" : "bazaar-carte--indisponible"}`}>
                                        <Card carte={carte} onClick={carte.quantite_en_vente > 0 ? () => ouvrirCarte(carte) : undefined} />
                                        {!(carte.quantite_en_vente > 0) && (
                                            <div className="bazaar-carte__indisponible">
                                                <i className="fa-solid fa-lock" aria-hidden="true" />
                                                <span>Aucune offre</span>
                                            </div>
                                        )}
                                    </div>
                                    {carte.quantite_en_vente > 0 && (
                                        <p className="has-text-centered bazaar-disponibilite bazaar-disponibilite--oui">
                                            <strong>À partir de {carte.prix_min} crédits</strong>
                                        </p>
                                    )}
                                    {carte.quantite_en_vente > 0 &&
                                        <p className="has-text-centered is-size-7">
                                            {carte.quantite_en_vente} en vente · {carte.nb_vendeurs} offre(s)
                                        </p>
                                    }
                                </div>
                            ))}
                        </div>
                    }
                    {cartesFiltres != null && cartesFiltres.length === 0 &&
                        <p className="has-text-centered">Aucune carte ne correspond aux filtres.</p>
                    }

                    {/* Fenêtre : offres de tous les vendeurs pour la carte cliquée */}
                    {/* Même modal que la page Collection, avec la section d'achat en dessous des infos */}
                    <CardModal carte={carteSelectionnee} isNew={false} isAdmin={false} token={token} onClose={fermerAchat}>
                        <div className="bazaar-achat">
                            <h3 className="card-detail-label">Offres des vendeurs</h3>
                            {offresCarte.length === 0 &&
                                <p className="bazaar-achat__vide">Personne ne vend cette carte pour le moment.</p>
                            }
                            {offresCarte.length > 0 &&
                                <div className="bazaar-achat__rapide">
                                    <div className="select is-small">
                                        <select className="card-detail-select" value={nbMoinsChers} onChange={(e) => setQuantiteMoinsChers(Number(e.target.value))}>
                                            {Array.from({ length: maxMoinsChers }, (_, i) => i + 1).map((n) => (
                                                <option key={n} value={n}>{n}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button type="button" className="card-detail-btn card-detail-btn--save" disabled={achatEnCours} onClick={acheterMoinsChers}>
                                        {nbMoinsChers > 1 ? `Acheter les ${nbMoinsChers} moins chères` : "Acheter la moins chère"} ({coutMoinsChers} crédits)
                                    </button>
                                </div>
                            }
                            {offresCarte.length > 0 &&
                                <div className="bazaar-achat__table-wrap">
                                    <table className="bazaar-achat__table">
                                        <thead>
                                            <tr>
                                                <th>Vendeur</th>
                                                <th>Prix</th>
                                                <th></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {offresCarte.map((offre) => (
                                                <tr key={offre.id_offre}>
                                                    <td>{offre.vendeur}</td>
                                                    <td>{offre.prix_unitaire}</td>
                                                    <td>
                                                        <button type="button" className="card-detail-btn card-detail-btn--edit bazaar-achat__btn" disabled={achatEnCours} onClick={() => acheter(offre)}>
                                                            Acheter
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            }
                            {messageAchat &&
                                <div className={`notification is-${messageAchat.type} is-light mt-3`} style={{ padding: "0.65rem 1rem" }}>{messageAchat.texte}</div>
                            }
                        </div>
                    </CardModal>
                </div>
            </div>
        </main>
    )
}

export default AchatBazaar
