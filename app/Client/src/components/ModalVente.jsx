import { useState } from "react"

import { API_BASE_URL } from "../config"
import Card from "./Card";

export function VentesModal({ carte, token, onClose, onVente, offres }) {
    const [quantite, setQuantite] = useState(1)
    const [enCours, setEnCours] = useState(false)
    const [erreur, setErreur] = useState("")

    let prixVente = offres.length ? offres[0].prix : carte?.valeur

    async function sell(prix) {
        // garde la quantité entre 1 et le nombre d'exemplaires possédés
        const qte = Math.min(Math.max(Math.floor(Number(quantite)) || 1, 1), carte.quantite)
        setEnCours(true)
        setErreur("")
        try {
            for (let i = 0; i < qte; i++) {
                const rep = await fetch(`${API_BASE_URL}/venteBazaar/${carte.id_carte}`, {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ "prix": prix })
                })
                if (!rep.ok) {
                    const data = await rep.json().catch(() => ({}))
                    setErreur(data.error || "Erreur lors de la mise en vente")
                    return
                }
            }
            onClose()
        } catch {
            setErreur("Impossible de joindre le serveur")
        } finally {
            setEnCours(false)
            // même après une erreur, une partie des cartes a pu être mise en vente
            onVente()
        }
    }

    // si pas de carte sélectionnée, retourne rien pour pas crash
    if (!carte) return

    return (
        <div className="modal is-active" role="dialog" aria-modal="true" aria-labelledby="card-modal-title">
            <div className="modal-background" onClick={onClose} />
            <div className="modal-card">
                <div className="columns is-vcentered">
                    <div className="column is-narrow">
                        <figure className="image" style={{ width: "200px" }}>
                            <Card carte={carte} />
                        </figure>
                    </div>
                    <div className="column">
                        <h2 className="title is-3">{carte.nom_carte}</h2>
                        <div className="columns is-mobile is-multiline is-vcentered">
                            {offres.map((o) =>
                                <div className="column is-12" key={o.id_transaction}>
                                    <span className="is-size-6">{o.prix}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                {erreur && <p className="notification is-danger">{erreur}</p>}
                <footer className="modal-card-foot">
                    {/* options de ventes (1$ moins cher que l'offre la moins chère ou au même prix) */}
                    <button type="button" className="button" disabled={enCours || prixVente <= 1} onClick={() => sell(prixVente - 1)} style={{ marginLeft: '0.5em' }}>1$ moins cher</button>
                    <button type="button" className="button" disabled={enCours} onClick={() => sell(prixVente)} style={{ marginLeft: '0.5em' }}>Même prix</button>
                    <button type="button" className="button" onClick={onClose} style={{ marginLeft: '0.5em' }}>Fermer</button>
                    <div className="field is-horizontal" style={{ paddingLeft: "20px" }}>
                        <div className="field-label is-normal">
                            <label className="label">Quantité</label>
                        </div>
                        <div className="field-body">
                            <div className="field">
                                <div className="control" style={{ minWidth: "75px" }}>
                                    <div className="is-fullwidth">
                                        <input className="input" type="number" min={1} max={carte.quantite} value={quantite} onChange={(e) => setQuantite(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    )
}