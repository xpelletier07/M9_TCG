import { useEffect, useState } from "react";
import { CardModal } from "../components/Modals";
import Card from "../components/Card";
import FiltresCartes from "../components/FiltresCartes";
import useFiltresCartes from "../hooks/useFiltresCartes";

import { API_BASE_URL } from "../config"

const nouvelleCarte = {
    nom_carte: "",
    image: "",
    description: "",
    rarete: 1,
    valeur: 0,
    mana: 0,
    health: 0,
    damage: 0,
};

function Collection() {
    const serveur = API_BASE_URL
    const [cartes, setAllCartes] = useState(null)
    const [carteSelectionnee, setCarteSelectionnee] = useState(null)
    const [ajoutCarteOuvert, setAjoutCarteOuvert] = useState(false)
    // variable pour vérifier si l'utilisateur connecté est administrateur, utilisé seulement pour l'affichage, check aussi coté serveur
    const [isAdmin, setIsAdmin] = useState(false)
    // récupérer le token du local storage
    const token = localStorage.getItem("token")
    const { cartesFiltres, proprietes } = useFiltresCartes(cartes)

    // useEffect pour récuperer les cartes au chargement de la page
    useEffect(() => {
        async function getCartes() {
            const reponse = await fetch(`${serveur}/collection/all`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (reponse.ok) {
                const data = await reponse.json()
                setAllCartes(data)
            }
        }
        getCartes().then(() => { console.log("cartes récupérés de l'API") })
    }, [token])

    // useEffect pour checker si l'utilisateur est un admin pour l'affichage dans les modals
    useEffect(() => {
        async function getMe() {
            const reponse = await fetch(`${serveur}/auth/whoAmI`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (!reponse.ok) {
                setIsAdmin(false)
                return
            }
            const user = await reponse.json()
            if (user.statut === "admin") setIsAdmin(true)
        }
        getMe()
    }, [token])

    return (
        <main className="content-left-spacing">
            <div className="container">
                <div className="collection-page-section">
                    <div className="columns">
                        <div className="column has-text-centered">
                            <h1 className="title">Collection</h1>
                        </div>
                    </div>
                    {/* Boîte des filtres */}
                    <FiltresCartes sousTitre="COLLECTION" {...proprietes} />

                    {/* boutton pour ajouter une carte dans la collection 
                        s'affiche seulement lorsque l'utilisateur connecté est admin*/}
                    {isAdmin &&
                        <div className="field">
                            <div className="control">
                                <button type="button" className="button is-success" style={{ marginRight: "1em" }}
                                    onClick={() => setAjoutCarteOuvert(true)}>
                                    Ajouter une carte
                                </button>
                            </div>
                        </div>
                    }
                    {ajoutCarteOuvert && (
                        <CardModal
                            carte={nouvelleCarte}
                            isNew={true}
                            isAdmin={isAdmin}
                            token={token}
                            onClose={() => setAjoutCarteOuvert(false)}
                            onUpdated={(carteAjoutee) => {
                                setAllCartes((cartesActuelles) => [carteAjoutee, ...cartesActuelles]);
                                setAjoutCarteOuvert(false);
                            }}
                        />
                    )}
                    {cartesFiltres != null && cartesFiltres.length === 0 &&
                        <p className="has-text-centered">Aucune carte ne correspond aux filtres.</p>
                    }
                    {cartesFiltres != null &&
                        <div className="inventory-cards-grid">
                            {cartesFiltres.map((carte) => (
                                <Card
                                    key={carte.id_carte}
                                    carte={carte}
                                    className="inventory-card--collection"
                                    onClick={() => setCarteSelectionnee(carte)}
                                />
                            ))}
                            {/* s'affiche seulement si isAdmin == true, si on modifie ou delete la carte dans le modal
                                re-fait l'affichage */}
                            <CardModal carte={carteSelectionnee} isNew={false} isAdmin={isAdmin} token={token}
                                onClose={() => setCarteSelectionnee(null)} onUpdated={(carteModifiee) => {
                                    setAllCartes((cartesActuelles) =>
                                        cartesActuelles.map((carte) => carte.id_carte === carteModifiee.id_carte
                                            ? carteModifiee
                                            : carte
                                        )
                                    )
                                    setCarteSelectionnee(carteModifiee);
                                }}
                                onDeleted={(idCarte) => {
                                    setAllCartes((cartesActuelles) =>
                                        cartesActuelles.filter(
                                            (carte) => carte.id_carte !== idCarte
                                        )
                                    );
                                    setCarteSelectionnee(null);
                                }}
                            />
                        </div>
                    }
                </div>
            </div>
        </main>
    )
}

export default Collection
