// Tutorial visivo in italiano. Traduzione automatica: da rivedere con un madrelingua.
import type { Tutorial } from "../conteudo";

export const it: Tutorial = {
  promptTitulo: "Prompt pronto per la tua IA",
  promptIntro: "Copia questo testo e incollalo in un'IA che abbia l'MCP di Job Dragon. Aggiornerà il tuo account passo dopo passo e chiederà la tua conferma prima di inviare qualsiasi cosa. Il prompt stesso è in portoghese.",
  copiar: "Copia",
  copiado: "Copiato",
  titulo: "Come usare Job Dragon",
  intro: "In tre parti colleghi la tua IA, lasci che Job Dragon prepari le candidature con te al comando e gli chiedi di controllare i siti di lavoro.",
  visao: ["👤 Tu", "🐉 Job Dragon", "🤖 La tua IA", "🌐 Siti di lavoro"],
  ligacao: "Tutorial visivo",
  partes: [
    {
      id: "ia",
      titulo: "1. Collega la tua IA (MCP)",
      intro: "Con l'IA collegata, chiedi in linguaggio semplice: “elenca le mie offerte”, “candidami alle migliori”, “controlla queste fonti”.",
      fluxo: ["⚙️ Impostazioni: crea un token", "🖥️ Terminale: collega", "🤖 L'IA agisce in Job Dragon"],
      passos: [
        {
          titulo: "Crea un token",
          texto: "Apri Impostazioni → Integrazioni e token di accesso → Crea token (nome: “MCP per Claude”). Copialo subito: appare una sola volta.",
        },
        {
          titulo: "Collega l'IA",
          texto: "Nel terminale, dentro la cartella del progetto, esegui il comando qui sotto. Chiede il token e non mostra ciò che digiti. Sostituisci claude-desktop con claude-code, cursor o json, in base all'app che usi.",
          codigo: "node scripts/conectar-mcp.mjs --cliente claude-desktop",
        },
        {
          titulo: "Prova",
          texto: "Riavvia la tua IA e chiedi: “elenca le mie offerte di Job Dragon”. Se mostra l'elenco, è collegata.",
        },
      ],
      aviso: "Non incollare mai il token nella chat con l'IA né in un comando del terminale: chi ha il token agisce sul tuo account.",
    },
    {
      id: "candidatura",
      titulo: "2. Candidarsi automaticamente",
      intro: "Approvi l'offerta e Job Dragon prepara la candidatura. L'estensione compila il modulo; la decisione di inviare resta tua.",
      fluxo: ["🔎 Offerta approvata", "📝 L'estensione compila", "👀 Tu controlli", "📨 Inviata"],
      passos: [
        {
          titulo: "Installa l'estensione",
          texto: "In Chrome, apri chrome://extensions, attiva la Modalità sviluppatore e clicca su Carica estensione non compressa. Scegli la cartella extensao-navegador del progetto.",
        },
        {
          titulo: "Configura l'estensione",
          texto: "Nelle sue opzioni, inserisci l'indirizzo https://jobdragon.works e il tuo token. Poi clicca su Consenti candidatura con un clic.",
        },
        {
          titulo: "Scegli le offerte",
          texto: "In Coda di revisione, approva le offerte che vuoi. Passano in Candidatura automatica.",
        },
        {
          titulo: "Candidati",
          texto: "In Candidatura automatica, clicca su Candidati. L'offerta si apre in una nuova scheda e l'estensione compila il modulo con il tuo profilo.",
        },
        {
          titulo: "Controlla e invia",
          texto: "Controlla le risposte e premi invia sul sito stesso. L'invio automatico si può attivare solo dopo alcune conferme con un clic, e scegli tu di attivarlo con un avviso.",
        },
      ],
      aviso: "L'estensione non compila mai password, CAPTCHA, consensi, carta o dati bancari. Compila il resto e si ferma quando la pagina ha un CAPTCHA.",
    },
    {
      id: "vigiar",
      titulo: "3. Controllare i siti di lavoro",
      intro: "Registri i siti di lavoro delle aziende e Job Dragon li controlla di tanto in tanto. Le nuove offerte che ti corrispondono finiscono nella Coda di revisione.",
      fluxo: ["🌐 Sito dell'azienda", "🔑 Le parole chiave filtrano", "⏱️ Controllo periodico", "📥 Coda di revisione"],
      passos: [
        {
          titulo: "Apri Fonti monitorate",
          texto: "Nel menu, clicca su Fonti monitorate.",
        },
        {
          titulo: "Aggiungi la fonte",
          texto: "Dagli un nome, scegli il tipo e indica il board o l'indirizzo (es.: nubank). Puoi aggiungerne più di una alla volta.",
        },
        {
          titulo: "Scegli parole chiave e frequenza",
          texto: "Parole chiave come “sviluppatore java, back-end” fanno passare solo ciò che ti interessa. La frequenza stabilisce quando Job Dragon controlla di nuovo.",
        },
        {
          titulo: "Collegala a un profilo",
          texto: "In Profili che usano queste fonti, collega la fonte al profilo. Solo così le offerte trovate compaiono per quel profilo.",
        },
        {
          titulo: "Tieni traccia",
          texto: "Usa Pausa, Riprendi, Raccogli ora e Cronologia quando vuoi. Tramite l'IA, chiedi: “controlla queste fonti e avvisami delle offerte nuove”.",
        },
      ],
      aviso: "Job Dragon legge solo le offerte pubbliche dei siti. Non si candida da solo: tu controlli prima di qualsiasi invio.",
    },
  ],
};
