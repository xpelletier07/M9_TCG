// Catalogue fermé des capacités spéciales (docs/planification/Combat.md) et validation de leur forme.
// Une carte stocke { [id]: true | niveau } (colonne jsonb), ex. { "vol": true, "inspiration": 3 }.
// Une capacité est soit présente ou non (true), soit graduée par un niveau X entre NIVEAU_MIN et NIVEAU_MAX.
// Miroir côté client : app/Client/src/capacites.js (les ids doivent rester identiques, voir tests/capacites.test.js).

// id -> graduée (true) ou non (false), dans l'ordre de Combat.md
export const CAPACITES = {
    haste: false,
    toxique: false,
    bouclier: true,
    provocation: false,
    inspiration: true,
    ralliement: true,
    intimidation: true,
    intimidation_de_masse: true,
    vol: false,
    drain_de_vie: false,
    pioche: true,
}

// Capacités qui demandent au joueur de choisir une créature quand il joue la carte
export const CAPACITES_CIBLEES = {
    inspiration: "allie",
    intimidation: "adverse",
}

export const NIVEAU_MIN = 1
export const NIVEAU_MAX = 5
// Budget de capacités par rareté : non graduée = 1 point, graduée = son niveau (voir coutCapacites)
export const BUDGET_CAPACITES = { 1: 1, 2: 2, 3: 4, 4: Infinity }
export const NOMS_RARETES = { 1: "Commun", 2: "Rare", 3: "Épique", 4: "Légendaire" }

// Budget d'une rareté (reçue en nombre ou en texte) ; 0 si la rareté est inconnue
export function budgetCapacites(rarete) {
    return BUDGET_CAPACITES[Number(rarete)] ?? 0
}

// Forme canonique : objet simple, valeurs true ou nombre ; ne valide pas le contenu (voir validerCapacites)
export function normaliserCapacites(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return {}
    const capacites = {}
    for (const [id, valeur] of Object.entries(input)) {
        if (valeur === false || valeur === null || valeur === undefined) continue
        capacites[id] = valeur === true ? true : Number(valeur)
    }
    return capacites
}

export function aDesCapacites(capacites) {
    return Object.keys(normaliserCapacites(capacites)).length > 0
}

// Niveau d'une capacité sur une carte : 0 si absente, 1 pour une capacité non graduée
export function niveauCapacite(card, id) {
    const valeur = card?.capacites?.[id]
    if (valeur === true) return 1
    return Number.isInteger(valeur) && valeur > 0 ? valeur : 0
}

export function aCapacite(card, id) {
    return niveauCapacite(card, id) > 0
}

// Points de budget utilisés : 1 par capacité non graduée, son niveau pour une graduée (0 si niveau invalide)
export function coutCapacites(capacites) {
    return Object.values(normaliserCapacites(capacites))
        .reduce((total, valeur) => total + (valeur === true ? 1 : Number.isInteger(valeur) && valeur > 0 ? valeur : 0), 0)
}

// Liste des erreurs (en français) ; vide si les capacités sont valides pour cette rareté
export function validerCapacites(capacites, rarete) {
    const normalisees = normaliserCapacites(capacites)
    const erreurs = []
    const budget = budgetCapacites(rarete)
    const cout = coutCapacites(normalisees)
    if (cout > budget) {
        const nom = NOMS_RARETES[Number(rarete)] ?? `de rareté ${rarete}`
        erreurs.push(`Une carte ${nom} a un budget de ${budget} point${budget > 1 ? "s" : ""} de capacités (actuellement ${cout}).`)
    }
    for (const [id, valeur] of Object.entries(normalisees)) {
        if (!Object.hasOwn(CAPACITES, id)) {
            erreurs.push(`Capacité inconnue : ${id}.`)
        } else if (!CAPACITES[id] && valeur !== true) {
            erreurs.push(`La capacité ${id} n'a pas de niveau.`)
        } else if (CAPACITES[id] && (!Number.isInteger(valeur) || valeur < NIVEAU_MIN || valeur > NIVEAU_MAX)) {
            erreurs.push(`Le niveau de ${id} doit être un entier entre ${NIVEAU_MIN} et ${NIVEAU_MAX}.`)
        }
    }
    return erreurs
}
