// Recherche de carte partagée par tous les filtres (cartes et historique) :
// une seule barre qui trouve la carte par son nom (partiel) ou par son ID.
// Formats d'ID acceptés : « 7 », « 007 », « #7 », « id 7 ».
export function correspondCarte(nomCarte, idCarte, recherche) {
    const texte = recherche.trim().toLowerCase()
    if (texte === "") return true
    if (String(nomCarte ?? "").toLowerCase().includes(texte)) return true

    const id = texte.replace(/^(id|#)\s*/, "")
    return /^\d+$/.test(id) && Number(id) === Number(idCarte)
}
