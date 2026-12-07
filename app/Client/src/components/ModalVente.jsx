import { useEffect, useState } from "react"

import { API_BASE_URL } from "../config"
import Card from "./Card";

export function VentesModal({ carte, token, onClose, offres }) {
    const [quantite, setQuantite] = useState(1)

    let prixVente = offres.length ? offres[0].prix : carte?.valeur

    useEffect(() => {
        // si pas de carte sélectionnée, retourne rien
        if (!carte) return;
        console.log(carte)
    }, [carte]);


    async function sell(prix, qte) {
        for (let i = 0; i < qte; i++) {
            const rep = await fetch(`${API_BASE_URL}/venteBazaar/${carte.id_carte}`, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ "prix": prix })
            })
            // si jamais un problème, affiche dans la console
            if (!rep.ok) {
                console.log("Erreur lors de la mise en vente")
                return
            }
            onClose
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
                <footer className="modal-card-foot">
                    {/* options de ventes (1$ moins cher que l'offre la moins chère ou au même prix) */}
                    <button type="button" className="button" onClick={() => sell(prixVente - 1, quantite)} style={{ marginLeft: '0.5em' }}>1$ moins cher</button>
                    <button type="button" className="button" onClick={() => sell(prixVente, quantite)} style={{ marginLeft: '0.5em' }}>Même prix</button>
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