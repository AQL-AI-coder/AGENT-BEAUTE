require("dotenv").config();
const express = require("express");
const { repondre } = require("./agent");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const DELAI_PREMIERE = 3 * 60 * 1000;
const DELAI_SUITE = 45 * 1000;

// Mémorise les conversations déjà commencées
const conversationsActives = new Set();

app.get("/", (req, res) => {
  res.json({ status: "✅ Agent Iness en ligne", version: "1.0.0" });
});

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log("✅ Webhook WhatsApp vérifié !");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

app.post("/webhook", async (req, res) => {
  res.sendStatus(200);
  try {
    const body = req.body;
    if (body.object !== "whatsapp_business_account") return;
    const entry = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;
    const messages = value?.messages;
    if (!messages || messages.length === 0) return;
    const message = messages[0];
    if (message.type !== "text") return;

    const numeroCliente = message.from;
    const texteMessage = message.text.body;
    const phoneNumberId = value.metadata.phone_number_id;
    const cleConversation = phoneNumberId + "_" + numeroCliente;

    const estPremierMessage = !conversationsActives.has(cleConversation);
    const delai = estPremierMessage ? DELAI_PREMIERE : DELAI_SUITE;

    if (estPremierMessage) {
      conversationsActives.add(cleConversation);
      console.log("📩 Premier message — réponse dans 3 minutes...");
    } else {
      console.log("📩 Suite conversation — réponse dans 45 secondes...");
    }

    setTimeout(async () => {
      const reponse = await repondre(phoneNumberId, texteMessage);
      if (reponse) {
        await envoyerMessage(phoneNumberId, numeroCliente, reponse);
      }
    }, delai);

  } catch (error) {
    console.error("❌ Erreur:", error.message);
  }
});

app.post("/test", async (req, res) => {
  const { numero_pro, message } = req.body;
  if (!numero_pro || !message) {
    return res.status(400).json({ error: "numero_pro et message requis" });
  }
  const reponse = await repondre(numero_pro, message);
  res.json({ message_recu: message, reponse_agent: reponse });
});

async function envoyerMessage(phoneNumberId, destinataire, texte) {
  const axios = require("axios");
  try {
    await axios.post(
      "https://graph.facebook.com/v18.0/" + phoneNumberId + "/messages",
      {
        messaging_product: "whatsapp",
        to: destinataire,
        type: "text",
        text: { body: texte }
      },
      {
        headers: {
          Authorization: "Bearer " + process.env.WHATSAPP_TOKEN,
          "Content-Type": "application/json"
        }
      }
    );
    console.log("✅ Message envoyé à " + destinataire);
  } catch (error) {
    console.error("❌ Erreur envoi:", error.response?.data || error.message);
  }
}

app.listen(PORT, () => {
  console.log("🚀 Agent Iness démarré sur le port " + PORT);
});
