import { useEffect, useState } from "react"

import { API_BASE_URL } from "../config"
import { budgetCapacites, coutCapacites, extraireCapacites, libelleCapacite, lireCapacites } from "../capacites.js"
import { CapacitesEditor } from "./CapacitesEditor.jsx"
import "../css/InventoryCards.css"

const raretes = {
    1: "Commun",
    2: "Rare",
    3: "Épique",
    4: "Légendaire",
}

const rareteColors = {
    1: { accent: '#b8c0cc', rgb: '184, 192, 204' },
    2: { accent: '#70b9ff', rgb: '112, 185, 255' },
    3: { accent: '#c59aff', rgb: '197, 154, 255' },
    4: { accent: '#ffd176', rgb: '255, 209, 118' },
}

export function VentesModal({ carte, token, onClose, onVente, offres }) {
    const [erreur, setErreur] = useState("");
    const [quantite, setQuantite] = useState(1)
    const [enCours, setEnCours] = useState(false)
    const [disableCustom, setDisableCustom] = useState(true)
    const [labelCustom, setLabelCustom] = useState("Prix Custom")
    const [prixCustom, setPrixCustom] = useState(0)

    if (!carte) return null
    let prixVente = offres.length ? offres[0].prix : carte?.valeur
    const color = rareteColors[carte.rarete]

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

    // fonction pour gérer les événements des prix customs
    function customPrice() {
        // si on vient de load in, affiche le input pour le prix custom & change le label
        if (disableCustom) {
            setDisableCustom(false)
            setLabelCustom("Vendre à ce prix")
        }
        // si on a déjà changé, on accepte la vente a ce prix
        else {
            sell(prixCustom)
        }
    }

    // mode lecture et édition : panneau à deux colonnes (visuel à gauche, stats et actions à droite)
    return (
        <div className="modal is-active card-detail-modal" role="dialog" aria-modal="true" aria-labelledby="card-modal-title">
            <div className="modal-background" onClick={onClose} />
            <div
                className="card-detail-panel card-detail-panel--vente"
                style={{ '--card-accent': color.accent, '--card-accent-rgb': color.rgb }}
            >
                {/* Bouton fermer */}
                <button type="button" className="card-detail-close" aria-label="Fermer" onClick={onClose}>✕</button>

                {/* Partie gauche : visuel de la carte */}
                <div className="card-detail-visual">
                    <div className={`card-detail-preview inventory-card--rarity-${carte.rarete}`}>
                        <div className="card-detail-preview__eyebrow">
                            <span className="inventory-card__rank">
                                {raretes[carte.rarete] ?? 'Carte'}
                            </span>
                            {carte.id_carte && (
                                <span className="inventory-card__serial">
                                    ID {String(carte.id_carte).padStart(3, '0')}
                                </span>
                            )}
                        </div>
                        <div className="card-detail-preview__image-frame">
                            {carte.image !== null && (
                                <img
                                    src={carte.image}
                                    alt={`Image de la carte ${carte.nom_carte}`}
                                    className="inventory-card__image"
                                />
                            )}
                        </div>
                        <div className="card-detail-preview__footer">
                            <h2 className="inventory-card__name">{carte.nom_carte}</h2>
                            {carte.description && (
                                <p className="inventory-card__description">
                                    {carte.description}
                                </p>
                            )}
                            <div className="inventory-card__stats">
                                <span className="inventory-card__stat inventory-card__stat--mana" title="Mana">
                                    <span>Mana</span><strong>{carte.mana}</strong>
                                </span>
                                <span className="inventory-card__stat inventory-card__stat--health" title="Vie">
                                    <span>Vie</span><strong>{carte.health}</strong>
                                </span>
                                <span className="inventory-card__stat inventory-card__stat--damage" title="Dégâts">
                                    <span>ATQ</span><strong>{carte.damage}</strong>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                {/* Partie droite : infos / formulaire */}
                <div className="card-detail-info">
                    <div className="card-detail-info__header">
                        <h1 id="card-modal-title" className="card-detail-title">Offres pour: {carte.nom_carte}</h1>
                    </div>
                    <div className="card-detail-stats-grid">
                        {(offres.length > 0) ? (
                            offres.map((offre) => (
                                <div className="card-detail-stat-row" key={offre.id_transaction}>
                                    <span className="card-detail-stat-label">Vendeur: {offre.nom_utilisateur}</span>
                                    <span className="card-detail-stat-value">{offre.prix}$</span>
                                </div>
                            ))
                        ) : (
                            <div className="card-detail-stat-row">
                                <span className="card-detail-stat-label">Aucune offre disponnible pour cette carte</span>
                            </div>
                        )}
                    </div>

                    {/* Erreur */}
                    {erreur && (
                        <div className="notification is-danger is-light mt-3" style={{ padding: '0.65rem 1rem' }}>
                            {erreur}
                        </div>
                    )}
                </div>

                {/* Actions sous les deux colonnes */}
                <div className="card-detail-actions">
                    <button type="button" disabled={enCours || prixVente <= 1} className="card-detail-btn card-detail-btn--cancel" onClick={() => { sell(prixVente - 1) }}>1$ moins cher</button>
                    <button type="button" disabled={enCours} className="card-detail-btn card-detail-btn--edit" onClick={() => { sell(prixVente) }}>Même Prix</button>
                    <button type="button" disabled={enCours} className="card-detail-btn card-detail-btn--save" onClick={() => { customPrice() }}>{labelCustom}</button>
                    <label className="card-detail-input-group">
                        <span className="card-detail-label">Quantité</span>
                        <input className="input is-small card-detail-input" type="number" name="quantité" min="1" max={carte.quantite} value={quantite} onChange={(e) => setQuantite(e.target.value)} />
                    </label>
                    {!disableCustom && (
                        <label className="card-detail-input-group">
                            <span className="card-detail-label">Prix</span>
                            <input className="input is-small card-detail-input" type="number" name="prixCustom" min="1" max="10000" value={prixCustom} onChange={(e) => setPrixCustom(e.target.value)} />
                        </label>
                    )}
                    <button type="button" className="card-detail-btn card-detail-btn--close" onClick={onClose}>Fermer</button>
                </div>
            </div>
        </div>
    )
}