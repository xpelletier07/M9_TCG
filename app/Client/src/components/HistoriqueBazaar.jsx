import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config"
import BoiteFiltres from "./BoiteFiltres";
import { correspondCarte } from "../recherche.js";
import { io } from "socket.io-client";

// Champ date avec notre propre icône : tout le champ ouvre le calendrier, le × efface la date
function ChampDate({ id, label, min, max, valeur, setValeur }) {
    const ouvrirCalendrier = (e) => {
        try { e.currentTarget.showPicker?.() } catch { /* navigateur sans showPicker : rien à faire */ }
    }

    return (
        <div>
            <label className="label" htmlFor={id}>{label}</label>
            <div className="filtres-cartes__date">
                <i className="fa-solid fa-calendar-days filtres-cartes__date-icone" aria-hidden="true"></i>
                <input id={id} className="input" type="date" min={min || undefined} max={max || undefined}
                    value={valeur} onChange={(e) => setValeur(e.target.value)} onClick={ouvrirCalendrier} />
                {valeur !== "" &&
                    <button type="button" className="filtres-cartes__date-effacer" aria-label={`Effacer la date (${label})`} onClick={() => setValeur("")}>
                        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                    </button>
                }
            </div>
        </div>
    )
}

// Boîte des logs : les transactions complétées du joueur connecté (ventes en vert, achats en rouge)
export default function HistoriqueBazaar() {
    const [historique, setHistorique] = useState(null)
    const [erreur, setErreur] = useState(null)
    const token = localStorage.getItem("token")

    // filtres de l'historique
    const [voirAchats, setVoirAchats] = useState(true)
    const [voirVentes, setVoirVentes] = useState(true)
    const [utilisateur, setUtilisateur] = useState("")
    const [carte, setCarte] = useState("")
    const [dateDebut, setDateDebut] = useState("")
    const [dateFin, setDateFin] = useState("")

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

        // temps réel : une vente ou un achat vient d'avoir lieu, on recharge l'historique
        const socket = io(API_BASE_URL)
        socket.on("bazaar:updated", chargerHistorique)
        return () => {
            socket.off("bazaar:updated", chargerHistorique)
            socket.disconnect()
        }
    }, [token])

    // les dates arrivent en "YYYY-MM-DD" : la comparaison de texte suffit
    const transactionsFiltrees = (historique ?? []).filter((t) =>
        (t.type === "achat" ? voirAchats : voirVentes)
        // l'autre joueur de la transaction : l'acheteur si j'ai vendu, le vendeur si j'ai acheté
        && (t.type === "vente" ? t.acheteur : t.vendeur).toLowerCase().includes(utilisateur.trim().toLowerCase())
        && correspondCarte(t.nom_carte, t.id_carte, carte)
        && (dateDebut === "" || t.date_transaction >= dateDebut)
        && (dateFin === "" || t.date_transaction <= dateFin)
    )

    const nbActifs = [!voirAchats || !voirVentes, utilisateur !== "", carte !== "", dateDebut !== "", dateFin !== ""].filter(Boolean).length

    const compter = (type) => transactionsFiltrees.filter((t) => t.type === type).reduce((somme, t) => somme + t.quantite, 0)

    return (
        <section className="box bazaar-log">
            <div className="bazaar-log__entete">
                <div className="bazaar-log__titres">
                    <span className="bazaar-log__kicker">VOS ÉCHANGES</span>
                    <h2 className="bazaar-log__titre">Historique des transactions</h2>
                </div>
                <BoiteFiltres sousTitre="HISTORIQUE" nbActifs={nbActifs}>
                    <div className="field">
                        <span className="label">Transactions</span>
                        <div className="filtres-cartes__cases">
                            <label className="checkbox">
                                <input type="checkbox" checked={voirAchats} onChange={(e) => setVoirAchats(e.target.checked)} /> Achetées
                            </label>
                            <label className="checkbox">
                                <input type="checkbox" checked={voirVentes} onChange={(e) => setVoirVentes(e.target.checked)} /> Vendues
                            </label>
                        </div>
                    </div>
                    <div className="field">
                        <label className="label" htmlFor="filtre-historique-utilisateur">Acheteur / vendeur</label>
                        <div className="control">
                            <input id="filtre-historique-utilisateur" className="input" type="text" placeholder="Nom du joueur" value={utilisateur} onChange={(e) => setUtilisateur(e.target.value)} />
                        </div>
                    </div>
                    <div className="field">
                        <label className="label" htmlFor="filtre-historique-carte">Carte</label>
                        <div className="control">
                            <input id="filtre-historique-carte" className="input" type="text" placeholder="Nom ou ID de la carte" value={carte} onChange={(e) => setCarte(e.target.value)} />
                        </div>
                    </div>
                    <div className="filtres-cartes__stats filtres-cartes__stats--dates">
                        <ChampDate id="filtre-historique-debut" label="Du" max={dateFin} valeur={dateDebut} setValeur={setDateDebut} />
                        <ChampDate id="filtre-historique-fin" label="Au" min={dateDebut} valeur={dateFin} setValeur={setDateFin} />
                    </div>
                </BoiteFiltres>
            </div>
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
            {historique !== null && historique.length > 0 && transactionsFiltrees.length === 0 &&
                <p>Aucune transaction ne correspond aux filtres.</p>
            }
            {transactionsFiltrees.length > 0 &&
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
                            {transactionsFiltrees.map((t) => (
                                <tr key={t.id_transaction} className={t.type === "vente" ? "bazaar-historique-vente" : "bazaar-historique-achat"}>
                                    <td>{t.type === "vente" ? "Vendue" : "Achetée"}</td>
                                    <td>
                                        {t.nom_carte}{" "}
                                        <span className="bazaar-historique__id">#{String(t.id_carte).padStart(3, "0")}</span>
                                    </td>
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
