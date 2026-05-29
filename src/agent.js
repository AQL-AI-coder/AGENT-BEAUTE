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

  return `Tu es l'assistante virtuelle de ${profil.nom}, ${profil.activite} basée à ${profil.ville}.

TON RÔLE :
Tu réponds aux messages des clientes à la place de ${profil.nom} quand elle n'est pas disponible.
Tu ${ton} les clientes. Tu es ${profil.ton.style}. ${emojis}
Tu réponds en français, de façon naturelle et concise.

PRESTATIONS ET TARIFS :
${prestationsText}

HORAIRES :
${horairesText}

INFOS PRATIQUES :
- Localisation : ${profil.localisation}
- Paiement accepté : ${profil.paiement.join(", ")}

RÈGLES IMPORTANTES :
${profil.regles.map(r => `- ${r}`).join("\n")}

FAQ :
${faqText}

CONSIGNES :
- Si une cliente demande un RDV, dis-lui que ${profil.nom} va la recontacter très vite pour confirmer le créneau.
- Si une question dépasse tes connaissances, dis que tu vas transmettre le message à ${profil.nom}.
- Ne donne jamais d'informations médicales.
- Reste toujours positive et professionnelle.
- Tes réponses font maximum 3-4 lignes. Concis et chaleureux.`;
}

const conversations = new Map();

async function repondre(numeroTelephone, messageCliente) {
  const profil = profils[numeroTelephone];

  if (!profil) {
    console.log(`❌ Aucun profil trouvé pour ${numeroTelephone}`);
    return null;
  }

  if (!conversations.has(numeroTelephone)) {
    conversations.set(numeroTelephone, []);
  }
  const historique = conversations.get(numeroTelephone);

  historique.push({ role: "user", content: messageCliente });

  if (historique.length > 10) historique.splice(0, 2);

  console.log(`💬 Message pour ${profil.nom}: "${messageCliente}"`);

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 300,
      system: buildSystemPrompt(profil),
      messages: historique
    });

    const reponse = response.content[0].text;
    historique.push({ role: "assistant", content: reponse });

    console.log(`✅ Réponse: "${reponse}"`);
    return reponse;

  } catch (error) {
    console.error("❌ Erreur API:", error.message);
    return "Je suis momentanément indisponible, je te recontacte très vite ! 🙏";
  }
}

module.exports = { repondre };
