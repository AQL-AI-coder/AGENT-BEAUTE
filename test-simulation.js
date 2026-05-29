// Simulation de l'agent sans appel API réel
const profils = require("./data/profils");

function buildSystemPrompt(profil) {
  const prestationsText = profil.prestations.map(p => {
    const options = p.options.map(o =>
      o.prix ? `  - ${o.nom} : ${o.prix}€` : `  - ${o.nom}`
    ).join("\n");
    const note = p.note ? `\n  ℹ️ ${p.note}` : "";
    return `${p.categorie} :\n${options}${note}`;
  }).join("\n\n");

  return `Tu es l'assistante de ${profil.nom}, ${profil.activite} à ${profil.ville}.\n\nPRESTATIONS :\n${prestationsText}`;
}

const profil = profils["+33600000000"];
console.log("✅ Profil chargé :", profil.nom);
console.log("✅ Prestations :", profil.prestations.length, "catégories");
console.log("\n📋 PROMPT SYSTÈME GÉNÉRÉ :\n");
console.log(buildSystemPrompt(profil));
console.log("\n✅ Structure du projet validée !");
