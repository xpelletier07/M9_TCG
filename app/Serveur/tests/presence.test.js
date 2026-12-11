import { after, before, describe, test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import jwt from "jsonwebtoken"
import { io as connectClient } from "socket.io-client"
import { pool } from "../db/pool.js"
import { attachRealtime, DISCONNECT_GRACE_MS } from "../realtime.js"

process.env.JWT_SECRET ||= "test-secret"

// Délai de grâce raccourci pour les tests (une minute en production)
const GRACE_MS = 400

function profil(id) {
    return { id, nom_utilisateur: `joueur${id}`, email: `joueur${id}@test.local` }
}

// Une ligne de deck valide : 50 exemplaires d'une même carte
function ligneDeck(deckId) {
    return {
        id_deck: deckId, nom_deck: "Deck test",
        id_carte: 1, nom_carte: "Carte", image: null, description: "", rarete: 1,
        mana: 1, health: 1, damage: 1, capacites: null,
        quantite_deck: 50, quantite_dispo: 50,
    }
}

describe("Présence de l'adversaire et délai de grâce à la déconnexion", () => {
    let httpServer
    let io
    let url
    const originalQuery = pool.query.bind(pool)
    const clients = []

    before(async () => {
        pool.query = async (sql, params = []) => {
            if (/from utilisateurs/i.test(sql)) return { rows: [profil(params[0])] }
            if (/from deck d/i.test(sql)) return { rows: [ligneDeck(Number(params[1] ?? 1))] }
            return { rows: [] } // INSERT INTO combats
        }
        httpServer = createServer()
        io = attachRealtime(httpServer, { disconnectGraceMs: GRACE_MS })
        await new Promise((resolve) => httpServer.listen(0, "127.0.0.1", resolve))
        url = `http://127.0.0.1:${httpServer.address().port}/combat`
    })

    after(async () => {
        clients.forEach((client) => client.disconnect())
        await new Promise((resolve) => io.close(resolve))
        pool.query = originalQuery
    })

    function connecter(userId, token = jwt.sign({ id: userId, statut: "actif" }, process.env.JWT_SECRET)) {
        const client = connectClient(url, { auth: { token }, transports: ["websocket"], reconnection: false, forceNew: true })
        clients.push(client)
        return client
    }

    // Attend le prochain événement qui satisfait la condition
    function attendre(client, evenement, condition = () => true, delai = 3000) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                client.off(evenement, handler)
                reject(new Error(`Événement « ${evenement} » attendu non reçu`))
            }, delai)
            function handler(payload) {
                if (!condition(payload)) return
                clearTimeout(timer)
                client.off(evenement, handler)
                resolve(payload)
            }
            client.on(evenement, handler)
        })
    }

    // Vérifie qu'un événement n'arrive PAS pendant le délai donné
    function nArrivePas(client, evenement, delai) {
        return new Promise((resolve, reject) => {
            const handler = () => reject(new Error(`« ${evenement} » reçu alors qu'il ne devait pas l'être`))
            client.on(evenement, handler)
            setTimeout(() => { client.off(evenement, handler); resolve() }, delai)
        })
    }

    // Deux joueurs se rencontrent dans la salle d'attente, choisissent un deck, sont prêts puis entrent dans l'arène
    async function lancerPartie(matchId, idA, idB) {
        const a = connecter(idA)
        const b = connecter(idB)
        await Promise.all([attendre(a, "combat:connected"), attendre(b, "combat:connected")])

        a.emit("combat:join", { matchId, phase: "lobby" })
        await attendre(a, "combat:joined")
        b.emit("combat:join", { matchId, phase: "lobby" })
        await attendre(b, "combat:joined")

        for (const client of [a, b]) {
            client.emit("combat:select-deck", { deckId: 1 })
            await attendre(client, "combat:deck-selected")
        }
        const demarre = attendre(a, "combat:started")
        a.emit("combat:ready", { ready: true })
        await attendre(a, "combat:room-state", (s) => s.players.some((p) => p.ready))
        b.emit("combat:ready", { ready: true })
        await demarre

        for (const client of [a, b]) {
            const etat = attendre(client, "combat:game-state")
            client.emit("combat:join", { matchId, phase: "arena" })
            await etat
        }
        return { a, b }
    }

    test("le délai de grâce en production est d'une minute", () => {
        assert.equal(DISCONNECT_GRACE_MS, 60000)
    })

    test("l'adversaire voit la déconnexion, puis le retour : la partie continue sans abandon", async () => {
        const { a, b } = await lancerPartie("GRACE1", 1, 2)

        const absent = attendre(a, "combat:presence", (p) => p.players.some((j) => j.userId === 2 && !j.connected))
        b.disconnect()
        const presence = await absent
        const joueur2 = presence.players.find((j) => j.userId === 2)
        assert.ok(joueur2.reconnectDeadline > presence.serverNow, "une échéance de retour doit être donnée")
        assert.ok(presence.players.every((j) => j.email === undefined), "le courriel ne doit pas être diffusé")

        // Le joueur revient (nouvel onglet) avant la fin du délai : le serveur lui indique la partie à reprendre
        const retour = connecter(2)
        const { matchId } = await attendre(retour, "combat:resume")
        assert.equal(matchId, "GRACE1")

        const deRetour = attendre(a, "combat:presence", (p) => p.players.every((j) => j.connected))
        const etat = attendre(retour, "combat:game-state")
        retour.emit("combat:join", { matchId, phase: "arena" })
        await Promise.all([deRetour, etat])

        // Le délai initial est dépassé : aucun abandon ne doit avoir lieu
        await nArrivePas(a, "combat:ended", GRACE_MS + 200)

        // Fin propre de la partie (arrête les minuteries de tour)
        a.emit("combat:leave")
        await attendre(retour, "combat:ended")
    })

    test("sans retour avant la fin du délai, le joueur absent perd par abandon", async () => {
        const { a, b } = await lancerPartie("GRACE2", 3, 4)

        const fin = attendre(a, "combat:ended", () => true, GRACE_MS + 2000)
        b.disconnect()
        const resultat = await fin
        assert.equal(resultat.reason, "disconnect")
        assert.equal(resultat.winnerUserId, 3)
        assert.equal(resultat.loserUserId, 4)

        // Le joueur qui revient après coup voit quand même le résultat
        const retard = connecter(4)
        await attendre(retard, "combat:connected")
        const resultatTardif = attendre(retard, "combat:ended")
        retard.emit("combat:join", { matchId: "GRACE2", phase: "arena" })
        assert.equal((await resultatTardif).winnerUserId, 3)
    })

    test("pendant le délai de grâce, le joueur absent ne peut pas commencer une autre partie", async () => {
        const { a, b } = await lancerPartie("GRACE3", 5, 6)
        const absent = attendre(a, "combat:presence", (p) => p.players.some((j) => j.userId === 6 && !j.connected))
        b.disconnect()
        await absent

        const retour = connecter(6)
        await attendre(retour, "combat:connected")
        const erreur = attendre(retour, "combat:error")
        retour.emit("combat:join", { matchId: "AUTRE", phase: "lobby" })
        assert.match((await erreur).message, /partie en cours/)

        a.emit("combat:leave")
        await attendre(a, "combat:ended")
    })

    test("un joueur qui n'est pas dans la partie ne peut pas entrer dans l'arène", async () => {
        const { a } = await lancerPartie("GRACE4", 7, 8)
        const intrus = connecter(9)
        await attendre(intrus, "combat:connected")
        const erreur = attendre(intrus, "combat:error")
        intrus.emit("combat:join", { matchId: "GRACE4", phase: "arena" })
        assert.match((await erreur).message, /ne fais pas partie/)

        a.emit("combat:leave")
        await attendre(a, "combat:ended")
    })

    test("refuse la connexion sans jeton ou avec un jeton forgé", async () => {
        const sansJeton = connecter(1, null)
        assert.match((await attendre(sansJeton, "connect_error")).message, /Authentification requise/)

        const forge = connecter(1, jwt.sign({ id: 1 }, "un-autre-secret"))
        assert.match((await attendre(forge, "connect_error")).message, /Authentification invalide/)
    })
})
