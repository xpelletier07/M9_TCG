import assert from "node:assert/strict"
import { after, before, beforeEach, describe, test } from "node:test"
import { setBazaarIo } from "../services/bazaarRealTimeService.js"
import {
    authenticatedHeaders,
    jsonHeaders,
    request,
    setQueryError,
    setQueryResult,
    startTestServer,
    stopTestServer,
    withSilentErrors,
} from "./app.test.js"

before(startTestServer)
after(async () => {
    setBazaarIo(null)
    await stopTestServer()
})

beforeEach(() => {
    setBazaarIo(null)
    setQueryResult({ rows: [], rowCount: 0 })
})

function creerOffre(idCarte, corps, headers = authenticatedHeaders()) {
    return request(`/venteBazaar/${idCarte}`, {
        method: "POST",
        headers: jsonHeaders(headers),
        body: JSON.stringify(corps),
    })
}

function retirerOffre(idOffre, headers = authenticatedHeaders()) {
    return request(`/venteBazaar/${idOffre}`, {
        method: "DELETE",
        headers,
    })
}
describe("Routes /venteBazaar", () => {
    describe("GET /venteBazaar/me", () => {
        test("GET /venteBazaar/me exige une authentification", async () => {
            const { response, body } = await request("/venteBazaar/me")
            assert.equal(response.status, 401)
            assert.equal(body.error, "Authentification requise")
        })

        test("GET /venteBazaar/me retourne les offres ouvertes du joueur connecté", async () => {
            const offres = [
                { id_transaction: 10, id_vendeur: 7, id_carte: 2, prix: 15 },
                { id_transaction: 11, id_vendeur: 7, id_carte: 3, prix: 20 },
            ]
            let params
            setQueryResult((sql, queryParams) => {
                params = queryParams
                return { rows: offres, rowCount: offres.length }
            })

            const { response, body } = await request("/venteBazaar/me", { headers: authenticatedHeaders() })

            assert.equal(response.status, 200)
            assert.deepEqual(body, offres)
            assert.deepEqual(params, [7])
        })
        test("GET /venteBazaar/me retourne un tableau vide si le joueur n'a aucune offre", async () => {
            const { response, body } = await request("/venteBazaar/me", { headers: authenticatedHeaders() })
            assert.equal(response.status, 200)
            assert.deepEqual(body, [])
        })

        test("GET /venteBazaar/me retourne 500 sur erreur de base de données", async () => {
            await withSilentErrors(async () => {
                setQueryError()
                const { response, body } = await request("/venteBazaar/me", { headers: authenticatedHeaders() })
                assert.equal(response.status, 500)
                assert.equal(body.error, "Erreur serveur")
            })
        })
    })
    describe("GET /venteBazaar/:id", () => {
        test("GET /venteBazaar/:id exige une authentification", async () => {
            const { response, body } = await request("/venteBazaar/2")
            assert.equal(response.status, 401)
            assert.equal(body.error, "Authentification requise")
        })

        test("GET /venteBazaar/:id retourne un objet vide s'il n'existe aucune offre ouverte", async () => {
            const { response, body } = await request("/venteBazaar/2", { headers: authenticatedHeaders() })
            assert.equal(response.status, 200)
            assert.deepEqual(body, {})
        })

        test("GET /venteBazaar/:id retourne au plus cinq offres ouvertes, triées par prix et date", async () => {
            const offres = [
                { id_transaction: 8, id_carte: 2, prix: 10 },
                { id_transaction: 10, id_carte: 2, prix: 10 },
                { id_transaction: 9, id_carte: 2, prix: 20 },
                { id_transaction: 4, id_carte: 2, prix: 30 },
                { id_transaction: 12, id_carte: 2, prix: 40 },
            ]

            let requete
            setQueryResult((sql, params) => {
                requete = { sql: sql.replace(/\s+/g, " ").trim(), params }
                return { rows: offres, rowCount: offres.length }
            })

            const { response, body } = await request("/venteBazaar/2", { headers: authenticatedHeaders() })

            assert.equal(response.status, 200)
            assert.equal(body.length, 5)
            assert.deepEqual(body.map(({ prix }) => prix), [10, 10, 20, 30, 40])
            assert.match(requete.sql, /ORDER BY v\.prix, v\.date_mise_en_vente LIMIT 5/i)
            assert.deepEqual(requete.params, [2])
        })

        test("GET /venteBazaar/:id retourne 500 sur erreur de base de données", async () => {
            await withSilentErrors(async () => {
                setQueryError()
                const { response, body } = await request("/venteBazaar/2", { headers: authenticatedHeaders() })
                assert.equal(response.status, 500)
                assert.equal(body.error, "Erreur serveur")
            })
        })
    })
    describe("POST /venteBazaar/:id", () => {
        test("POST /venteBazaar/:id exige une authentification", async () => {
            const { response, body } = await creerOffre(2, { prix: 10 }, {})
            assert.equal(response.status, 401)
            assert.equal(body.error, "Authentification requise")
        })

        for (const prixInvalide of [-1, null, "abc"]) {
            test(`POST /venteBazaar/:id refuse le prix invalide ${prixInvalide}`, async () => {
                const { response, body } = await creerOffre(2, { prix: prixInvalide })
                assert.equal(response.status, 400)
                assert.equal(body.error, "Veuillez donner un prix positif pour l'offre de vente.")
            })
        }

        test("POST /venteBazaar/:id refuse un prix absent", async () => {
            const { response, body } = await creerOffre(2, {})
            assert.equal(response.status, 400)
            assert.equal(body.error, "Veuillez donner un prix positif pour l'offre de vente.")
        })

        test("POST /venteBazaar/:id refuse une carte absente de l'inventaire", async () => {
            const { response, body } = await creerOffre(2, { prix: 10 })
            assert.equal(response.status, 400)
            assert.equal(body.error, "Vous n'avez pas cette carte dans votre inventaire")
        })

        test("POST /venteBazaar/:id supprime la ligne d'inventaire pour vendre le dernier exemplaire", async () => {
            const appels = []
            const offre = { id_transaction: 12, id_vendeur: 7, id_carte: 2, prix: 10 }
            setQueryResult((sql, params) => {
                const texte = sql.replace(/\s+/g, " ").trim()
                appels.push({ sql: texte, params })
                if (/^update inventaire_carte/i.test(texte)) return { rows: [], rowCount: 0 }
                if (/^delete from inventaire_carte/i.test(texte)) return { rows: [{ id_carte: 2 }], rowCount: 1 }
                if (/^insert into ventes/i.test(texte)) return { rows: [offre], rowCount: 1 }
                return { rows: [], rowCount: 0 }
            })

            const { response, body } = await creerOffre(2, { prix: 10 })

            assert.equal(response.status, 201)
            assert.deepEqual(body, offre)
            assert.deepEqual(appels.map(({ sql }) => sql), [
                "BEGIN",
                "UPDATE inventaire_carte SET quantite = quantite - 1 WHERE id_utilisateur = $1 AND id_carte = $2 AND quantite > 1 RETURNING id_carte",
                "DELETE FROM inventaire_carte WHERE id_utilisateur = $1 AND id_carte = $2 AND quantite = 1 RETURNING id_carte",
                "INSERT INTO ventes (id_vendeur, id_carte, prix) VALUES ($1, $2, $3) RETURNING *",
                "COMMIT",
            ])
        })

        test("POST /venteBazaar/:id retire la carte, crée l'offre et diffuse la mise à jour", async () => {
            const appels = []
            const evenements = []
            setBazaarIo({ emit: (...args) => evenements.push(args) })
            const offre = { id_transaction: 12, id_vendeur: 7, id_carte: 2, prix: 10 }
            setQueryResult((sql, params) => {
                const texte = sql.replace(/\s+/g, " ").trim()
                appels.push({ sql: texte, params })
                if (/^update inventaire_carte/i.test(texte)) return { rows: [{ id_carte: 2 }], rowCount: 1 }
                if (/^insert into ventes/i.test(texte)) return { rows: [offre], rowCount: 1 }
                return { rows: [], rowCount: 0 }
            })

            const { response, body } = await creerOffre(2, { prix: 10 })

            assert.equal(response.status, 201)
            assert.deepEqual(body, offre)
            assert.deepEqual(appels.filter(({ params }) => params).map(({ params }) => params), [[7, 2], [7, 2, 10]])
            assert.equal(appels.some(({ sql }) => /^delete from inventaire_carte/i.test(sql)), false)
            assert.equal(evenements.length, 1)
            assert.equal(evenements[0][0], "bazaar:updated")
            assert.equal(evenements[0][1].id_carte, 2)
            assert.equal(typeof evenements[0][1].timestamp, "number")
        })

        test("POST /venteBazaar/:id retourne 500 sur erreur de base de données", async () => {
            await withSilentErrors(async () => {
                setQueryError()
                const { response, body } = await creerOffre(2, { prix: 10 })
                assert.equal(response.status, 500)
                assert.equal(body.error, "Erreur serveur")
            })
        })
    })

    describe("DELETE /venteBazaar/:id", () => {
        test("DELETE /venteBazaar/:id exige une authentification", async () => {
            const { response, body } = await retirerOffre(12, {})
            assert.equal(response.status, 401)
            assert.equal(body.error, "Authentification requise")
        })

        test("DELETE /venteBazaar/:id retourne 404 si l'offre n'appartient pas au joueur", async () => {
            let params
            setQueryResult((sql, queryParams) => {
                if (queryParams) params = queryParams
                return { rows: [], rowCount: 0 }
            })

            const { response, body } = await retirerOffre(12)

            assert.equal(response.status, 404)
            assert.equal(body.error, "Offre non trouvée dans la base de données")
            assert.deepEqual(params, [7, 12])
        })

        test("DELETE /venteBazaar/:id remet la carte dans l'inventaire et diffuse la mise à jour", async () => {
            const appels = []
            const evenements = []
            setBazaarIo({ emit: (...args) => evenements.push(args) })
            const carte = { id_utilisateur: 7, id_carte: 2, quantite: 3 }
            setQueryResult((sql, params) => {
                const texte = sql.replace(/\s+/g, " ").trim()
                appels.push({ sql: texte, params })
                if (/^delete from ventes/i.test(texte)) {
                    assert.match(texte, /returning id_carte/i)
                    return { rows: [{ id_carte: 2 }], rowCount: 1 }
                }
                if (/^insert into inventaire_carte/i.test(texte)) return { rows: [carte], rowCount: 1 }
                return { rows: [], rowCount: 0 }
            })

            const { response, body } = await retirerOffre(12)

            assert.equal(response.status, 200)
            assert.equal(body.message, "Offre retirée du bazaar")
            assert.deepEqual(body.deletedCard, carte)
            assert.equal(appels[0].sql, "BEGIN")
            assert.match(appels[1].sql, /and id_acheteur is null/i)
            assert.deepEqual(appels[1].params, [7, 12])
            assert.deepEqual(appels[2].params, [7, 2])
            assert.equal(appels[3].sql, "COMMIT")
            assert.equal(evenements.length, 1)
            assert.equal(evenements[0][0], "bazaar:updated")
            assert.equal(evenements[0][1].id_carte, 2)
            assert.equal(typeof evenements[0][1].timestamp, "number")
        })

        test("DELETE /venteBazaar/:id retourne 500 sur erreur de base de données", async () => {
            await withSilentErrors(async () => {
                setQueryError()
                const { response, body } = await retirerOffre(12)
                assert.equal(response.status, 500)
                assert.equal(body.error, "Erreur serveur")
            })
        })

        for (const prix of [0, "", 1.5]) {
            test(`POST /venteBazaar/:id refuse le prix ${JSON.stringify(prix)}`, async () => {
                const { response } = await creerOffre(2, { prix })
                assert.equal(response.status, 400)
            })
        }

        test("les routes /venteBazaar/:id refusent un identifiant non numérique", async () => {
            const lecture = await request("/venteBazaar/abc", { headers: authenticatedHeaders() })
            const creation = await creerOffre("abc", { prix: 10 })
            const retrait = await retirerOffre("abc")
            assert.deepEqual([lecture, creation, retrait].map(({ response }) => response.status), [400, 400, 400])
        })
    })
})