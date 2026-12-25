// Tutorial visual en español. Traducción automática: pendiente de revisión por una persona hablante nativa.
import type { Tutorial } from "../conteudo";

export const es: Tutorial = {
  promptTitulo: "Prompt listo para tu IA",
  promptIntro: "Copia este texto y pégalo en una IA que tenga el MCP de Job Dragon. Ella actualiza tu cuenta paso a paso y pide tu confirmación antes de enviar cualquier cosa. El propio prompt está en portugués.",
  copiar: "Copiar",
  copiado: "Copiado",
  titulo: "Cómo usar Job Dragon",
  intro: "En tres partes conectas tu IA, dejas que Job Dragon prepare candidaturas contigo al mando y haces que vigile los sitios de empleo.",
  visao: ["👤 Tú", "🐉 Job Dragon", "🤖 Tu IA", "🌐 Sitios de empleo"],
  ligacao: "Tutorial visual",
  partes: [
    {
      id: "ia",
      titulo: "1. Conecta tu IA (MCP)",
      intro: "Con la IA conectada, pides en lenguaje sencillo: “lista mis vacantes”, “postúlame a las mejores”, “vigila estas fuentes”.",
      fluxo: ["⚙️ Configuración: crear token", "🖥️ Terminal: conectar", "🤖 La IA actúa en Job Dragon"],
      passos: [
        {
          titulo: "Crea un token",
          texto: "Abre Configuración → Integraciones y tokens de acceso → Crear token (nombre: “MCP para Claude”). Cópialo en el momento: solo aparece una vez.",
        },
        {
          titulo: "Conecta la IA",
          texto: "En la terminal, dentro de la carpeta del proyecto, ejecuta el comando de abajo. Pide el token y no muestra lo que escribes. Cambia claude-desktop por claude-code, cursor o json, según la aplicación que uses.",
          codigo: "node scripts/conectar-mcp.mjs --cliente claude-desktop",
        },
        {
          titulo: "Prueba",
          texto: "Reinicia tu IA y pide: “lista mis vacantes de Job Dragon”. Si muestra la lista, está conectada.",
        },
      ],
      aviso: "Nunca pegues el token en el chat con la IA ni en un comando de la terminal: quien tiene el token actúa en tu cuenta.",
    },
    {
      id: "candidatura",
      titulo: "2. Postularte automáticamente",
      intro: "Apruebas la vacante y Job Dragon prepara la candidatura. La extensión rellena el formulario; la decisión de enviar sigue siendo tuya.",
      fluxo: ["🔎 Vacante aprobada", "📝 La extensión rellena", "👀 Tú revisas", "📨 Enviada"],
      passos: [
        {
          titulo: "Instala la extensión",
          texto: "En Chrome, abre chrome://extensions, activa el Modo de desarrollador y haz clic en Cargar descomprimida. Elige la carpeta extensao-navegador del proyecto.",
        },
        {
          titulo: "Configura la extensión",
          texto: "En sus opciones, escribe la dirección https://jobdragon.works y tu token. Luego haz clic en Permitir candidatura con un clic.",
        },
        {
          titulo: "Elige las vacantes",
          texto: "En Cola de revisión, aprueba las vacantes que quieras. Pasan a Candidatura automática.",
        },
        {
          titulo: "Postúlate",
          texto: "En Candidatura automática, haz clic en Postularme. La vacante se abre en una pestaña nueva y la extensión rellena el formulario con tu perfil.",
        },
        {
          titulo: "Revisa y envía",
          texto: "Revisa las respuestas y pulsa enviar en el propio sitio. El envío automático solo puede activarse tras algunas confirmaciones con un clic, y tú decides activarlo con un aviso.",
        },
      ],
      aviso: "La extensión nunca rellena contraseñas, CAPTCHA, consentimientos, tarjeta ni datos bancarios. Rellena el resto y se detiene cuando la página tiene un CAPTCHA.",
    },
    {
      id: "vigiar",
      titulo: "3. Vigilar sitios de empleo",
      intro: "Registras los sitios de empleo de las empresas y Job Dragon los revisa de vez en cuando. Las vacantes nuevas que te encajan llegan a la Cola de revisión.",
      fluxo: ["🌐 Sitio de la empresa", "🔑 Las palabras clave filtran", "⏱️ Revisión periódica", "📥 Cola de revisión"],
      passos: [
        {
          titulo: "Abre Fuentes vigiladas",
          texto: "En el menú, haz clic en Fuentes vigiladas.",
        },
        {
          titulo: "Añade la fuente",
          texto: "Ponle un nombre, elige el tipo e indica el board o la dirección (ej.: nubank). Puedes añadir varias a la vez.",
        },
        {
          titulo: "Elige palabras clave y frecuencia",
          texto: "Palabras clave como “desarrollador java, back-end” dejan pasar solo lo que te interesa. La frecuencia define cuándo Job Dragon vuelve a revisar.",
        },
        {
          titulo: "Vincúlala a un perfil",
          texto: "En Perfiles que usan estas fuentes, vincula la fuente al perfil. Solo así las vacantes encontradas aparecen para ese perfil.",
        },
        {
          titulo: "Haz seguimiento",
          texto: "Usa Pausar, Reanudar, Recoger ahora e Historial cuando quieras. Con la IA, pide: “vigila estas fuentes y avísame de las vacantes nuevas”.",
        },
      ],
      aviso: "Job Dragon solo lee las vacantes públicas de los sitios. No se postula solo: revisas antes de cualquier envío.",
    },
  ],
};
