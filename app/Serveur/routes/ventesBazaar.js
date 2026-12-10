import { pool } from "./../db/pool.js"
import express from "express"
import { checkAuth } from './../middlewares/checkAuth.js'
import { broadcastBazaarUpdate } from './../services/bazaarRealTimeService.js'

const router = express.Router()

// Les ids et les prix sont des colonnes int dans la base de données
function estEntierPositif(valeur) {
    return Number.isInteger(valeur) && valeur > 0 && valeur <= 2147483647
}

// GET obtenir ses offres de ventes actives
router.get('/me', checkAuth, async (req, res) => {
    try {
        const idUser = req.user.id
        const result = await pool.query(`
            SELECT v.id_transaction, v.prix, c.nom_carte FROM ventes v INNER JOIN carte c ON c.id_carte = v.id_carte
            WHERE v.id_vendeur = $1 AND v.id_acheteur IS NULL
            ORDER BY v.date_mise_en_vente DESC`, [idUser])
        // toujours un tableau (vide si aucune offre) pour que le client puisse faire .map
        return res.status(200).json(result.rows)
    }
    catch (error) {
        console.error("Erreur dans GET /venteBazaar/me", error)
        res.status(500).json({ error: "Erreur serveur" })
    }
})

// GET obtenir les 5 prix les plus bas pour une carte donnée en params
router.get('/:id', checkAuth, async (req, res) => {
    try {
        const id = Number(req.params.id)
        if (!estEntierPositif(id)) {
            return res.status(400).json({ error: "Identifiant de carte invalide" })
        }
        // prends aussi si == null puisque lorsqu'une offre est completée on mets l'id de l'acheteur
        // le filtre du prix a priorité mais si 2 offres au même prix, filtre ensuite la plus vielle en premier
        const result = await pool.query(`
            SELECT v.prix, v.id_transaction, u.nom_utilisateur FROM ventes v
            INNER JOIN utilisateurs u on u.id = v.id_vendeur
            WHERE v.id_carte = $1 AND v.id_acheteur IS NULL
            ORDER BY v.prix, v.date_mise_en_vente LIMIT 5`, [id])
        // si aucunes offres de ventes ouvertes pour la carte demandée
        if (result.rowCount === 0) {
            return res.status(200).json({})
        }
        else {
            return res.status(200).json(result.rows)
        }
    }
    catch (error) {
        console.error("Erreur dans GET /venteBazaar/:id", error)
        res.status(500).json({ error: "Erreur serveur" })
    }
})

// POST nouvelle offre de vente sur le Bazaar
router.post('/:id', checkAuth, async (req, res) => {
    let client
    let transactionActive = false
    try {
        const idCarte = Number(req.params.id)
        const idUser = Number(req.user.id)
        const prix = Number(req.body.prix)
        if (!estEntierPositif(idCarte)) {
            return res.status(400).json({ error: "Identifiant de carte invalide" })
        }
        if (!estEntierPositif(prix)) {
            return res.status(400).json({ error: "Veuillez donner un prix positif pour l'offre de vente." })
        }

        client = await pool.connect()
        await client.query("BEGIN")
        transactionActive = true

        // Décrémente l'inventaire tant qu'il reste au moins un exemplaire après la vente.
        let reponse = await client.query(`
            UPDATE inventaire_carte
            SET quantite = quantite - 1
            WHERE id_utilisateur = $1 AND id_carte = $2 AND quantite > 1
            RETURNING id_carte`, [idUser, idCarte])

        // La contrainte quantite > 0 interdit de conserver une ligne à zéro.
        if (reponse.rowCount === 0) {
            reponse = await client.query(`
                DELETE FROM inventaire_carte
                WHERE id_utilisateur = $1 AND id_carte = $2 AND quantite = 1
                RETURNING id_carte`, [idUser, idCarte])
        }

        if (reponse.rowCount === 0) {
            await client.query("ROLLBACK")
            transactionActive = false
            return res.status(400).json({ error: "Vous n'avez pas cette carte dans votre inventaire" })
        }

        reponse = await client.query(`
            INSERT INTO ventes (id_vendeur, id_carte, prix)
            VALUES ($1, $2, $3)
            RETURNING *`, [idUser, idCarte, prix])

        await client.query("COMMIT")
        transactionActive = false
        broadcastBazaarUpdate(idCarte)
        return res.status(201).json(reponse.rows[0])
    }
    catch (error) {
        if (transactionActive) await client.query("ROLLBACK")
        console.error("Erreur dans POST /venteBazaar/:id", error)
        res.status(500).json({ error: "Erreur serveur" })
    }
    finally {
        client?.release()
    }
})


// DELETE pour retirer une offre de vente
// TODO changer le middleware pour s'assurer que c'est l'utilisateur qui retire son offre de vente a la place de l'avoir dans la requete?
router.delete('/:id', checkAuth, async (req, res) => {
    let client
    let transactionActive = false
    try {
        const idOffre = Number(req.params.id)
        const idUser = Number(req.user.id)
        if (!estEntierPositif(idOffre)) {
            return res.status(400).json({ error: "Identifiant d'offre invalide" })
        }

        client = await pool.connect()
        await client.query("BEGIN")
        transactionActive = true

        // id_acheteur IS NULL : une offre déjà vendue ne peut plus être retirée (sinon la carte est dupliquée)
        const reponse = await client.query(`
            DELETE FROM ventes WHERE id_vendeur = $1 AND id_transaction = $2 AND id_acheteur IS NULL
            RETURNING id_carte`, [idUser, idOffre])
        if (reponse.rowCount === 0) {
            await client.query("ROLLBACK")
            transactionActive = false
            return res.status(404).json({ error: "Offre non trouvée dans la base de données" })
        }

        // remets la carte dans l'inventaire du joueur.
        const idCarte = reponse.rows[0].id_carte
        const result = await client.query(`
            INSERT INTO inventaire_carte (id_utilisateur, id_carte, quantite)
            VALUES ($1, $2, 1)
            ON CONFLICT (id_utilisateur, id_carte)
            DO UPDATE SET quantite = inventaire_carte.quantite + 1
            RETURNING *`, [idUser, idCarte])

        await client.query("COMMIT")
        transactionActive = false
        broadcastBazaarUpdate(idCarte)
        return res.json({ message: "Offre retirée du bazaar", deletedCard: result.rows[0] })
    }
    catch (error) {
        if (transactionActive) await client.query("ROLLBACK")
        console.error("Erreur dans DELETE /venteBazaar/:id", error)
        res.status(500).json({ error: "Erreur serveur" })
    }
    finally {
        client?.release()
    }
})

/* TODO FRONT END
    page diff pour les ventes avec barre de recherche
    bulk sell (loop)
*/
export default router