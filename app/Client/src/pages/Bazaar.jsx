import { Link } from "react-router-dom";
import HistoriqueBazaar from "../components/HistoriqueBazaar";
import imageAchat from "../assets/bazaar-acheter.svg";
import imageVente from "../assets/bazaar-vendre.svg";
import "../css/Bazaar.css";

// Accueil du Bazaar : les deux actions (acheter / vendre) et l'historique des transactions en dessous
function Bazaar() {
    return (
        <main className="content-left-spacing">
            <div className="container">
                <div className="section">
                    <h1 className="title has-text-centered">Bazaar</h1>
                    <div className="bazaar-actions">
                        <Link to="/bazaar/acheter" className="bazaar-action bazaar-action--acheter" style={{ backgroundImage: `url("${imageAchat}")` }}>
                            <span>Acheter</span>
                        </Link>
                        <Link to="/ventes" className="bazaar-action bazaar-action--vendre" style={{ backgroundImage: `url("${imageVente}")` }}>
                            <span>Vendre</span>
                        </Link>
                    </div>
                    <HistoriqueBazaar />
                </div>
            </div>
        </main>
    )
}

export default Bazaar
