import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config"

// Boîte des logs : les transactions complétées du joueur connecté (ventes en vert, achats en rouge)
export default function HistoriqueBazaar() {
    const [historique, setHistorique] = useState(null)
    const [erreur, setErreur] = useState(null)
    const token = localStorage.getItem("token")

    useEffect(() => {
        async function chargerHistorique() {
            try {
                const reponse = await fetch(`${API_BASE_URL}/bazaar/historique`, { headers: { Authorization: `Bearer ${token}` } })
                if (reponse.ok) {
                    setHistorique(await reponse.json())
                } else {
                    setErreur("Impossible de charger l'historique")
                }
            } catch {
                setErreur("Erreur de connexion au serveur")
            }
        }
        chargerHistorique()
    }, [token])

    const compter = (type) => (historique ?? []).filter((t) => t.type === type).reduce((somme, t) => somme + t.quantite, 0)

    return (
        <section className="box bazaar-log">
            <h2 className="subtitle">Historique des transactions</h2>
            {erreur &&
                <div className="notification is-danger">{erreur}</div>
            }
            {!erreur && historique === null &&
                <p>Chargement de l'historique...</p>
            }
            {historique !== null &&
                <div className="tags are-medium mb-4">
                    <span className="tag is-success is-light">Cartes vendues : {compter("vente")}</span>
                    <span className="tag is-danger is-light">Cartes achetées : {compter("achat")}</span>
                </div>
            }
            {historique !== null && historique.length === 0 &&
                <p>Aucune transaction pour le moment.</p>
            }
            {historique !== null && historique.length > 0 &&
                <div className="bazaar-log__liste">
                    <table className="table is-fullwidth">
                        <thead>
                            <tr>
                                <th>Action</th>
                                <th>Carte</th>
                                <th>Quantité</th>
                                <th>Montant</th>
                                <th>Avec</th>
                                <th>Mise en vente</th>
                                <th>Date d'achat</th>
                            </tr>
                        </thead>
                        <tbody>
                            {historique.map((t) => (
                                <tr key={t.id_transaction} className={t.type === "vente" ? "bazaar-historique-vente" : "bazaar-historique-achat"}>
                                    <td>{t.type === "vente" ? "Vendue" : "Achetée"}</td>
                                    <td>{t.nom_carte}</td>
                                    <td>{t.quantite}</td>
                                    <td>{t.type === "vente" ? "+" : "−"}{t.prix * t.quantite} crédits</td>
                                    <td>{t.type === "vente" ? t.acheteur : t.vendeur}</td>
                                    <td>{t.date_mise_en_vente}</td>
                                    <td>{t.date_transaction}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            }
        </section>
    )
}
