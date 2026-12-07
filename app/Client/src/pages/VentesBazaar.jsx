import { Link } from "react-router-dom";

// Page temporaire : la vente de cartes est développée sur la branche #46-Ventes-Bazaar
export default function VentesBazaar() {
    return (
        <main className="content-left-spacing">
            <div className="container">
                <div className="section">
                    <Link to="/bazaar" className="button mb-4">← Retour au Bazaar</Link>
                    <h1 className="title has-text-centered">Bazaar - Vendre des cartes</h1>
                    <p className="has-text-centered">La vente de cartes est en développement et sera disponible dans une prochaine version.</p>
                </div>
            </div>
        </main>
    )
}
