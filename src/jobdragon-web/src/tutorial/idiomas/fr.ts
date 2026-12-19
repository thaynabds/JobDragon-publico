// Tutoriel visuel en français. Traduction automatique : à relire par une personne de langue maternelle.
import type { Tutorial } from "../conteudo";

export const fr: Tutorial = {
  promptTitulo: "Prompt prêt pour votre IA",
  promptIntro: "Copiez ce texte et collez-le dans une IA qui dispose du MCP de Job Dragon. Elle met à jour votre compte étape par étape et demande votre confirmation avant tout envoi. Le prompt lui-même est en portugais.",
  copiar: "Copier",
  copiado: "Copié",
  titulo: "Comment utiliser Job Dragon",
  intro: "En trois parties, vous connectez votre IA, laissez Job Dragon préparer les candidatures avec vous aux commandes et lui demandez de surveiller les sites d'emploi.",
  visao: ["👤 Vous", "🐉 Job Dragon", "🤖 Votre IA", "🌐 Sites d'emploi"],
  ligacao: "Tutoriel visuel",
  partes: [
    {
      id: "ia",
      titulo: "1. Connecter votre IA (MCP)",
      intro: "Une fois l'IA connectée, vous demandez en langage simple : « liste mes offres », « postule aux meilleures », « surveille ces sources ».",
      fluxo: ["⚙️ Paramètres : créer un jeton", "🖥️ Terminal : connecter", "🤖 L'IA agit dans Job Dragon"],
      passos: [
        {
          titulo: "Créez un jeton",
          texto: "Ouvrez Paramètres → Intégrations et jetons d'accès → Créer un jeton (nom : « MCP pour Claude »). Copiez-le tout de suite : il n'apparaît qu'une fois.",
        },
        {
          titulo: "Connectez l'IA",
          texto: "Dans un terminal, dans le dossier du projet, exécutez la commande ci-dessous. Elle demande le jeton et n'affiche pas ce que vous tapez. Remplacez claude-desktop par claude-code, cursor ou json, selon l'application que vous utilisez.",
          codigo: "node scripts/conectar-mcp.mjs --cliente claude-desktop",
        },
        {
          titulo: "Testez",
          texto: "Redémarrez votre IA et demandez : « liste mes offres Job Dragon ». Si elle affiche la liste, la connexion fonctionne.",
        },
      ],
      aviso: "Ne collez jamais le jeton dans le chat de l'IA ni dans une commande du terminal : quiconque possède le jeton agit sur votre compte.",
    },
    {
      id: "candidatura",
      titulo: "2. Postuler automatiquement",
      intro: "Vous approuvez l'offre et Job Dragon prépare la candidature. L'extension remplit le formulaire ; la décision d'envoyer vous appartient toujours.",
      fluxo: ["🔎 Offre approuvée", "📝 L'extension remplit", "👀 Vous vérifiez", "📨 Envoyée"],
      passos: [
        {
          titulo: "Installez l'extension",
          texto: "Dans Chrome, ouvrez chrome://extensions, activez le Mode développeur et cliquez sur Charger l'extension non empaquetée. Choisissez le dossier extensao-navegador du projet.",
        },
        {
          titulo: "Configurez l'extension",
          texto: "Dans ses options, saisissez l'adresse https://jobdragon.works et votre jeton. Cliquez ensuite sur Autoriser la candidature en un clic.",
        },
        {
          titulo: "Choisissez les offres",
          texto: "Dans File de révision, approuvez les offres voulues. Elles passent dans Candidature automatique.",
        },
        {
          titulo: "Postulez",
          texto: "Dans Candidature automatique, cliquez sur Postuler. L'offre s'ouvre dans un nouvel onglet et l'extension remplit le formulaire avec votre profil.",
        },
        {
          titulo: "Vérifiez et envoyez",
          texto: "Relisez les réponses et cliquez sur envoyer dans le site lui-même. L'envoi automatique ne peut être activé qu'après quelques confirmations en un clic, et vous choisissez de l'activer en connaissance de cause.",
        },
      ],
      aviso: "L'extension ne remplit jamais les mots de passe, les CAPTCHA, les consentements, la carte ni les coordonnées bancaires. Elle remplit le reste et s'arrête lorsque la page affiche un CAPTCHA.",
    },
    {
      id: "vigiar",
      titulo: "3. Surveiller les sites d'emploi",
      intro: "Vous enregistrez les sites d'emploi des entreprises et Job Dragon les consulte de temps en temps. Les nouvelles offres qui vous correspondent arrivent dans la File de révision.",
      fluxo: ["🌐 Site de l'entreprise", "🔑 Les mots-clés filtrent", "⏱️ Consultation périodique", "📥 File de révision"],
      passos: [
        {
          titulo: "Ouvrez Sources surveillées",
          texto: "Dans le menu, cliquez sur Sources surveillées.",
        },
        {
          titulo: "Ajoutez la source",
          texto: "Donnez-lui un nom, choisissez le type et indiquez le board ou l'adresse (ex. : nubank). Vous pouvez en ajouter plusieurs à la fois.",
        },
        {
          titulo: "Choisissez les mots-clés et la fréquence",
          texto: "Des mots-clés comme « développeur java, back-end » ne laissent passer que ce qui vous intéresse. La fréquence définit quand Job Dragon consulte à nouveau.",
        },
        {
          titulo: "Reliez-la à un profil",
          texto: "Dans Profils qui utilisent ces sources, reliez la source au profil. C'est seulement ainsi que les offres trouvées apparaissent pour lui.",
        },
        {
          titulo: "Suivez",
          texto: "Utilisez Suspendre, Reprendre, Collecter maintenant et Historique quand vous voulez. Via l'IA, demandez : « surveille ces sources et prévieni-moi des nouvelles offres ».",
        },
      ],
      aviso: "Job Dragon ne lit que les offres publiques des sites. Il ne postule pas tout seul : vous vérifiez avant tout envoi.",
    },
  ],
};
