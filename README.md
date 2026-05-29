# Agent Beauté 💅

Agent IA pour professionnelles de la beauté — répond automatiquement aux messages WhatsApp et Instagram.

## Structure
```
agent-beaute/
├── src/
│   ├── index.js      # Serveur Express + webhook WhatsApp
│   └── agent.js      # Moteur IA (appel Claude API)
├── data/
│   └── profils.js    # Profils des pros (prestations, prix, horaires)
├── .env.example      # Variables d'environnement à copier
└── package.json
```

## Démarrage local

1. Copie `.env.example` en `.env` et remplis ta clé Anthropic
2. `npm install`
3. `npm start`
4. Test : `POST http://localhost:3000/test` avec `{ "numero_pro": "+33600000000", "message": "Bonjour, c'est combien une pose volume russe ?" }`

## Déploiement Railway
1. Push sur GitHub
2. Connecte Railway à ton repo GitHub
3. Ajoute les variables d'environnement dans Railway
4. Deploy automatique !
