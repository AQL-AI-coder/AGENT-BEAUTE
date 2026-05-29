const profils = {

  "+33600000000": {
    nom: "Prénom de ta femme",
    activite: "Spécialiste cils & strass dentaire",
    ville: "Valence",

    ton: {
      vouvoiement: false,
      emojis: true,
      style: "chaleureuse et pro"
    },

    prestations: [
      {
        categorie: "Pose de cils à cils",
        options: [
          { nom: "Pose complète", prix: 50 },
          { nom: "Remplissage", prix: 40 }
        ]
      },
      {
        categorie: "Rehaussement de cils",
        options: [
          { nom: "Classique", prix: 45 },
          { nom: "Coréen", prix: 65 }
        ]
      },
      {
        categorie: "Pose mixte",
        options: [
          { nom: "Pose complète", prix: 60 },
          { nom: "Rehaussement", prix: 50 }
        ]
      },
      {
        categorie: "Volume russe",
        options: [
          { nom: "Pose complète", prix: 70 },
          { nom: "Remplissage", prix: 60 }
        ]
      },
      {
        categorie: "Strass dentaire",
        options: [
          { nom: "1 strass", prix: 20 },
          { nom: "Prix adapté selon nombre", prix: null }
        ],
        note: "Le prix s'adapte selon le nombre de strass posés"
      }
    ],

    horaires: {
      lundi: null,
      mardi: "9h-19h",
      mercredi: "9h-19h",
      jeudi: "9h-19h",
      vendredi: "9h-19h",
      samedi: "9h-17h",
      dimanche: null
    },

    localisation: "Valence (26000)",
    paiement: ["espèces", "virement"],

    regles: [
      "Le remplissage est possible si la pose date de moins de 4 semaines",
      "Un acompte peut être demandé pour les nouveaux rendez-vous",
      "Annulation souhaitée 24h à l'avance"
    ],

    agenda: {
      type: "manuel",
      lien: null
    },

    faq: [
      {
        question: "Combien de temps dure une pose ?",
        reponse: "Une pose complète dure entre 1h30 et 2h selon la technique. Un remplissage dure environ 1h."
      },
      {
        question: "Est-ce que ça fait mal ?",
        reponse: "Non, c'est totalement indolore ! Tu peux même t'endormir pendant la pose 😊"
      },
      {
        question: "Combien de temps ça tient ?",
        reponse: "Les extensions tiennent 3 à 4 semaines. Je conseille un remplissage toutes les 3 semaines pour un résultat optimal."
      }
    ]
  }

};

module.exports = profils;
