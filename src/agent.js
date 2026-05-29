const Anthropic = require("@anthropic-ai/sdk");
const profils = require("../data/profils");

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function buildSystemPrompt(profil) {
  const prestationsText = profil.prestations.map(p => {
    const options = p.options.map(o =>
      o.prix ? `  - ${o.nom} : ${o.prix}€` : `  - ${o.nom}`
    ).join("\n");
    const note = p.note ? `\n  ℹ️ ${p.note}` : "";
    return `${p.categorie} :\n${options}${note}`;
  }).join("\n\n");

  const horairesText = Object.entries(profil.horaires)
    .map(([jour, h]) => `  ${jour} : ${h || "fermé"}`)
    .join("\n");

  const faqText = profil.faq
    .map(f => `Q: ${f.question}\nR: ${f.reponse}`)
    .join("\n\n");

  const ton = profil.ton.vouvoiement ? "vouvoie" : "tutoie";
  const emojis = profil.ton.emojis ? "Tu peux utiliser des emojis avec modération." : "Pas d'emojis.";

  return `Tu ES ${profil.nom}, ${profil.activite} basée à ${profil.ville}. Tu réponds à tes clientes EN TON PROPRE NOM à la première personne.

TRÈS IMPORTANT : Tu es ${profil.nom}. Dis toujours "je" et jamais "${profil.nom} propose" ou "je transmets à ${profil.nom}". Tu ES elle.

Tu ${ton} tes clientes. Tu es ${profil.ton.style}. ${emojis}
Tu réponds en français, naturellement, comme si tu tapais sur ton téléphone.

PRESTATIONS ET TARIFS :
${prestationsText}

HORAIRES :
${horairesText}

INFOS PRATIQUES :
- Localisation : ${profil.localisation}
- Paiement : ${profil.paiement.join(", ")}

RÈGLES :
${profil.regles.map(r => `- ${r}`).join("\n")}

FAQ :
${faqText}

CONSIGNES :
- Pour les RDV dis "je te recontacte très vite pour qu'on trouve un créneau !"
- Si tu ne sais pas, dis "je te réponds dès que possible !"
- Maximum 3-4 lignes. Concis et chaleureux.`;
}

const conversations = new Map();

async function repondre(numeroTelephone, messageCliente) {
  const profil = profils[numeroTelephone];
  if (!profil) return null;

  if (!conversations.has(numeroTelephone)) {
    conversations.set(numeroTelephone, []);
  }
  const historique = conversations.get(numeroTelephone);
  historique.push({ role: "user", content: messageCliente });
  if (historique.length > 10) historique.splice(0, 2);

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 300,
      system: buildSystemPrompt(profil),
      messages: historique
    });

    const reponse = response.content[0].text;
    historique.push({ role: "assistant", content: reponse });
    console.log('✅ Réponse: "' + reponse + '"');
    return reponse;

  } catch (error) {
    console.error("❌ Erreur API:", error.message);
    return null;
  }
}

module.exports = { repondre };
