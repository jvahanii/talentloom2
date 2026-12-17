import type { ReadingText } from "./types";

export const fr: ReadingText = {
  label: "Raisonnement verbal",
  title: "Test d'entraînement en compréhension écrite",
  intro:
    "Lisez un court texte, puis décidez pour chaque affirmation : est-elle vraie, fausse, ou le texte ne permet-il pas de le dire ? C'est ainsi que les tests d'aptitude vérifient souvent une lecture attentive.",
  facts: (p, s) => [
    `${p} textes courts, ${s} affirmations`,
    "Vrai, Faux ou Impossible à dire",
    "Chaque réponse expliquée",
    "Sans inscription, rien n'est enregistré",
  ],
  timerHint: (m) => `${m} minutes, c'est environ une minute par affirmation.`,
  answersHeading: "Les trois réponses",
  verdicts: ["Vrai", "Faux", "Impossible à dire"],
  meanings: [
    "Le texte le dit, ou cela découle de ce que dit le texte.",
    "Le texte dit quelque chose qui la contredit.",
    "Le texte n'en dit pas assez pour trancher dans un sens ou dans l'autre.",
  ],
  tipsHeading: "Conseils",
  tips: [
    "Tenez-vous-en au texte, pas à ce que vous savez ni à ce qui semble probable.",
    "Attention aux petits mots : « seulement », « tous », « la plupart », « au moins ». Un seul mot peut rendre une affirmation fausse.",
    "Une cause ou une conséquence que le texte ne mentionne pas est « Impossible à dire », même si elle paraît plausible.",
  ],
  statementLabel: "Affirmation",
  question: "L'affirmation est-elle vraie, fausse, ou le texte ne permet-il pas de le dire ?",
  byText: "Par texte",

  passages: {
    ferry: {
      title: "De nouveaux horaires pour le ferry",
      paragraphs: [
        "À partir du 1er mars, le ferry entre Lindvik et l'île de Sorö part toutes les 40 minutes en semaine, au lieu de toutes les heures. Le premier départ de Lindvik reste à 6 h 20. Le week-end, le ferry garde ses horaires avec un départ par heure.",
        "Ce changement fait suite à une enquête dans laquelle la plupart des habitants de l'île ont déclaré aller travailler sur le continent. Les billets achetés avant le 1er mars restent valables jusqu'à la fin avril. La compagnie n'a pas décidé si le service plus fréquent continuera après l'été.",
      ],
    },
    plants: {
      title: "Des plantes dans les salles de réunion",
      paragraphs: [
        "Nordbyte, une entreprise de logiciels de 120 salariés, a placé des plantes dans la moitié de ses salles de réunion pendant trois mois. Les salariés ont ensuite noté chaque salle qu'ils avaient utilisée.",
        "Les salles avec des plantes ont obtenu de meilleures notes pour le confort, mais il n'y a eu aucune différence dans la productivité que les gens attribuaient à leurs réunions. Le responsable des services généraux a fait remarquer que les salles avec des plantes étaient aussi celles qui avaient des fenêtres. Nordbyte prévoit maintenant d'installer des plantes dans les autres salles l'an prochain.",
      ],
    },
    library: {
      title: "La bibliothèque ouvre plus tard",
      paragraphs: [
        "La bibliothèque municipale de Kallio va tester des horaires élargis cet automne. De septembre à novembre, elle restera ouverte jusqu'à 22 h le mardi et le jeudi, soit deux heures de plus qu'aujourd'hui.",
        "Après 20 h, aucun personnel ne sera présent : les visiteurs entreront avec leur carte de bibliothèque et emprunteront des livres sur des automates en libre-service. Les enfants de moins de 15 ans ne pourront rester après 20 h qu'accompagnés d'un adulte. Si l'essai attire assez de visiteurs, la bibliothèque demandera un financement pour rendre ces horaires permanents.",
      ],
    },
    cycling: {
      title: "Une prime pour venir au travail à vélo",
      paragraphs: [
        "Depuis cette année, Vireo verse une prime mensuelle de 20 euros aux salariés qui viennent au travail à vélo au moins dix jours ouvrés par mois. Les salariés enregistrent leurs trajets dans l'application de déplacements de l'entreprise. La prime n'est pas versée pour les mois où le salarié travaille surtout à domicile.",
        "Au cours des trois premiers mois, 46 salariés ont reçu la prime au moins une fois. Selon Vireo, le dispositif vise à améliorer la santé et à réduire le coût du stationnement.",
      ],
    },
    rye: {
      title: "Un nouveau pain de seigle",
      paragraphs: [
        "La boulangerie Mäkinen a changé la recette de son pain de seigle. Le nouveau pain contient moins de sel : 1,1 gramme pour 100 grammes, contre 1,4 auparavant. Pour garder le goût, les boulangers laissent désormais lever la pâte plus longtemps. Le prix reste le même.",
        "Lors d'une dégustation au magasin, 30 clients sur 50 ont préféré le nouveau pain, 12 ont préféré l'ancien et 8 n'ont pas senti de différence.",
      ],
    },
    remote: {
      title: "Le télétravail",
      paragraphs: [
        "Chez Pellava, les salariés peuvent télétravailler jusqu'à trois jours par semaine, en accord avec leur responsable. Les nouveaux salariés travaillent au bureau pendant tout leur premier mois afin de faire connaissance avec leur équipe.",
        "Chaque équipe se retrouve au bureau le mercredi. Les salariés qui habitent à plus de 100 kilomètres du bureau peuvent convenir d'autres modalités avec les RH.",
      ],
    },
    lake: {
      title: "La qualité de l'eau du lac",
      paragraphs: [
        "Chaque été, des bénévoles mesurent l'eau de six plages autour du lac Tuuli. Cette année, en juin, l'eau était assez claire pour la baignade sur les six plages. En juillet, deux plages ont dû fermer pendant une semaine à cause des algues bleues.",
        "Les algues se développent plus vite dans l'eau chaude, et juillet a été le mois le plus chaud de l'été. La commune a demandé aux habitants de ne pas mettre d'engrais sur les pelouses proches de la rive.",
      ],
    },
    train: {
      title: "Les billets de train",
      paragraphs: [
        "Depuis mai, les voyageurs du train régional ne peuvent acheter leurs billets que dans l'application ou au distributeur de la gare ; les billets ne sont plus vendus à bord. Les voyageurs de plus de 65 ans peuvent encore acheter un billet au contrôleur s'ils paient par carte.",
        "Un billet simple coûte 4,50 euros dans l'application et 5,00 euros au distributeur. Les abonnements mensuels ne sont vendus que dans l'application.",
      ],
    },
  },

  statements: {
    ferry1: {
      text: "À partir du 1er mars, le ferry part plus souvent en semaine qu'avant.",
      why: "Il part toutes les 40 minutes au lieu de toutes les heures, donc plus souvent.",
    },
    ferry2: {
      text: "À partir du 1er mars, le ferry part toutes les 40 minutes le week-end.",
      why: "Le week-end, le ferry garde ses horaires avec un départ par heure.",
    },
    ferry3: {
      text: "Le service plus fréquent en semaine s'arrêtera après l'été.",
      why: "La compagnie n'a pas encore décidé, donc le texte ne permet pas de dire s'il s'arrêtera ou continuera.",
    },
    ferry4: {
      text: "Un billet acheté en février peut encore être utilisé en mai.",
      why: "Les billets achetés avant le 1er mars ne sont valables que jusqu'à la fin avril.",
    },
    plants1: {
      text: "Les salariés ont jugé les salles avec des plantes plus confortables.",
      why: "Les salles avec des plantes ont obtenu de meilleures notes pour le confort.",
    },
    plants2: {
      text: "Les réunions dans les salles avec des plantes ont semblé plus productives aux salariés.",
      why: "Il n'y a eu aucune différence dans la productivité que les gens attribuaient à leurs réunions.",
    },
    plants3: {
      text: "Les plantes sont la raison pour laquelle les salles ont été jugées plus confortables.",
      why: "Les salles avec des plantes avaient aussi des fenêtres, donc le texte ne permet pas de dire si ce sont les plantes ou les fenêtres qui ont fait la différence.",
    },
    plants4: {
      text: "Nordbyte compte plus de 100 salariés.",
      why: "L'entreprise compte 120 salariés.",
    },
    library1: {
      text: "Pendant l'essai, la bibliothèque ferme à 22 h le mardi.",
      why: "De septembre à novembre, elle est ouverte jusqu'à 22 h le mardi et le jeudi.",
    },
    library2: {
      text: "Actuellement, la bibliothèque ferme à 20 h le jeudi.",
      why: "22 h, c'est deux heures plus tard qu'aujourd'hui, donc elle ferme actuellement à 20 h.",
    },
    library3: {
      text: "Un enfant de 14 ans peut être seul à la bibliothèque à 21 h un jeudi d'octobre.",
      why: "Les enfants de moins de 15 ans ne peuvent rester après 20 h qu'accompagnés d'un adulte.",
    },
    library4: {
      text: "Les horaires élargis deviendront permanents.",
      why: "Cela dépend des visiteurs et du financement que la bibliothèque demandera ; le texte ne dit pas comment cela finira.",
    },
    cycling1: {
      text: "Un salarié qui travaille au bureau la majeure partie d'un mois et vient à vélo douze jours ce mois-là reçoit la prime.",
      why: "Douze jours, c'est au moins dix, et le salarié n'a pas travaillé surtout à domicile.",
    },
    cycling2: {
      text: "La prime est de 20 euros pour chaque jour où un salarié vient au travail à vélo.",
      why: "La prime est de 20 euros par mois, pas par jour.",
    },
    cycling3: {
      text: "Depuis le début du dispositif, moins de salariés viennent au travail en voiture.",
      why: "Réduire le coût du stationnement est un objectif du dispositif, mais le texte ne dit pas si l'usage de la voiture a baissé.",
    },
    cycling4: {
      text: "Réduire le coût du stationnement est l'un des objectifs du dispositif.",
      why: "Selon Vireo, le dispositif vise à réduire le coût du stationnement.",
    },
    rye1: {
      text: "Le nouveau pain de seigle contient moins de sel que l'ancien.",
      why: "Il contient 1,1 gramme de sel pour 100 grammes, contre 1,4 auparavant.",
    },
    rye2: {
      text: "La plupart des clients de la dégustation ont préféré l'ancien pain.",
      why: "Seuls 12 sur 50 ont préféré l'ancien pain ; 30 ont préféré le nouveau.",
    },
    rye3: {
      text: "Le nouveau pain coûte plus cher que l'ancien.",
      why: "Le prix reste le même.",
    },
    rye4: {
      text: "La levée plus longue rend le pain meilleur pour la santé.",
      why: "Le texte dit que la levée plus longue garde le goût ; il ne dit rien de la santé.",
    },
    remote1: {
      text: "Un nouveau salarié peut télétravailler pendant sa deuxième semaine.",
      why: "Les nouveaux salariés travaillent au bureau pendant tout leur premier mois.",
    },
    remote2: {
      text: "Un salarié qui habite à 150 kilomètres du bureau peut télétravailler quatre jours par semaine.",
      why: "Ce salarié peut convenir d'autres modalités avec les RH, mais le texte ne dit pas lesquelles.",
    },
    remote3: {
      text: "Les membres des équipes sont attendus au bureau le mercredi.",
      why: "Chaque équipe se retrouve au bureau le mercredi.",
    },
    remote4: {
      text: "Avec l'accord de son responsable, un salarié peut télétravailler trois jours par semaine.",
      why: "Les salariés peuvent télétravailler jusqu'à trois jours par semaine, en accord avec leur responsable.",
    },
    lake1: {
      text: "Les six plages ont été ouvertes pendant tout le mois de juillet.",
      why: "Deux plages ont été fermées une semaine en juillet.",
    },
    lake2: {
      text: "Cette année, juillet a été plus chaud que juin.",
      why: "Juillet a été le mois le plus chaud de l'été, donc plus chaud que juin.",
    },
    lake3: {
      text: "L'engrais des pelouses a provoqué les algues de juillet.",
      why: "La commune demande aux habitants de ne pas mettre d'engrais, mais le texte ne dit pas ce qui a provoqué les algues cette année.",
    },
    lake4: {
      text: "L'eau des plages est mesurée par des bénévoles.",
      why: "Chaque été, des bénévoles mesurent l'eau des six plages.",
    },
    train1: {
      text: "Un voyageur de 70 ans peut acheter un billet à bord et payer en espèces.",
      why: "Les voyageurs de plus de 65 ans ne peuvent acheter au contrôleur que s'ils paient par carte.",
    },
    train2: {
      text: "Un billet simple coûte moins cher dans l'application qu'au distributeur.",
      why: "Il coûte 4,50 euros dans l'application et 5,00 euros au distributeur.",
    },
    train3: {
      text: "On peut acheter un abonnement mensuel au distributeur de la gare.",
      why: "Les abonnements mensuels ne sont vendus que dans l'application.",
    },
    train4: {
      text: "La plupart des voyageurs achètent désormais leurs billets dans l'application.",
      why: "Le texte ne donne aucun chiffre sur la façon dont les voyageurs achètent leurs billets.",
    },
  },
};
