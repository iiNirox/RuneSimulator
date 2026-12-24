// =========================================================================
// i18n.js — Multi-Language Support (EN / ES / PT / AR)
// Translates static HTML, dynamic JS-rendered UI, attributes, tooltips,
// modals, calculators, Farm Guide, Pinned Runes, and Help Guides.
// =========================================================================
(function () {
  "use strict";

  const STORAGE_KEY = "ni_sim_language";
  const SUPPORTED_LANGS = ["en", "es", "pt", "fr", "ar"];
  let currentLang = "en";
  let isApplying = false;
  let observer = null;
  let pendingRaf = null;

  // Store canonical English source for each DOM Text node and Element attributes
  const textOrigMap = new WeakMap();
  const textLastOutMap = new WeakMap();
  const attrOrigMap = new WeakMap();
  const attrLastOutMap = new WeakMap();

  // =========================================================================
  // 1. EXACT PHRASE DICTIONARIES (ES / PT / AR)
  // =========================================================================
  const EXACT = {
    es: {
      // Header & Modes
      "Noob Incremental": "Noob Incremental",
      "Rune & Prism Simulator": "Simulador de Runas y Prismas",
      "Noob Incremental Simulator": "Simulador de Noob Incremental",
      "NI Rune & Prism Simulator": "Simulador de Runas y Prismas NI",
      by: "por",
      "Rune Mode": "Modo Runas",
      "Prism Mode": "Modo Prisma",
      Other: "Otros",
      Brightness: "Brillo",
      "Switch to Light Mode": "Cambiar a modo claro",
      "Switch to Dark Mode": "Cambiar a modo oscuro",
      "Toggle Dark / Light Mode": "Alternar modo oscuro / claro",
      "Adjust Light Mode brightness": "Ajustar brillo del modo claro",
      "Calculator Mode": "Modo de calculadora",

      // Footer
      "All Values and Calculations shown here are estimates and may not reflect actual gameplay. Use for reference only.":
        "Todos los valores y cálculos mostrados son estimaciones y pueden no reflejar el juego real. Úsalo solo como referencia.",
      Language: "Idioma",

      // Player Stats
      "Player Stats": "Estadísticas del Jugador",
      "Normal RPS": "RPS Normal",
      "Prism RPS": "RPS de Prisma",
      "Football RPS": "RPS de Fútbol",
      "Halloween RPS": "RPS de Halloween",
      "Thanksgiving RPS": "RPS de Acción de Gracias",
      "Christmas RPS": "RPS de Navidad",
      "Normal Rune Bulk": "Cantidad de Runas Normales",
      "Normal Rune Luck (×)": "Suerte de Runas Normales (×)",
      "Normal Rune Speed (s)": "Velocidad de Runas Normales (s)",
      "Prism Rune Bulk": "Cantidad de Runas de Prisma",
      "Prism Rune Luck (×)": "Suerte de Runas de Prisma (×)",
      "Prism Rune Speed (s)": "Velocidad de Runas de Prisma (s)",
      "Football Rune Bulk": "Cantidad de Runas de Fútbol",
      "Football Rune Luck (×)": "Suerte de Runas de Fútbol (×)",
      "Football Rune Speed (s)": "Velocidad de Runas de Fútbol (s)",
      "Halloween Rune Bulk": "Cantidad de Runas de Halloween",
      "Halloween Rune Luck (×)": "Suerte de Runas de Halloween (×)",
      "Halloween Rune Speed (s)": "Velocidad de Runas de Halloween (s)",
      "Thanksgiving Rune Bulk": "Cantidad de Runas de Acción de Gracias",
      "Thanksgiving Rune Luck (×)": "Suerte de Runas de Acción de Gracias (×)",
      "Thanksgiving Rune Speed (s)":
        "Velocidad de Runas de Acción de Gracias (s)",
      "Christmas Rune Bulk": "Cantidad de Runas de Navidad",
      "Christmas Rune Luck (×)": "Suerte de Runas de Navidad (×)",
      "Christmas Rune Speed (s)": "Velocidad de Runas de Navidad (s)",
      BULK: "CANT.",
      LUCK: "SUERTE",
      SPEED: "VEL.",
      "Luck = 1": "Suerte = 1",
      "Luck = 1: ON": "Suerte = 1: SÍ",
      "Luck = 1: OFF": "Suerte = 1: NO",
      "Toggle active Rune Luck = 1 without overwriting input":
        "Activar Suerte de Runa = 1 sin sobrescribir el valor",
      "Current Friend Boost": "Impulso de Amigos Actual",
      "Current Friend Boost percentage":
        "Porcentaje actual de Impulso de Amigos",
      Set: "Fijar",
      "Set ✓": "Fijado ✓",
      "Set current Rune Bulk & Friend Boost as your base":
        "Fijar la Cantidad de Runas y el Impulso de Amigos actuales como base",
      "Base not set — click Set": "Base sin fijar — haz clic en Fijar",
      "Bulk changed — adjust FB slider & press Set":
        "La cantidad cambió — ajusta el deslizador de IA y pulsa Fijar",
      "Set slider & press Set to lock base":
        "Ajusta el deslizador y pulsa Fijar para bloquear la base",
      "Raw RPS": "RPS Base",
      "FB Boosted RPS": "RPS con IA",
      "Active Luck": "Suerte Activa",

      // Rune Selection
      "Rune Selection": "Selección de Runa",
      Realm: "Reino",
      "Opening Rune": "Runa a Abrir",
      "Select Rune": "Seleccionar Runa",
      "Noobinials ignore luck": "Los Noobinials ignoran la suerte",
      "Full Luck": "Suerte Total",
      "All non-Common rarities scale at full 1.0x Luck exponent":
        "Todas las rarezas no Comunes escalan con exponente de Suerte 1.0x",

      // Rune Pool & Tabs & Pinned Runes
      "Rune Pool": "Lista de Runas",
      "Farm Guide": "Guía de Farmeo",
      "Rune Pool Views": "Vistas de la Lista de Runas",
      "Pinned Runes": "Runas Fijadas",
      "Sorted by easiest to get": "Ordenado de más fácil a más difícil",
      "Sorted by Easiest to Get": "Ordenado de más fácil a más difícil",
      "Pin limit reached (15/15) — unpin a rune first.":
        "Límite de fijadas alcanzado (15/15) — desfija una runa primero.",
      "Pin limit reached (15/15)": "Límite de fijadas alcanzado (15/15)",
      "Pin rune": "Fijar runa",
      "Unpin rune": "Desfijar runa",
      Clear: "Limpiar",
      "Clear All": "Limpiar Todo",
      Math: "Mates",
      Odds: "Prob.",
      "Toggle between single expected ETA and Lucky / Median / Unlucky percentiles":
        "Alternar entre tiempo esperado y percentiles Suertudo / Mediana / Sin suerte",
      Rune: "Runa",
      "Base Chance": "Prob. Base",
      "Current Chance": "Prob. Actual",
      "Drops/s": "Obt./s",
      "Expected drops per second": "Obtenciones esperadas por segundo",
      "Est. Time": "Tiempo Est.",
      ETA: "ETA",
      Forever: "Nunca",
      Instant: "Instantáneo",

      // Farm Guide
      "Prestige (empty = All Non-Event)": "Prestigio (vacío = Sin Evento)",
      "Auto (All)": "Auto (Todo)",
      "Clear prestige to show all non-event runes":
        "Borrar prestigio para mostrar todas las runas sin evento",
      "Target Stats (select 1 or more)":
        "Estadísticas Objetivo (elige 1 o más)",
      "+ Event Stats": "+ Est. de Evento",
      "Smart RPS Window": "Ventana RPS Inteligente",
      "Smart RPS farming window used to estimate reachable rune levels":
        "Ventana de farmeo RPS usada para estimar los niveles alcanzables",
      "Use the level set in Current Level":
        "Usar el nivel puesto en Nivel Actual",
      "All Non-Event (hiding <3s max)": "Sin Evento (ocultando máx. <3s)",
      "← Prev": "← Ant.",
      "Next →": "Sig. →",
      "Page 1 / 1": "Página 1 / 1",
      "Checking rune stats via Cloudflare Worker…":
        "Comprobando estadísticas desde Cloudflare Worker…",
      "Too many requests — slow down a moment.":
        "Demasiadas solicitudes — espera un momento.",
      "No runes match the selected filters.":
        "Ninguna runa coincide con los filtros seleccionados.",

      // Guide Stat Labels
      "Rune Bulk": "Cant. Runas",
      "Rune Luck": "Suerte Runas",
      "Tier Luck": "Suerte Nivel",
      "Tier Bulk": "Cant. Nivel",
      Prism: "Prisma",
      Oofs: "Oofs",
      "Prism Bulk": "Cant. Prisma",
      "Prism Luck": "Suerte Prisma",
      "Football Bulk": "Cant. Fútbol",
      "Football Luck": "Suerte Fútbol",
      "Halloween Bulk": "Cant. Halloween",
      "Halloween Luck": "Suerte Halloween",
      "Spooky Oofs": "Oofs Espeluznantes",
      "Thanksgiving Bulk": "Cant. Acción de Gracias",
      "Thanksgiving Luck": "Suerte Acción de Gracias",
      "Turkey Oofs": "Oofs de Pavo",
      "Christmas Bulk": "Cant. Navidad",
      "Christmas Luck": "Suerte Navidad",

      // Rune Target Level
      "Rune Target Level": "Nivel Objetivo de Runa",
      Level: "Nivel",
      Copies: "Copias",
      "View Rune": "Ver Runa",
      "Current Level (0–500)": "Nivel Actual (0–500)",
      "Target Level (1–500)": "Nivel Objetivo (1–500)",
      "Current Copies": "Copias Actuales",
      "Target Copies": "Copias Objetivo",
      CURR: "ACT.",
      LVL: "NIV.",
      QTY: "CANT.",
      MAX: "MÁX",
      "Set to max level": "Establecer al nivel máximo",
      Target: "Objetivo",
      "No stat data available for this rune.":
        "No hay datos de estadísticas disponibles para esta runa.",
      "Rune stats API not configured yet.":
        "La API de estadísticas de runas aún no está configurada.",
      "Loading stats...": "Cargando estadísticas...",
      "Enter valid levels": "Introduce niveles válidos",
      "Enter valid copy amounts": "Introduce cantidades de copias válidas",
      "Target copies must be greater than zero.":
        "Las copias objetivo deben ser mayores que cero.",
      "Travel back in time to achieve that":
        "Viaja atrás en el tiempo para lograr eso",
      "0s (Already Reached)": "0s (Ya Alcanzado)",

      // Rolling Simulator
      "Rolling Simulator": "Simulador de Tiradas",
      IDLE: "INACTIVO",
      RUNNING: "ACTIVO",
      "Roll Amount:": "Cantidad de Tiradas:",
      "Roll Once (": "Tirar Una Vez (",
      "Start Auto-Open": "Iniciar Auto-Apertura",
      "Stop Auto-Open": "Detener Auto-Apertura",
      "Reset Stats": "Reiniciar Estadísticas",
      "Fast-forward:": "Avance rápido:",
      "Ready to roll": "Listo para tirar",
      "Runes Opened": "Runas Abiertas",
      "Simulated Time": "Tiempo Simulado",
      "All Rolled Runes": "Todas las Runas Obtenidas",
      "No rolls recorded in this session":
        "No hay tiradas registradas en esta sesión",

      // Rune Sacrifice
      "Rune Sacrifice": "Sacrificio de Runa",
      "Sacrifice Rune": "Runa de Sacrificio",
      "Select Sacrifice Rune": "Seleccionar Runa de Sacrificio",
      "Search sacrifice rune or pack...":
        "Buscar runa o paquete de sacrificio...",
      "Close picker": "Cerrar selector",
      "Current Level (1–100)": "Nivel Actual (1–100)",
      "Wanted Level (1–100)": "Nivel Deseado (1–100)",
      WANT: "DES.",
      "Estimated Time (Lvl 1 → Lvl 100)": "Tiempo Estimado (Niv. 1 → Niv. 100)",
      "Enter a valid level number": "Introduce un número de nivel válido",

      // Prism Mode — Prism Income & Passive
      "Prism Income": "Ingresos de Prisma",
      "Set your Prism RPS by selecting a prism rune":
        "Configura tu RPS de Prisma seleccionando una runa de prisma",
      "Prism / Cycle": "Prisma / Ciclo",
      "Cycle Length (s)": "Duración del Ciclo (s)",
      "Weekend Boosted Prism": "Prisma con Impulso de Fin de Semana",
      "(1.5× Prisms)": "(1.5× Prismas)",
      "Use Normal Prism / Cycle": "Usar Prisma / Ciclo Normal",
      "Use Weekend Boosted Prism": "Usar Prisma de Fin de Semana",
      "Use Weekend Boosted Prism (1.5×)": "Usar Prisma de Fin de Semana (1.5×)",
      "Prism / Sec": "Prisma / Seg",
      Cycle: "Ciclo",
      "Auto (1.5×)": "Auto (1.5×)",
      "Passive Prism Income": "Ingresos Pasivos de Prisma",
      "Time Duration": "Duración de Tiempo",
      SPAN: "TIEMPO",
      TIME: "TIEMPO",
      "Presets:": "Preajustes:",
      "Supports combined formats e.g. 2d 4h 30m":
        "Admite formatos combinados, p. ej. 2d 4h 30m",
      "Include Weekend Boost": "Incluir Impulso de Fin de Semana",
      "Weekend Boost Time": "Tiempo de Impulso de Fin de Semana",
      "(1.5×, max 52h)": "(1.5×, máx. 52h)",
      WKND: "FINDE",
      "Max 2d 4h (52h)": "Máx. 2d 4h (52h)",
      "Prism Generated": "Prisma Generado",

      // Prism Mode — Chest Estimator & Expedition & Capsule
      "Chest Estimator": "Estimador de Cofres",
      "Normal Chest": "Cofre Normal",
      "Golden Chest": "Cofre Dorado",
      "Diamond Chest": "Cofre de Diamante",
      "T1 Trial Chest": "Cofre de Prueba T1",
      "T2 Trial Chest": "Cofre de Prueba T2",
      "T3 Trial Chest": "Cofre de Prueba T3",
      "Claimed in Weekend boost": "Reclamado con impulso de fin de semana",
      Open: "Abrir",
      Reset: "Reiniciar",
      Reward: "Recompensa",
      "Expected Total": "Total Esperado",
      "Expedition Prism Estimation": "Estimación de Prisma en Expedición",
      "Estimations may be inaccurate, use to get a general idea of your prism gain.":
        "Las estimaciones pueden ser imprecisas; úsalas para tener una idea general de tu ganancia de prisma.",
      "Expedition Time": "Tiempo de Expedición",
      "Toggle all expeditions": "Alternar todas las expediciones",
      Expedition: "Expedición",
      "Expected Prism": "Prisma Esperado",
      "Include in Total": "Incluir en el Total",
      "Capsule Calculator": "Calculadora de Cápsulas",
      "Capsule Pack": "Paquete de Cápsulas",
      "Capsule Bulk": "Cantidad de Cápsulas",
      "Capsule Luck": "Suerte de Cápsulas",
      "Minion Master Gamepass": "Pase de Juego Minion Master",
      "Opens 25% faster (1.175s → 0.94s per open)":
        "Abre un 25% más rápido (1.175s → 0.94s por apertura)",
      "Open Rate": "Velocidad de Apertura",
      "Cost / Sec": "Costo / Seg",
      "Unit Cost": "Costo Unitario",
      "Est. Cost": "Costo Est.",
      "Secret pity is factored into expected time & currency.":
        "La piedad secreta se incluye en el tiempo y la moneda esperados.",
      Minion: "Súbdito",

      // Other Mode — UI Upgrade Tree & Calculators
      "UI Upgrade Tree": "Árbol de Mejoras de IU",
      "Prism UI Upgrade Tree": "Árbol de Mejoras de Prisma",
      Main: "Principal",
      Football: "Fútbol",
      Halloween: "Halloween",
      Gingerbread: "Pan de Jengibre",
      Hacker: "Hacker",
      "Select UI Upgrade Tree": "Seleccionar Árbol de Mejoras",
      "Main (Prism) UI Upgrade Tree": "Árbol de Mejoras Principal (Prisma)",
      "Football (Goals) UI Upgrade Tree": "Árbol de Mejoras de Fútbol (Goles)",
      "Halloween (Candy Corn) UI Upgrade Tree":
        "Árbol de Mejoras de Halloween (Dulces)",
      "Gingerbread UI Upgrade Tree": "Árbol de Mejoras de Pan de Jengibre",
      "Hacker (Hack Points) UI Upgrade Tree":
        "Árbol de Mejoras de Hacker (Puntos de Hack)",
      "Search upgrades...": "Buscar mejoras...",
      "Mark All": "Marcar Todo",
      "Mark Maxed": "Marcar al Máx.",
      "Center Start": "Centrar Inicio",
      "Fit All": "Ajustar Todo",
      "Zoom In": "Acercar",
      "Zoom Out": "Alejar",
      "Maxed:": "Al Máx.:",
      "Remaining:": "Restante:",
      "Cost:": "Costo:",
      "Base Cost:": "Costo Base:",
      "Max Level:": "Nivel Máx.:",
      "Max Boost:": "Mejora Máx.:",
      "Stat Boost": "Mejora de Estadística",
      "Drag to pan, scroll to zoom, and hover any tile for cost & Total":
        "Arrastra para mover, desplaza para hacer zoom y pasa el cursor por cualquier casilla para ver el costo y el total",
      "⚠️ Note: Displayed costs are base costs only — there is no way to log all costs for now.":
        "⚠️ Nota: Los costos mostrados son solo costos base — por ahora no es posible registrar todos los costos.",
      Calculators: "Calculadoras",
      "Factory Calculator": "Calculadora de Fábricas",
      "Factories / sec": "Fábricas / seg",
      "Desired Tier": "Nivel Deseado",
      "Tier Boosts": "Impulsos de Nivel",
      "T2 Gen": "Gen. T2",
      "T3 Gen": "Gen. T3",
      "Generates T1, T2 & T3 simultaneously":
        "Genera T1, T2 y T3 simultáneamente",
      "Generates T1 & T2 simultaneously": "Genera T1 y T2 simultáneamente",
      "Generates T1 & T3 simultaneously": "Genera T1 y T3 simultáneamente",
      "Generates T1 only (merges upward)":
        "Genera solo T1 (se fusiona hacia arriba)",
      "Total T1-Eq Needed": "Total Eq-T1 Necesario",
      "Time to Max All": "Tiempo para Maximizar Todo",
      Tier: "Nivel",
      "Max Needed": "Máx. Necesario",
      Time: "Tiempo",
      "Yin / Yang Ascension": "Ascensión Yin / Yang",
      "Yin Level": "Nivel Yin",
      "Yang Level": "Nivel Yang",
      "Chronos Core": "Núcleo Chronos",
      Current: "Actual",
      GAIN: "GAN.",
      "Total Chi Needed": "Total de Chi Necesario",
      "to Max.": "al Máx.",
      Roll: "Tirar",

      // Help Modal & Guides
      Guide: "Guía",
      "Close guide": "Cerrar guía",
      "Reset to 100%": "Restablecer al 100%",
      "Player Stats — Friend Boost (FB)":
        "Estadísticas del Jugador — Impulso de Amigos (IA)",
      "Rune Target Level — Level & Copies Modes":
        "Nivel Objetivo de Runa — Modos Nivel y Copias",
      "Enter your current in-game": "Introduce tu valor actual en el juego de",
      and: "y",
      "then slide": "luego desliza",
      "to match your current in-game Friend Boost %.":
        "para igualar tu porcentaje actual de Impulso de Amigos en el juego.",
      Click: "Haz clic en",
      "to lock your current Bulk and Friend Boost as your baseline (it will show":
        "para fijar tu Cantidad y tu Impulso de Amigos actuales como base (mostrará",
      "along with your Raw RPS and FB Boosted RPS).":
        "junto con tu RPS Base y tu RPS con IA).",
      Slide: "Desliza",
      "to any other percentage (for example,":
        "a cualquier otro porcentaje (por ejemplo,",
      ") to see your": ") para ver tu",
      "rescale automatically.": "recalcularse automáticamente.",
      "Pick a rune and stay on": "Elige una runa y mantente en el modo",
      "mode to enter your": "para introducir tu",
      "(or press": "(o pulsa",
      "to fill the cap).": "para rellenar el máximo).",
      "Switch to": "Cambia al modo",
      "mode to calculate directly by copy counts instead of levels (supports shorthand like":
        "para calcular directamente por cantidad de copias en lugar de niveles (admite abreviaturas como",
      or: "o",
      Tick: "Marca",
      "to preview the rune card on the right with its stats at your target level and the":
        "para previsualizar la tarjeta de la runa a la derecha con sus estadísticas en tu nivel objetivo y la barra de",
      "0 / next-level copies": "0 / copias del siguiente nivel",
      "bar.": ".",
      "Enter how many of each chest type you plan to open, tick":
        "Introduce cuántos cofres de cada tipo planeas abrir, marca",
      "if opening during a weekend event, and press":
        "si los abres durante un evento de fin de semana, y pulsa",
      "Check the": "Revisa el desglose de",
      "Reward / Expected Total": "Recompensa / Total Esperado",
      "breakdown below to see your expected Prisms, Enchant Shards, Dice, and other drops across all entered chests.":
        "abajo para ver los Prismas, Fragmentos de Encantamiento, Dados y demás recompensas esperadas de todos los cofres.",
      "Click the": "Haz clic en el selector",
      "selector to choose your rune, enter your":
        "para elegir tu runa, introduce tu",
      "and read the estimated farming time and copies needed below.":
        "y consulta abajo el tiempo estimado de farmeo y las copias necesarias.",
      "Enter your farming": "Introduce tu",
      "(or click a preset), optionally tick":
        "de farmeo (o elige un preajuste), marca opcionalmente",
      "and set your": "y ajusta tu",
      "(up to 52h), and read your total": "(hasta 52h), y consulta tu total de",
      "below.": "abajo.",

      // Common rarities
      Common: "Común",
      Uncommon: "Poco Común",
      Rare: "Rara",
      Epic: "Épica",
      Legendary: "Legendaria",
      Mythical: "Mítica",
      Secret: "Secreta",
      Exotic: "Exótica",
    },

    pt: {
      // Header & Modes
      "Noob Incremental": "Noob Incremental",
      "Rune & Prism Simulator": "Simulador de Runas e Prismas",
      "Noob Incremental Simulator": "Simulador de Noob Incremental",
      "NI Rune & Prism Simulator": "Simulador de Runas e Prismas NI",
      by: "por",
      "Rune Mode": "Modo Runas",
      "Prism Mode": "Modo Prisma",
      Other: "Outros",
      Brightness: "Brilho",
      "Switch to Light Mode": "Mudar para modo claro",
      "Switch to Dark Mode": "Mudar para modo escuro",
      "Toggle Dark / Light Mode": "Alternar modo escuro / claro",
      "Adjust Light Mode brightness": "Ajustar brilho do modo claro",
      "Calculator Mode": "Modo da calculadora",

      // Footer
      "All Values and Calculations shown here are estimates and may not reflect actual gameplay. Use for reference only.":
        "Todos os valores e cálculos exibidos são estimativas e podem não refletir o jogo real. Use apenas como referência.",
      Language: "Idioma",

      // Player Stats
      "Player Stats": "Estatísticas do Jogador",
      "Normal RPS": "RPS Normal",
      "Prism RPS": "RPS de Prisma",
      "Football RPS": "RPS de Futebol",
      "Halloween RPS": "RPS de Halloween",
      "Thanksgiving RPS": "RPS de Ação de Graças",
      "Christmas RPS": "RPS de Natal",
      "Normal Rune Bulk": "Quantidade de Runas Normais",
      "Normal Rune Luck (×)": "Sorte de Runas Normais (×)",
      "Normal Rune Speed (s)": "Velocidade de Runas Normais (s)",
      "Prism Rune Bulk": "Quantidade de Runas de Prisma",
      "Prism Rune Luck (×)": "Sorte de Runas de Prisma (×)",
      "Prism Rune Speed (s)": "Velocidade de Runas de Prisma (s)",
      "Football Rune Bulk": "Quantidade de Runas de Futebol",
      "Football Rune Luck (×)": "Sorte de Runas de Futebol (×)",
      "Football Rune Speed (s)": "Velocidade de Runas de Futebol (s)",
      "Halloween Rune Bulk": "Quantidade de Runas de Halloween",
      "Halloween Rune Luck (×)": "Sorte de Runas de Halloween (×)",
      "Halloween Rune Speed (s)": "Velocidade de Runas de Halloween (s)",
      "Thanksgiving Rune Bulk": "Quantidade de Runas de Ação de Graças",
      "Thanksgiving Rune Luck (×)": "Sorte de Runas de Ação de Graças (×)",
      "Thanksgiving Rune Speed (s)":
        "Velocidade de Runas de Ação de Graças (s)",
      "Christmas Rune Bulk": "Quantidade de Runas de Natal",
      "Christmas Rune Luck (×)": "Sorte de Runas de Natal (×)",
      "Christmas Rune Speed (s)": "Velocidade de Runas de Natal (s)",
      BULK: "QTD.",
      LUCK: "SORTE",
      SPEED: "VEL.",
      "Luck = 1": "Sorte = 1",
      "Luck = 1: ON": "Sorte = 1: SIM",
      "Luck = 1: OFF": "Sorte = 1: NÃO",
      "Toggle active Rune Luck = 1 without overwriting input":
        "Alternar Sorte de Runa = 1 sem sobrescrever o valor",
      "Current Friend Boost": "Bônus de Amigos Atual",
      "Current Friend Boost percentage": "Porcentagem atual do Bônus de Amigos",
      Set: "Definir",
      "Set ✓": "Definido ✓",
      "Set current Rune Bulk & Friend Boost as your base":
        "Definir a Quantidade de Runas e o Bônus de Amigos atuais como base",
      "Base not set — click Set": "Base não definida — clique em Definir",
      "Bulk changed — adjust FB slider & press Set":
        "Quantidade alterada — ajuste o controle de BA e clique em Definir",
      "Set slider & press Set to lock base":
        "Ajuste o controle e clique em Definir para travar a base",
      "Raw RPS": "RPS Base",
      "FB Boosted RPS": "RPS com BA",
      "Active Luck": "Sorte Ativa",

      // Rune Selection
      "Rune Selection": "Seleção de Runa",
      Realm: "Reino",
      "Opening Rune": "Runa de Abertura",
      "Select Rune": "Selecionar Runa",
      "Noobinials ignore luck": "Noobinials ignoram a sorte",
      "Full Luck": "Sorte Total",
      "All non-Common rarities scale at full 1.0x Luck exponent":
        "Todas as raridades não Comuns escalam com expoente de Sorte 1.0x",

      // Rune Pool & Tabs & Pinned Runes
      "Rune Pool": "Lista de Runas",
      "Farm Guide": "Guia de Farm",
      "Rune Pool Views": "Visualizações da Lista de Runas",
      "Pinned Runes": "Runas Fixadas",
      "Sorted by easiest to get": "Ordenado da mais fácil de obter",
      "Sorted by Easiest to Get": "Ordenado da mais fácil de obter",
      "Pin limit reached (15/15) — unpin a rune first.":
        "Limite de fixadas atingido (15/15) — desafixe uma runa primeiro.",
      "Pin limit reached (15/15)": "Limite de fixadas atingido (15/15)",
      "Pin rune": "Fixar runa",
      "Unpin rune": "Desafixar runa",
      Clear: "Limpar",
      "Clear All": "Limpar Tudo",
      Math: "Mat.",
      Odds: "Prob.",
      "Toggle between single expected ETA and Lucky / Median / Unlucky percentiles":
        "Alternar entre tempo esperado e percentis Sortudo / Mediana / Azarado",
      Rune: "Runa",
      "Base Chance": "Chance Base",
      "Current Chance": "Chance Atual",
      "Drops/s": "Obt./s",
      "Expected drops per second": "Obtenções esperadas por segundo",
      "Est. Time": "Tempo Est.",
      ETA: "ETA",
      Forever: "Nunca",
      Instant: "Instantâneo",

      // Farm Guide
      "Prestige (empty = All Non-Event)": "Prestígio (vazio = Sem Evento)",
      "Auto (All)": "Auto (Tudo)",
      "Clear prestige to show all non-event runes":
        "Limpar prestígio para exibir todas as runas sem evento",
      "Target Stats (select 1 or more)": "Atributos Alvo (selecione 1 ou mais)",
      "+ Event Stats": "+ Atr. de Evento",
      "Smart RPS Window": "Janela RPS Inteligente",
      "Smart RPS farming window used to estimate reachable rune levels":
        "Janela de farm RPS usada para estimar os níveis alcançáveis",
      "Use the level set in Current Level":
        "Usar o nível definido em Nível Atual",
      "All Non-Event (hiding <3s max)": "Sem Evento (ocultando máx. <3s)",
      "← Prev": "← Ant.",
      "Next →": "Próx. →",
      "Page 1 / 1": "Página 1 / 1",
      "Checking rune stats via Cloudflare Worker…":
        "Verificando atributos via Cloudflare Worker…",
      "Too many requests — slow down a moment.":
        "Muitas solicitações — aguarde um momento.",
      "No runes match the selected filters.":
        "Nenhuma runa corresponde aos filtros selecionados.",

      // Guide Stat Labels
      "Rune Bulk": "Qtd. Runas",
      "Rune Luck": "Sorte Runas",
      "Tier Luck": "Sorte Tier",
      "Tier Bulk": "Qtd. Tier",
      Prism: "Prisma",
      Oofs: "Oofs",
      "Prism Bulk": "Qtd. Prisma",
      "Prism Luck": "Sorte Prisma",
      "Football Bulk": "Qtd. Futebol",
      "Football Luck": "Sorte Futebol",
      "Halloween Bulk": "Qtd. Halloween",
      "Halloween Luck": "Sorte Halloween",
      "Spooky Oofs": "Oofs Assustadores",
      "Thanksgiving Bulk": "Qtd. Ação de Graças",
      "Thanksgiving Luck": "Sorte Ação de Graças",
      "Turkey Oofs": "Oofs de Peru",
      "Christmas Bulk": "Qtd. Natal",
      "Christmas Luck": "Sorte Natal",

      // Rune Target Level
      "Rune Target Level": "Nível Alvo da Runa",
      Level: "Nível",
      Copies: "Cópias",
      "View Rune": "Ver Runa",
      "Current Level (0–500)": "Nível Atual (0–500)",
      "Target Level (1–500)": "Nível Alvo (1–500)",
      "Current Copies": "Cópias Atuais",
      "Target Copies": "Cópias Alvo",
      CURR: "ATUAL",
      LVL: "NÍV.",
      QTY: "QTD.",
      MAX: "MÁX",
      "Set to max level": "Definir para o nível máximo",
      Target: "Alvo",
      "No stat data available for this rune.":
        "Nenhum dado de atributo disponível para esta runa.",
      "Rune stats API not configured yet.":
        "A API de atributos de runas ainda não está configurada.",
      "Loading stats...": "Carregando atributos...",
      "Enter valid levels": "Insira níveis válidos",
      "Enter valid copy amounts": "Insira quantidades de cópias válidas",
      "Target copies must be greater than zero.":
        "As cópias alvo devem ser maiores que zero.",
      "Travel back in time to achieve that":
        "Viaje no tempo para conseguir isso",
      "0s (Already Reached)": "0s (Já Alcançado)",

      // Rolling Simulator
      "Rolling Simulator": "Simulador de Giros",
      IDLE: "PARADO",
      RUNNING: "ATIVO",
      "Roll Amount:": "Qtd. de Giros:",
      "Roll Once (": "Girar Uma Vez (",
      "Start Auto-Open": "Iniciar Auto-Abertura",
      "Stop Auto-Open": "Parar Auto-Abertura",
      "Reset Stats": "Redefinir Estatísticas",
      "Fast-forward:": "Avançar:",
      "Ready to roll": "Pronto para girar",
      "Runes Opened": "Runas Abertas",
      "Simulated Time": "Tempo Simulado",
      "All Rolled Runes": "Todas as Runas Obtidas",
      "No rolls recorded in this session":
        "Nenhum giro registrado nesta sessão",

      // Rune Sacrifice
      "Rune Sacrifice": "Sacrifício de Runa",
      "Sacrifice Rune": "Runa de Sacrifício",
      "Select Sacrifice Rune": "Selecionar Runa de Sacrifício",
      "Search sacrifice rune or pack...":
        "Pesquisar runa ou pacote de sacrifício...",
      "Close picker": "Fechar seletor",
      "Current Level (1–100)": "Nível Atual (1–100)",
      "Wanted Level (1–100)": "Nível Desejado (1–100)",
      WANT: "DES.",
      "Estimated Time (Lvl 1 → Lvl 100)": "Tempo Estimado (Nív. 1 → Nív. 100)",
      "Enter a valid level number": "Insira um número de nível válido",

      // Prism Mode
      "Prism Income": "Renda de Prisma",
      "Set your Prism RPS by selecting a prism rune":
        "Defina seu RPS de Prisma selecionando uma runa de prisma",
      "Prism / Cycle": "Prisma / Ciclo",
      "Cycle Length (s)": "Duração do Ciclo (s)",
      "Weekend Boosted Prism": "Prisma com Bônus de Fim de Semana",
      "(1.5× Prisms)": "(1.5× Prismas)",
      "Use Normal Prism / Cycle": "Usar Prisma / Ciclo Normal",
      "Use Weekend Boosted Prism": "Usar Prisma de Fim de Semana",
      "Use Weekend Boosted Prism (1.5×)": "Usar Prisma de Fim de Semana (1.5×)",
      "Prism / Sec": "Prisma / Seg",
      Cycle: "Ciclo",
      "Auto (1.5×)": "Auto (1.5×)",
      "Passive Prism Income": "Renda Passiva de Prisma",
      "Time Duration": "Duração de Tempo",
      SPAN: "TEMPO",
      TIME: "TEMPO",
      "Presets:": "Predefinições:",
      "Supports combined formats e.g. 2d 4h 30m":
        "Suporta formatos combinados, ex.: 2d 4h 30m",
      "Include Weekend Boost": "Incluir Bônus de Fim de Semana",
      "Weekend Boost Time": "Tempo de Bônus de Fim de Semana",
      "(1.5×, max 52h)": "(1.5×, máx. 52h)",
      WKND: "FDS",
      "Max 2d 4h (52h)": "Máx. 2d 4h (52h)",
      "Prism Generated": "Prisma Gerado",

      // Chest, Expedition, Capsule
      "Chest Estimator": "Estimador de Baús",
      "Normal Chest": "Baú Normal",
      "Golden Chest": "Baú Dourado",
      "Diamond Chest": "Baú de Diamante",
      "T1 Trial Chest": "Baú de Prova T1",
      "T2 Trial Chest": "Baú de Prova T2",
      "T3 Trial Chest": "Baú de Prova T3",
      "Claimed in Weekend boost": "Resgatado no bônus de fim de semana",
      Open: "Abrir",
      Reset: "Redefinir",
      Reward: "Recompensa",
      "Expected Total": "Total Esperado",
      "Expedition Prism Estimation": "Estimativa de Prisma em Expedição",
      "Estimations may be inaccurate, use to get a general idea of your prism gain.":
        "As estimativas podem ser imprecisas; use para ter uma ideia geral do seu ganho de prisma.",
      "Expedition Time": "Tempo de Expedição",
      "Toggle all expeditions": "Alternar todas as expedições",
      Expedition: "Expedição",
      "Expected Prism": "Prisma Esperado",
      "Include in Total": "Incluir no Total",
      "Capsule Calculator": "Calculadora de Cápsulas",
      "Capsule Pack": "Pacote de Cápsulas",
      "Capsule Bulk": "Quantidade de Cápsulas",
      "Capsule Luck": "Sorte de Cápsulas",
      "Minion Master Gamepass": "Gamepass Minion Master",
      "Opens 25% faster (1.175s → 0.94s per open)":
        "Abre 25% mais rápido (1.175s → 0.94s por abertura)",
      "Open Rate": "Taxa de Abertura",
      "Cost / Sec": "Custo / Seg",
      "Unit Cost": "Custo Unitário",
      "Est. Cost": "Custo Est.",
      "Secret pity is factored into expected time & currency.":
        "A piedade secreta é incluída no tempo e na moeda esperados.",
      Minion: "Lacaio",

      // Other Mode
      "UI Upgrade Tree": "Árvore de Melhorias de IU",
      "Prism UI Upgrade Tree": "Árvore de Melhorias de Prisma",
      Main: "Principal",
      Football: "Futebol",
      Halloween: "Halloween",
      Gingerbread: "Biscoito de Gengibre",
      Hacker: "Hacker",
      "Select UI Upgrade Tree": "Selecionar Árvore de Melhorias",
      "Main (Prism) UI Upgrade Tree": "Árvore de Melhorias Principal (Prisma)",
      "Football (Goals) UI Upgrade Tree":
        "Árvore de Melhorias de Futebol (Gols)",
      "Halloween (Candy Corn) UI Upgrade Tree":
        "Árvore de Melhorias de Halloween (Doces)",
      "Gingerbread UI Upgrade Tree":
        "Árvore de Melhorias de Biscoito de Gengibre",
      "Hacker (Hack Points) UI Upgrade Tree":
        "Árvore de Melhorias de Hacker (Pontos de Hack)",
      "Search upgrades...": "Pesquisar melhorias...",
      "Mark All": "Marcar Tudo",
      "Mark Maxed": "Marcar no Máx.",
      "Center Start": "Centralizar Início",
      "Fit All": "Ajustar Tudo",
      "Zoom In": "Aumentar Zoom",
      "Zoom Out": "Diminuir Zoom",
      "Maxed:": "No Máx.:",
      "Remaining:": "Restante:",
      "Cost:": "Custo:",
      "Base Cost:": "Custo Base:",
      "Max Level:": "Nível Máx.:",
      "Max Boost:": "Bônus Máx.:",
      "Stat Boost": "Bônus de Atributo",
      "Drag to pan, scroll to zoom, and hover any tile for cost & Total":
        "Arraste para mover, role para dar zoom e passe o cursor em qualquer bloco para ver o custo e o total",
      "⚠️ Note: Displayed costs are base costs only — there is no way to log all costs for now.":
        "⚠️ Nota: Os custos exibidos são apenas custos base — no momento não é possível registrar todos os custos.",
      Calculators: "Calculadoras",
      "Factory Calculator": "Calculadora de Fábricas",
      "Factories / sec": "Fábricas / seg",
      "Desired Tier": "Tier Desejado",
      "Tier Boosts": "Bônus de Tier",
      "T2 Gen": "Ger. T2",
      "T3 Gen": "Ger. T3",
      "Generates T1, T2 & T3 simultaneously":
        "Gera T1, T2 e T3 simultaneamente",
      "Generates T1 & T2 simultaneously": "Gera T1 e T2 simultaneamente",
      "Generates T1 & T3 simultaneously": "Gera T1 e T3 simultaneamente",
      "Generates T1 only (merges upward)": "Gera apenas T1 (funde para cima)",
      "Total T1-Eq Needed": "Total Eq-T1 Necessário",
      "Time to Max All": "Tempo para Maximizar Tudo",
      Tier: "Tier",
      "Max Needed": "Máx. Necessário",
      Time: "Tempo",
      "Yin / Yang Ascension": "Ascensão Yin / Yang",
      "Yin Level": "Nível Yin",
      "Yang Level": "Nível Yang",
      "Chronos Core": "Núcleo Chronos",
      Current: "Atual",
      GAIN: "GANHO",
      "Total Chi Needed": "Total de Chi Necessário",
      "to Max.": "ao Máx.",
      Roll: "Girar",

      // Help Modal & Guides
      Guide: "Guia",
      "Close guide": "Fechar guia",
      "Reset to 100%": "Redefinir para 100%",
      "Player Stats — Friend Boost (FB)":
        "Estatísticas do Jogador — Bônus de Amigos (BA)",
      "Rune Target Level — Level & Copies Modes":
        "Nível Alvo da Runa — Modos Nível e Cópias",
      "Enter your current in-game": "Insira o valor atual no jogo de",
      and: "e",
      "then slide": "depois deslize",
      "to match your current in-game Friend Boost %.":
        "para corresponder à sua porcentagem atual de Bônus de Amigos no jogo.",
      Click: "Clique em",
      "to lock your current Bulk and Friend Boost as your baseline (it will show":
        "para travar sua Quantidade e seu Bônus de Amigos atuais como base (exibirá",
      "along with your Raw RPS and FB Boosted RPS).":
        "junto com seu RPS Base e seu RPS com BA).",
      Slide: "Deslize",
      "to any other percentage (for example,":
        "para qualquer outra porcentagem (por exemplo,",
      ") to see your": ") para ver seu",
      "rescale automatically.": "recalcular automaticamente.",
      "Pick a rune and stay on": "Escolha uma runa e permaneça no modo",
      "mode to enter your": "para inserir seu",
      "(or press": "(ou pressione",
      "to fill the cap).": "para preencher o máximo).",
      "Switch to": "Mude para o modo",
      "mode to calculate directly by copy counts instead of levels (supports shorthand like":
        "para calcular diretamente por quantidade de cópias em vez de níveis (suporta abreviações como",
      or: "ou",
      Tick: "Marque",
      "to preview the rune card on the right with its stats at your target level and the":
        "para visualizar o cartão da runa à direita com seus atributos no nível alvo e a barra de",
      "0 / next-level copies": "0 / cópias do próximo nível",
      "bar.": ".",
      "Enter how many of each chest type you plan to open, tick":
        "Insira quantos baús de cada tipo você pretende abrir, marque",
      "if opening during a weekend event, and press":
        "se for abrir durante um evento de fim de semana, e clique em",
      "Check the": "Confira o detalhamento de",
      "Reward / Expected Total": "Recompensa / Total Esperado",
      "breakdown below to see your expected Prisms, Enchant Shards, Dice, and other drops across all entered chests.":
        "abaixo para ver seus Prismas, Fragmentos de Encantamento, Dados e outras recompensas esperadas em todos os baús inseridos.",
      "Click the": "Clique no seletor",
      "selector to choose your rune, enter your":
        "para escolher sua runa, insira seu",
      "and read the estimated farming time and copies needed below.":
        "e veja abaixo o tempo estimado de farm e as cópias necessárias.",
      "Enter your farming": "Insira sua",
      "(or click a preset), optionally tick":
        "de farm (ou clique em uma predefinição), marque opcionalmente",
      "and set your": "e defina seu",
      "(up to 52h), and read your total": "(até 52h), e veja seu total de",
      "below.": "abaixo.",

      // Common rarities
      Common: "Comum",
      Uncommon: "Incomum",
      Rare: "Rara",
      Epic: "Épica",
      Legendary: "Lendária",
      Mythical: "Mítica",
      Secret: "Secreta",
      Exotic: "Exótica",
    },

    ar: {
      // Header & Modes (Strict Modern Standard Arabic + Arabic Language Academy rules)
      "Noob Incremental": "Noob Incremental",
      "Rune & Prism Simulator": "محاكي الرونيات والمنشور",
      "Noob Incremental Simulator": "محاكي Noob Incremental",
      "NI Rune & Prism Simulator": "محاكي الرونيات والمنشور NI",
      by: "بواسطة",
      "Rune Mode": "وضع الرونيات",
      "Prism Mode": "وضع المنشور",
      Other: "أخرى",
      Brightness: "السطوع",
      "Switch to Light Mode": "التبديل إلى الوضع الفاتح",
      "Switch to Dark Mode": "التبديل إلى الوضع الداكن",
      "Toggle Dark / Light Mode": "تبديل الوضع الداكن / الفاتح",
      "Adjust Light Mode brightness": "ضبط سطوع الوضع الفاتح",
      "Calculator Mode": "وضع الحاسبة",

      // Footer
      "All Values and Calculations shown here are estimates and may not reflect actual gameplay. Use for reference only.":
        "جميع القيم والحسابات المعروضة هنا تقديرية وقد لا تعكس اللعب الفعلي. تُستخدم للمرجعية فقط.",
      Language: "اللغة",

      // Player Stats
      "Player Stats": "إحصاءات اللاعب",
      "Normal RPS": "معدل الرونيات العادي",
      "Prism RPS": "معدل رونيات المنشور",
      "Football RPS": "معدل رونيات كرة القدم",
      "Halloween RPS": "معدل رونيات الهالوين",
      "Thanksgiving RPS": "معدل رونيات عيد الشكر",
      "Christmas RPS": "معدل رونيات عيد الميلاد",
      "Normal Rune Bulk": "كمية الرونيات العادية",
      "Normal Rune Luck (×)": "حظ الرونيات العادية (×)",
      "Normal Rune Speed (s)": "سرعة الرونيات العادية (ث)",
      "Prism Rune Bulk": "كمية رونيات المنشور",
      "Prism Rune Luck (×)": "حظ رونيات المنشور (×)",
      "Prism Rune Speed (s)": "سرعة رونيات المنشور (ث)",
      "Football Rune Bulk": "كمية رونيات كرة القدم",
      "Football Rune Luck (×)": "حظ رونيات كرة القدم (×)",
      "Football Rune Speed (s)": "سرعة رونيات كرة القدم (ث)",
      "Halloween Rune Bulk": "كمية رونيات الهالوين",
      "Halloween Rune Luck (×)": "حظ رونيات الهالوين (×)",
      "Halloween Rune Speed (s)": "سرعة رونيات الهالوين (ث)",
      "Thanksgiving Rune Bulk": "كمية رونيات عيد الشكر",
      "Thanksgiving Rune Luck (×)": "حظ رونيات عيد الشكر (×)",
      "Thanksgiving Rune Speed (s)": "سرعة رونيات عيد الشكر (ث)",
      "Christmas Rune Bulk": "كمية رونيات عيد الميلاد",
      "Christmas Rune Luck (×)": "حظ رونيات عيد الميلاد (×)",
      "Christmas Rune Speed (s)": "سرعة رونيات عيد الميلاد (ث)",
      BULK: "الكمية",
      LUCK: "الحظ",
      SPEED: "السرعة",
      "Luck = 1": "الحظ = 1",
      "Luck = 1: ON": "الحظ = 1: مُفعّل",
      "Luck = 1: OFF": "الحظ = 1: مُعطّل",
      "Toggle active Rune Luck = 1 without overwriting input":
        "تبديل حظ الرونيات النشط إلى 1 دون مسح القيمة المدخلة",
      "Current Friend Boost": "تعزيز الأصدقاء الحالي",
      "Current Friend Boost percentage": "نسبة تعزيز الأصدقاء الحالية",
      Set: "تثبيت",
      "Set ✓": "مُثبّت ✓",
      "Set current Rune Bulk & Friend Boost as your base":
        "تثبيت كمية الرونيات وتعزيز الأصدقاء الحاليين كقيمة أساس",
      "Base not set — click Set": "لم يُثبّت الأساس — انقر على تثبيت",
      "Bulk changed — adjust FB slider & press Set":
        "تغيّرت الكمية — اضبط شريط تعزيز الأصدقاء واضغط تثبيت",
      "Set slider & press Set to lock base":
        "اضبط الشريط واضغط تثبيت لقفل القيمة الأساس",
      "Raw RPS": "المعدل الخام",
      "FB Boosted RPS": "المعدل مع الأصدقاء",
      "Active Luck": "الحظ النشط",

      // Rune Selection
      "Rune Selection": "اختيار الرونية",
      Realm: "العالم",
      "Opening Rune": "الرونية المفتوحة",
      "Select Rune": "اختر رونية",
      "Noobinials ignore luck": "تتجاهل رونيات Noobinial الحظ",
      "Full Luck": "حظ كامل",
      "All non-Common rarities scale at full 1.0x Luck exponent":
        "تتدرّج جميع الندرات غير الشائعة بأُسّ حظ كامل قدره 1.0×",

      // Rune Pool & Tabs & Pinned Runes
      "Rune Pool": "مجموعة الرونيات",
      "Farm Guide": "دليل التجميع",
      "Rune Pool Views": "طرق عرض مجموعة الرونيات",
      "Pinned Runes": "الرونيات المثبّتة",
      "Sorted by easiest to get": "مرتّبة من الأسهل إلى الأصعب",
      "Sorted by Easiest to Get": "مرتّبة من الأسهل إلى الأصعب",
      "Pin limit reached (15/15) — unpin a rune first.":
        "بلغت الحد الأقصى للتثبيت (15/15) — ألغِ تثبيت رونية أولًا.",
      "Pin limit reached (15/15)": "بلغت الحد الأقصى للتثبيت (15/15)",
      "Pin rune": "تثبيت الرونية",
      "Unpin rune": "إلغاء تثبيت الرونية",
      Clear: "مسح",
      "Clear All": "مسح الكل",
      Math: "حسابي",
      Odds: "الاحتمال",
      "Toggle between single expected ETA and Lucky / Median / Unlucky percentiles":
        "التبديل بين الوقت المتوقع والنسب المئوية للمحظوظ والمتوسط وسيئ الحظ",
      Rune: "الرونية",
      "Base Chance": "الفرصة الأساس",
      "Current Chance": "الفرصة الحالية",
      "Drops/s": "العدد/ث",
      "Expected drops per second": "العدد المتوقع في الثانية",
      "Est. Time": "الوقت المقدّر",
      ETA: "الوقت المتوقع",
      Forever: "دائمًا",
      Instant: "فوري",

      // Farm Guide
      "Prestige (empty = All Non-Event)": "البرستيج (فارغ = كل غير الفعاليات)",
      "Auto (All)": "تلقائي (الكل)",
      "Clear prestige to show all non-event runes":
        "امسح البرستيج لعرض جميع الرونيات خارج الفعاليات",
      "Target Stats (select 1 or more)": "الإحصاءات المستهدفة (اختر 1 أو أكثر)",
      "+ Event Stats": "+ إحصاءات الفعاليات",
      "Smart RPS Window": "نافذة التجميع الذكية",
      "Smart RPS farming window used to estimate reachable rune levels":
        "نافذة التجميع الزمنية المستخدمة لتقدير المستويات الممكن بلوغها",
      "Use the level set in Current Level":
        "استخدام المستوى المحدد في المستوى الحالي",
      "All Non-Event (hiding <3s max)": "كل غير الفعاليات (إخفاء أقل من 3ث)",
      "← Prev": "← السابق",
      "Next →": "التالي →",
      "Page 1 / 1": "صفحة 1 / 1",
      "Checking rune stats via Cloudflare Worker…":
        "جارٍ فحص إحصاءات الرونيات عبر Cloudflare Worker…",
      "Too many requests — slow down a moment.":
        "طلبات كثيرة جدًا — تمهّل قليلًا.",
      "No runes match the selected filters.":
        "لا توجد رونيات تطابق عوامل التصفية المحددة.",

      // Guide Stat Labels
      "Rune Bulk": "كمية الرونيات",
      "Rune Luck": "حظ الرونيات",
      "Tier Luck": "حظ الفئة",
      "Tier Bulk": "كمية الفئة",
      Prism: "المنشور",
      Oofs: "الأوفس",
      "Prism Bulk": "كمية المنشور",
      "Prism Luck": "حظ المنشور",
      "Football Bulk": "كمية كرة القدم",
      "Football Luck": "حظ كرة القدم",
      "Halloween Bulk": "كمية الهالوين",
      "Halloween Luck": "حظ الهالوين",
      "Spooky Oofs": "أوفس الهالوين",
      "Thanksgiving Bulk": "كمية عيد الشكر",
      "Thanksgiving Luck": "حظ عيد الشكر",
      "Turkey Oofs": "أوفس الديك الرومي",
      "Christmas Bulk": "كمية عيد الميلاد",
      "Christmas Luck": "حظ عيد الميلاد",

      // Rune Target Level
      "Rune Target Level": "المستوى المستهدف للرونية",
      Level: "المستوى",
      Copies: "النسخ",
      "View Rune": "عرض الرونية",
      "Current Level (0–500)": "المستوى الحالي (0–500)",
      "Target Level (1–500)": "المستوى المستهدف (1–500)",
      "Current Copies": "النسخ الحالية",
      "Target Copies": "النسخ المستهدفة",
      CURR: "الحالي",
      LVL: "مستوى",
      QTY: "الكمية",
      MAX: "الأقصى",
      "Set to max level": "تعيين إلى الحد الأقصى للمستوى",
      Target: "الهدف",
      "No stat data available for this rune.":
        "لا تتوفر بيانات إحصاءات لهذه الرونية.",
      "Rune stats API not configured yet.":
        "واجهة برمجة إحصاءات الرونيات غير مُعدّة بعد.",
      "Loading stats...": "جارٍ تحميل الإحصاءات...",
      "Enter valid levels": "أدخل مستويات صالحة",
      "Enter valid copy amounts": "أدخل كميات نسخ صالحة",
      "Target copies must be greater than zero.":
        "يجب أن تكون النسخ المستهدفة أكبر من الصفر.",
      "Travel back in time to achieve that": "عُد بالزمن للخلف لتحقيق ذلك",
      "0s (Already Reached)": "0ث (تم بلوغه مسبقًا)",

      // Rolling Simulator
      "Rolling Simulator": "محاكي السحب",
      IDLE: "خامل",
      RUNNING: "يعمل",
      "Roll Amount:": "عدد السحبات:",
      "Roll Once (": "اسحب مرة (",
      "Start Auto-Open": "بدء الفتح التلقائي",
      "Stop Auto-Open": "إيقاف الفتح التلقائي",
      "Reset Stats": "إعادة ضبط الإحصاءات",
      "Fast-forward:": "تقديم سريع:",
      "Ready to roll": "جاهز للسحب",
      "Runes Opened": "الرونيات المفتوحة",
      "Simulated Time": "الوقت المحاكى",
      "All Rolled Runes": "جميع الرونيات المسحوبة",
      "No rolls recorded in this session": "لم تُسجّل أي سحبات في هذه الجلسة",

      // Rune Sacrifice
      "Rune Sacrifice": "تضحية الرونيات",
      "Sacrifice Rune": "رونية التضحية",
      "Select Sacrifice Rune": "اختر رونية التضحية",
      "Search sacrifice rune or pack...": "ابحث عن رونية أو حزمة تضحية...",
      "Close picker": "إغلاق القائمة",
      "Current Level (1–100)": "المستوى الحالي (1–100)",
      "Wanted Level (1–100)": "المستوى المطلوب (1–100)",
      WANT: "المطلوب",
      "Estimated Time (Lvl 1 → Lvl 100)": "الوقت المقدّر (مستوى 1 ← مستوى 100)",
      "Enter a valid level number": "أدخل رقم مستوى صالحًا",

      // Prism Mode
      "Prism Income": "دخل المنشور",
      "Set your Prism RPS by selecting a prism rune":
        "حدّد معدل المنشور باختيار رونية منشور",
      "Prism / Cycle": "المنشور / الدورة",
      "Cycle Length (s)": "طول الدورة (ث)",
      "Weekend Boosted Prism": "منشور تعزيز عطلة نهاية الأسبوع",
      "(1.5× Prisms)": "(1.5× منشور)",
      "Use Normal Prism / Cycle": "استخدام المنشور العادي / الدورة",
      "Use Weekend Boosted Prism": "استخدام منشور عطلة نهاية الأسبوع",
      "Use Weekend Boosted Prism (1.5×)":
        "استخدام منشور عطلة نهاية الأسبوع (1.5×)",
      "Prism / Sec": "منشور / ث",
      Cycle: "الدورة",
      "Auto (1.5×)": "تلقائي (1.5×)",
      "Passive Prism Income": "الدخل السلبي للمنشور",
      "Time Duration": "المدة الزمنية",
      SPAN: "المدة",
      TIME: "الوقت",
      "Presets:": "إعدادات جاهزة:",
      "Supports combined formats e.g. 2d 4h 30m":
        "يدعم الصيغ المركّبة مثل 2d 4h 30m",
      "Include Weekend Boost": "تضمين تعزيز عطلة نهاية الأسبوع",
      "Weekend Boost Time": "مدة تعزيز عطلة نهاية الأسبوع",
      "(1.5×, max 52h)": "(1.5×، بحد أقصى 52س)",
      WKND: "العطلة",
      "Max 2d 4h (52h)": "الأقصى 2d 4h (52h)",
      "Prism Generated": "المنشور المُنتَج",

      // Chest, Expedition, Capsule
      "Chest Estimator": "مقدّر الصناديق",
      "Normal Chest": "الصندوق العادي",
      "Golden Chest": "الصندوق الذهبي",
      "Diamond Chest": "الصندوق الماسي",
      "T1 Trial Chest": "صندوق تحدي T1",
      "T2 Trial Chest": "صندوق تحدي T2",
      "T3 Trial Chest": "صندوق تحدي T3",
      "Claimed in Weekend boost": "مُستلَم أثناء تعزيز عطلة نهاية الأسبوع",
      Open: "فتح",
      Reset: "إعادة ضبط",
      Reward: "المكافأة",
      "Expected Total": "الإجمالي المتوقع",
      "Expedition Prism Estimation": "تقدير منشور البعثات",
      "Estimations may be inaccurate, use to get a general idea of your prism gain.":
        "قد تكون التقديرات غير دقيقة؛ استخدمها لأخذ فكرة عامة عن مكسبك من المنشور.",
      "Expedition Time": "مدة البعثة",
      "Toggle all expeditions": "تبديل جميع البعثات",
      Expedition: "البعثة",
      "Expected Prism": "المنشور المتوقع",
      "Include in Total": "تضمين في الإجمالي",
      "Capsule Calculator": "حاسبة الكبسولات",
      "Capsule Pack": "حزمة الكبسولات",
      "Capsule Bulk": "كمية الكبسولات",
      "Capsule Luck": "حظ الكبسولات",
      "Minion Master Gamepass": "تذكرة Minion Master",
      "Opens 25% faster (1.175s → 0.94s per open)":
        "تفتح أسرع بنسبة 25% (1.175ث ← 0.94ث لكل فتحة)",
      "Open Rate": "معدل الفتح",
      "Cost / Sec": "التكلفة / ث",
      "Unit Cost": "تكلفة الوحدة",
      "Est. Cost": "التكلفة المقدّرة",
      "Secret pity is factored into expected time & currency.":
        "يُحتسَب نظام الضمان السري ضمن الوقت والعملة المتوقعَين.",
      Minion: "التابع",

      // Other Mode
      "UI Upgrade Tree": "شجرة ترقيات الواجهة",
      "Prism UI Upgrade Tree": "شجرة ترقيات المنشور",
      Main: "الرئيسة",
      Football: "كرة القدم",
      Halloween: "الهالوين",
      Gingerbread: "كعك الزنجبيل",
      Hacker: "الهاكر",
      "Select UI Upgrade Tree": "اختر شجرة الترقيات",
      "Main (Prism) UI Upgrade Tree": "الشجرة الرئيسة (المنشور)",
      "Football (Goals) UI Upgrade Tree": "شجرة ترقيات كرة القدم (الأهداف)",
      "Halloween (Candy Corn) UI Upgrade Tree": "شجرة ترقيات الهالوين (الحلوى)",
      "Gingerbread UI Upgrade Tree": "شجرة ترقيات كعك الزنجبيل",
      "Hacker (Hack Points) UI Upgrade Tree":
        "شجرة ترقيات الهاكر (نقاط الاختراق)",
      "Search upgrades...": "ابحث في الترقيات...",
      "Mark All": "تحديد الكل",
      "Mark Maxed": "تحديد المكتمل",
      "Center Start": "توسيط البداية",
      "Fit All": "ملاءمة الكل",
      "Zoom In": "تكبير",
      "Zoom Out": "تصغير",
      "Maxed:": "المكتمل:",
      "Remaining:": "المتبقي:",
      "Cost:": "التكلفة:",
      "Base Cost:": "التكلفة الأساس:",
      "Max Level:": "أقصى مستوى:",
      "Max Boost:": "أقصى تعزيز:",
      "Stat Boost": "تعزيز الإحصاء",
      "Drag to pan, scroll to zoom, and hover any tile for cost & Total":
        "اسحب للتحريك، ومرّر للتكبير والتصغير، وضع المؤشر فوق أي خانة لعرض التكلفة والإجمالي",
      "⚠️ Note: Displayed costs are base costs only — there is no way to log all costs for now.":
        "⚠️ ملاحظة: التكاليف المعروضة هي التكاليف الأساس فقط — لا توجد طريقة لتسجيل جميع التكاليف حاليًا.",
      Calculators: "الحاسبات",
      "Factory Calculator": "حاسبة المصانع",
      "Factories / sec": "مصانع / ث",
      "Desired Tier": "الفئة المطلوبة",
      "Tier Boosts": "تعزيزات الفئة",
      "T2 Gen": "توليد T2",
      "T3 Gen": "توليد T3",
      "Generates T1, T2 & T3 simultaneously": "يولّد T1 وT2 وT3 متزامنًا",
      "Generates T1 & T2 simultaneously": "يولّد T1 وT2 متزامنًا",
      "Generates T1 & T3 simultaneously": "يولّد T1 وT3 متزامنًا",
      "Generates T1 only (merges upward)": "يولّد T1 فقط (يُدمج تصاعديًا)",
      "Total T1-Eq Needed": "إجمالي مكافئ T1 المطلوب",
      "Time to Max All": "الوقت لإكمال الكل",
      Tier: "الفئة",
      "Max Needed": "الأقصى المطلوب",
      Time: "الوقت",
      "Yin / Yang Ascension": "ارتقاء يين / يانغ",
      "Yin Level": "مستوى يين",
      "Yang Level": "مستوى يانغ",
      "Chronos Core": "نواة كرونوس",
      Current: "الحالي",
      GAIN: "المكسب",
      "Total Chi Needed": "إجمالي طاقة تشي المطلوبة",
      "to Max.": "إلى الأقصى",
      Roll: "سحب",

      // Help Modal & Guides
      Guide: "الدليل",
      "Close guide": "إغلاق الدليل",
      "Reset to 100%": "إعادة الضبط إلى 100%",
      "Player Stats — Friend Boost (FB)":
        "إحصاءات اللاعب — تعزيز الأصدقاء (FB)",
      "Rune Target Level — Level & Copies Modes":
        "المستوى المستهدف للرونية — وضعا المستوى والنسخ",
      "Enter your current in-game": "أدخل قيمتك الحالية داخل اللعبة لـ",
      and: "و",
      "then slide": "ثم حرّك شريط",
      "to match your current in-game Friend Boost %.":
        "ليطابق نسبة تعزيز الأصدقاء الحالية داخل اللعبة.",
      Click: "انقر على",
      "to lock your current Bulk and Friend Boost as your baseline (it will show":
        "لتثبيت الكمية وتعزيز الأصدقاء الحاليين كقيمة أساس (سيظهر",
      "along with your Raw RPS and FB Boosted RPS).":
        "مع المعدل الخام والمعدل مع الأصدقاء).",
      Slide: "حرّك",
      "to any other percentage (for example,": "إلى أي نسبة أخرى (مثلًا",
      ") to see your": ") لترى",
      "rescale automatically.": "يُعاد حسابه تلقائيًا.",
      "Pick a rune and stay on": "اختر رونية وابقَ على وضع",
      "mode to enter your": "لإدخال",
      "(or press": "(أو اضغط",
      "to fill the cap).": "لتعبئة الحد الأقصى).",
      "Switch to": "بدّل إلى وضع",
      "mode to calculate directly by copy counts instead of levels (supports shorthand like":
        "للحساب مباشرةً بعدد النسخ بدلًا من المستويات (يدعم الاختصارات مثل",
      or: "أو",
      Tick: "فعّل خيار",
      "to preview the rune card on the right with its stats at your target level and the":
        "لمعاينة بطاقة الرونية مع إحصاءاتها عند المستوى المستهدف وشريط",
      "0 / next-level copies": "0 / نسخ المستوى التالي",
      "bar.": ".",
      "Enter how many of each chest type you plan to open, tick":
        "أدخل عدد الصناديق التي تنوي فتحها من كل نوع، وفعّل",
      "if opening during a weekend event, and press":
        "إذا كنت تفتحها أثناء فعالية عطلة نهاية الأسبوع، ثم اضغط",
      "Check the": "راجع تفصيل",
      "Reward / Expected Total": "المكافأة / الإجمالي المتوقع",
      "breakdown below to see your expected Prisms, Enchant Shards, Dice, and other drops across all entered chests.":
        "أدناه لمعرفة المنشور وشظايا السحر والنرد وبقية المكافآت المتوقعة من جميع الصناديق.",
      "Click the": "انقر على محدّد",
      "selector to choose your rune, enter your": "لاختيار رونيتك، وأدخل",
      "and read the estimated farming time and copies needed below.":
        "واقرأ الوقت المقدّر للتجميع وعدد النسخ المطلوبة أدناه.",
      "Enter your farming": "أدخل",
      "(or click a preset), optionally tick":
        "الخاصة بالتجميع (أو اختر إعدادًا جاهزًا)، وفعّل اختياريًا",
      "and set your": "وحدّد",
      "(up to 52h), and read your total": "(حتى 52 ساعة)، واقرأ إجمالي",
      "below.": "أدناه.",

      // Common rarities
      Common: "شائع",
      Uncommon: "غير شائع",
      Rare: "نادر",
      Epic: "ملحمي",
      Legendary: "أسطوري",
      Mythical: "خرافي",
      Secret: "سري",
      Exotic: "استثنائي",
    },
  };

  // =========================================================================
  // 1B. RUNE NAMES, PACK NAMES & LIVE CLOUDFLARE STAT LABELS
  // (No rune boost values or levels are stored here — only display names)
  // =========================================================================
  const EXTRA_TERMS = {
    es: {
      "[MAX]": "[MÁX]",
      Air: "Aire",
      "Alien Cash": "Dinero Alien",
      "Alien XP": "EXP Alien",
      "Alien Xp": "EXP Alien",
      Ash: "Ceniza",
      Authority: "Autoridad",
      Bacon: "Tocino",
      "Black Holes": "Agujeros Negros",
      Blackholes: "Agujeros Negros",
      Blaze: "Llamarada",
      Bones: "Huesos",
      Bread: "Pan",
      Bubbles: "Burbujas",
      Burden: "Carga",
      "Candy Corn": "Maíz Dulce",
      Cash: "Dinero",
      Charcoal: "Carbón",
      "Chariot Noob Power": "Poder Noob de Carro",
      "Chariot Strength": "Fuerza de Carro",
      Chips: "Fichas",
      "C.Rune Bulk": "Cant. R. Navidad",
      "C.Rune Luck": "Suerte R. Navidad",
      "C.Rune Speed": "Vel. R. Navidad",
      "Christmas Rune Bulk": "Cant. Runas Navidad",
      "Christmas Rune Luck": "Suerte Runas Navidad",
      "Christmas Rune Speed": "Vel. Runas Navidad",
      Coin: "Moneda",
      Coins: "Monedas",
      "Colosseum Damage": "Daño de Coliseo",
      "Colosseum HP": "Vida de Coliseo",
      "Colosseum Hp": "Vida de Coliseo",
      Coral: "Coral",
      "Dark Magic": "Magia Oscura",
      "Dojo Scrolls": "Pergaminos de Dojo",
      "Training XP": "EXP de Entrenamiento",
      "Dojo XP Gain": "EXP de Entrenamiento",
      Egg: "Huevo",
      Eyeballs: "Ojos",
      Feathers: "Plumas",
      Fire: "Fuego",
      "F. Rune Bulk": "Cant. R. Fútbol",
      "F. Rune Luck": "Suerte R. Fútbol",
      "F.Rune Bulk": "Cant. R. Fútbol",
      "F.Rune Luck": "Suerte R. Fútbol",
      "Football Rune Bulk": "Cant. Runas Fútbol",
      "Football Rune Luck": "Suerte Runas Fútbol",
      Gears: "Engranajes",
      Gem: "Gema",
      Gems: "Gemas",
      Ghost: "Fantasma",
      Gifts: "Regalos",
      Gingerbread: "Pan de Jengibre",
      Glory: "Gloria",
      Goals: "Goles",
      "Hack Points": "Puntos de Hack",
      "H.Rune Bulk": "Cant. R. Halloween",
      "H.Rune Luck": "Suerte R. Halloween",
      "H.Rune Speed": "Vel. R. Halloween",
      "Halloween Rune Bulk": "Cant. Runas Halloween",
      "Halloween Rune Luck": "Suerte Runas Halloween",
      "Halloween Rune Speed": "Vel. Runas Halloween",
      Ice: "Hielo",
      "Item Generator Amount": "Cant. Generador de Objetos",
      Jingles: "Cascabeles",
      Knowledge: "Conocimiento",
      Meat: "Carne",
      Milk: "Leche",
      "Minion Capsule Luck": "Suerte de Cápsula",
      "Minion Capsule Open": "Apertura de Cápsula",
      Momentum: "Impulso",
      Moon: "Luna",
      Oil: "Petróleo",
      "Oni Damage": "Daño Oni",
      Oof: "Oof",
      Oofs: "Oofs",
      "Ores Stats": "Estadísticas de Minerales",
      Pearl: "Perla",
      "Ore Damage": "Daño a Minerales",
      "Pickaxe Damage": "Daño de Pico",
      Pies: "Pasteles",
      Planets: "Planetas",
      Planks: "Tablones",
      Prism: "Prisma",
      "P.Rune Bulk": "Cant. R. Prisma",
      "P.Rune Luck": "Suerte R. Prisma",
      "P.Rune Speed": "Vel. R. Prisma",
      "Prism Rune Bulk": "Cant. Runas Prisma",
      "Prism Rune Luck": "Suerte Runas Prisma",
      "Prism Rune Speed": "Vel. Runas Prisma",
      Pumpkin: "Calabaza",
      "Pumpkin XP": "EXP de Calabaza",
      "Pumpkin Xp": "EXP de Calabaza",
      Radiance: "Resplandor",
      Rebirth: "Renacimiento",
      "Rune Bulk": "Cant. Runas",
      "Rune Luck": "Suerte Runas",
      "Rune Speed": "Vel. Runas",
      "Sakura Petals": "Pétalos de Sakura",
      Sand: "Arena",
      "Sea Points": "Puntos Marinos",
      "Shovel Damage": "Daño de Pala",
      Snow: "Nieve",
      "Snow Bag Capacity": "Capacidad de Bolsa de Nieve",
      Souls: "Almas",
      "Space Points": "Puntos Espaciales",
      "Spell Bulk": "Cant. Hechizos",
      "Spell Luck": "Suerte Hechizos",
      Spells: "Hechizos",
      "Spirit Orbs": "Orbes Espirituales",
      "Spooky Oof": "Oof Espeluznante",
      "Spooky Oofs": "Oofs Espeluznantes",
      Starlight: "Luz Estelar",
      Stars: "Estrellas",
      Steam: "Vapor",
      Sweets: "Dulces",
      "Sword Damage": "Daño de Espada",
      "T.Rune Bulk": "Cant. R. Acción de Gracias",
      "T.Rune Luck": "Suerte R. Acción de Gracias",
      "T.Rune Speed": "Vel. R. Acción de Gracias",
      "Thanksgiving Rune Bulk": "Cant. Runas Acción de Gracias",
      "Thanksgiving Rune Luck": "Suerte Runas Acción de Gracias",
      "Thanksgiving Rune Speed": "Vel. Runas Acción de Gracias",
      Thunder: "Trueno",
      "Tier Bulk": "Cant. Nivel",
      "Tier Luck": "Suerte Nivel",
      "Torii Seals": "Sellos Torii",
      "Trash Cash": "Dinero Basura",
      "Turkey Damage": "Daño de Pavo",
      "Turkey Oof": "Oof de Pavo",
      "Turkey Oofs": "Oofs de Pavo",
      Water: "Agua",
      Wheat: "Trigo",
      Wood: "Madera",
      Yang: "Yang",
      Yin: "Yin",
      "Realm 1": "Reino 1",
      "Realm 2": "Reino 2",
      "Realm 3": "Reino 3",
      "Realm 4": "Reino 4",
      "Realm 5": "Reino 5",
      "Realm 6": "Reino 6",
      "Realm 7": "Reino 7",
      Basic: "Básico",
      Super: "Súper",
      Advanced: "Avanzado",
      "Cosmic Prism": "Prisma Cósmico",
      Hacker: "Hacker",
      "Pro Hacker": "Hacker Pro",
      Awakend: "Despertado",
      Snowy: "Nevado",
      Deepcore: "Núcleo Profundo",
      Shard: "Fragmento",
      Winter: "Invierno",
      "Lumber Jack": "Leñador",
      Dunes: "Dunas",
      Sunfire: "Fuego Solar",
      "Sunstorm Prism": "Prisma Tormenta Solar",
      "Mini Noobinial": "Mini Noobinial",
      Cosma: "Cosma",
      Light: "Luz",
      Dark: "Oscuridad",
      Underwater: "Submarino",
      Atlantis: "Atlántida",
      "Aquatic Prism": "Prisma Acuático",
      "Mini Non Noobinial": "Mini No-Noobinial",
      Ares: "Ares",
      Apollo: "Apolo",
      Zeus: "Zeus",
      Colloseum: "Coliseo",
      Sakura: "Sakura",
      Torii: "Torii",
      Bushido: "Bushido",
      Oni: "Oni",
      Football: "Fútbol",
      Spooky: "Espeluznante",
      Witch: "Bruja",
      Thanksgiving: "Acción de Gracias",
      Turkey: "Pavo",
      Jingle: "Cascabel",
      Gift: "Regalo",
      "Absolute Darkness": "Oscuridad Absoluta",
      "Absolute Divinity": "Divinidad Absoluta",
      "Absolute Zero": "Cero Absoluto",
      Abyss: "Abismo",
      Adept: "Adepto",
      Aetherion: "Eterión",
      Affine: "Afín",
      "Air Shard": "Fragmento de Aire",
      Alien: "Alienígena",
      "Ancient City": "Ciudad Antigua",
      "Ancient Cogwheel": "Engranaje Antiguo",
      "Ancient Fragment": "Fragmento Antiguo",
      "Angelic Goodness": "Bondad Angelical",
      "Anti-Cheat": "Antitrampas",
      Anubis: "Anubis",
      Apex: "Ápice",
      Aqua: "Acua",
      Arctic: "Ártico",
      Ascended: "Ascendido",
      Ashen: "Ceniciento",
      "Ashes of a God": "Cenizas de un Dios",
      Asteroid: "Asteroide",
      Atlantic: "Atlántico",
      Atomic: "Atómico",
      Avalanche: "Avalancha",
      "Awakened Pro": "Pro Despertado",
      Backdoor: "Puerta Trasera",
      Banshee: "Banshee",
      Battle: "Batalla",
      "Beyond The Galaxy": "Más Allá de la Galaxia",
      "Beyond The Multiverse": "Más Allá del Multiverso",
      "Beyond The Stars": "Más Allá de las Estrellas",
      "Big Noob": "Gran Noob",
      "Biggest Noob of all time": "El Mayor Noob de Todos los Tiempos",
      "Biggest Present": "El Regalo Más Grande",
      Black: "Negro",
      "Black Cat": "Gato Negro",
      "Black Hole": "Agujero Negro",
      Blizzard: "Ventisca",
      Bloodshed: "Derramamiento de Sangre",
      Bloom: "Floración",
      Blossom: "Flor",
      Bolt: "Rayo",
      Broomstick: "Escoba Voladora",
      "Brute Force": "Fuerza Bruta",
      Bud: "Brote",
      Cactus: "Cactus",
      Carnage: "Carnicería",
      Carol: "Villancico",
      Cauldron: "Caldero",
      "Cave Guardian": "Guardián de la Cueva",
      Cavern: "Caverna",
      Ceasar: "César",
      Celestia: "Celestia",
      Celestial: "Celestial",
      Champion: "Campeón",
      "Chaotic Destruction": "Destrucción Caótica",
      Charge: "Carga",
      "Cherry Blossom": "Flor de Cerezo",
      "Cherry Spirit": "Espíritu de Cerezo",
      Chime: "Campanilla",
      Choir: "Coro",
      "Christmas Bells": "Campanas de Navidad",
      "Christmas Endings": "Finales de Navidad",
      "Christmas Miracle": "Milagro de Navidad",
      "Christmas Snow": "Nieve de Navidad",
      "Christmas Wonder": "Maravilla de Navidad",
      Chroma: "Croma",
      "Chronos Core": "Núcleo Chronos",
      Cinderfall: "Lluvia de Cenizas",
      Cipher: "Cifrado",
      Clash: "Choque",
      Cloud: "Nube",
      Club: "Garrote",
      Cluster: "Cúmulo",
      Cobweb: "Telaraña",
      Coffin: "Ataúd",
      Cold: "Frío",
      "Colossal Noob": "Noob Colosal",
      Combat: "Combate",
      Comet: "Cometa",
      "Connor Hacked it": "Connor lo Hackeó",
      Conquest: "Conquista",
      Copper: "Cobre",
      Corner: "Tiro de Esquina",
      Cornucopia: "Cornucopia",
      "Cosmic Origin": "Origen Cósmico",
      Courage: "Coraje",
      Coven: "Aquelarre",
      Covenmist: "Niebla del Aquelarre",
      Cranberry: "Arándano",
      Creation: "Creación",
      Creepy: "Escalofriante",
      Crow: "Cuervo",
      Cryptography: "Criptografía",
      Crystalborn: "Nacido del Cristal",
      Cursed: "Maldito",
      "DDOS Attack": "Ataque DDoS",
      "Dark Elemental": "Elemental Oscuro",
      "Dark Genesis": "Génesis Oscuro",
      Dawnshard: "Fragmento del Alba",
      Daylight: "Luz del Día",
      Decryption: "Descifrado",
      "Dedicated Pro": "Pro Dedicado",
      "Deep Sea": "Mar Profundo",
      "Deep Spirit": "Espíritu Profundo",
      Deepwood: "Bosque Profundo",
      Defence: "Defensa",
      Demon: "Demonio",
      "Demonic Evil": "Mal Demoníaco",
      "Desert Jewel": "Joya del Desierto",
      Destiny: "Destino",
      Destruction: "Destrucción",
      Dimensional: "Dimensional",
      Discipline: "Disciplina",
      Divine: "Divino",
      "Divine Bell": "Campana Divina",
      "Divine Gate": "Puerta Divina",
      "Divine Gates": "Puertas Divinas",
      "Divine Light": "Luz Divina",
      "Divine Petals": "Pétalos Divinos",
      Divinity: "Divinidad",
      Dominion: "Dominio",
      Doomed: "Condenado",
      "Dragon Shard": "Fragmento de Dragón",
      Dribble: "Regate",
      Drift: "Deriva",
      Drumstick: "Muslo de Pavo",
      Dune: "Duna",
      Dust: "Polvo",
      "Earth Shard": "Fragmento de Tierra",
      Earthshaker: "Sacudidor de Tierra",
      Echo: "Eco",
      Eclipse: "Eclipse",
      Eldritch: "Sobrenatural",
      "Elemental Creation": "Creación Elemental",
      "Elemental Of Light": "Elemental de Luz",
      "Elemental Shard": "Fragmento Elemental",
      Elite: "Élite",
      Encryption: "Cifrado",
      Enigma: "Enigma",
      "Eternal Feast": "Banquete Eterno",
      "Eternal Sakura": "Sakura Eterna",
      "Eternal Sand": "Arena Eterna",
      "Eternal Style": "Estilo Eterno",
      "Eternal Thunder": "Trueno Eterno",
      Eternis: "Eternis",
      Ethereal: "Etéreo",
      "Event Horizon": "Horizonte de Sucesos",
      Everfrost: "Escarcha Eterna",
      Expert: "Experto",
      Expliot: "Exploit",
      Fade: "Desvanecimiento",
      Femur: "Fémur",
      "Fight Strategy": "Estrategia de Combate",
      Finale: "Final",
      "Fire Shard": "Fragmento de Fuego",
      Firewall: "Cortafuegos",
      Fish: "Pez",
      Flake: "Copo",
      Flare: "Llamarada",
      Forest: "Bosque",
      Fractal: "Fractal",
      Freezing: "Congelante",
      Frost: "Escarcha",
      Frostwave: "Ola de Escarcha",
      Frozen: "Congelado",
      "Frozen Water": "Agua Congelada",
      Fury: "Furia",
      "Galactic Chaos": "Caos Galáctico",
      "Galactic Shard": "Fragmento Galáctico",
      Gate: "Puerta",
      Ghastly: "Espectral",
      "Ghost Rider": "Jinete Fantasma",
      "Giant Noob": "Noob Gigante",
      Glacier: "Glaciar",
      Glitched: "Con Fallo",
      Glow: "Brillo",
      Gobbler: "Pavo Glotón",
      "Godlike Lightning": "Relámpago Divino",
      Godshard: "Fragmento Divino",
      "Gold Star": "Estrella Dorada",
      Golemheart: "Corazón de Gólem",
      Grandmaster: "Gran Maestro",
      Gratitude: "Gratitud",
      Graveyard: "Cementerio",
      Gravity: "Gravedad",
      Gravy: "Salsa",
      Greater: "Mayor",
      Hagshadow: "Sombra de Bruja",
      Hail: "Granizo",
      Hamper: "Cesta",
      Hanami: "Hanami",
      "Hard Wood": "Madera Dura",
      Harmony: "Armonía",
      Harvest: "Cosecha",
      "Harvest Crown": "Corona de la Cosecha",
      "Harvest King": "Rey de la Cosecha",
      "Harvest Lord": "Señor de la Cosecha",
      Haunted: "Embrujado",
      Header: "Cabezazo",
      "Headless Horseman": "Jinete sin Cabeza",
      Health: "Salud",
      Helios: "Helios",
      "Hex Dust": "Polvo de Hechizo",
      Hill: "Colina",
      Hollow: "Vacío",
      Honor: "Honor",
      Horn: "Cuerno",
      Horus: "Horus",
      "Huge Noob": "Noob Enorme",
      Hyperlight: "Hiperluz",
      "Ice Age": "Edad de Hielo",
      "Ice Shard": "Fragmento de Hielo",
      Icebound: "Atrapado en Hielo",
      Icey: "Helado",
      Iconic: "Icónico",
      Immortal: "Inmortal",
      "Immortal Sun": "Sol Inmortal",
      Incomparable: "Incomparable",
      Inferno: "Infierno",
      Infinite: "Infinito",
      "Infinite Darkness": "Oscuridad Infinita",
      "Infinite Flood": "Inundación Infinita",
      "Infinite Skill": "Habilidad Infinita",
      Initiate: "Iniciado",
      "Insanely Pro": "Locamente Pro",
      Invasion: "Invasión",
      "Jingle Bells": "Cascabeles",
      Kami: "Kami",
      Katana: "Katana",
      Kernel: "Núcleo",
      Kickoff: "Saque Inicial",
      "Krampus Crest": "Blasón de Krampus",
      Lake: "Lago",
      Lantern: "Linterna",
      Laurel: "Laurel",
      Learner: "Aprendiz",
      "Legends of the Woods": "Leyendas del Bosque",
      Lesser: "Menor",
      Lich: "Liche",
      "Light Genesis": "Génesis de Luz",
      "Light Shard": "Fragmento de Luz",
      Limitless: "Sin Límites",
      Little: "Pequeño",
      Log: "Tronco",
      "Lord Of Atlantis": "Señor de la Atlántida",
      "Lord of Atlantis": "Señor de la Atlántida",
      "Low Tide": "Marea Baja",
      Loyalty: "Lealtad",
      Lucent: "Luciente",
      Lumina: "Lúmina",
      Lyric: "Lírico",
      Magnetar: "Magnetar",
      Maple: "Arce",
      Marrow: "Médula",
      Mask: "Máscara",
      Master: "Maestro",
      Masterkey: "Llave Maestra",
      "Mega Bell": "Megacampana",
      Mermaid: "Sirena",
      "Metal Shard": "Fragmento de Metal",
      Meteor: "Meteoro",
      Midnight: "Medianoche",
      "Mini Noob": "Mini Noob",
      Mirage: "Espejismo",
      Mobility: "Movilidad",
      Moonhex: "Maleficio Lunar",
      Moonlight: "Luz de Luna",
      "Natural Disaster": "Desastre Natural",
      Nebula: "Nebulosa",
      Necromancer: "Nigromante",
      Network: "Red",
      Nightbrew: "Poción Nocturna",
      Nightfall: "Anochecer",
      Noob: "Noob",
      "North Star Medal": "Medalla Estrella Polar",
      Oasis: "Oasis",
      "Oblivion Sigil": "Sello del Olvido",
      Ocean: "Océano",
      "Oceanic Wonder": "Maravilla Oceánica",
      Offering: "Ofrenda",
      Olympian: "Olímpico",
      Omnipotent: "Omnipotente",
      Omnira: "Omnira",
      "Omnira (Prism Rune)": "Omnira (Runa de Prisma)",
      "One of the Best": "Uno de los Mejores",
      "Oni King": "Rey Oni",
      "Oni Lord": "Señor Oni",
      "Oni Supreme": "Oni Supremo",
      "Oni of Darkness": "Oni de la Oscuridad",
      "Oni of Doom": "Oni de la Perdición",
      Oracle: "Oráculo",
      Orbit: "Órbita",
      Otherworldly: "De Otro Mundo",
      Parched: "Reseco",
      Pebble: "Guijarro",
      Permafrost: "Permafrost",
      Petal: "Pétalo",
      Phantom: "Fantasma",
      Pharaoh: "Faraón",
      Pilgrim: "Peregrino",
      "Poison Shard": "Fragmento de Veneno",
      "Polar Vortex": "Vórtice Polar",
      Pond: "Estanque",
      Pool: "Charca",
      Poseidon: "Poseidón",
      Potential: "Potencial",
      "Powerful Aura": "Aura Poderosa",
      "Powerful Chakra": "Chakra Poderoso",
      "Powerful Champion": "Campeón Poderoso",
      "Powerful Duelist": "Duelista Poderoso",
      Present: "Regalo",
      Prime: "Supremo",
      Primordial: "Primordial",
      "Prism God": "Dios del Prisma",
      "Prismatic Ocean": "Océano Prismático",
      "Prismatic Water": "Agua Prismática",
      Pro: "Pro",
      Protected: "Protegido",
      Protocol: "Protocolo",
      Pulsar: "Púlsar",
      Pulse: "Pulso",
      Pyrestone: "Piedra Ígnea",
      Quasar: "Cuásar",
      Rage: "Ira",
      Raven: "Cuervo",
      Refraction: "Refracción",
      Revenant: "Espectro",
      Ribbon: "Cinta",
      River: "Río",
      Roasted: "Asado",
      Ronin: "Ronin",
      Rookie: "Novato",
      Root: "Raíz",
      Rootkit: "Rootkit",
      "SQL Injection": "Inyección SQL",
      "Sacred Rope": "Cuerda Sagrada",
      "Santa's Sack": "Saco de Santa",
      "Santa's Wonder": "Maravilla de Santa",
      Sap: "Savia",
      Satellite: "Satélite",
      Scarecrow: "Espantapájaros",
      Scorch: "Abrasador",
      Script: "Script",
      Scuff: "Roce",
      Sea: "Mar",
      "Sea Monument": "Monumento Marino",
      "Sea Shell": "Concha Marina",
      "Secret of Egypt": "Secreto de Egipto",
      "Secrets Of Egypt": "Secretos de Egipto",
      "Secrets of Antlantis": "Secretos de la Atlántida",
      Security: "Seguridad",
      "Seraphim’s Tear": "Lágrima de Serafín",
      Shadow: "Sombra",
      "Shadow Shard": "Fragmento de Sombra",
      Shadowflare: "Destello Sombrío",
      Shine: "Resplandor",
      Shogun: "Shogun",
      Showdown: "Duelo Final",
      Shrine: "Santuario",
      "Silver Star": "Estrella Plateada",
      Skilled: "Hábil",
      Skull: "Calavera",
      Skyking: "Rey del Cielo",
      Sleighbell: "Cascabel de Trineo",
      Snowflake: "Copo de Nieve",
      Snowman: "Muñeco de Nieve",
      Snowscape: "Paisaje Nevado",
      "Snowy Nights": "Noches Nevadas",
      "Solar Crown": "Corona Solar",
      "Solar Titan": "Titán Solar",
      Spark: "Chispa",
      Spectral: "Espectral",
      "Spell Book": "Libro de Hechizos",
      Spellbound: "Hechizado",
      Sphinx: "Esfinge",
      "Spring Breeze": "Brisa Primaveral",
      Stalagmite: "Estalagmita",
      Standard: "Estándar",
      Starforge: "Forja Estelar",
      Stick: "Palo",
      Stitch: "Puntada",
      Stocking: "Calcetín Navideño",
      "Stone Titan": "Titán de Piedra",
      Storm: "Tormenta",
      Strength: "Fuerza",
      Strike: "Golpe",
      Stump: "Tocón",
      Stuxnet: "Stuxnet",
      Submerged: "Sumergido",
      Sunlight: "Luz Solar",
      Sunspire: "Aguja Solar",
      Superior: "Superior",
      Supernova: "Supernova",
      Tackle: "Entrada",
      "Take a shower": "Date una ducha",
      Tempest: "Tempestad",
      Tessellation: "Teselación",
      "The Absolute Best": "El Mejor Absoluto",
      "The Best": "El Mejor",
      "The North": "El Norte",
      "The True Path": "El Camino Verdadero",
      "The Ultimate Noob": "El Noob Definitivo",
      "The Worst": "El Peor",
      "Thunder Lord": "Señor del Trueno",
      "Tidal Wave": "Maremoto",
      Timber: "Madera",
      Tombstone: "Lápida",
      "Torii Lord": "Señor Torii",
      Trained: "Entrenado",
      Transcendent: "Trascendente",
      Treats: "Golosinas",
      Tree: "Árbol",
      "True Christmas Endings": "Verdaderos Finales de Navidad",
      Tsunami: "Tsunami",
      Tundra: "Tundra",
      "Turkey Lord": "Señor Pavo",
      "Ultimate Darkness": "Oscuridad Definitiva",
      "Ultimate Light": "Luz Definitiva",
      "Ultimate Shard": "Fragmento Definitivo",
      "Ultimate Weapons": "Armas Definitivas",
      "UltimateShard (Prism Rune)": "Fragmento Definitivo (Runa de Prisma)",
      Unbelievable: "Increíble",
      Unconquerable: "Inconquistable",
      "Underwater Crystal": "Cristal Submarino",
      Unfathomable: "Insondable",
      Unforgettable: "Inolvidable",
      Universal: "Universal",
      Universe: "Universo",
      Unmatched: "Inigualable",
      Unrivaled: "Sin Rival",
      Unstoppable: "Imparable",
      "Unstoppable Hacker": "Hacker Imparable",
      "Unstoppable Virus": "Virus Imparable",
      Untouchable: "Intocable",
      "Untouchable Sakura": "Sakura Intocable",
      Valor: "Valor",
      "Very Pro": "Muy Pro",
      Veteran: "Veterano",
      Victory: "Victoria",
      Void: "Vacío",
      Voidglass: "Cristal del Vacío",
      Volley: "Volea",
      WLAN: "WLAN",
      "War Eternal": "Guerra Eterna",
      "War Immortal": "Guerra Inmortal",
      Warrior: "Guerrero",
      "Water Elemental": "Elemental de Agua",
      "Water Molecule": "Molécula de Agua",
      "Water Shard": "Fragmento de Agua",
      "Way of the Warrior": "Camino del Guerrero",
      Whirlpool: "Remolino",
      Whisper: "Susurro",
      White: "Blanco",
      Whiteout: "Tormenta Blanca",
      Wicked: "Malvado",
      "Winter Crest": "Blasón Invernal",
      "Winter Wonder": "Maravilla Invernal",
      Wishbone: "Hueso de los Deseos",
      "Witch Fire": "Fuego de Bruja",
      Witchbane: "Azote de Brujas",
      Woodland: "Arboleda",
      Wrapping: "Envoltorio",
      "Wrath Eternal": "Ira Eterna",
      "Wrath Immortal": "Ira Inmortal",
      Zombie: "Zombi",
    },
    pt: {
      "[MAX]": "[MÁX]",
      Air: "Ar",
      "Alien Cash": "Dinheiro Alien",
      "Alien XP": "XP Alien",
      "Alien Xp": "XP Alien",
      Ash: "Cinza",
      Authority: "Autoridade",
      Bacon: "Bacon",
      "Black Holes": "Buracos Negros",
      Blackholes: "Buracos Negros",
      Blaze: "Chama",
      Bones: "Ossos",
      Bread: "Pão",
      Bubbles: "Bolhas",
      Burden: "Fardo",
      "Candy Corn": "Doce de Milho",
      Cash: "Dinheiro",
      Charcoal: "Carvão",
      "Chariot Noob Power": "Poder Noob de Carruagem",
      "Chariot Strength": "Força de Carruagem",
      Chips: "Fichas",
      "C.Rune Bulk": "Qtd. R. Natal",
      "C.Rune Luck": "Sorte R. Natal",
      "C.Rune Speed": "Vel. R. Natal",
      "Christmas Rune Bulk": "Qtd. Runas Natal",
      "Christmas Rune Luck": "Sorte Runas Natal",
      "Christmas Rune Speed": "Vel. Runas Natal",
      Coin: "Moeda",
      Coins: "Moedas",
      "Colosseum Damage": "Dano do Coliseu",
      "Colosseum HP": "Vida do Coliseu",
      "Colosseum Hp": "Vida do Coliseu",
      Coral: "Coral",
      "Dark Magic": "Magia Negra",
      "Dojo Scrolls": "Pergaminhos do Dojo",
      "Training XP": "XP de Treino",
      "Dojo XP Gain": "XP de Treino",
      Egg: "Ovo",
      Eyeballs: "Olhos",
      Feathers: "Penas",
      Fire: "Fogo",
      "F. Rune Bulk": "Qtd. R. Futebol",
      "F. Rune Luck": "Sorte R. Futebol",
      "F.Rune Bulk": "Qtd. R. Futebol",
      "F.Rune Luck": "Sorte R. Futebol",
      "Football Rune Bulk": "Qtd. Runas Futebol",
      "Football Rune Luck": "Sorte Runas Futebol",
      Gears: "Engrenagens",
      Gem: "Gema",
      Gems: "Gemas",
      Ghost: "Fantasma",
      Gifts: "Presentes",
      Gingerbread: "Biscoito de Gengibre",
      Glory: "Glória",
      Goals: "Gols",
      "Hack Points": "Pontos de Hack",
      "H.Rune Bulk": "Qtd. R. Halloween",
      "H.Rune Luck": "Sorte R. Halloween",
      "H.Rune Speed": "Vel. R. Halloween",
      "Halloween Rune Bulk": "Qtd. Runas Halloween",
      "Halloween Rune Luck": "Sorte Runas Halloween",
      "Halloween Rune Speed": "Vel. Runas Halloween",
      Ice: "Gelo",
      "Item Generator Amount": "Qtd. Gerador de Itens",
      Jingles: "Guizos",
      Knowledge: "Conhecimento",
      Meat: "Carne",
      Milk: "Leite",
      "Minion Capsule Luck": "Sorte de Cápsula",
      "Minion Capsule Open": "Abertura de Cápsula",
      Momentum: "Impulso",
      Moon: "Lua",
      Oil: "Petróleo",
      "Oni Damage": "Dano Oni",
      Oof: "Oof",
      Oofs: "Oofs",
      "Ores Stats": "Atributos de Minérios",
      Pearl: "Pérola",
      "Ore Damage": "Dano a Minérios",
      "Pickaxe Damage": "Dano de Picareta",
      Pies: "Tortas",
      Planets: "Planetas",
      Planks: "Tábuas",
      Prism: "Prisma",
      "P.Rune Bulk": "Qtd. R. Prisma",
      "P.Rune Luck": "Sorte R. Prisma",
      "P.Rune Speed": "Vel. R. Prisma",
      "Prism Rune Bulk": "Qtd. Runas Prisma",
      "Prism Rune Luck": "Sorte Runas Prisma",
      "Prism Rune Speed": "Vel. Runas Prisma",
      Pumpkin: "Abóbora",
      "Pumpkin XP": "XP de Abóbora",
      "Pumpkin Xp": "XP de Abóbora",
      Radiance: "Radiância",
      Rebirth: "Renascimento",
      "Rune Bulk": "Qtd. Runas",
      "Rune Luck": "Sorte Runas",
      "Rune Speed": "Vel. Runas",
      "Sakura Petals": "Pétalas de Sakura",
      Sand: "Areia",
      "Sea Points": "Pontos Marinhos",
      "Shovel Damage": "Dano de Pá",
      Snow: "Neve",
      "Snow Bag Capacity": "Capacidade do Saco de Neve",
      Souls: "Almas",
      "Space Points": "Pontos Espaciais",
      "Spell Bulk": "Qtd. Feitiços",
      "Spell Luck": "Sorte Feitiços",
      Spells: "Feitiços",
      "Spirit Orbs": "Orbes Espirituais",
      "Spooky Oof": "Oof Assustador",
      "Spooky Oofs": "Oofs Assustadores",
      Starlight: "Luz Estelar",
      Stars: "Estrelas",
      Steam: "Vapor",
      Sweets: "Doces",
      "Sword Damage": "Dano de Espada",
      "T.Rune Bulk": "Qtd. R. Ação de Graças",
      "T.Rune Luck": "Sorte R. Ação de Graças",
      "T.Rune Speed": "Vel. R. Ação de Graças",
      "Thanksgiving Rune Bulk": "Qtd. Runas Ação de Graças",
      "Thanksgiving Rune Luck": "Sorte Runas Ação de Graças",
      "Thanksgiving Rune Speed": "Vel. Runas Ação de Graças",
      Thunder: "Trovão",
      "Tier Bulk": "Qtd. Tier",
      "Tier Luck": "Sorte Tier",
      "Torii Seals": "Selos Torii",
      "Trash Cash": "Dinheiro Lixo",
      "Turkey Damage": "Dano de Peru",
      "Turkey Oof": "Oof de Peru",
      "Turkey Oofs": "Oofs de Peru",
      Water: "Água",
      Wheat: "Trigo",
      Wood: "Madeira",
      Yang: "Yang",
      Yin: "Yin",
      "Realm 1": "Reino 1",
      "Realm 2": "Reino 2",
      "Realm 3": "Reino 3",
      "Realm 4": "Reino 4",
      "Realm 5": "Reino 5",
      "Realm 6": "Reino 6",
      "Realm 7": "Reino 7",
      Basic: "Básico",
      Super: "Super",
      Advanced: "Avançado",
      "Cosmic Prism": "Prisma Cósmico",
      Hacker: "Hacker",
      "Pro Hacker": "Hacker Pro",
      Awakend: "Desperto",
      Snowy: "Nevado",
      Deepcore: "Núcleo Profundo",
      Shard: "Fragmento",
      Winter: "Inverno",
      "Lumber Jack": "Lenhador",
      Dunes: "Dunas",
      Sunfire: "Fogo Solar",
      "Sunstorm Prism": "Prisma Tempestade Solar",
      "Mini Noobinial": "Mini Noobinial",
      Cosma: "Cosma",
      Light: "Luz",
      Dark: "Escuridão",
      Underwater: "Submarino",
      Atlantis: "Atlântida",
      "Aquatic Prism": "Prisma Aquático",
      "Mini Non Noobinial": "Mini Não-Noobinial",
      Ares: "Ares",
      Apollo: "Apolo",
      Zeus: "Zeus",
      Colloseum: "Coliseu",
      Sakura: "Sakura",
      Torii: "Torii",
      Bushido: "Bushido",
      Oni: "Oni",
      Football: "Futebol",
      Spooky: "Assustador",
      Witch: "Bruxa",
      Thanksgiving: "Ação de Graças",
      Turkey: "Peru",
      Jingle: "Guizo",
      Gift: "Presente",
      "Absolute Darkness": "Escuridão Absoluta",
      "Absolute Divinity": "Divindade Absoluta",
      "Absolute Zero": "Zero Absoluto",
      Abyss: "Abismo",
      Adept: "Adepto",
      Aetherion: "Eterião",
      Affine: "Afim",
      "Air Shard": "Fragmento de Ar",
      Alien: "Alienígena",
      "Ancient City": "Cidade Antiga",
      "Ancient Cogwheel": "Engrenagem Antiga",
      "Ancient Fragment": "Fragmento Antigo",
      "Angelic Goodness": "Bondade Angelical",
      "Anti-Cheat": "Antitrapaça",
      Anubis: "Anúbis",
      Apex: "Ápice",
      Aqua: "Água",
      Arctic: "Ártico",
      Ascended: "Ascendido",
      Ashen: "Cinzento",
      "Ashes of a God": "Cinzas de um Deus",
      Asteroid: "Asteroide",
      Atlantic: "Atlântico",
      Atomic: "Atômico",
      Avalanche: "Avalanche",
      "Awakened Pro": "Pro Desperto",
      Backdoor: "Porta dos Fundos",
      Banshee: "Banshee",
      Battle: "Batalha",
      "Beyond The Galaxy": "Além da Galáxia",
      "Beyond The Multiverse": "Além do Multiverso",
      "Beyond The Stars": "Além das Estrelas",
      "Big Noob": "Grande Noob",
      "Biggest Noob of all time": "O Maior Noob de Todos os Tempos",
      "Biggest Present": "O Maior Presente",
      Black: "Preto",
      "Black Cat": "Gato Preto",
      "Black Hole": "Buraco Negro",
      Blizzard: "Nevasca",
      Bloodshed: "Derramamento de Sangue",
      Bloom: "Florescimento",
      Blossom: "Flor",
      Bolt: "Raio",
      Broomstick: "Vassoura",
      "Brute Force": "Força Bruta",
      Bud: "Broto",
      Cactus: "Cacto",
      Carnage: "Carnificina",
      Carol: "Canção de Natal",
      Cauldron: "Caldeirão",
      "Cave Guardian": "Guardião da Caverna",
      Cavern: "Caverna",
      Ceasar: "César",
      Celestia: "Celestia",
      Celestial: "Celestial",
      Champion: "Campeão",
      "Chaotic Destruction": "Destruição Caótica",
      Charge: "Carga",
      "Cherry Blossom": "Flor de Cerejeira",
      "Cherry Spirit": "Espírito de Cerejeira",
      Chime: "Sino",
      Choir: "Coral",
      "Christmas Bells": "Sinos de Natal",
      "Christmas Endings": "Finais de Natal",
      "Christmas Miracle": "Milagre de Natal",
      "Christmas Snow": "Neve de Natal",
      "Christmas Wonder": "Maravilha de Natal",
      Chroma: "Croma",
      "Chronos Core": "Núcleo Chronos",
      Cinderfall: "Queda de Cinzas",
      Cipher: "Cifra",
      Clash: "Confronto",
      Cloud: "Nuvem",
      Club: "Clava",
      Cluster: "Aglomerado",
      Cobweb: "Teia de Aranha",
      Coffin: "Caixão",
      Cold: "Frio",
      "Colossal Noob": "Noob Colossal",
      Combat: "Combate",
      Comet: "Cometa",
      "Connor Hacked it": "Connor Hackeou",
      Conquest: "Conquista",
      Copper: "Cobre",
      Corner: "Escanteio",
      Cornucopia: "Cornucópia",
      "Cosmic Origin": "Origem Cósmica",
      Courage: "Coragem",
      Coven: "Coven",
      Covenmist: "Névoa do Coven",
      Cranberry: "Oxicoco",
      Creation: "Criação",
      Creepy: "Sinistro",
      Crow: "Corvo",
      Cryptography: "Criptografia",
      Crystalborn: "Nascido do Cristal",
      Cursed: "Amaldiçoado",
      "DDOS Attack": "Ataque DDoS",
      "Dark Elemental": "Elemental Sombrio",
      "Dark Genesis": "Gênese Sombria",
      Dawnshard: "Fragmento da Aurora",
      Daylight: "Luz do Dia",
      Decryption: "Descriptografia",
      "Dedicated Pro": "Pro Dedicado",
      "Deep Sea": "Mar Profundo",
      "Deep Spirit": "Espírito Profundo",
      Deepwood: "Floresta Profunda",
      Defence: "Defesa",
      Demon: "Demônio",
      "Demonic Evil": "Mal Demoníaco",
      "Desert Jewel": "Joia do Deserto",
      Destiny: "Destino",
      Destruction: "Destruição",
      Dimensional: "Dimensional",
      Discipline: "Disciplina",
      Divine: "Divino",
      "Divine Bell": "Sino Divino",
      "Divine Gate": "Portão Divino",
      "Divine Gates": "Portões Divinos",
      "Divine Light": "Luz Divina",
      "Divine Petals": "Pétalas Divinas",
      Divinity: "Divindade",
      Dominion: "Domínio",
      Doomed: "Condenado",
      "Dragon Shard": "Fragmento de Dragão",
      Dribble: "Drible",
      Drift: "Deriva",
      Drumstick: "Coxa de Peru",
      Dune: "Duna",
      Dust: "Poeira",
      "Earth Shard": "Fragmento de Terra",
      Earthshaker: "Abalador de Terra",
      Echo: "Eco",
      Eclipse: "Eclipse",
      Eldritch: "Sobrenatural",
      "Elemental Creation": "Criação Elemental",
      "Elemental Of Light": "Elemental da Luz",
      "Elemental Shard": "Fragmento Elemental",
      Elite: "Elite",
      Encryption: "Criptografia",
      Enigma: "Enigma",
      "Eternal Feast": "Banquete Eterno",
      "Eternal Sakura": "Sakura Eterna",
      "Eternal Sand": "Areia Eterna",
      "Eternal Style": "Estilo Eterno",
      "Eternal Thunder": "Trovão Eterno",
      Eternis: "Eternis",
      Ethereal: "Etéreo",
      "Event Horizon": "Horizonte de Eventos",
      Everfrost: "Geada Eterna",
      Expert: "Especialista",
      Expliot: "Exploit",
      Fade: "Desvanecer",
      Femur: "Fêmur",
      "Fight Strategy": "Estratégia de Luta",
      Finale: "Final",
      "Fire Shard": "Fragmento de Fogo",
      Firewall: "Firewall",
      Fish: "Peixe",
      Flake: "Floco",
      Flare: "Labareda",
      Forest: "Floresta",
      Fractal: "Fractal",
      Freezing: "Congelante",
      Frost: "Geada",
      Frostwave: "Onda de Geada",
      Frozen: "Congelado",
      "Frozen Water": "Água Congelada",
      Fury: "Fúria",
      "Galactic Chaos": "Caos Galáctico",
      "Galactic Shard": "Fragmento Galáctico",
      Gate: "Portão",
      Ghastly: "Medonho",
      "Ghost Rider": "Motoqueiro Fantasma",
      "Giant Noob": "Noob Gigante",
      Glacier: "Geleira",
      Glitched: "Bugado",
      Glow: "Brilho",
      Gobbler: "Peru Comilão",
      "Godlike Lightning": "Relâmpago Divino",
      Godshard: "Fragmento Divino",
      "Gold Star": "Estrela Dourada",
      Golemheart: "Coração de Golem",
      Grandmaster: "Grão-Mestre",
      Gratitude: "Gratidão",
      Graveyard: "Cemitério",
      Gravity: "Gravidade",
      Gravy: "Molho",
      Greater: "Maior",
      Hagshadow: "Sombra da Bruxa",
      Hail: "Granizo",
      Hamper: "Cesta",
      Hanami: "Hanami",
      "Hard Wood": "Madeira Dura",
      Harmony: "Harmonia",
      Harvest: "Colheita",
      "Harvest Crown": "Coroa da Colheita",
      "Harvest King": "Rei da Colheita",
      "Harvest Lord": "Senhor da Colheita",
      Haunted: "Assombrado",
      Header: "Cabeceio",
      "Headless Horseman": "Cavaleiro sem Cabeça",
      Health: "Saúde",
      Helios: "Hélio",
      "Hex Dust": "Pó de Feitiço",
      Hill: "Colina",
      Hollow: "Oco",
      Honor: "Honra",
      Horn: "Chifre",
      Horus: "Hórus",
      "Huge Noob": "Noob Enorme",
      Hyperlight: "Hiperluz",
      "Ice Age": "Era do Gelo",
      "Ice Shard": "Fragmento de Gelo",
      Icebound: "Preso no Gelo",
      Icey: "Gelado",
      Iconic: "Icônico",
      Immortal: "Imortal",
      "Immortal Sun": "Sol Imortal",
      Incomparable: "Incomparável",
      Inferno: "Inferno",
      Infinite: "Infinito",
      "Infinite Darkness": "Escuridão Infinita",
      "Infinite Flood": "Dilúvio Infinito",
      "Infinite Skill": "Habilidade Infinita",
      Initiate: "Iniciado",
      "Insanely Pro": "Insanamente Pro",
      Invasion: "Invasão",
      "Jingle Bells": "Sinos de Natal",
      Kami: "Kami",
      Katana: "Katana",
      Kernel: "Kernel",
      Kickoff: "Pontapé Inicial",
      "Krampus Crest": "Brasão de Krampus",
      Lake: "Lago",
      Lantern: "Lanterna",
      Laurel: "Louro",
      Learner: "Aprendiz",
      "Legends of the Woods": "Lendas da Floresta",
      Lesser: "Menor",
      Lich: "Lich",
      "Light Genesis": "Gênese da Luz",
      "Light Shard": "Fragmento de Luz",
      Limitless: "Ilimitado",
      Little: "Pequeno",
      Log: "Tora",
      "Lord Of Atlantis": "Senhor da Atlântida",
      "Lord of Atlantis": "Senhor da Atlântida",
      "Low Tide": "Maré Baixa",
      Loyalty: "Lealdade",
      Lucent: "Luzente",
      Lumina: "Lumina",
      Lyric: "Lírico",
      Magnetar: "Magnetar",
      Maple: "Bordo",
      Marrow: "Medula",
      Mask: "Máscara",
      Master: "Mestre",
      Masterkey: "Chave Mestra",
      "Mega Bell": "Megassino",
      Mermaid: "Sereia",
      "Metal Shard": "Fragmento de Metal",
      Meteor: "Meteoro",
      Midnight: "Meia-Noite",
      "Mini Noob": "Mini Noob",
      Mirage: "Miragem",
      Mobility: "Mobilidade",
      Moonhex: "Feitiço Lunar",
      Moonlight: "Luar",
      "Natural Disaster": "Desastre Natural",
      Nebula: "Nebulosa",
      Necromancer: "Necromante",
      Network: "Rede",
      Nightbrew: "Poção Noturna",
      Nightfall: "Anoitecer",
      Noob: "Noob",
      "North Star Medal": "Medalha Estrela Polar",
      Oasis: "Oásis",
      "Oblivion Sigil": "Selo do Esquecimento",
      Ocean: "Oceano",
      "Oceanic Wonder": "Maravilha Oceânica",
      Offering: "Oferenda",
      Olympian: "Olímpico",
      Omnipotent: "Onipotente",
      Omnira: "Omnira",
      "Omnira (Prism Rune)": "Omnira (Runa de Prisma)",
      "One of the Best": "Um dos Melhores",
      "Oni King": "Rei Oni",
      "Oni Lord": "Senhor Oni",
      "Oni Supreme": "Oni Supremo",
      "Oni of Darkness": "Oni da Escuridão",
      "Oni of Doom": "Oni da Perdição",
      Oracle: "Oráculo",
      Orbit: "Órbita",
      Otherworldly: "De Outro Mundo",
      Parched: "Ressecado",
      Pebble: "Seixo",
      Permafrost: "Permafrost",
      Petal: "Pétala",
      Phantom: "Fantasma",
      Pharaoh: "Faraó",
      Pilgrim: "Peregrino",
      "Poison Shard": "Fragmento de Veneno",
      "Polar Vortex": "Vórtice Polar",
      Pond: "Lagoa",
      Pool: "Poça",
      Poseidon: "Poseidon",
      Potential: "Potencial",
      "Powerful Aura": "Aura Poderosa",
      "Powerful Chakra": "Chakra Poderoso",
      "Powerful Champion": "Campeão Poderoso",
      "Powerful Duelist": "Duelista Poderoso",
      Present: "Presente",
      Prime: "Supremo",
      Primordial: "Primordial",
      "Prism God": "Deus do Prisma",
      "Prismatic Ocean": "Oceano Prismático",
      "Prismatic Water": "Água Prismática",
      Pro: "Pro",
      Protected: "Protegido",
      Protocol: "Protocolo",
      Pulsar: "Pulsar",
      Pulse: "Pulso",
      Pyrestone: "Pedra Ígnea",
      Quasar: "Quasar",
      Rage: "Fúria",
      Raven: "Corvo",
      Refraction: "Refração",
      Revenant: "Espectro",
      Ribbon: "Fita",
      River: "Rio",
      Roasted: "Assado",
      Ronin: "Ronin",
      Rookie: "Novato",
      Root: "Raiz",
      Rootkit: "Rootkit",
      "SQL Injection": "Injeção SQL",
      "Sacred Rope": "Corda Sagrada",
      "Santa's Sack": "Saco do Papai Noel",
      "Santa's Wonder": "Maravilha do Papai Noel",
      Sap: "Seiva",
      Satellite: "Satélite",
      Scarecrow: "Espantalho",
      Scorch: "Chamuscado",
      Script: "Script",
      Scuff: "Arranhão",
      Sea: "Mar",
      "Sea Monument": "Monumento Marinho",
      "Sea Shell": "Concha do Mar",
      "Secret of Egypt": "Segredo do Egito",
      "Secrets Of Egypt": "Segredos do Egito",
      "Secrets of Antlantis": "Segredos da Atlântida",
      Security: "Segurança",
      "Seraphim’s Tear": "Lágrima de Serafim",
      Shadow: "Sombra",
      "Shadow Shard": "Fragmento de Sombra",
      Shadowflare: "Clarão Sombrio",
      Shine: "Brilho",
      Shogun: "Shogun",
      Showdown: "Confronto Final",
      Shrine: "Santuário",
      "Silver Star": "Estrela Prateada",
      Skilled: "Habilidoso",
      Skull: "Caveira",
      Skyking: "Rei dos Céus",
      Sleighbell: "Sino de Trenó",
      Snowflake: "Floco de Neve",
      Snowman: "Boneco de Neve",
      Snowscape: "Paisagem Nevada",
      "Snowy Nights": "Noites Nevadas",
      "Solar Crown": "Coroa Solar",
      "Solar Titan": "Titã Solar",
      Spark: "Faísca",
      Spectral: "Espectral",
      "Spell Book": "Livro de Feitiços",
      Spellbound: "Enfeitiçado",
      Sphinx: "Esfinge",
      "Spring Breeze": "Brisa da Primavera",
      Stalagmite: "Estalagmite",
      Standard: "Padrão",
      Starforge: "Forja Estelar",
      Stick: "Graveto",
      Stitch: "Costura",
      Stocking: "Meia de Natal",
      "Stone Titan": "Titã de Pedra",
      Storm: "Tempestade",
      Strength: "Força",
      Strike: "Golpe",
      Stump: "Toco",
      Stuxnet: "Stuxnet",
      Submerged: "Submerso",
      Sunlight: "Luz do Sol",
      Sunspire: "Pináculo Solar",
      Superior: "Superior",
      Supernova: "Supernova",
      Tackle: "Desarme",
      "Take a shower": "Tome um banho",
      Tempest: "Tempestade",
      Tessellation: "Tesselação",
      "The Absolute Best": "O Melhor Absoluto",
      "The Best": "O Melhor",
      "The North": "O Norte",
      "The True Path": "O Caminho Verdadeiro",
      "The Ultimate Noob": "O Noob Definitivo",
      "The Worst": "O Pior",
      "Thunder Lord": "Senhor do Trovão",
      "Tidal Wave": "Maremoto",
      Timber: "Madeira",
      Tombstone: "Lápide",
      "Torii Lord": "Senhor Torii",
      Trained: "Treinado",
      Transcendent: "Transcendente",
      Treats: "Guloseimas",
      Tree: "Árvore",
      "True Christmas Endings": "Verdadeiros Finais de Natal",
      Tsunami: "Tsunami",
      Tundra: "Tundra",
      "Turkey Lord": "Senhor Peru",
      "Ultimate Darkness": "Escuridão Suprema",
      "Ultimate Light": "Luz Suprema",
      "Ultimate Shard": "Fragmento Supremo",
      "Ultimate Weapons": "Armas Supremas",
      "UltimateShard (Prism Rune)": "Fragmento Supremo (Runa de Prisma)",
      Unbelievable: "Inacreditável",
      Unconquerable: "Inconquistável",
      "Underwater Crystal": "Cristal Submarino",
      Unfathomable: "Insondável",
      Unforgettable: "Inesquecível",
      Universal: "Universal",
      Universe: "Universo",
      Unmatched: "Inigualável",
      Unrivaled: "Sem Rival",
      Unstoppable: "Imparável",
      "Unstoppable Hacker": "Hacker Imparável",
      "Unstoppable Virus": "Vírus Imparável",
      Untouchable: "Intocável",
      "Untouchable Sakura": "Sakura Intocável",
      Valor: "Valor",
      "Very Pro": "Muito Pro",
      Veteran: "Veterano",
      Victory: "Vitória",
      Void: "Vazio",
      Voidglass: "Vidro do Vazio",
      Volley: "Voleio",
      WLAN: "WLAN",
      "War Eternal": "Guerra Eterna",
      "War Immortal": "Guerra Imortal",
      Warrior: "Guerreiro",
      "Water Elemental": "Elemental da Água",
      "Water Molecule": "Molécula de Água",
      "Water Shard": "Fragmento de Água",
      "Way of the Warrior": "Caminho do Guerreiro",
      Whirlpool: "Redemoinho",
      Whisper: "Sussurro",
      White: "Branco",
      Whiteout: "Nevasca Branca",
      Wicked: "Perverso",
      "Winter Crest": "Brasão de Inverno",
      "Winter Wonder": "Maravilha de Inverno",
      Wishbone: "Osso da Sorte",
      "Witch Fire": "Fogo de Bruxa",
      Witchbane: "Ruína das Bruxas",
      Woodland: "Bosque",
      Wrapping: "Embrulho",
      "Wrath Eternal": "Ira Eterna",
      "Wrath Immortal": "Ira Imortal",
      Zombie: "Zumbi",
    },
    ar: {
      "[MAX]": "[الأقصى]",
      Air: "الهواء",
      "Alien Cash": "نقود الفضائيين",
      "Alien XP": "خبرة الفضائيين",
      "Alien Xp": "خبرة الفضائيين",
      Ash: "الرماد",
      Authority: "السلطة",
      Bacon: "لحم مقدد",
      "Black Holes": "الثقوب السوداء",
      Blackholes: "الثقوب السوداء",
      Blaze: "اللهيب",
      Bones: "العظام",
      Bread: "الخبز",
      Bubbles: "فقاعات",
      Burden: "العبء",
      "Candy Corn": "حلوى الذرة",
      Cash: "النقود",
      Charcoal: "الفحم",
      "Chariot Noob Power": "قوة النوب للعربة",
      "Chariot Strength": "قوة العربة",
      Chips: "الرقائق",
      "C.Rune Bulk": "كمية ر. الميلاد",
      "C.Rune Luck": "حظ ر. الميلاد",
      "C.Rune Speed": "سرعة ر. الميلاد",
      "Christmas Rune Bulk": "كمية رونيات عيد الميلاد",
      "Christmas Rune Luck": "حظ رونيات عيد الميلاد",
      "Christmas Rune Speed": "سرعة رونيات عيد الميلاد",
      Coin: "العملة",
      Coins: "العملات",
      "Colosseum Damage": "ضرر الكولوسيوم",
      "Colosseum HP": "صحة الكولوسيوم",
      "Colosseum Hp": "صحة الكولوسيوم",
      Coral: "مرجان",
      "Dark Magic": "السحر المظلم",
      "Dojo Scrolls": "مخطوطات الدوجو",
      "Training XP": "خبرة التدريب",
      "Dojo XP Gain": "خبرة التدريب",
      Egg: "البيض",
      Eyeballs: "العيون",
      Feathers: "الريش",
      Fire: "النار",
      "F. Rune Bulk": "كمية ر. كرة القدم",
      "F. Rune Luck": "حظ ر. كرة القدم",
      "F.Rune Bulk": "كمية ر. كرة القدم",
      "F.Rune Luck": "حظ ر. كرة القدم",
      "Football Rune Bulk": "كمية رونيات كرة القدم",
      "Football Rune Luck": "حظ رونيات كرة القدم",
      Gears: "التروس",
      Gem: "الجوهرة",
      Gems: "الجواهر",
      Ghost: "الشبح",
      Gifts: "الهدايا",
      Gingerbread: "كعك الزنجبيل",
      Glory: "المجد",
      Goals: "الأهداف",
      "Hack Points": "نقاط الاختراق",
      "H.Rune Bulk": "كمية ر. الهالوين",
      "H.Rune Luck": "حظ ر. الهالوين",
      "H.Rune Speed": "سرعة ر. الهالوين",
      "Halloween Rune Bulk": "كمية رونيات الهالوين",
      "Halloween Rune Luck": "حظ رونيات الهالوين",
      "Halloween Rune Speed": "سرعة رونيات الهالوين",
      Ice: "جليد",
      "Item Generator Amount": "كمية مولّد العناصر",
      Jingles: "الأجراس",
      Knowledge: "المعرفة",
      Meat: "اللحم",
      Milk: "الحليب",
      "Minion Capsule Luck": "حظ كبسولة التابع",
      "Minion Capsule Open": "فتح كبسولة التابع",
      Momentum: "الزخم",
      Moon: "القمر",
      Oil: "النفط",
      "Oni Damage": "ضرر الأوني",
      Oof: "أوف",
      Oofs: "الأوفس",
      "Ores Stats": "إحصاءات المعادن",
      Pearl: "لؤلؤة",
      "Ore Damage": "ضرر التعدين",
      "Pickaxe Damage": "ضرر الفأس",
      Pies: "الفطائر",
      Planets: "الكواكب",
      Planks: "الألواح الخشبية",
      Prism: "المنشور",
      "P.Rune Bulk": "كمية ر. المنشور",
      "P.Rune Luck": "حظ ر. المنشور",
      "P.Rune Speed": "سرعة ر. المنشور",
      "Prism Rune Bulk": "كمية رونيات المنشور",
      "Prism Rune Luck": "حظ رونيات المنشور",
      "Prism Rune Speed": "سرعة رونيات المنشور",
      Pumpkin: "يقطين",
      "Pumpkin XP": "خبرة اليقطين",
      "Pumpkin Xp": "خبرة اليقطين",
      Radiance: "الإشراق",
      Rebirth: "الولادة الجديدة",
      "Rune Bulk": "كمية الرونيات",
      "Rune Luck": "حظ الرونيات",
      "Rune Speed": "سرعة الرونيات",
      "Sakura Petals": "بتلات الساكورا",
      Sand: "الرمل",
      "Sea Points": "نقاط البحر",
      "Shovel Damage": "ضرر المجرفة",
      Snow: "ثلج",
      "Snow Bag Capacity": "سعة كيس الثلج",
      Souls: "الأرواح",
      "Space Points": "نقاط الفضاء",
      "Spell Bulk": "كمية التعاويذ",
      "Spell Luck": "حظ التعاويذ",
      Spells: "التعاويذ",
      "Spirit Orbs": "كرات الروح",
      "Spooky Oof": "أوف الهالوين",
      "Spooky Oofs": "أوفس الهالوين",
      Starlight: "ضوء النجوم",
      Stars: "النجوم",
      Steam: "البخار",
      Sweets: "الحلويات",
      "Sword Damage": "ضرر السيف",
      "T.Rune Bulk": "كمية ر. الشكر",
      "T.Rune Luck": "حظ ر. الشكر",
      "T.Rune Speed": "سرعة ر. الشكر",
      "Thanksgiving Rune Bulk": "كمية رونيات عيد الشكر",
      "Thanksgiving Rune Luck": "حظ رونيات عيد الشكر",
      "Thanksgiving Rune Speed": "سرعة رونيات عيد الشكر",
      Thunder: "رعد",
      "Tier Bulk": "كمية الفئة",
      "Tier Luck": "حظ الفئة",
      "Torii Seals": "أختام توري",
      "Trash Cash": "نقود النفايات",
      "Turkey Damage": "ضرر الديك الرومي",
      "Turkey Oof": "أوف الديك الرومي",
      "Turkey Oofs": "أوفس الديك الرومي",
      Water: "ماء",
      Wheat: "القمح",
      Wood: "الخشب",
      Yang: "يانغ",
      Yin: "يين",
      "Realm 1": "العالم 1",
      "Realm 2": "العالم 2",
      "Realm 3": "العالم 3",
      "Realm 4": "العالم 4",
      "Realm 5": "العالم 5",
      "Realm 6": "العالم 6",
      "Realm 7": "العالم 7",
      Basic: "أساسي",
      Super: "خارق",
      Advanced: "متقدّم",
      "Cosmic Prism": "المنشور الكوني",
      Hacker: "الهاكر",
      "Pro Hacker": "الهاكر المحترف",
      Awakend: "المستيقظ",
      Snowy: "مثلج",
      Deepcore: "النواة العميقة",
      Shard: "الشظية",
      Winter: "الشتاء",
      "Lumber Jack": "الحطّاب",
      Dunes: "الكثبان",
      Sunfire: "نار الشمس",
      "Sunstorm Prism": "منشور العاصفة الشمسية",
      "Mini Noobinial": "نوبينيال الصغير",
      Cosma: "كوزما",
      Light: "النور",
      Dark: "الظلام",
      Underwater: "تحت الماء",
      Atlantis: "أتلانتس",
      "Aquatic Prism": "المنشور المائي",
      "Mini Non Noobinial": "غير نوبينيال الصغير",
      Ares: "آريس",
      Apollo: "أبولو",
      Zeus: "زيوس",
      Colloseum: "الكولوسيوم",
      Sakura: "ساكورا",
      Torii: "توري",
      Bushido: "بوشيدو",
      Oni: "أوني",
      Football: "كرة القدم",
      Spooky: "مرعب",
      Witch: "الساحرة",
      Thanksgiving: "عيد الشكر",
      Turkey: "ديك رومي",
      Jingle: "الجلجل",
      Gift: "الهدية",
      "Absolute Darkness": "الظلام المطلق",
      "Absolute Divinity": "الألوهية المطلقة",
      "Absolute Zero": "الصفر المطلق",
      Abyss: "الهاوية",
      Adept: "بارع",
      Aetherion: "إيثيريون",
      Affine: "تآلفي",
      "Air Shard": "شظية الهواء",
      Alien: "فضائي",
      "Ancient City": "المدينة القديمة",
      "Ancient Cogwheel": "الترس القديم",
      "Ancient Fragment": "الشظية القديمة",
      "Angelic Goodness": "الخير الملائكي",
      "Anti-Cheat": "مكافح الغش",
      Anubis: "أنوبيس",
      Apex: "القمة",
      Aqua: "أكوا",
      Arctic: "القطب الشمالي",
      Ascended: "مُرتَقٍ",
      Ashen: "رمادي",
      "Ashes of a God": "رماد إله",
      Asteroid: "كويكب",
      Atlantic: "أطلسي",
      Atomic: "ذري",
      Avalanche: "انهيار ثلجي",
      "Awakened Pro": "محترف مستيقظ",
      Backdoor: "باب خلفي",
      Banshee: "بانشي",
      Battle: "معركة",
      "Beyond The Galaxy": "ما وراء المجرة",
      "Beyond The Multiverse": "ما وراء الأكوان المتعددة",
      "Beyond The Stars": "ما وراء النجوم",
      "Big Noob": "نوب كبير",
      "Biggest Noob of all time": "أكبر نوب على الإطلاق",
      "Biggest Present": "أكبر هدية",
      Black: "أسود",
      "Black Cat": "قط أسود",
      "Black Hole": "ثقب أسود",
      Blizzard: "عاصفة ثلجية",
      Bloodshed: "سفك الدماء",
      Bloom: "تفتّح",
      Blossom: "زهرة",
      Bolt: "صاعقة",
      Broomstick: "مكنسة ساحرة",
      "Brute Force": "قوة غاشمة",
      Bud: "برعم",
      Cactus: "صبّار",
      Carnage: "مذبحة",
      Carol: "ترنيمة",
      Cauldron: "مرجل",
      "Cave Guardian": "حارس الكهف",
      Cavern: "كهف",
      Ceasar: "قيصر",
      Celestia: "سيليستيا",
      Celestial: "سماوي",
      Champion: "بطل",
      "Chaotic Destruction": "دمار فوضوي",
      Charge: "شحنة",
      "Cherry Blossom": "زهر الكرز",
      "Cherry Spirit": "روح الكرز",
      Chime: "رنين",
      Choir: "جوقة",
      "Christmas Bells": "أجراس عيد الميلاد",
      "Christmas Endings": "نهايات عيد الميلاد",
      "Christmas Miracle": "معجزة عيد الميلاد",
      "Christmas Snow": "ثلج عيد الميلاد",
      "Christmas Wonder": "أعجوبة عيد الميلاد",
      Chroma: "كروما",
      "Chronos Core": "نواة كرونوس",
      Cinderfall: "تساقط الجمر",
      Cipher: "شيفرة",
      Clash: "صدام",
      Cloud: "سحابة",
      Club: "هراوة",
      Cluster: "عنقود",
      Cobweb: "شبكة عنكبوت",
      Coffin: "تابوت",
      Cold: "بارد",
      "Colossal Noob": "نوب عملاق",
      Combat: "قتال",
      Comet: "مذنّب",
      "Connor Hacked it": "اخترقه كونور",
      Conquest: "غزو",
      Copper: "نحاس",
      Corner: "ركنية",
      Cornucopia: "قرن الوفرة",
      "Cosmic Origin": "الأصل الكوني",
      Courage: "شجاعة",
      Coven: "محفل الساحرات",
      Covenmist: "ضباب المحفل",
      Cranberry: "توت بري",
      Creation: "الخلق",
      Creepy: "مخيف",
      Crow: "غراب",
      Cryptography: "علم التشفير",
      Crystalborn: "وليد الكريستال",
      Cursed: "ملعون",
      "DDOS Attack": "هجوم DDoS",
      "Dark Elemental": "عنصري الظلام",
      "Dark Genesis": "تكوين الظلام",
      Dawnshard: "شظية الفجر",
      Daylight: "ضوء النهار",
      Decryption: "فك التشفير",
      "Dedicated Pro": "محترف مخلص",
      "Deep Sea": "أعماق البحار",
      "Deep Spirit": "روح الأعماق",
      Deepwood: "الغابة العميقة",
      Defence: "دفاع",
      Demon: "شيطان",
      "Demonic Evil": "الشر الشيطاني",
      "Desert Jewel": "جوهرة الصحراء",
      Destiny: "القدر",
      Destruction: "الدمار",
      Dimensional: "بُعدي",
      Discipline: "انضباط",
      Divine: "إلهي",
      "Divine Bell": "الجرس الإلهي",
      "Divine Gate": "البوابة الإلهية",
      "Divine Gates": "البوابات الإلهية",
      "Divine Light": "النور الإلهي",
      "Divine Petals": "البتلات الإلهية",
      Divinity: "الألوهية",
      Dominion: "السيادة",
      Doomed: "محكوم بالهلاك",
      "Dragon Shard": "شظية التنين",
      Dribble: "مراوغة",
      Drift: "انجراف",
      Drumstick: "فخذ الديك الرومي",
      Dune: "كثيب",
      Dust: "غبار",
      "Earth Shard": "شظية الأرض",
      Earthshaker: "مزلزل الأرض",
      Echo: "صدى",
      Eclipse: "كسوف",
      Eldritch: "غامض مهيب",
      "Elemental Creation": "الخلق العنصري",
      "Elemental Of Light": "عنصري النور",
      "Elemental Shard": "شظية عنصرية",
      Elite: "نخبة",
      Encryption: "تشفير",
      Enigma: "لغز",
      "Eternal Feast": "الوليمة الأبدية",
      "Eternal Sakura": "ساكورا الأبدية",
      "Eternal Sand": "الرمل الأبدي",
      "Eternal Style": "الأسلوب الأبدي",
      "Eternal Thunder": "الرعد الأبدي",
      Eternis: "إيتيرنيس",
      Ethereal: "أثيري",
      "Event Horizon": "أفق الحدث",
      Everfrost: "الصقيع الأبدي",
      Expert: "خبير",
      Expliot: "ثغرة",
      Fade: "تلاشي",
      Femur: "عظم الفخذ",
      "Fight Strategy": "استراتيجية القتال",
      Finale: "النهاية",
      "Fire Shard": "شظية النار",
      Firewall: "جدار الحماية",
      Fish: "سمكة",
      Flake: "ندفة",
      Flare: "توهّج",
      Forest: "غابة",
      Fractal: "كسوري",
      Freezing: "متجمّد",
      Frost: "صقيع",
      Frostwave: "موجة صقيع",
      Frozen: "مُجمَّد",
      "Frozen Water": "ماء متجمّد",
      Fury: "غضب",
      "Galactic Chaos": "فوضى المجرة",
      "Galactic Shard": "شظية مجرية",
      Gate: "بوابة",
      Ghastly: "مفزع",
      "Ghost Rider": "الفارس الشبح",
      "Giant Noob": "نوب ضخم",
      Glacier: "نهر جليدي",
      Glitched: "معطوب",
      Glow: "توهّج",
      Gobbler: "الديك الرومي النهم",
      "Godlike Lightning": "برق إلهي",
      Godshard: "شظية إلهية",
      "Gold Star": "نجمة ذهبية",
      Golemheart: "قلب الغولم",
      Grandmaster: "أستاذ كبير",
      Gratitude: "امتنان",
      Graveyard: "مقبرة",
      Gravity: "جاذبية",
      Gravy: "مرق",
      Greater: "أعظم",
      Hagshadow: "ظل الساحرة",
      Hail: "بَرَد",
      Hamper: "سلة الهدايا",
      Hanami: "هانامي",
      "Hard Wood": "خشب صلب",
      Harmony: "انسجام",
      Harvest: "حصاد",
      "Harvest Crown": "تاج الحصاد",
      "Harvest King": "ملك الحصاد",
      "Harvest Lord": "سيد الحصاد",
      Haunted: "مسكون",
      Header: "ضربة رأسية",
      "Headless Horseman": "الفارس بلا رأس",
      Health: "صحة",
      Helios: "هيليوس",
      "Hex Dust": "غبار اللعنة",
      Hill: "تل",
      Hollow: "أجوف",
      Honor: "شرف",
      Horn: "قرن",
      Horus: "حورس",
      "Huge Noob": "نوب هائل",
      Hyperlight: "نور فائق",
      "Ice Age": "العصر الجليدي",
      "Ice Shard": "شظية الجليد",
      Icebound: "مقيّد بالجليد",
      Icey: "جليدي",
      Iconic: "أيقوني",
      Immortal: "خالد",
      "Immortal Sun": "الشمس الخالدة",
      Incomparable: "لا يُقارَن",
      Inferno: "جحيم",
      Infinite: "لانهائي",
      "Infinite Darkness": "ظلام لانهائي",
      "Infinite Flood": "طوفان لانهائي",
      "Infinite Skill": "مهارة لانهائية",
      Initiate: "مبتدئ",
      "Insanely Pro": "محترف بجنون",
      Invasion: "غزو",
      "Jingle Bells": "أجراس الجلجل",
      Kami: "كامي",
      Katana: "كاتانا",
      Kernel: "نواة النظام",
      Kickoff: "ركلة البداية",
      "Krampus Crest": "شعار كرامبوس",
      Lake: "بحيرة",
      Lantern: "فانوس",
      Laurel: "إكليل الغار",
      Learner: "متعلّم",
      "Legends of the Woods": "أساطير الغابة",
      Lesser: "أصغر",
      Lich: "ليتش",
      "Light Genesis": "تكوين النور",
      "Light Shard": "شظية النور",
      Limitless: "بلا حدود",
      Little: "صغير",
      Log: "جذع",
      "Lord Of Atlantis": "سيد أتلانتس",
      "Lord of Atlantis": "سيد أتلانتس",
      "Low Tide": "الجزر",
      Loyalty: "الولاء",
      Lucent: "مضيء",
      Lumina: "لومينا",
      Lyric: "غنائي",
      Magnetar: "نجم مغناطيسي",
      Maple: "القيقب",
      Marrow: "النخاع",
      Mask: "قناع",
      Master: "أستاذ",
      Masterkey: "المفتاح الرئيس",
      "Mega Bell": "الجرس العملاق",
      Mermaid: "حورية البحر",
      "Metal Shard": "شظية المعدن",
      Meteor: "نيزك",
      Midnight: "منتصف الليل",
      "Mini Noob": "نوب صغير",
      Mirage: "سراب",
      Mobility: "الرشاقة",
      Moonhex: "لعنة القمر",
      Moonlight: "ضوء القمر",
      "Natural Disaster": "كارثة طبيعية",
      Nebula: "سديم",
      Necromancer: "مستحضر الأرواح",
      Network: "شبكة",
      Nightbrew: "جرعة الليل",
      Nightfall: "حلول الليل",
      Noob: "نوب",
      "North Star Medal": "وسام نجم الشمال",
      Oasis: "واحة",
      "Oblivion Sigil": "ختم النسيان",
      Ocean: "محيط",
      "Oceanic Wonder": "أعجوبة المحيط",
      Offering: "قربان",
      Olympian: "أولمبي",
      Omnipotent: "قدير مطلق",
      Omnira: "أومنيرا",
      "Omnira (Prism Rune)": "أومنيرا (رونية منشور)",
      "One of the Best": "أحد الأفضل",
      "Oni King": "ملك الأوني",
      "Oni Lord": "سيد الأوني",
      "Oni Supreme": "الأوني الأعلى",
      "Oni of Darkness": "أوني الظلام",
      "Oni of Doom": "أوني الهلاك",
      Oracle: "عرّاف",
      Orbit: "مدار",
      Otherworldly: "من عالم آخر",
      Parched: "جاف",
      Pebble: "حصاة",
      Permafrost: "الجليد الدائم",
      Petal: "بتلة",
      Phantom: "شبح",
      Pharaoh: "فرعون",
      Pilgrim: "حاج",
      "Poison Shard": "شظية السم",
      "Polar Vortex": "الدوامة القطبية",
      Pond: "بركة",
      Pool: "حوض",
      Poseidon: "بوسيدون",
      Potential: "إمكانات",
      "Powerful Aura": "هالة قوية",
      "Powerful Chakra": "شاكرا قوية",
      "Powerful Champion": "بطل قوي",
      "Powerful Duelist": "مبارز قوي",
      Present: "هدية",
      Prime: "الأسمى",
      Primordial: "أزلي",
      "Prism God": "إله المنشور",
      "Prismatic Ocean": "المحيط المنشوري",
      "Prismatic Water": "الماء المنشوري",
      Pro: "محترف",
      Protected: "محمي",
      Protocol: "بروتوكول",
      Pulsar: "نجم نابض",
      Pulse: "نبض",
      Pyrestone: "حجر النار",
      Quasar: "كوازار",
      Rage: "غضب جامح",
      Raven: "غراب أسود",
      Refraction: "انكسار",
      Revenant: "العائد من الموت",
      Ribbon: "شريط",
      River: "نهر",
      Roasted: "مشوي",
      Ronin: "رونين",
      Rookie: "مبتدئ",
      Root: "جذر",
      Rootkit: "روتكت",
      "SQL Injection": "حقن SQL",
      "Sacred Rope": "الحبل المقدّس",
      "Santa's Sack": "كيس سانتا",
      "Santa's Wonder": "أعجوبة سانتا",
      Sap: "عصارة",
      Satellite: "قمر صناعي",
      Scarecrow: "فزّاعة",
      Scorch: "لفح",
      Script: "نص برمجي",
      Scuff: "خدش",
      Sea: "بحر",
      "Sea Monument": "نُصب البحر",
      "Sea Shell": "صدفة بحرية",
      "Secret of Egypt": "سر مصر",
      "Secrets Of Egypt": "أسرار مصر",
      "Secrets of Antlantis": "أسرار أتلانتس",
      Security: "أمان",
      "Seraphim’s Tear": "دمعة السيرافيم",
      Shadow: "ظل",
      "Shadow Shard": "شظية الظل",
      Shadowflare: "وهج الظل",
      Shine: "بريق",
      Shogun: "شوغون",
      Showdown: "المواجهة الحاسمة",
      Shrine: "ضريح",
      "Silver Star": "نجمة فضية",
      Skilled: "ماهر",
      Skull: "جمجمة",
      Skyking: "ملك السماء",
      Sleighbell: "جرس الزلاجة",
      Snowflake: "ندفة ثلج",
      Snowman: "رجل الثلج",
      Snowscape: "مشهد ثلجي",
      "Snowy Nights": "ليالٍ مثلجة",
      "Solar Crown": "التاج الشمسي",
      "Solar Titan": "العملاق الشمسي",
      Spark: "شرارة",
      Spectral: "طيفي",
      "Spell Book": "كتاب التعاويذ",
      Spellbound: "مسحور",
      Sphinx: "أبو الهول",
      "Spring Breeze": "نسيم الربيع",
      Stalagmite: "صاعدة كهفية",
      Standard: "قياسي",
      Starforge: "مسبك النجوم",
      Stick: "عصا",
      Stitch: "غرزة",
      Stocking: "جورب العيد",
      "Stone Titan": "العملاق الحجري",
      Storm: "عاصفة",
      Strength: "قوة",
      Strike: "ضربة",
      Stump: "جذع مقطوع",
      Stuxnet: "ستكسنت",
      Submerged: "مغمور",
      Sunlight: "ضوء الشمس",
      Sunspire: "برج الشمس",
      Superior: "متفوّق",
      Supernova: "مستعر أعظم",
      Tackle: "عرقلة",
      "Take a shower": "خذ حمّامًا",
      Tempest: "عاصفة هوجاء",
      Tessellation: "فسيفساء",
      "The Absolute Best": "الأفضل على الإطلاق",
      "The Best": "الأفضل",
      "The North": "الشمال",
      "The True Path": "الطريق الحق",
      "The Ultimate Noob": "النوب الأسمى",
      "The Worst": "الأسوأ",
      "Thunder Lord": "سيد الرعد",
      "Tidal Wave": "موجة مدّ",
      Timber: "خشب",
      Tombstone: "شاهد قبر",
      "Torii Lord": "سيد توري",
      Trained: "مُدرَّب",
      Transcendent: "متسامٍ",
      Treats: "حلويات",
      Tree: "شجرة",
      "True Christmas Endings": "نهايات عيد الميلاد الحقيقية",
      Tsunami: "تسونامي",
      Tundra: "التندرا",
      "Turkey Lord": "سيد الديك الرومي",
      "Ultimate Darkness": "الظلام الأقصى",
      "Ultimate Light": "النور الأقصى",
      "Ultimate Shard": "الشظية القصوى",
      "Ultimate Weapons": "الأسلحة القصوى",
      "UltimateShard (Prism Rune)": "الشظية القصوى (رونية منشور)",
      Unbelievable: "لا يُصدَّق",
      Unconquerable: "لا يُقهَر",
      "Underwater Crystal": "كريستال تحت الماء",
      Unfathomable: "يفوق الإدراك",
      Unforgettable: "لا يُنسى",
      Universal: "كوني",
      Universe: "الكون",
      Unmatched: "لا مثيل له",
      Unrivaled: "بلا منافس",
      Unstoppable: "لا يُوقَف",
      "Unstoppable Hacker": "هاكر لا يُوقَف",
      "Unstoppable Virus": "فيروس لا يُوقَف",
      Untouchable: "لا يُمَسّ",
      "Untouchable Sakura": "ساكورا التي لا تُمَسّ",
      Valor: "بسالة",
      "Very Pro": "محترف جدًا",
      Veteran: "مخضرم",
      Victory: "نصر",
      Void: "الفراغ",
      Voidglass: "زجاج الفراغ",
      Volley: "تسديدة طائرة",
      WLAN: "شبكة WLAN",
      "War Eternal": "الحرب الأبدية",
      "War Immortal": "الحرب الخالدة",
      Warrior: "محارب",
      "Water Elemental": "عنصري الماء",
      "Water Molecule": "جزيء الماء",
      "Water Shard": "شظية الماء",
      "Way of the Warrior": "طريق المحارب",
      Whirlpool: "دوامة مائية",
      Whisper: "همس",
      White: "أبيض",
      Whiteout: "انعدام الرؤية الثلجي",
      Wicked: "شرير",
      "Winter Crest": "شعار الشتاء",
      "Winter Wonder": "أعجوبة الشتاء",
      Wishbone: "عظمة الأمنيات",
      "Witch Fire": "نار الساحرة",
      Witchbane: "آفة الساحرات",
      Woodland: "أرض الغابات",
      Wrapping: "تغليف",
      "Wrath Eternal": "الغضب الأبدي",
      "Wrath Immortal": "الغضب الخالد",
      Zombie: "زومبي",
    },
  };
  for (const _lang of ["es", "pt", "ar"]) {
    Object.assign(EXACT[_lang], EXTRA_TERMS[_lang]);
  }
  EXACT.fr = {
    "Noob Incremental": "Noob Incremental",
    "Rune & Prism Simulator": "Simulateur de Runes et Prismes",
    "Noob Incremental Simulator": "Simulateur Noob Incremental",
    "NI Rune & Prism Simulator": "Simulateur de Runes et Prismes NI",
    by: "par",
    "Rune Mode": "Mode Runes",
    "Prism Mode": "Mode Prisme",
    Other: "Autres",
    Brightness: "Luminosité",
    "Switch to Light Mode": "Passer en mode clair",
    "Switch to Dark Mode": "Passer en mode sombre",
    "Toggle Dark / Light Mode": "Basculer mode sombre / clair",
    "Adjust Light Mode brightness": "Ajuster la luminosité du mode clair",
    "Calculator Mode": "Mode de calculatrice",
    "All Values and Calculations shown here are estimates and may not reflect actual gameplay. Use for reference only.":
      "Toutes les valeurs et calculs affichés sont des estimations et peuvent différer du jeu réel. À titre indicatif uniquement.",
    Language: "Langue",
    "Player Stats": "Statistiques du Joueur",
    "Normal RPS": "RPS Normal",
    "Prism RPS": "RPS de Prisme",
    "Football RPS": "RPS de Football",
    "Halloween RPS": "RPS d'Halloween",
    "Thanksgiving RPS": "RPS de Thanksgiving",
    "Christmas RPS": "RPS de Noël",
    "Normal Rune Bulk": "Quantité de Runes Normales",
    "Normal Rune Luck (×)": "Chance de Runes Normales (×)",
    "Normal Rune Speed (s)": "Vitesse de Runes Normales (s)",
    "Prism Rune Bulk": "Qté Runes Prisme",
    "Prism Rune Luck (×)": "Chance de Runes de Prisme (×)",
    "Prism Rune Speed (s)": "Vitesse de Runes de Prisme (s)",
    "Football Rune Bulk": "Qté Runes Football",
    "Football Rune Luck (×)": "Chance de Runes de Football (×)",
    "Football Rune Speed (s)": "Vitesse de Runes de Football (s)",
    "Halloween Rune Bulk": "Qté Runes Halloween",
    "Halloween Rune Luck (×)": "Chance de Runes d'Halloween (×)",
    "Halloween Rune Speed (s)": "Vitesse de Runes d'Halloween (s)",
    "Thanksgiving Rune Bulk": "Qté Runes Thanksgiving",
    "Thanksgiving Rune Luck (×)": "Chance de Runes de Thanksgiving (×)",
    "Thanksgiving Rune Speed (s)": "Vitesse de Runes de Thanksgiving (s)",
    "Christmas Rune Bulk": "Qté Runes Noël",
    "Christmas Rune Luck (×)": "Chance de Runes de Noël (×)",
    "Christmas Rune Speed (s)": "Vitesse de Runes de Noël (s)",
    BULK: "QTÉ",
    LUCK: "CHANCE",
    SPEED: "VIT.",
    "Luck = 1": "Chance = 1",
    "Luck = 1: ON": "Chance = 1 : OUI",
    "Luck = 1: OFF": "Chance = 1 : NON",
    "Toggle active Rune Luck = 1 without overwriting input":
      "Forcer la Chance de Rune = 1 sans écraser la valeur saisie",
    "Current Friend Boost": "Bonus d'Amis Actuel",
    "Current Friend Boost percentage": "Pourcentage actuel du Bonus d'Amis",
    Set: "Définir",
    "Set ✓": "Défini ✓",
    "Set current Rune Bulk & Friend Boost as your base":
      "Définir la Quantité de Runes et le Bonus d'Amis actuels comme base",
    "Base not set — click Set": "Base non définie — cliquez sur Définir",
    "Bulk changed — adjust FB slider & press Set":
      "Quantité modifiée — ajustez le curseur BA et cliquez sur Définir",
    "Set slider & press Set to lock base":
      "Ajustez le curseur et cliquez sur Définir pour verrouiller la base",
    "Raw RPS": "RPS Brut",
    "FB Boosted RPS": "RPS avec BA",
    "Active Luck": "Chance Active",
    "Rune Selection": "Sélection de Rune",
    Realm: "Royaume",
    "Opening Rune": "Rune à Ouvrir",
    "Select Rune": "Sélectionner une Rune",
    "Noobinials ignore luck": "Les Noobinials ignorent la chance",
    "Full Luck": "Pleine Chance",
    "All non-Common rarities scale at full 1.0x Luck exponent":
      "Toutes les raretés non Communes évoluent avec un exposant de Chance de 1.0x",
    "Rune Pool": "Liste des Runes",
    "Farm Guide": "Guide de Farm",
    "Rune Pool Views": "Vues de la Liste des Runes",
    "Pinned Runes": "Runes Épinglées",
    "Sorted by easiest to get": "Trié de la plus facile à obtenir",
    "Sorted by Easiest to Get": "Trié de la plus facile à obtenir",
    "Pin limit reached (15/15) — unpin a rune first.":
      "Limite d'épingles atteinte (15/15) — désépinglez d'abord une rune.",
    "Pin limit reached (15/15)": "Limite d'épingles atteinte (15/15)",
    "Pin rune": "Épingler la rune",
    "Unpin rune": "Désépingler la rune",
    Clear: "Effacer",
    "Clear All": "Tout Effacer",
    Math: "Maths",
    Odds: "Prob.",
    "Toggle between single expected ETA and Lucky / Median / Unlucky percentiles":
      "Basculer entre le temps estimé et les percentiles Chanceux / Médiane / Malchanceux",
    Rune: "Rune",
    "Base Chance": "Chance Base",
    "Current Chance": "Chance Actuelle",
    "Drops/s": "Obt./s",
    "Expected drops per second": "Obtentions attendues par seconde",
    "Est. Time": "Temps Est.",
    ETA: "ETA",
    Forever: "Jamais",
    Instant: "Instantané",
    "Prestige (empty = All Non-Event)": "Prestige (vide = Hors Événement)",
    "Auto (All)": "Auto (Tout)",
    "Clear prestige to show all non-event runes":
      "Effacer le prestige pour afficher toutes les runes hors événement",
    "Target Stats (select 1 or more)": "Stats Cibles (choisir 1 ou plus)",
    "+ Event Stats": "+ Stats Événement",
    "Smart RPS Window": "Fenêtre RPS Intelligente",
    "Smart RPS farming window used to estimate reachable rune levels":
      "Fenêtre de farm RPS utilisée pour estimer les niveaux atteignables",
    "Use the level set in Current Level":
      "Utiliser le niveau défini dans Niveau Actuel",
    "All Non-Event (hiding <3s max)": "Hors Événement (masquant max <3s)",
    "← Prev": "← Préc.",
    "Next →": "Suiv. →",
    "Page 1 / 1": "Page 1 / 1",
    "Checking rune stats via Cloudflare Worker…":
      "Vérification des stats via Cloudflare Worker…",
    "Too many requests — slow down a moment.":
      "Trop de requêtes — patientez un instant.",
    "No runes match the selected filters.":
      "Aucune rune ne correspond aux filtres sélectionnés.",
    "Rune Bulk": "Qté Runes",
    "Rune Luck": "Chance Runes",
    "Tier Luck": "Chance Palier",
    "Tier Bulk": "Qté Palier",
    Prism: "Prisme",
    Oofs: "Oofs",
    "Prism Bulk": "Qté Prisme",
    "Prism Luck": "Chance Prisme",
    "Football Bulk": "Qté Football",
    "Football Luck": "Chance Football",
    "Halloween Bulk": "Qté Halloween",
    "Halloween Luck": "Chance Halloween",
    "Spooky Oofs": "Oofs Effrayants",
    "Thanksgiving Bulk": "Qté Thanksgiving",
    "Thanksgiving Luck": "Chance Thanksgiving",
    "Turkey Oofs": "Oofs de Dinde",
    "Christmas Bulk": "Qté Noël",
    "Christmas Luck": "Chance Noël",
    "Rune Target Level": "Niveau Cible de Rune",
    Level: "Niveau",
    Copies: "Copies",
    "View Rune": "Voir la Rune",
    "Current Level (0–500)": "Niveau Actuel (0–500)",
    "Target Level (1–500)": "Niveau Cible (1–500)",
    "Current Copies": "Copies Actuelles",
    "Target Copies": "Copies Cibles",
    CURR: "ACT.",
    LVL: "NIV.",
    QTY: "QTÉ",
    MAX: "MAX",
    "Set to max level": "Définir au niveau maximum",
    Target: "Cible",
    "No stat data available for this rune.":
      "Aucune donnée de statistique disponible pour cette rune.",
    "Rune stats API not configured yet.":
      "L'API de statistiques des runes n'est pas encore configurée.",
    "Loading stats...": "Chargement des stats...",
    "Enter valid levels": "Saisissez des niveaux valides",
    "Enter valid copy amounts": "Saisissez des quantités de copies valides",
    "Target copies must be greater than zero.":
      "Les copies cibles doivent être supérieures à zéro.",
    "Travel back in time to achieve that":
      "Remontez dans le temps pour réaliser cela",
    "0s (Already Reached)": "0s (Déjà Atteint)",
    "Rolling Simulator": "Simulateur de Tirages",
    IDLE: "INACTIF",
    RUNNING: "EN COURS",
    "Roll Amount:": "Nombre de Tirages :",
    "Roll Once (": "Tirer Une Fois (",
    "Start Auto-Open": "Lancer l'Ouverture Auto",
    "Stop Auto-Open": "Arrêter l'Ouverture Auto",
    "Reset Stats": "Réinitialiser les Stats",
    "Fast-forward:": "Avance rapide :",
    "Ready to roll": "Prêt à tirer",
    "Runes Opened": "Runes Ouvertes",
    "Simulated Time": "Temps Simulé",
    "All Rolled Runes": "Toutes les Runes Obtenues",
    "No rolls recorded in this session":
      "Aucun tirage enregistré dans cette session",
    "Rune Sacrifice": "Sacrifice de Rune",
    "Sacrifice Rune": "Rune de Sacrifice",
    "Select Sacrifice Rune": "Sélectionner une Rune de Sacrifice",
    "Search sacrifice rune or pack...":
      "Rechercher une rune ou un pack de sacrifice...",
    "Close picker": "Fermer le sélecteur",
    "Current Level (1–100)": "Niveau Actuel (1–100)",
    "Wanted Level (1–100)": "Niveau Souhaité (1–100)",
    WANT: "SOUH.",
    "Estimated Time (Lvl 1 → Lvl 100)": "Temps Estimé (Niv. 1 → Niv. 100)",
    "Enter a valid level number": "Saisissez un numéro de niveau valide",
    "Prism Income": "Revenus de Prisme",
    "Set your Prism RPS by selecting a prism rune":
      "Définissez votre RPS de Prisme en sélectionnant une rune de prisme",
    "Prism / Cycle": "Prisme / Cycle",
    "Cycle Length (s)": "Durée du Cycle (s)",
    "Weekend Boosted Prism": "Prisme avec Bonus Week-end",
    "(1.5× Prisms)": "(1.5× Prismes)",
    "Use Normal Prism / Cycle": "Utiliser Prisme / Cycle Normal",
    "Use Weekend Boosted Prism": "Utiliser le Prisme Week-end",
    "Use Weekend Boosted Prism (1.5×)": "Utiliser le Prisme Week-end (1.5×)",
    "Prism / Sec": "Prisme / Sec",
    Cycle: "Cycle",
    "Auto (1.5×)": "Auto (1.5×)",
    "Passive Prism Income": "Revenus Passifs de Prisme",
    "Time Duration": "Durée",
    SPAN: "DURÉE",
    TIME: "TEMPS",
    "Presets:": "Préréglages :",
    "Supports combined formats e.g. 2d 4h 30m":
      "Prend en charge les formats combinés, ex. 2d 4h 30m",
    "Include Weekend Boost": "Inclure le Bonus Week-end",
    "Weekend Boost Time": "Durée du Bonus Week-end",
    "(1.5×, max 52h)": "(1.5×, max 52h)",
    WKND: "WKND",
    "Max 2d 4h (52h)": "Max 2d 4h (52h)",
    "Prism Generated": "Prisme Généré",
    "Chest Estimator": "Estimateur de Coffres",
    "Normal Chest": "Coffre Normal",
    "Golden Chest": "Coffre Doré",
    "Diamond Chest": "Coffre en Diamant",
    "T1 Trial Chest": "Coffre d'Épreuve T1",
    "T2 Trial Chest": "Coffre d'Épreuve T2",
    "T3 Trial Chest": "Coffre d'Épreuve T3",
    "Claimed in Weekend boost": "Réclamé pendant le bonus week-end",
    Open: "Ouvrir",
    Reset: "Réinitialiser",
    Reward: "Récompense",
    "Expected Total": "Total Attendu",
    "Expedition Prism Estimation": "Estimation de Prisme en Expédition",
    "Estimations may be inaccurate, use to get a general idea of your prism gain.":
      "Les estimations peuvent être imprécises ; utilisez-les pour avoir une idée générale de votre gain de prisme.",
    "Expedition Time": "Temps d'Expédition",
    "Toggle all expeditions": "Basculer toutes les expéditions",
    Expedition: "Expédition",
    "Expected Prism": "Prisme Attendu",
    "Include in Total": "Inclure dans le Total",
    "Capsule Calculator": "Calculateur de Capsules",
    "Capsule Pack": "Pack de Capsules",
    "Capsule Bulk": "Quantité de Capsules",
    "Capsule Luck": "Chance de Capsules",
    "Minion Master Gamepass": "Passe de Jeu Minion Master",
    "Opens 25% faster (1.175s → 0.94s per open)":
      "Ouvre 25% plus vite (1.175s → 0.94s par ouverture)",
    "Open Rate": "Cadence d'Ouverture",
    "Cost / Sec": "Coût / Sec",
    "Unit Cost": "Coût Unitaire",
    "Est. Cost": "Coût Est.",
    "Secret pity is factored into expected time & currency.":
      "La pitié secrète est prise en compte dans le temps et la monnaie attendus.",
    Minion: "Sbire",
    "UI Upgrade Tree": "Arbre d'Améliorations IU",
    "Prism UI Upgrade Tree": "Arbre d'Améliorations de Prisme",
    Main: "Principal",
    Football: "Football",
    Halloween: "Halloween",
    Gingerbread: "Pain d'Épices",
    Hacker: "Hacker",
    "Select UI Upgrade Tree": "Sélectionner l'Arbre d'Améliorations",
    "Main (Prism) UI Upgrade Tree": "Arbre d'Améliorations Principal (Prisme)",
    "Football (Goals) UI Upgrade Tree": "Arbre d'Améliorations Football (Buts)",
    "Halloween (Candy Corn) UI Upgrade Tree":
      "Arbre d'Améliorations Halloween (Bonbons)",
    "Gingerbread UI Upgrade Tree": "Arbre d'Améliorations Pain d'Épices",
    "Hacker (Hack Points) UI Upgrade Tree":
      "Arbre d'Améliorations Hacker (Points de Hack)",
    "Search upgrades...": "Rechercher des améliorations...",
    "Mark All": "Tout Cocher",
    "Mark Maxed": "Marquer au Max",
    "Center Start": "Centrer le Départ",
    "Fit All": "Tout Ajuster",
    "Zoom In": "Zoomer",
    "Zoom Out": "Dézoomer",
    "Maxed:": "Au Max :",
    "Remaining:": "Restant :",
    "Cost:": "Coût :",
    "Base Cost:": "Coût de Base :",
    "Max Level:": "Niveau Max :",
    "Max Boost:": "Bonus Max :",
    "Stat Boost": "Bonus de Stat",
    "Drag to pan, scroll to zoom, and hover any tile for cost & Total":
      "Glissez pour déplacer, faites défiler pour zoomer et survolez une case pour voir le coût et le total",
    "⚠️ Note: Displayed costs are base costs only — there is no way to log all costs for now.":
      "⚠️ Remarque : Les coûts affichés sont uniquement les coûts de base — il est impossible d'enregistrer tous les coûts pour l'instant.",
    Calculators: "Calculateurs",
    "Factory Calculator": "Calculateur d'Usines",
    "Factories / sec": "Usines / sec",
    "Desired Tier": "Palier Souhaité",
    "Tier Boosts": "Bonus de Palier",
    "T2 Gen": "Gén. T2",
    "T3 Gen": "Gén. T3",
    "Generates T1, T2 & T3 simultaneously": "Génère T1, T2 et T3 simultanément",
    "Generates T1 & T2 simultaneously": "Génère T1 et T2 simultanément",
    "Generates T1 & T3 simultaneously": "Génère T1 et T3 simultanément",
    "Generates T1 only (merges upward)":
      "Génère T1 uniquement (fusionne vers le haut)",
    "Total T1-Eq Needed": "Total Éq-T1 Requis",
    "Time to Max All": "Temps pour Tout Maximiser",
    Tier: "Palier",
    "Max Needed": "Max Requis",
    Time: "Temps",
    "Yin / Yang Ascension": "Ascension Yin / Yang",
    "Yin Level": "Niveau Yin",
    "Yang Level": "Niveau Yang",
    "Chronos Core": "Noyau Chronos",
    Current: "Actuel",
    GAIN: "GAIN",
    "Total Chi Needed": "Total de Chi Requis",
    "to Max.": "au Max.",
    Roll: "Tirer",
    Guide: "Guide",
    "Close guide": "Fermer le guide",
    "Reset to 100%": "Réinitialiser à 100%",
    "Player Stats — Friend Boost (FB)":
      "Statistiques du Joueur — Bonus d'Amis (BA)",
    "Rune Target Level — Level & Copies Modes":
      "Niveau Cible de Rune — Modes Niveau et Copies",
    "Enter your current in-game": "Saisissez votre valeur actuelle en jeu pour",
    and: "et",
    "then slide": "puis faites glisser",
    "to match your current in-game Friend Boost %.":
      "pour correspondre à votre pourcentage actuel de Bonus d'Amis en jeu.",
    Click: "Cliquez sur",
    "to lock your current Bulk and Friend Boost as your baseline (it will show":
      "pour verrouiller votre Quantité et votre Bonus d'Amis actuels comme base (il affichera",
    "along with your Raw RPS and FB Boosted RPS).":
      "ainsi que votre RPS Brut et votre RPS avec BA).",
    Slide: "Faites glisser",
    "to any other percentage (for example,":
      "vers tout autre pourcentage (par exemple,",
    ") to see your": ") pour voir votre",
    "rescale automatically.": "se recalculer automatiquement.",
    "Pick a rune and stay on": "Choisissez une rune et restez en mode",
    "mode to enter your": "pour saisir votre",
    "(or press": "(ou appuyez sur",
    "to fill the cap).": "pour remplir le maximum).",
    "Switch to": "Passez en mode",
    "mode to calculate directly by copy counts instead of levels (supports shorthand like":
      "pour calculer directement par nombre de copies au lieu de niveaux (accepte les abréviations comme",
    or: "ou",
    Tick: "Cochez",
    "to preview the rune card on the right with its stats at your target level and the":
      "pour prévisualiser la carte de la rune à droite avec ses statistiques au niveau cible et la barre",
    "0 / next-level copies": "0 / copies du niveau suivant",
    "bar.": ".",
    "Enter how many of each chest type you plan to open, tick":
      "Indiquez combien de coffres de chaque type vous comptez ouvrir, cochez",
    "if opening during a weekend event, and press":
      "si vous les ouvrez pendant un événement week-end, puis appuyez sur",
    "Check the": "Consultez le détail",
    "Reward / Expected Total": "Récompense / Total Attendu",
    "breakdown below to see your expected Prisms, Enchant Shards, Dice, and other drops across all entered chests.":
      "ci-dessous pour voir vos Prismes, Éclats d'Enchantement, Dés et autres récompenses attendus pour tous les coffres.",
    "Click the": "Cliquez sur le sélecteur",
    "selector to choose your rune, enter your":
      "pour choisir votre rune, saisissez votre",
    "and read the estimated farming time and copies needed below.":
      "et consultez ci-dessous le temps de farm estimé et les copies nécessaires.",
    "Enter your farming": "Saisissez votre",
    "(or click a preset), optionally tick":
      "de farm (ou cliquez sur un préréglage), cochez éventuellement",
    "and set your": "et définissez votre",
    "(up to 52h), and read your total":
      "(jusqu'à 52h), puis consultez votre total de",
    "below.": "ci-dessous.",
    Common: "Commun",
    Uncommon: "Peu Commun",
    Rare: "Rare",
    Epic: "Épique",
    Legendary: "Légendaire",
    Mythical: "Mythique",
    Secret: "Secret",
    Exotic: "Exotique",
    "[MAX]": "[MAX]",
    Air: "Air",
    "Alien Cash": "Argent Alien",
    "Alien XP": "EXP Alien",
    "Alien Xp": "EXP Alien",
    Ash: "Cendre",
    Authority: "Autorité",
    Bacon: "Bacon",
    "Black Holes": "Trous Noirs",
    Blackholes: "Trous Noirs",
    Blaze: "Flamme",
    Bones: "Os",
    Bread: "Pain",
    Bubbles: "Bulles",
    Burden: "Fardeau",
    "Candy Corn": "Bonbons Maïs",
    Cash: "Argent",
    Charcoal: "Charbon",
    "Chariot Noob Power": "Puissance Noob de Char",
    "Chariot Strength": "Force de Char",
    Chips: "Jetons",
    "C.Rune Bulk": "Qté R. Noël",
    "C.Rune Luck": "Chance R. Noël",
    "C.Rune Speed": "Vit. R. Noël",
    "Christmas Rune Luck": "Chance Runes Noël",
    "Christmas Rune Speed": "Vit. Runes Noël",
    Coin: "Pièce",
    Coins: "Pièces",
    "Colosseum Damage": "Dégâts Colisée",
    "Colosseum HP": "PV Colisée",
    "Colosseum Hp": "PV Colisée",
    Coral: "Corail",
    "Dark Magic": "Magie Noire",
    "Dojo Scrolls": "Parchemins Dojo",
    "Training XP": "EXP d'Entraînement",
    "Dojo XP Gain": "EXP d'Entraînement",
    Egg: "Œuf",
    Eyeballs: "Yeux",
    Feathers: "Plumes",
    Fire: "Feu",
    "F. Rune Bulk": "Qté R. Football",
    "F. Rune Luck": "Chance R. Football",
    "F.Rune Bulk": "Qté R. Football",
    "F.Rune Luck": "Chance R. Football",
    "Football Rune Luck": "Chance Runes Football",
    Gears: "Engrenages",
    Gem: "Gemme",
    Gems: "Gemmes",
    Ghost: "Fantôme",
    Gifts: "Cadeaux",
    Glory: "Gloire",
    Goals: "Buts",
    "Hack Points": "Points de Hack",
    "H.Rune Bulk": "Qté R. Halloween",
    "H.Rune Luck": "Chance R. Halloween",
    "H.Rune Speed": "Vit. R. Halloween",
    "Halloween Rune Luck": "Chance Runes Halloween",
    "Halloween Rune Speed": "Vit. Runes Halloween",
    Ice: "Glace",
    "Item Generator Amount": "Qté Générateur d'Objets",
    Jingles: "Grelots",
    Knowledge: "Savoir",
    Meat: "Viande",
    Milk: "Lait",
    "Minion Capsule Luck": "Chance Capsule Sbire",
    "Minion Capsule Open": "Ouverture Capsule Sbire",
    Momentum: "Élan",
    Moon: "Lune",
    Oil: "Pétrole",
    "Oni Damage": "Dégâts Oni",
    Oof: "Oof",
    "Ores Stats": "Stats Minerais",
    Pearl: "Perle",
    "Ore Damage": "Dégâts Minerais",
    "Pickaxe Damage": "Dégâts Pioche",
    Pies: "Tartes",
    Planets: "Planètes",
    Planks: "Planches",
    "P.Rune Bulk": "Qté R. Prisme",
    "P.Rune Luck": "Chance R. Prisme",
    "P.Rune Speed": "Vit. R. Prisme",
    "Prism Rune Luck": "Chance Runes Prisme",
    "Prism Rune Speed": "Vit. Runes Prisme",
    Pumpkin: "Citrouille",
    "Pumpkin XP": "EXP Citrouille",
    "Pumpkin Xp": "EXP Citrouille",
    Radiance: "Éclat",
    Rebirth: "Renaissance",
    "Rune Speed": "Vit. Runes",
    "Sakura Petals": "Pétales de Sakura",
    Sand: "Sable",
    "Sea Points": "Points Marins",
    "Shovel Damage": "Dégâts Pelle",
    Snow: "Neige",
    "Snow Bag Capacity": "Capacité Sac de Neige",
    Souls: "Âmes",
    "Space Points": "Points Spatiaux",
    "Spell Bulk": "Qté Sorts",
    "Spell Luck": "Chance Sorts",
    Spells: "Sorts",
    "Spirit Orbs": "Orbes Spirituels",
    "Spooky Oof": "Oof Effrayant",
    Starlight: "Lumière Stellaire",
    Stars: "Étoiles",
    Steam: "Vapeur",
    Sweets: "Friandises",
    "Sword Damage": "Dégâts Épée",
    "T.Rune Bulk": "Qté R. Thanksgiving",
    "T.Rune Luck": "Chance R. Thanksgiving",
    "T.Rune Speed": "Vit. R. Thanksgiving",
    "Thanksgiving Rune Luck": "Chance Runes Thanksgiving",
    "Thanksgiving Rune Speed": "Vit. Runes Thanksgiving",
    Thunder: "Tonnerre",
    "Torii Seals": "Sceaux Torii",
    "Trash Cash": "Argent Déchets",
    "Turkey Damage": "Dégâts Dinde",
    "Turkey Oof": "Oof de Dinde",
    Water: "Eau",
    Wheat: "Blé",
    Wood: "Bois",
    Yang: "Yang",
    Yin: "Yin",
    "Realm 1": "Royaume 1",
    "Realm 2": "Royaume 2",
    "Realm 3": "Royaume 3",
    "Realm 4": "Royaume 4",
    "Realm 5": "Royaume 5",
    "Realm 6": "Royaume 6",
    "Realm 7": "Royaume 7",
    Basic: "Basique",
    Super: "Super",
    Advanced: "Avancé",
    "Cosmic Prism": "Prisme Cosmique",
    "Pro Hacker": "Hacker Pro",
    Awakend: "Éveillé",
    Snowy: "Enneigé",
    Deepcore: "Cœur Profond",
    Shard: "Éclat",
    Winter: "Hiver",
    "Lumber Jack": "Bûcheron",
    Dunes: "Dunes",
    Sunfire: "Feu Solaire",
    "Sunstorm Prism": "Prisme Tempête Solaire",
    "Mini Noobinial": "Mini Noobinial",
    Cosma: "Cosma",
    Light: "Lumière",
    Dark: "Ténèbres",
    Underwater: "Sous-Marin",
    Atlantis: "Atlantide",
    "Aquatic Prism": "Prisme Aquatique",
    "Mini Non Noobinial": "Mini Non-Noobinial",
    Ares: "Arès",
    Apollo: "Apollon",
    Zeus: "Zeus",
    Colloseum: "Colisée",
    Sakura: "Sakura",
    Torii: "Torii",
    Bushido: "Bushido",
    Oni: "Oni",
    Spooky: "Effrayant",
    Witch: "Sorcière",
    Thanksgiving: "Thanksgiving",
    Turkey: "Dinde",
    Jingle: "Grelot",
    Gift: "Cadeau",
    "Absolute Darkness": "Ténèbres Absolues",
    "Absolute Divinity": "Divinité Absolue",
    "Absolute Zero": "Zéro Absolu",
    Abyss: "Abîme",
    Adept: "Adepte",
    Aetherion: "Éthérion",
    Affine: "Affine",
    "Air Shard": "Éclat d'Air",
    Alien: "Extraterrestre",
    "Ancient City": "Cité Antique",
    "Ancient Cogwheel": "Rouage Antique",
    "Ancient Fragment": "Fragment Antique",
    "Angelic Goodness": "Bonté Angélique",
    "Anti-Cheat": "Anti-Triche",
    Anubis: "Anubis",
    Apex: "Apogée",
    Aqua: "Aqua",
    Arctic: "Arctique",
    Ascended: "Ascendant",
    Ashen: "Cendré",
    "Ashes of a God": "Cendres d'un Dieu",
    Asteroid: "Astéroïde",
    Atlantic: "Atlantique",
    Atomic: "Atomique",
    Avalanche: "Avalanche",
    "Awakened Pro": "Pro Éveillé",
    Backdoor: "Porte Dérobée",
    Banshee: "Banshee",
    Battle: "Bataille",
    "Beyond The Galaxy": "Au-Delà de la Galaxie",
    "Beyond The Multiverse": "Au-Delà du Multivers",
    "Beyond The Stars": "Au-Delà des Étoiles",
    "Big Noob": "Grand Noob",
    "Biggest Noob of all time": "Le Plus Grand Noob de Tous les Temps",
    "Biggest Present": "Le Plus Grand Cadeau",
    Black: "Noir",
    "Black Cat": "Chat Noir",
    "Black Hole": "Trou Noir",
    Blizzard: "Blizzard",
    Bloodshed: "Bain de Sang",
    Bloom: "Floraison",
    Blossom: "Fleur",
    Bolt: "Éclair",
    Broomstick: "Balai Volant",
    "Brute Force": "Force Brute",
    Bud: "Bourgeon",
    Cactus: "Cactus",
    Carnage: "Carnage",
    Carol: "Chant de Noël",
    Cauldron: "Chaudron",
    "Cave Guardian": "Gardien de la Grotte",
    Cavern: "Caverne",
    Ceasar: "César",
    Celestia: "Célestia",
    Celestial: "Céleste",
    Champion: "Champion",
    "Chaotic Destruction": "Destruction Chaotique",
    Charge: "Charge",
    "Cherry Blossom": "Fleur de Cerisier",
    "Cherry Spirit": "Esprit du Cerisier",
    Chime: "Carillon",
    Choir: "Chœur",
    "Christmas Bells": "Cloches de Noël",
    "Christmas Endings": "Fins de Noël",
    "Christmas Miracle": "Miracle de Noël",
    "Christmas Snow": "Neige de Noël",
    "Christmas Wonder": "Merveille de Noël",
    Chroma: "Chroma",
    Cinderfall: "Pluie de Cendres",
    Cipher: "Chiffrement",
    Clash: "Affrontement",
    Cloud: "Nuage",
    Club: "Massue",
    Cluster: "Amas",
    Cobweb: "Toile d'Araignée",
    Coffin: "Cercueil",
    Cold: "Froid",
    "Colossal Noob": "Noob Colossal",
    Combat: "Combat",
    Comet: "Comète",
    "Connor Hacked it": "Connor l'a Hacké",
    Conquest: "Conquête",
    Copper: "Cuivre",
    Corner: "Corner",
    Cornucopia: "Corne d'Abondance",
    "Cosmic Origin": "Origine Cosmique",
    Courage: "Courage",
    Coven: "Sabbat",
    Covenmist: "Brume du Sabbat",
    Cranberry: "Canneberge",
    Creation: "Création",
    Creepy: "Sinistre",
    Crow: "Corbeau",
    Cryptography: "Cryptographie",
    Crystalborn: "Né du Cristal",
    Cursed: "Maudit",
    "DDOS Attack": "Attaque DDoS",
    "Dark Elemental": "Élémentaire Sombre",
    "Dark Genesis": "Genèse Sombre",
    Dawnshard: "Éclat de l'Aube",
    Daylight: "Lumière du Jour",
    Decryption: "Déchiffrement",
    "Dedicated Pro": "Pro Dévoué",
    "Deep Sea": "Mer Profonde",
    "Deep Spirit": "Esprit des Profondeurs",
    Deepwood: "Bois Profond",
    Defence: "Défense",
    Demon: "Démon",
    "Demonic Evil": "Mal Démoniaque",
    "Desert Jewel": "Joyau du Désert",
    Destiny: "Destin",
    Destruction: "Destruction",
    Dimensional: "Dimensionnel",
    Discipline: "Discipline",
    Divine: "Divin",
    "Divine Bell": "Cloche Divine",
    "Divine Gate": "Porte Divine",
    "Divine Gates": "Portes Divines",
    "Divine Light": "Lumière Divine",
    "Divine Petals": "Pétales Divins",
    Divinity: "Divinité",
    Dominion: "Domination",
    Doomed: "Condamné",
    "Dragon Shard": "Éclat de Dragon",
    Dribble: "Dribble",
    Drift: "Dérive",
    Drumstick: "Cuisse de Dinde",
    Dune: "Dune",
    Dust: "Poussière",
    "Earth Shard": "Éclat de Terre",
    Earthshaker: "Brise-Terre",
    Echo: "Écho",
    Eclipse: "Éclipse",
    Eldritch: "Surnaturel",
    "Elemental Creation": "Création Élémentaire",
    "Elemental Of Light": "Élémentaire de Lumière",
    "Elemental Shard": "Éclat Élémentaire",
    Elite: "Élite",
    Encryption: "Chiffrement",
    Enigma: "Énigme",
    "Eternal Feast": "Festin Éternel",
    "Eternal Sakura": "Sakura Éternel",
    "Eternal Sand": "Sable Éternel",
    "Eternal Style": "Style Éternel",
    "Eternal Thunder": "Tonnerre Éternel",
    Eternis: "Éternis",
    Ethereal: "Éthéré",
    "Event Horizon": "Horizon des Événements",
    Everfrost: "Givre Éternel",
    Expert: "Expert",
    Expliot: "Exploit",
    Fade: "Fondu",
    Femur: "Fémur",
    "Fight Strategy": "Stratégie de Combat",
    Finale: "Final",
    "Fire Shard": "Éclat de Feu",
    Firewall: "Pare-Feu",
    Fish: "Poisson",
    Flake: "Flocon",
    Flare: "Éruption",
    Forest: "Forêt",
    Fractal: "Fractale",
    Freezing: "Glacial",
    Frost: "Givre",
    Frostwave: "Vague de Givre",
    Frozen: "Gelé",
    "Frozen Water": "Eau Gelée",
    Fury: "Fureur",
    "Galactic Chaos": "Chaos Galactique",
    "Galactic Shard": "Éclat Galactique",
    Gate: "Porte",
    Ghastly: "Spectral",
    "Ghost Rider": "Cavalier Fantôme",
    "Giant Noob": "Noob Géant",
    Glacier: "Glacier",
    Glitched: "Bugué",
    Glow: "Lueur",
    Gobbler: "Glouton",
    "Godlike Lightning": "Foudre Divine",
    Godshard: "Éclat Divin",
    "Gold Star": "Étoile d'Or",
    Golemheart: "Cœur de Golem",
    Grandmaster: "Grand Maître",
    Gratitude: "Gratitude",
    Graveyard: "Cimetière",
    Gravity: "Gravité",
    Gravy: "Sauce",
    Greater: "Supérieur",
    Hagshadow: "Ombre de Sorcière",
    Hail: "Grêle",
    Hamper: "Panier",
    Hanami: "Hanami",
    "Hard Wood": "Bois Dur",
    Harmony: "Harmonie",
    Harvest: "Récolte",
    "Harvest Crown": "Couronne de Récolte",
    "Harvest King": "Roi de la Récolte",
    "Harvest Lord": "Seigneur de la Récolte",
    Haunted: "Hanté",
    Header: "Tête",
    "Headless Horseman": "Cavalier sans Tête",
    Health: "Santé",
    Helios: "Hélios",
    "Hex Dust": "Poussière de Sort",
    Hill: "Colline",
    Hollow: "Creux",
    Honor: "Honneur",
    Horn: "Corne",
    Horus: "Horus",
    "Huge Noob": "Noob Énorme",
    Hyperlight: "Hyperlumière",
    "Ice Age": "Âge de Glace",
    "Ice Shard": "Éclat de Glace",
    Icebound: "Pris dans la Glace",
    Icey: "Glacé",
    Iconic: "Iconique",
    Immortal: "Immortel",
    "Immortal Sun": "Soleil Immortel",
    Incomparable: "Incomparable",
    Inferno: "Enfer",
    Infinite: "Infini",
    "Infinite Darkness": "Ténèbres Infinies",
    "Infinite Flood": "Déluge Infini",
    "Infinite Skill": "Compétence Infinie",
    Initiate: "Initié",
    "Insanely Pro": "Follement Pro",
    Invasion: "Invasion",
    "Jingle Bells": "Vive le Vent",
    Kami: "Kami",
    Katana: "Katana",
    Kernel: "Noyau",
    Kickoff: "Coup d'Envoi",
    "Krampus Crest": "Blason de Krampus",
    Lake: "Lac",
    Lantern: "Lanterne",
    Laurel: "Laurier",
    Learner: "Apprenti",
    "Legends of the Woods": "Légendes des Bois",
    Lesser: "Inférieur",
    Lich: "Liche",
    "Light Genesis": "Genèse de Lumière",
    "Light Shard": "Éclat de Lumière",
    Limitless: "Sans Limite",
    Little: "Petit",
    Log: "Bûche",
    "Lord Of Atlantis": "Seigneur de l'Atlantide",
    "Lord of Atlantis": "Seigneur de l'Atlantide",
    "Low Tide": "Marée Basse",
    Loyalty: "Loyauté",
    Lucent: "Lumineux",
    Lumina: "Lumina",
    Lyric: "Lyrique",
    Magnetar: "Magnétar",
    Maple: "Érable",
    Marrow: "Moelle",
    Mask: "Masque",
    Master: "Maître",
    Masterkey: "Passe-Partout",
    "Mega Bell": "Méga Cloche",
    Mermaid: "Sirène",
    "Metal Shard": "Éclat de Métal",
    Meteor: "Météore",
    Midnight: "Minuit",
    "Mini Noob": "Mini Noob",
    Mirage: "Mirage",
    Mobility: "Mobilité",
    Moonhex: "Maléfice Lunaire",
    Moonlight: "Clair de Lune",
    "Natural Disaster": "Catastrophe Naturelle",
    Nebula: "Nébuleuse",
    Necromancer: "Nécromancien",
    Network: "Réseau",
    Nightbrew: "Potion Nocturne",
    Nightfall: "Tombée de la Nuit",
    Noob: "Noob",
    "North Star Medal": "Médaille Étoile Polaire",
    Oasis: "Oasis",
    "Oblivion Sigil": "Sceau de l'Oubli",
    Ocean: "Océan",
    "Oceanic Wonder": "Merveille Océanique",
    Offering: "Offrande",
    Olympian: "Olympien",
    Omnipotent: "Omnipotent",
    Omnira: "Omnira",
    "Omnira (Prism Rune)": "Omnira (Rune de Prisme)",
    "One of the Best": "L'Un des Meilleurs",
    "Oni King": "Roi Oni",
    "Oni Lord": "Seigneur Oni",
    "Oni Supreme": "Oni Suprême",
    "Oni of Darkness": "Oni des Ténèbres",
    "Oni of Doom": "Oni du Destin",
    Oracle: "Oracle",
    Orbit: "Orbite",
    Otherworldly: "D'un Autre Monde",
    Parched: "Desséché",
    Pebble: "Galet",
    Permafrost: "Pergélisol",
    Petal: "Pétale",
    Phantom: "Fantôme",
    Pharaoh: "Pharaon",
    Pilgrim: "Pèlerin",
    "Poison Shard": "Éclat de Poison",
    "Polar Vortex": "Vortex Polaire",
    Pond: "Étang",
    Pool: "Bassin",
    Poseidon: "Poséidon",
    Potential: "Potentiel",
    "Powerful Aura": "Aura Puissante",
    "Powerful Chakra": "Chakra Puissant",
    "Powerful Champion": "Champion Puissant",
    "Powerful Duelist": "Duelliste Puissant",
    Present: "Cadeau",
    Prime: "Suprême",
    Primordial: "Primordial",
    "Prism God": "Dieu du Prisme",
    "Prismatic Ocean": "Océan Prismatique",
    "Prismatic Water": "Eau Prismatique",
    Pro: "Pro",
    Protected: "Protégé",
    Protocol: "Protocole",
    Pulsar: "Pulsar",
    Pulse: "Impulsion",
    Pyrestone: "Pierre de Feu",
    Quasar: "Quasar",
    Rage: "Rage",
    Raven: "Corbeau Noir",
    Refraction: "Réfraction",
    Revenant: "Revenant",
    Ribbon: "Ruban",
    River: "Rivière",
    Roasted: "Rôti",
    Ronin: "Rōnin",
    Rookie: "Recrue",
    Root: "Racine",
    Rootkit: "Rootkit",
    "SQL Injection": "Injection SQL",
    "Sacred Rope": "Corde Sacrée",
    "Santa's Sack": "Hotte du Père Noël",
    "Santa's Wonder": "Merveille du Père Noël",
    Sap: "Sève",
    Satellite: "Satellite",
    Scarecrow: "Épouvantail",
    Scorch: "Brûlure",
    Script: "Script",
    Scuff: "Éraflure",
    Sea: "Mer",
    "Sea Monument": "Monument Marin",
    "Sea Shell": "Coquillage",
    "Secret of Egypt": "Secret d'Égypte",
    "Secrets Of Egypt": "Secrets d'Égypte",
    "Secrets of Antlantis": "Secrets de l'Atlantide",
    Security: "Sécurité",
    "Seraphim’s Tear": "Larme de Séraphin",
    Shadow: "Ombre",
    "Shadow Shard": "Éclat d'Ombre",
    Shadowflare: "Éclat Sombre",
    Shine: "Éclat",
    Shogun: "Shogun",
    Showdown: "Duel Final",
    Shrine: "Sanctuaire",
    "Silver Star": "Étoile d'Argent",
    Skilled: "Habile",
    Skull: "Crâne",
    Skyking: "Roi du Ciel",
    Sleighbell: "Grelot de Traîneau",
    Snowflake: "Flocon de Neige",
    Snowman: "Bonhomme de Neige",
    Snowscape: "Paysage Enneigé",
    "Snowy Nights": "Nuits Enneigées",
    "Solar Crown": "Couronne Solaire",
    "Solar Titan": "Titan Solaire",
    Spark: "Étincelle",
    Spectral: "Spectral",
    "Spell Book": "Grimoire",
    Spellbound: "Envoûté",
    Sphinx: "Sphinx",
    "Spring Breeze": "Brise Printanière",
    Stalagmite: "Stalagmite",
    Standard: "Standard",
    Starforge: "Forge Stellaire",
    Stick: "Bâton",
    Stitch: "Couture",
    Stocking: "Chaussette de Noël",
    "Stone Titan": "Titan de Pierre",
    Storm: "Tempête",
    Strength: "Force",
    Strike: "Frappe",
    Stump: "Souche",
    Stuxnet: "Stuxnet",
    Submerged: "Submergé",
    Sunlight: "Lumière du Soleil",
    Sunspire: "Flèche Solaire",
    Superior: "Supérieur",
    Supernova: "Supernova",
    Tackle: "Tacle",
    "Take a shower": "Prends une douche",
    Tempest: "Tempête",
    Tessellation: "Pavage",
    "The Absolute Best": "Le Meilleur Absolu",
    "The Best": "Le Meilleur",
    "The North": "Le Nord",
    "The True Path": "La Voie Véritable",
    "The Ultimate Noob": "Le Noob Ultime",
    "The Worst": "Le Pire",
    "Thunder Lord": "Seigneur du Tonnerre",
    "Tidal Wave": "Raz-de-Marée",
    Timber: "Bois d'Œuvre",
    Tombstone: "Pierre Tombale",
    "Torii Lord": "Seigneur Torii",
    Trained: "Entraîné",
    Transcendent: "Transcendant",
    Treats: "Friandises",
    Tree: "Arbre",
    "True Christmas Endings": "Vraies Fins de Noël",
    Tsunami: "Tsunami",
    Tundra: "Toundra",
    "Turkey Lord": "Seigneur Dinde",
    "Ultimate Darkness": "Ténèbres Ultimes",
    "Ultimate Light": "Lumière Ultime",
    "Ultimate Shard": "Éclat Ultime",
    "Ultimate Weapons": "Armes Ultimes",
    "UltimateShard (Prism Rune)": "Éclat Ultime (Rune de Prisme)",
    Unbelievable: "Incroyable",
    Unconquerable: "Invincible",
    "Underwater Crystal": "Cristal Sous-Marin",
    Unfathomable: "Insondable",
    Unforgettable: "Inoubliable",
    Universal: "Universel",
    Universe: "Univers",
    Unmatched: "Inégalé",
    Unrivaled: "Sans Rival",
    Unstoppable: "Inarrêtable",
    "Unstoppable Hacker": "Hacker Inarrêtable",
    "Unstoppable Virus": "Virus Inarrêtable",
    Untouchable: "Intouchable",
    "Untouchable Sakura": "Sakura Intouchable",
    Valor: "Vaillance",
    "Very Pro": "Très Pro",
    Veteran: "Vétéran",
    Victory: "Victoire",
    Void: "Néant",
    Voidglass: "Verre du Néant",
    Volley: "Volée",
    WLAN: "WLAN",
    "War Eternal": "Guerre Éternelle",
    "War Immortal": "Guerre Immortelle",
    Warrior: "Guerrier",
    "Water Elemental": "Élémentaire d'Eau",
    "Water Molecule": "Molécule d'Eau",
    "Water Shard": "Éclat d'Eau",
    "Way of the Warrior": "Voie du Guerrier",
    Whirlpool: "Tourbillon",
    Whisper: "Murmure",
    White: "Blanc",
    Whiteout: "Voile Blanc",
    Wicked: "Maléfique",
    "Winter Crest": "Blason d'Hiver",
    "Winter Wonder": "Merveille d'Hiver",
    Wishbone: "Bréchet",
    "Witch Fire": "Feu de Sorcière",
    Witchbane: "Fléau des Sorcières",
    Woodland: "Sous-Bois",
    Wrapping: "Emballage",
    "Wrath Eternal": "Colère Éternelle",
    "Wrath Immortal": "Colère Immortelle",
    Zombie: "Zombie",
  };

  const V7167_TERMS = {
    es: {
      "Prestige:": "Prestigio:",
      "Current Level": "Nivel Actual",
      "Current Level (synced with Target Level)":
        "Nivel Actual (sincronizado con Nivel Objetivo)",
      "Mark rune as maxed (hides in Farm Guide)":
        "Marcar runa al máximo (oculta en Guía de Farmeo)",
      "Marked as maxed — hidden in Farm Guide (click to unmark)":
        "Marcada al máximo — oculta en Guía de Farmeo (clic para desmarcar)",
    },
    pt: {
      "Prestige:": "Prestígio:",
      "Current Level": "Nível Atual",
      "Current Level (synced with Target Level)":
        "Nível Atual (sincronizado com Nível Alvo)",
      "Mark rune as maxed (hides in Farm Guide)":
        "Marcar runa no máximo (oculta no Guia de Farm)",
      "Marked as maxed — hidden in Farm Guide (click to unmark)":
        "Marcada no máximo — oculta no Guia de Farm (clique para desmarcar)",
    },
    fr: {
      "Prestige:": "Prestige :",
      "Current Level": "Niveau Actuel",
      "Current Level (synced with Target Level)":
        "Niveau Actuel (synchronisé avec Niveau Cible)",
      "Mark rune as maxed (hides in Farm Guide)":
        "Marquer la rune au max (masquée dans le Guide de Farm)",
      "Marked as maxed — hidden in Farm Guide (click to unmark)":
        "Marquée au max — masquée dans le Guide de Farm (cliquer pour retirer)",
    },
    ar: {
      "Prestige:": "البرستيج:",
      "Current Level": "المستوى الحالي",
      "Current Level (synced with Target Level)":
        "المستوى الحالي (متزامن مع المستوى المستهدف)",
      "Mark rune as maxed (hides in Farm Guide)":
        "تحديد الرونية كمكتملة (تُخفى من دليل التجميع)",
      "Marked as maxed — hidden in Farm Guide (click to unmark)":
        "محدّدة كمكتملة — مخفية من دليل التجميع (انقر للإلغاء)",
    },
  };
  for (const _l of ["es", "pt", "fr", "ar"]) {
    if (EXACT[_l]) Object.assign(EXACT[_l], V7167_TERMS[_l]);
  }

  const PACK_MAX_TERMS = {
    es: {
      "Mark Pack as Max": "Marcar Paquete al Máx.",
      "Unmark Pack Max": "Desmarcar Máx. del Paquete",
    },
    pt: {
      "Mark Pack as Max": "Marcar Pacote no Máx.",
      "Unmark Pack Max": "Desmarcar Máx. do Pacote",
    },
    fr: {
      "Mark Pack as Max": "Marquer le Pack au Max",
      "Unmark Pack Max": "Retirer le Max du Pack",
    },
    ar: {
      "Mark Pack as Max": "تحديد الحزمة كمكتملة",
      "Unmark Pack Max": "إلغاء اكتمال الحزمة",
    },
  };
  for (const _l of ["es", "pt", "fr", "ar"]) {
    if (EXACT[_l]) Object.assign(EXACT[_l], PACK_MAX_TERMS[_l]);
  }

  const V7170_TERMS = {
    es: {
      Abbr: "Abrev",
      "Expedition Luck (×)": "Suerte de Expedición (×)",
      LUCK: "SUERTE",
      Mastery: "Maestría",
      "Select Mastery": "Seleccionar Maestría",
      "Standard Masteries": "Maestrías Estándar",
      "Halloween Masteries": "Maestrías de Halloween",
      "Current Lv.": "Niv. Actual",
      "Target Lv.": "Niv. Objetivo",
      "XP Mult (×)": "Mult. XP (×)",
      "Estimated Actions Needed": "Acciones Estimadas Necesarias",
      "x2 Mastery Potion On": "Poción de Maestría x2 Activa",
      "Show Boosts": "Mostrar Mejoras",
      "Switch between Abbreviations and Scientific Notation (1e100+)":
        "Alternar entre abreviaturas y notación científica (1e100+)",
      "Show or hide Rune Viewer card":
        "Mostrar u ocultar la tarjeta del visor de runas",
    },
    pt: {
      Abbr: "Abrev",
      "Expedition Luck (×)": "Sorte de Expedição (×)",
      LUCK: "SORTE",
      Mastery: "Maestria",
      "Select Mastery": "Selecionar Maestria",
      "Standard Masteries": "Maestrias Padrão",
      "Halloween Masteries": "Maestrias de Halloween",
      "Current Lv.": "Nív. Atual",
      "Target Lv.": "Nív. Alvo",
      "XP Mult (×)": "Mult. XP (×)",
      "Estimated Actions Needed": "Ações Estimadas Necessárias",
      "x2 Mastery Potion On": "Poção de Maestria x2 Ativa",
      "Show Boosts": "Mostrar Bônus",
      "Switch between Abbreviations and Scientific Notation (1e100+)":
        "Alternar entre abreviações e notação científica (1e100+)",
      "Show or hide Rune Viewer card":
        "Mostrar ou ocultar o cartão do visualizador de runas",
    },
    fr: {
      Abbr: "Abrév",
      "Expedition Luck (×)": "Chance d'Expédition (×)",
      LUCK: "CHANCE",
      Mastery: "Maîtrise",
      "Select Mastery": "Choisir la Maîtrise",
      "Standard Masteries": "Maîtrises Standard",
      "Halloween Masteries": "Maîtrises d'Halloween",
      "Current Lv.": "Niv. Actuel",
      "Target Lv.": "Niv. Cible",
      "XP Mult (×)": "Mult. XP (×)",
      "Estimated Actions Needed": "Actions Estimées Nécessaires",
      "x2 Mastery Potion On": "Potion de Maîtrise x2 Active",
      "Show Boosts": "Afficher les Bonus",
      "Switch between Abbreviations and Scientific Notation (1e100+)":
        "Basculer entre abréviations et notation scientifique (1e100+)",
      "Show or hide Rune Viewer card":
        "Afficher ou masquer la carte de visualisation de rune",
    },
    ar: {
      Abbr: "مختصر",
      "Expedition Luck (×)": "حظ البعثات (×)",
      LUCK: "الحظ",
      Mastery: "الإتقان",
      "Select Mastery": "اختر الإتقان",
      "Standard Masteries": "إتقانات أساسية",
      "Halloween Masteries": "إتقانات الهالوين",
      "Current Lv.": "المستوى الحالي",
      "Target Lv.": "المستوى المستهدف",
      "XP Mult (×)": "مضاعف الخبرة (×)",
      "Estimated Actions Needed": "الإجراءات التقديرية المطلوبة",
      "x2 Mastery Potion On": "جرعة الإتقان x2 مفعّلة",
      "Show Boosts": "إظهار التعزيزات",
      "Switch between Abbreviations and Scientific Notation (1e100+)":
        "التبديل بين الاختصارات والترميز العلمي (1e100+)",
      "Show or hide Rune Viewer card": "إظهار أو إخفاء بطاقة عرض الرونية",
    },
  };
  for (const _l of ["es", "pt", "fr", "ar"]) {
    if (EXACT[_l]) Object.assign(EXACT[_l], V7170_TERMS[_l]);
  }

  // =========================================================================
  // 2. DYNAMIC / PARAMETERIZED TRANSLATOR
  // =========================================================================
  function translateDynamic(str, lang) {
    if (!str || lang === "en") return str;
    let m;

    // Max Lv. ??? (Curr X)
    if ((m = str.match(/^Max Lv\.\s*\?\?\?\s*\(Curr\s+(.+)\)$/))) {
      if (lang === "es") return `Niv. Máx. ??? (Act. ${m[1]})`;
      if (lang === "pt") return `Nív. Máx. ??? (Atual ${m[1]})`;
      if (lang === "fr") return `Niv. Max ??? (Act. ${m[1]})`;
      if (lang === "ar") return `أقصى مستوى ??? (الحالي ${m[1]})`;
    }

    // Max Lv. X
    if ((m = str.match(/^Max Lv\.\s*(.+)$/))) {
      if (lang === "es") return `Niv. Máx. ${m[1]}`;
      if (lang === "pt") return `Nív. Máx. ${m[1]}`;
      if (lang === "fr") return `Niv. Max ${m[1]}`;
      if (lang === "ar") return `أقصى مستوى ${m[1]}`;
    }

    // LVL X
    if ((m = str.match(/^LVL\s+(.+)$/))) {
      if (lang === "es") return `NIV ${m[1]}`;
      if (lang === "pt") return `NÍV ${m[1]}`;
      if (lang === "fr") return `NIV ${m[1]}`;
      if (lang === "ar") return `مستوى ${m[1]}`;
    }

    // Lvl X–Y (Z Max)
    if ((m = str.match(/^Lvl\s+(.+?)\s*\((.+?)\s+Max\)$/))) {
      if (lang === "es") return `Niv. ${m[1]} (${m[2]} Máx.)`;
      if (lang === "pt") return `Nív. ${m[1]} (${m[2]} Máx.)`;
      if (lang === "fr") return `Niv. ${m[1]} (${m[2]} Max)`;
      if (lang === "ar") return `مستوى ${m[1]} (الأقصى ${m[2]})`;
    }

    // Lvl X–Y
    if ((m = str.match(/^Lvl\s+(.+)$/))) {
      if (lang === "es") return `Niv. ${m[1]}`;
      if (lang === "pt") return `Nív. ${m[1]}`;
      if (lang === "fr") return `NIV ${m[1]}`;
      if (lang === "ar") return `مستوى ${m[1]}`;
    }

    // Current Level (A–B) / Target Level (A–B) / Wanted Level (A–B)
    if ((m = str.match(/^Current Level\s*\((.+)\)$/))) {
      if (lang === "es") return `Nivel Actual (${m[1]})`;
      if (lang === "pt") return `Nível Atual (${m[1]})`;
      if (lang === "fr") return `Niveau Actuel (${m[1]})`;
      if (lang === "ar") return `المستوى الحالي (${m[1]})`;
    }
    if ((m = str.match(/^Target Level\s*\((.+)\)$/))) {
      if (lang === "es") return `Nivel Objetivo (${m[1]})`;
      if (lang === "pt") return `Nível Alvo (${m[1]})`;
      if (lang === "fr") return `Niveau Cible (${m[1]})`;
      if (lang === "ar") return `المستوى المستهدف (${m[1]})`;
    }
    if ((m = str.match(/^Wanted Level\s*\((.+)\)$/))) {
      if (lang === "es") return `Nivel Deseado (${m[1]})`;
      if (lang === "pt") return `Nível Desejado (${m[1]})`;
      if (lang === "fr") return `Niveau Souhaité (${m[1]})`;
      if (lang === "ar") return `المستوى المطلوب (${m[1]})`;
    }

    // Page X / Y
    if ((m = str.match(/^Page\s+(\d+)\s*\/\s*(\d+)$/))) {
      if (lang === "es") return `Página ${m[1]} / ${m[2]}`;
      if (lang === "pt") return `Página ${m[1]} / ${m[2]}`;
      if (lang === "fr") return `Page ${m[1]} / ${m[2]}`;
      if (lang === "ar") return `صفحة ${m[1]} / ${m[2]}`;
    }

    // X / Y runes unlocked
    if ((m = str.match(/^(\d+)\s*\/\s*(\d+)\s+runes unlocked$/))) {
      if (lang === "es") return `${m[1]} / ${m[2]} runas desbloqueadas`;
      if (lang === "pt") return `${m[1]} / ${m[2]} runas desbloqueadas`;
      if (lang === "fr") return `${m[1]} / ${m[2]} runes débloquées`;
      if (lang === "ar") return `${m[1]} / ${m[2]} رونية مفتوحة`;
    }

    // X runes / 1 rune
    if ((m = str.match(/^(\d+)\s+rune(s?)$/))) {
      const n = Number(m[1]);
      if (lang === "es") return `${n} ${n === 1 ? "runa" : "runas"}`;
      if (lang === "pt") return `${n} ${n === 1 ? "runa" : "runas"}`;
      if (lang === "fr") return `${n} ${n === 1 ? "rune" : "runes"}`;
      if (lang === "ar") return n === 1 ? "رونية واحدة" : `${n} رونية`;
    }

    // Fetching stats from Cloudflare… (X/Y)
    if (
      (m = str.match(/^Fetching stats from Cloudflare…\s*\((\d+)\/(\d+)\)$/))
    ) {
      if (lang === "es")
        return `Obteniendo estadísticas de Cloudflare… (${m[1]}/${m[2]})`;
      if (lang === "pt")
        return `Buscando atributos no Cloudflare… (${m[1]}/${m[2]})`;
      if (lang === "fr")
        return `Récupération des stats depuis Cloudflare… (${m[1]}/${m[2]})`;
      if (lang === "ar")
        return `جارٍ جلب الإحصاءات من Cloudflare… (${m[1]}/${m[2]})`;
    }

    // Prestige ≤ P (N packs)...
    if ((m = str.match(/^Prestige ≤ (\d+) \((\d+) packs\)(.*)$/))) {
      const suffix = m[3]
        ? m[3]
            .replace(
              "hiding <3s max",
              lang === "es"
                ? "ocultando máx. <3s"
                : lang === "pt"
                  ? "ocultando máx. <3s"
                  : lang === "fr"
                    ? "masquant max <3s"
                    : "إخفاء أقل من 3ث",
            )
            .replace(
              "incl. Event",
              lang === "es"
                ? "incl. Evento"
                : lang === "pt"
                  ? "incl. Evento"
                  : lang === "fr"
                    ? "incl. Événement"
                    : "يشمل الفعاليات",
            )
        : "";
      if (lang === "es")
        return `Prestigio ≤ ${m[1]} (${m[2]} paquetes)${suffix}`;
      if (lang === "pt")
        return `Prestígio ≤ ${m[1]} (${m[2]} pacotes)${suffix}`;
      if (lang === "fr") return `Prestige ≤ ${m[1]} (${m[2]} packs)${suffix}`;
      if (lang === "ar") return `البرستيج ≤ ${m[1]} (${m[2]} حزمة)${suffix}`;
    }

    // All Non-Event (N packs)...
    if ((m = str.match(/^All Non-Event \((\d+) packs\)(.*)$/))) {
      const suffix = m[2]
        ? m[2]
            .replace(
              "hiding <3s max",
              lang === "es"
                ? "ocultando máx. <3s"
                : lang === "pt"
                  ? "ocultando máx. <3s"
                  : lang === "fr"
                    ? "masquant max <3s"
                    : "إخفاء أقل من 3ث",
            )
            .replace(
              "incl. Event",
              lang === "es"
                ? "incl. Evento"
                : lang === "pt"
                  ? "incl. Evento"
                  : lang === "fr"
                    ? "incl. Événement"
                    : "يشمل الفعاليات",
            )
        : "";
      if (lang === "es") return `Sin Evento (${m[1]} paquetes)${suffix}`;
      if (lang === "pt") return `Sem Evento (${m[1]} pacotes)${suffix}`;
      if (lang === "fr") return `Hors Événement (${m[1]} packs)${suffix}`;
      if (lang === "ar") return `كل غير الفعاليات (${m[1]} حزمة)${suffix}`;
    }

    // Maxes in T from Lv. L / Maxes in T
    if ((m = str.match(/^Maxes in (.+?) from Lv\.\s*(.+)$/))) {
      if (lang === "es") return `Al máx. en ${m[1]} desde Niv. ${m[2]}`;
      if (lang === "pt") return `Máx. em ${m[1]} do Nív. ${m[2]}`;
      if (lang === "fr") return `Max en ${m[1]} depuis Niv. ${m[2]}`;
      if (lang === "ar") return `يكتمل خلال ${m[1]} من مستوى ${m[2]}`;
    }
    if ((m = str.match(/^Maxes in (.+)$/))) {
      if (lang === "es") return `Al máx. en ${m[1]}`;
      if (lang === "pt") return `Máx. em ${m[1]}`;
      if (lang === "fr") return `Max en ${m[1]}`;
      if (lang === "ar") return `يكتمل خلال ${m[1]}`;
    }

    // Estimated Lv. L in H (from Lv. C)
    if (
      (m = str.match(/^Estimated Lv\.\s*(.+?) in (.+?)(?: from Lv\.\s*(.+))?$/))
    ) {
      if (m[3]) {
        if (lang === "es")
          return `Niv. est. ${m[1]} en ${m[2]} desde Niv. ${m[3]}`;
        if (lang === "pt")
          return `Nív. est. ${m[1]} em ${m[2]} do Nív. ${m[3]}`;
        if (lang === "fr")
          return `Niv. est. ${m[1]} en ${m[2]} depuis Niv. ${m[3]}`;
        if (lang === "ar")
          return `المستوى المقدّر ${m[1]} خلال ${m[2]} من مستوى ${m[3]}`;
      } else {
        if (lang === "es") return `Niv. est. ${m[1]} en ${m[2]}`;
        if (lang === "pt") return `Nív. est. ${m[1]} em ${m[2]}`;
        if (lang === "fr") return `Niv. est. ${m[1]} en ${m[2]}`;
        if (lang === "ar") return `المستوى المقدّر ${m[1]} خلال ${m[2]}`;
      }
    }

    // Less than 1 expected copy in H at current RPS
    if (
      (m = str.match(/^Less than 1 expected copy in (.+?) at current RPS$/))
    ) {
      if (lang === "es")
        return `Menos de 1 copia esperada en ${m[1]} con tu RPS actual`;
      if (lang === "pt")
        return `Menos de 1 cópia esperada em ${m[1]} com seu RPS atual`;
      if (lang === "fr")
        return `Moins d'1 copie attendue en ${m[1]} au RPS actuel`;
      if (lang === "ar")
        return `أقل من نسخة متوقعة خلال ${m[1]} بالمعدل الحالي`;
    }

    // Maxes at level X (live Cloudflare Worker stat cap tooltip)
    if ((m = str.match(/^Maxes at level\s+(.+)$/))) {
      if (lang === "es") return `Al máximo en el nivel ${m[1]}`;
      if (lang === "pt") return `Máximo no nível ${m[1]}`;
      if (lang === "fr") return `Maximum au niveau ${m[1]}`;
      if (lang === "ar") return `يصل للحد الأقصى عند المستوى ${m[1]}`;
    }

    // RuneName • Lvl A → Lvl B
    if ((m = str.match(/^(.+?)\s*•\s*Lvl\s+(.+?)\s*→\s*Lvl\s+(.+)$/))) {
      const rName = (EXACT[lang] && EXACT[lang][m[1]]) || m[1];
      if (lang === "es") return `${rName} • Niv. ${m[2]} → Niv. ${m[3]}`;
      if (lang === "pt") return `${rName} • Nív. ${m[2]} → Nív. ${m[3]}`;
      if (lang === "fr") return `${rName} • Niv. ${m[2]} → Niv. ${m[3]}`;
      if (lang === "ar") return `${rName} • مستوى ${m[2]} ← مستوى ${m[3]}`;
    }

    // RuneName (PackName) e.g. pinned tooltip
    if (
      (m = str.match(/^(.+?)\s*\(([^()]+)\)$/)) &&
      EXACT[lang] &&
      (EXACT[lang][m[1]] || EXACT[lang][m[2]])
    ) {
      const p1 = EXACT[lang][m[1]] || m[1];
      const p2 = EXACT[lang][m[2]] || m[2];
      return `${p1} (${p2})`;
    }

    // Open PACK in Rune Pool
    if ((m = str.match(/^Open (.+?) in Rune Pool$/))) {
      const packTr = (EXACT[lang] && EXACT[lang][m[1]]) || m[1];
      if (lang === "es") return `Abrir ${packTr} en Lista de Runas`;
      if (lang === "pt") return `Abrir ${packTr} na Lista de Runas`;
      if (lang === "fr") return `Ouvrir ${packTr} dans la Liste des Runes`;
      if (lang === "ar") return `فتح ${packTr} في مجموعة الرونيات`;
    }

    // 1% Lucky / 50% Median / 99% Unlucky
    if ((m = str.match(/^1% Lucky:\s*(.+)$/))) {
      if (lang === "es") return `1% Suertudo: ${m[1]}`;
      if (lang === "pt") return `1% Sortudo: ${m[1]}`;
      if (lang === "fr") return `1% Chanceux : ${m[1]}`;
      if (lang === "ar") return `1% محظوظ: ${m[1]}`;
    }
    if ((m = str.match(/^50% Median:\s*(.+)$/))) {
      if (lang === "es") return `50% Mediana: ${m[1]}`;
      if (lang === "pt") return `50% Mediana: ${m[1]}`;
      if (lang === "fr") return `50% Médiane : ${m[1]}`;
      if (lang === "ar") return `50% المتوسط: ${m[1]}`;
    }
    if ((m = str.match(/^99% Unlucky:\s*(.+)$/))) {
      if (lang === "es") return `99% Sin suerte: ${m[1]}`;
      if (lang === "pt") return `99% Azarado: ${m[1]}`;
      if (lang === "fr") return `99% Malchanceux : ${m[1]}`;
      if (lang === "ar") return `99% سيئ الحظ: ${m[1]}`;
    }

    // Base: X @ Y% FB
    if ((m = str.match(/^Base:\s*(.+?)\s*@\s*(.+?)%\s*FB$/))) {
      if (lang === "es") return `Base: ${m[1]} @ ${m[2]}% IA`;
      if (lang === "pt") return `Base: ${m[1]} @ ${m[2]}% BA`;
      if (lang === "fr") return `Base : ${m[1]} @ ${m[2]}% BA`;
      if (lang === "ar") return `الأساس: ${m[1]} عند ${m[2]}% أصدقاء`;
    }

    // Average Time (X) / Estimated Time (X)
    if ((m = str.match(/^Average Time\s*\((.+)\)$/))) {
      if (lang === "es") return `Tiempo Promedio (${m[1]})`;
      if (lang === "pt") return `Tempo Médio (${m[1]})`;
      if (lang === "fr") return `Temps Moyen (${m[1]})`;
      if (lang === "ar") return `متوسط الوقت (${m[1]})`;
    }
    if ((m = str.match(/^Estimated Time\s*\((.+)\)$/))) {
      if (lang === "es") return `Tiempo Estimado (${m[1]})`;
      if (lang === "pt") return `Tempo Estimado (${m[1]})`;
      if (lang === "fr") return `Temps Estimé (${m[1]})`;
      if (lang === "ar") return `الوقت المقدّر (${m[1]})`;
    }

    // Exact ETA: T • Needs N R runes
    if (
      (m = str.match(
        /^Exact ETA:\s*(.+?)\s*•\s*Needs\s+(.+?)\s+(.+?)\s+runes$/,
      ))
    ) {
      if (lang === "es")
        return `ETA exacto: ${m[1]} • Requiere ${m[2]} runas ${m[3]}`;
      if (lang === "pt")
        return `ETA exato: ${m[1]} • Precisa de ${m[2]} runas ${m[3]}`;
      if (lang === "fr")
        return `ETA exact : ${m[1]} • Requiert ${m[2]} runes ${m[3]}`;
      if (lang === "ar")
        return `الوقت الدقيق: ${m[1]} • يحتاج ${m[2]} رونية ${m[3]}`;
    }

    // How to use X
    if ((m = str.match(/^How to use\s+(.+)$/))) {
      const inner = (EXACT[lang] && EXACT[lang][m[1]]) || m[1];
      if (lang === "es") return `Cómo usar ${inner}`;
      if (lang === "pt") return `Como usar ${inner}`;
      if (lang === "fr") return `Comment utiliser ${inner}`;
      if (lang === "ar") return `كيفية استخدام ${inner}`;
    }

    // Resize (X%)
    if ((m = str.match(/^Resize\s*\((.+)\)$/))) {
      if (lang === "es") return `Cambiar tamaño (${m[1]})`;
      if (lang === "pt") return `Redimensionar (${m[1]})`;
      if (lang === "fr") return `Redimensionner (${m[1]})`;
      if (lang === "ar") return `تغيير الحجم (${m[1]})`;
    }

    // X shown
    if ((m = str.match(/^(\d+)\s+shown$/))) {
      if (lang === "es") return `${m[1]} mostrados`;
      if (lang === "pt") return `${m[1]} exibidos`;
      if (lang === "fr") return `${m[1]} affichés`;
      if (lang === "ar") return `عرض ${m[1]}`;
    }

    // Max: X
    if ((m = str.match(/^Max:\s*(.+)$/))) {
      if (lang === "es") return `Máx.: ${m[1]}`;
      if (lang === "pt") return `Máx.: ${m[1]}`;
      if (lang === "fr") return `Max : ${m[1]}`;
      if (lang === "ar") return `الأقصى: ${m[1]}`;
    }

    // ON (Xs) / OFF (Xs)
    if ((m = str.match(/^ON\s*\((.+)\)$/))) {
      if (lang === "es") return `ACTIVO (${m[1]})`;
      if (lang === "pt") return `LIGADO (${m[1]})`;
      if (lang === "fr") return `ACTIF (${m[1]})`;
      if (lang === "ar") return `مُفعّل (${m[1]})`;
    }
    if ((m = str.match(/^OFF\s*\((.+)\)$/))) {
      if (lang === "es") return `INACTIVO (${m[1]})`;
      if (lang === "pt") return `DESLIGADO (${m[1]})`;
      if (lang === "fr") return `INACTIF (${m[1]})`;
      if (lang === "ar") return `مُعطّل (${m[1]})`;
    }

    // Xs / open
    if ((m = str.match(/^(.+?)\s*\/\s*open$/))) {
      if (lang === "es") return `${m[1]} / apertura`;
      if (lang === "pt") return `${m[1]} / abertura`;
      if (lang === "fr") return `${m[1]} / ouverture`;
      if (lang === "ar") return `${m[1]} / فتحة`;
    }

    // Guaranteed after X capsules without pulling
    if ((m = str.match(/^Guaranteed after (.+?) capsules without pulling$/))) {
      if (lang === "es")
        return `Garantizado tras ${m[1]} cápsulas sin obtenerlo`;
      if (lang === "pt") return `Garantido após ${m[1]} cápsulas sem obter`;
      if (lang === "fr") return `Garanti après ${m[1]} capsules sans l'obtenir`;
      if (lang === "ar") return `مضمون بعد ${m[1]} كبسولة دون سحبه`;
    }

    // X Chests
    if ((m = str.match(/^(.+?)\s+Chests$/))) {
      if (lang === "es") return `${m[1]} Cofres`;
      if (lang === "pt") return `${m[1]} Baús`;
      if (lang === "fr") return `${m[1]} Coffres`;
      if (lang === "ar") return `${m[1]} صندوق`;
    }

    // X Prism
    if ((m = str.match(/^(.+?)\s+Prism$/))) {
      if (lang === "es") return `${m[1]} Prisma`;
      if (lang === "pt") return `${m[1]} Prisma`;
      if (lang === "fr") return `${m[1]} Prisme`;
      if (lang === "ar") return `${m[1]} منشور`;
    }

    // X Rolls (1 / min)
    if ((m = str.match(/^(.+?)\s+Rolls?\s*\(1\s*\/\s*min\)$/))) {
      if (lang === "es") return `${m[1]} Tiradas (1 / min)`;
      if (lang === "pt") return `${m[1]} Giros (1 / min)`;
      if (lang === "fr") return `${m[1]} Tirages (1 / min)`;
      if (lang === "ar") return `${m[1]} سحبة (1 / د)`;
    }

    // Max level is X
    if ((m = str.match(/^Max level is\s+(.+)$/))) {
      if (lang === "es") return `El nivel máximo es ${m[1]}`;
      if (lang === "pt") return `O nível máximo é ${m[1]}`;
      if (lang === "fr") return `Le niveau maximum est ${m[1]}`;
      if (lang === "ar") return `الحد الأقصى للمستوى هو ${m[1]}`;
    }

    // You are already at Level X. / Lvl X.
    if ((m = str.match(/^You are already at (?:Level|Lvl)\s+(.+)\.$/))) {
      if (lang === "es") return `Ya estás en el Nivel ${m[1]}.`;
      if (lang === "pt") return `Você já está no Nível ${m[1]}.`;
      if (lang === "fr") return `Vous êtes déjà au Niveau ${m[1]}.`;
      if (lang === "ar") return `أنت بالفعل في المستوى ${m[1]}.`;
    }

    // Target level (X) is below current level (Y)
    if (
      (m = str.match(
        /^Target level \((.+?)\) is below current level \((.+?)\)$/,
      ))
    ) {
      if (lang === "es")
        return `El nivel objetivo (${m[1]}) es menor que el nivel actual (${m[2]})`;
      if (lang === "pt")
        return `O nível alvo (${m[1]}) é menor que o nível atual (${m[2]})`;
      if (lang === "fr")
        return `Le niveau cible (${m[1]}) est inférieur au niveau actuel (${m[2]})`;
      if (lang === "ar")
        return `المستوى المستهدف (${m[1]}) أقل من المستوى الحالي (${m[2]})`;
    }

    // Already at X copies (Level Y / Z)
    if ((m = str.match(/^Already at (.+?) copies \(Level (.+?) \/ (.+?)\)$/))) {
      if (lang === "es")
        return `Ya tienes ${m[1]} copias (Nivel ${m[2]} / ${m[3]})`;
      if (lang === "pt")
        return `Já possui ${m[1]} cópias (Nível ${m[2]} / ${m[3]})`;
      if (lang === "fr")
        return `Déjà à ${m[1]} copies (Niveau ${m[2]} / ${m[3]})`;
      if (lang === "ar")
        return `لديك بالفعل ${m[1]} نسخة (مستوى ${m[2]} / ${m[3]})`;
    }

    // X Rune (e.g. "Basic Rune")
    if ((m = str.match(/^([A-Za-z0-9 '&\-]+)\s+Rune$/))) {
      const pTr = (EXACT[lang] && EXACT[lang][m[1]]) || m[1];
      if (lang === "es") return `Runa ${pTr}`;
      if (lang === "pt") return `Runa ${pTr}`;
      if (lang === "fr") return `Rune ${pTr}`;
      if (lang === "ar") return `رونية ${pTr}`;
    }

    return str;
  }

  function translateText(raw, lang) {
    if (!raw || lang === "en") return raw;
    const dict = EXACT[lang];
    if (!dict) return raw;

    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    const core = raw.replace(/\s+/g, " ").trim();
    if (!core) return raw;

    if (Object.prototype.hasOwnProperty.call(dict, core)) {
      return lead + dict[core] + trail;
    }

    const dyn = translateDynamic(core, lang);
    if (dyn !== core) {
      return lead + dyn + trail;
    }

    return raw;
  }

  // =========================================================================
  // 3. DOM WALK & TRANSLATION ENGINE (ZERO DOUBLE-TRANSLATION)
  // =========================================================================
  const SKIP_TAGS = new Set([
    "SCRIPT",
    "STYLE",
    "NOSCRIPT",
    "CODE",
    "SVG",
    "TITLE",
  ]);
  const ATTRS_TO_TRANSLATE = [
    "placeholder",
    "title",
    "aria-label",
    "data-t",
    "data-max-tip",
  ];

  function shouldSkipElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.id === "languageSwitcher" || el.id === "footerVersionLabel")
      return true;
    if (el.hasAttribute && el.hasAttribute("data-i18n-skip")) return true;
    return false;
  }

  function processTextNode(node, lang) {
    const parent = node.parentElement;
    if (!parent || shouldSkipElement(parent)) return;
    if (parent.closest && parent.closest("#languageSwitcher, [data-i18n-skip]"))
      return;

    const curVal = node.nodeValue;
    if (!curVal || !curVal.trim()) return;

    const lastOut = textLastOutMap.get(node);
    // If the text changed externally (e.g. JS re-rendered fresh English), update canonical source
    if (
      !textOrigMap.has(node) ||
      (lastOut !== undefined && curVal !== lastOut)
    ) {
      textOrigMap.set(node, curVal);
    }

    const orig = textOrigMap.get(node);
    const nextVal = lang === "en" ? orig : translateText(orig, lang);
    textLastOutMap.set(node, nextVal);

    if (curVal !== nextVal) {
      node.nodeValue = nextVal;
    }
  }

  function processElementAttrs(el, lang) {
    if (!el || el.nodeType !== 1 || shouldSkipElement(el)) return;
    if (el.closest && el.closest("#languageSwitcher, [data-i18n-skip]")) return;

    let origAttrs = attrOrigMap.get(el);
    let lastAttrs = attrLastOutMap.get(el);

    for (let i = 0; i < ATTRS_TO_TRANSLATE.length; i++) {
      const attr = ATTRS_TO_TRANSLATE[i];
      if (!el.hasAttribute(attr)) continue;
      const curVal = el.getAttribute(attr);
      if (!curVal || !curVal.trim()) continue;

      if (!origAttrs) {
        origAttrs = {};
        attrOrigMap.set(el, origAttrs);
      }
      if (!lastAttrs) {
        lastAttrs = {};
        attrLastOutMap.set(el, lastAttrs);
      }

      if (
        !(attr in origAttrs) ||
        (attr in lastAttrs && curVal !== lastAttrs[attr])
      ) {
        origAttrs[attr] = curVal;
      }

      const orig = origAttrs[attr];
      const nextVal = lang === "en" ? orig : translateText(orig, lang);
      lastAttrs[attr] = nextVal;

      if (curVal !== nextVal) {
        el.setAttribute(attr, nextVal);
      }
    }
  }

  function translateSubtree(root, lang) {
    if (!root) return;
    if (root.nodeType === 3) {
      processTextNode(root, lang);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && shouldSkipElement(root)) return;

    if (root.nodeType === 1) {
      processElementAttrs(root, lang);
    }

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        acceptNode(n) {
          if (n.nodeType === 1 && shouldSkipElement(n)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      },
    );

    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeType === 3) {
        processTextNode(n, lang);
      } else if (n.nodeType === 1) {
        processElementAttrs(n, lang);
      }
    }
  }

  function applyLanguage(lang, persist) {
    if (!SUPPORTED_LANGS.includes(lang)) lang = "en";
    currentLang = lang;

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {}
    }

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    // Update active flag button state
    const btns = document.querySelectorAll("#languageSwitcher .lang-btn");
    btns.forEach((btn) => {
      const isAct = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("lang-btn-active", isAct);
      btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    });

    isApplying = true;
    try {
      translateSubtree(document.body, lang);
    } finally {
      isApplying = false;
    }
  }

  function startObserver() {
    if (observer || !document.body) return;
    const pendingNodes = new Set();

    observer = new MutationObserver((mutations) => {
      if (isApplying || currentLang === "en") return;
      for (let i = 0; i < mutations.length; i++) {
        const mut = mutations[i];
        if (mut.type === "characterData") {
          pendingNodes.add(mut.target);
        } else if (mut.type === "attributes") {
          pendingNodes.add(mut.target);
        } else if (mut.type === "childList") {
          for (let j = 0; j < mut.addedNodes.length; j++) {
            pendingNodes.add(mut.addedNodes[j]);
          }
        }
      }
      if (pendingNodes.size > 0 && !pendingRaf) {
        pendingRaf = requestAnimationFrame(() => {
          pendingRaf = null;
          isApplying = true;
          try {
            pendingNodes.forEach((node) => {
              if (node && node.isConnected) {
                translateSubtree(node, currentLang);
              }
            });
            pendingNodes.clear();
          } finally {
            isApplying = false;
          }
        });
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS_TO_TRANSLATE,
    });
  }

  function initLanguageSwitcher() {
    const switcher = document.getElementById("languageSwitcher");
    if (switcher) {
      switcher.addEventListener("click", (e) => {
        const btn = e.target.closest(".lang-btn[data-lang]");
        if (!btn) return;
        const nextLang = btn.getAttribute("data-lang");
        if (nextLang && nextLang !== currentLang) {
          applyLanguage(nextLang, true);
        }
      });
    }

    let saved = "en";
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      if (s && SUPPORTED_LANGS.includes(s)) saved = s;
    } catch {}

    startObserver();
    applyLanguage(saved, false);
  }

  // Expose helper globally
  window.NI_I18N = {
    getLanguage: () => currentLang,
    setLanguage: (lang) => applyLanguage(lang, true),
    t: (text) => translateText(text, currentLang),
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLanguageSwitcher);
  } else {
    initLanguageSwitcher();
  }
})();
