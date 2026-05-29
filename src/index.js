require("dotenv").config();
const express = require("express");
const { repondre } = require("./agent");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ─── ROUTE DE SANTÉ ────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "✅ Agent Beauté en ligne", version: "1.0.0" });
});

// ─── WEBHOOK WHATSAPP ──────────────────────────────────────────
// Vérification du webhook (Meta l'appelle une fois pour valider)
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log("✅ Webhook WhatsApp vérifié !");
    res.status(200).send(challenge);
  } else {
    console.log("❌ Vérification webhook échouée");
    res.sendStatus(403);
  }
});

// Réception des messages WhatsApp
app.post("/webhook", async (req, res) => {
  // Répond immédiatement à Meta (obligatoire sous 5 secondes)
  res.sendStatus(200);

  try {
    const body = req.body;

    // Vérifie que c'est bien un message WhatsApp
    if (body.object !== "whatsapp_business_account") return;

    const entry = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;
    const messages = value?.messages;

    if (!messages || messages.length === 0) return;

    const message = messages[0];

    // On traite uniquement les messages texte pour l'instant
    if (message.type !== "text") {
      console.log(`⏭️ Message ignoré (type: ${message.type})`);
      return;
    }

    const numeroCliente = message.from;        // numéro de la cliente
    const texteMessage = message.text.body;    // contenu du message
    const phoneNumberId = value.metadata.phone_number_id; // notre numéro pro

    console.log(`📩 Message de ${numeroCliente}: "${texteMessage}"`);

    // L'agent génère une réponse basée sur le profil de la pro
    const reponse = await repondre(phoneNumberId, texteMessage);

    if (!reponse) {
      console.log("⚠️ Aucune réponse générée");
      return;
    }

    // Envoie la réponse via WhatsApp API
    await envoyerMessage(phoneNumberId, numeroCliente, reponse);

  } catch (error) {
    console.error("❌ Erreur traitement message:", error.message);
  }
});

// ─── ROUTE DE TEST LOCAL ───────────────────────────────────────
// Permet de tester l'agent sans WhatsApp
app.post("/test", async (req, res) => {
  const { numero_pro, message } = req.body;

  if (!numero_pro || !message) {
    return res.status(400).json({ error: "numero_pro et message requis" });
  }

  const reponse = await repondre(numero_pro, message);

  res.json({
    message_recu: message,
    reponse_agent: reponse
  });
});

// ─── FONCTION ENVOI WHATSAPP ───────────────────────────────────
async function envoyerMessage(phoneNumberId, destinataire, texte) {
  const axios = require("axios");

  try {
    await axios.post(
      `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
      {
        messaging_product: "whatsapp",
        to: destinataire,
        type: "text",
        text: { body: texte }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );
    console.log(`✅ Message envoyé à ${destinataire}`);
  } catch (error) {
    console.error("❌ Erreur envoi WhatsApp:", error.response?.data || error.message);
  }
}

// ─── DÉMARRAGE SERVEUR ─────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Agent Beauté démarré sur le port ${PORT}`);
  console.log(`📍 Test local : POST http://localhost:${PORT}/test`);
});
