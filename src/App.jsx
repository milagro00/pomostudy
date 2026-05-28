import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Play, Pause, RotateCcw, Book, BarChart2, Clock, Settings, Plus, Trash2, CheckCircle, Circle, Edit2, X, ChevronDown, ChevronUp, AlignLeft, Palette, Trophy, Coffee, Briefcase, Flag, Globe, ChevronRight, SkipForward, Maximize, Minimize, Headphones, GripVertical, Check, AlertTriangle, CalendarDays, ChevronLeft, Cake, Dumbbell, Star } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

// --- INYECCIÓN DE FUENTE REDONDEADA Y CSS VARIABLES ---
const fontStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap');
  
  * {
    font-family: 'Quicksand', sans-serif;
  }
  
  .glass-panel {
    background: var(--bg-glass);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid var(--border-main);
  }
  
  .shadow-soft {
    box-shadow: 0 8px 30px rgba(0,0,0,0.04);
  }

  ::-webkit-scrollbar { width: 8px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--accent-light); border-radius: 10px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--accent-solid); }

  @keyframes pulse-glow {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.8; transform: scale(1.05); }
  }
  .animate-pulse-glow {
    animation: pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  /* Animación para la barra ondulada del Modo Zen */
  @keyframes wave-slide {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }
  .animate-wave-slide {
    animation: wave-slide 4s linear infinite;
  }
`;

// --- COMPONENTE SVG DE MONTAÑAS PARA MODO ZEN ---
const MountainSVG = ({ className }) => (
  <svg viewBox="0 0 320 40" preserveAspectRatio="none" className={`w-full h-full ${className || ''}`} fill="currentColor">
    <path d="M0,40 L0,20 L30,10 L80,25 L140,5 L200,22 L260,8 L300,20 L320,15 L320,40 Z" opacity="0.4" />
    <path d="M0,40 L0,30 L40,20 L100,32 L160,18 L220,30 L280,18 L320,28 L320,40 Z" opacity="0.7" />
    <path d="M10,40 L15,25 L20,40 M45,40 L50,20 L55,40 M85,40 L90,28 L95,40 M130,40 L135,18 L140,40 M175,40 L180,25 L185,40 M210,40 L215,28 L220,40 M250,40 L255,20 L260,40 M290,40 L295,25 L300,40 M315,40 L318,30 L320,40" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// --- DICCIONARIO DE TRADUCCIONES (i18n) ---
const TRANSLATIONS = {
  es: {
    pomodoro: 'Pomodoro', faculty: 'Facultad', work: 'Trabajo', stats: 'Estadísticas',
    subtitle: 'Tu espacio cálido para concentrarte y progresar',
    dailyGoal: 'Meta Diaria', min: 'min', progress: 'Progreso', paused: 'Pausado',
    focus: 'ENFOQUE', shortBreak: 'DESC. CORTO', longBreak: 'DESC. LARGO',
    currentCycle: 'Ciclo actual', addCategory: 'Agregar Categoría',
    yourCategories: 'Tus Categorías 🎨', name: 'Nombre', focusMin: 'Enfoque (min)',
    shortBreakInput: 'Desc. Corto', longBreakInput: 'Desc. Largo', cycles: 'Ciclos p/ Largo',
    cancel: 'Cancelar', save: 'Guardar', addSubject: 'Añadir nueva materia...',
    noSubjects: 'No tienes materias agregadas aún.', add: 'Añadir',
    addUnit: 'Añadir nueva unidad/tema...', addDesc: 'Descripción opcional (ej: Capítulos, fechas...)',
    subtask: 'Subtarea', subtaskTitle: 'Título de subtarea...', subtaskDesc: 'Descripción (opcional)...',
    subSubtask: 'Sub-subtarea', subSubtaskTitle: 'Título de sub-subtarea...',
    edit: 'Editar', delete: 'Eliminar',
    noSyllabus: 'Sin temarios añadidos.', board: 'Tablero de Trabajo', completedTasks: 'Tareas completadas',
    noTasks: 'Todo al día. No hay tareas pendientes.', newTask: 'Nueva tarea de trabajo...',
    totalFocus: 'Tiempo Total Enfocado', pomodorosDone: 'Pomodoros completados',
    weeklyProgress: 'Progreso Semanal (Minutos)', monthlyTrend: 'Tendencia Mensual', week: 'Sem',
    type_Unidad: 'Unidad', type_Parcial: 'Parcial', type_Final: 'Final', type_Tarea: 'Tarea', type_TrabajoPráctico: 'Trabajo Práctico',
    prio_Alta: 'Alta', prio_Media: 'Media', prio_Baja: 'Baja',
    confirmDelete: '¿Estás seguro de eliminar esta materia?', needOneCategory: 'Debes tener al menos una categoría.',
    greatEffort: '¡Fantástico esfuerzo! 🏆', takeLong: 'Toma un descanso largo de',
    pomoDone: '¡Pomodoro Completado! 🍅', takeShort: 'Toma un breve descanso de',
    breakOver: '¡Fin del descanso! 🚀', backToFocus: 'Es hora de volver a enfocarse.',
    totalMinutes: 'Minutos Totales', skipStage: 'Saltar etapa',
    bgSound: 'Sonido de fondo', zenMode: 'Modo Zen', rain: 'Lluvia', whiteNoise: 'Ruido Blanco',
    brownNoise: 'Río', none: 'Silencio', manualSort: 'Orden Manual', prioritySort: 'Por Prioridad',
    clearProgress: 'Borrar progreso', confirmClear: '¿Estás seguro de que deseas borrar todo tu historial de estudio? Esta acción no se puede deshacer.',
    resetCycle: 'Reiniciar ciclo',
    calendar: 'Calendario', monthView: 'Mes', weekView: 'Semana', events: 'Eventos', addEvent: 'Añadir evento', editEvent: 'Editar',
    eventTitle: 'Título del evento', eventDesc: 'Descripción (opcional)', noEvents: 'Sin eventos para este día',
    goalMet: 'Meta lograda', goalNotMet: 'Meta no lograda',
    goalAchievedTitle: 'Meta Diaria Lograda',
    daysShort: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    waves: 'Olas del mar', fire: 'Fogata', forest: 'Bosque', cafe: 'Cafetería'
  },
  en: {
    pomodoro: 'Pomodoro', faculty: 'Faculty', work: 'Work', stats: 'Statistics',
    subtitle: 'Your warm space to focus and progress',
    dailyGoal: 'Daily Goal', min: 'min', progress: 'Progress', paused: 'Paused',
    focus: 'FOCUS', shortBreak: 'SHORT BREAK', longBreak: 'LONG BREAK',
    currentCycle: 'Current Cycle', addCategory: 'Add Category',
    yourCategories: 'Your Categories 🎨', name: 'Name', focusMin: 'Focus (min)',
    shortBreakInput: 'Short Brk.', longBreakInput: 'Long Brk.', cycles: 'Cycles for Long',
    cancel: 'Cancel', save: 'Save', addSubject: 'Add new subject...',
    noSubjects: 'You have no subjects added yet.', add: 'Add',
    addUnit: 'Add new unit/topic...', addDesc: 'Optional description (e.g. Chapters, dates...)',
    subtask: 'Subtask', subtaskTitle: 'Subtask title...', subtaskDesc: 'Description (optional)...',
    subSubtask: 'Sub-subtask', subSubtaskTitle: 'Sub-subtask title...',
    edit: 'Edit', delete: 'Delete',
    noSyllabus: 'No topics added.', board: 'Work Board', completedTasks: 'Completed tasks',
    noTasks: 'All caught up. No pending tasks.', newTask: 'New work task...',
    totalFocus: 'Total Focus Time', pomodorosDone: 'Pomodoros completed',
    weeklyProgress: 'Weekly Progress (Minutes)', monthlyTrend: 'Monthly Trend', week: 'Wk',
    type_Unidad: 'Unit', type_Parcial: 'Midterm', type_Final: 'Final', type_Tarea: 'Task', type_TrabajoPráctico: 'Practical Work',
    prio_Alta: 'High', prio_Media: 'Medium', prio_Baja: 'Low',
    confirmDelete: 'Are you sure you want to delete this subject?', needOneCategory: 'You must have at least one category.',
    greatEffort: 'Great effort! 🏆', takeLong: 'Take a long break of',
    pomoDone: 'Pomodoro Completed! 🍅', takeShort: 'Take a short break of',
    breakOver: 'Break is over! 🚀', backToFocus: 'Time to focus again.',
    totalMinutes: 'Total Minutes', skipStage: 'Skip stage',
    bgSound: 'Background sound', zenMode: 'Zen Mode', rain: 'Rain', whiteNoise: 'White Noise',
    brownNoise: 'River', none: 'Silence', manualSort: 'Manual Sort', prioritySort: 'Priority Sort',
    clearProgress: 'Clear progress', confirmClear: 'Are you sure you want to delete all your study history? This action cannot be undone.',
    resetCycle: 'Reset cycle',
    calendar: 'Calendar', monthView: 'Month', weekView: 'Week', events: 'Events', addEvent: 'Add event', editEvent: 'Edit',
    eventTitle: 'Event title', eventDesc: 'Description (optional)', noEvents: 'No events for this day',
    goalMet: 'Goal met', goalNotMet: 'Goal not met',
    goalAchievedTitle: 'Daily Goal Achieved',
    daysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    waves: 'Ocean Waves', fire: 'Campfire', forest: 'Forest', cafe: 'Coffee Shop'
  },
  fr: {
    pomodoro: 'Pomodoro', faculty: 'Faculté', work: 'Travail', stats: 'Statistiques',
    subtitle: 'Votre espace chaleureux pour vous concentrer et progresser',
    dailyGoal: 'Objectif Quotid.', min: 'min', progress: 'En cours', paused: 'En pause',
    focus: 'CONCENTRATION', shortBreak: 'COURTE PAUSE', longBreak: 'LONGUE PAUSE',
    currentCycle: 'Cycle actuel', addCategory: 'Ajouter Catégorie',
    yourCategories: 'Vos Catégories 🎨', name: 'Nom', focusMin: 'Focus (min)',
    shortBreakInput: 'C. Pause', longBreakInput: 'L. Pause', cycles: 'Cycles p/ Longue',
    cancel: 'Annuler', save: 'Enregistrer', addSubject: 'Ajouter nouvelle matière...',
    noSubjects: "Vous n'avez pas encore ajouté de matières.", add: 'Ajouter',
    addUnit: 'Ajouter unité/sujet...', addDesc: 'Description optionnelle (ex: Chapitres...)',
    subtask: 'Sous-tâche', subtaskTitle: 'Titre sous-tâche...', subtaskDesc: 'Description (optionnelle)...',
    subSubtask: 'Sous-sous-tâche', subSubtaskTitle: 'Titre sous-sous-tâche...',
    edit: 'Modifier', delete: 'Supprimer',
    noSyllabus: 'Aucun sujet ajouté.', board: 'Tableau de Travail', completedTasks: 'Tâches terminées',
    noTasks: 'Tout est à jour. Aucune tâche.', newTask: 'Nouvelle tâche...',
    totalFocus: 'Temps Total Concentré', pomodorosDone: 'Pomodoros terminés',
    weeklyProgress: 'Progrès Hebdomadaire (Minutes)', monthlyTrend: 'Tendance Mensuelle', week: 'Sem',
    type_Unidad: 'Unité', type_Parcial: 'Partiel', type_Final: 'Final', type_Tarea: 'Tâche', type_TrabajoPráctico: 'Travail Pratique',
    prio_Alta: 'Haute', prio_Media: 'Moyenne', prio_Baja: 'Basse',
    confirmDelete: 'Voulez-vous vraiment supprimer cette matière?', needOneCategory: 'Vous devez avoir au moins une catégorie.',
    greatEffort: 'Excellent travail! 🏆', takeLong: 'Prenez une longue pause de',
    pomoDone: 'Pomodoro Terminé! 🍅', takeShort: 'Prenez une courte pause de',
    breakOver: 'Fin de la pause! 🚀', backToFocus: 'Il est temps de se reconcentrer.',
    totalMinutes: 'Minutes Totales', skipStage: 'Passer l\'étape',
    bgSound: 'Son de fond', zenMode: 'Mode Zen', rain: 'Pluie', whiteNoise: 'Bruit Blanc',
    brownNoise: 'Rivière', none: 'Silence', manualSort: 'Tri Manuel', prioritySort: 'Par Priorité',
    clearProgress: 'Effacer les progrès', confirmClear: 'Êtes-vous sûr de vouloir supprimer tout votre historique d\'étude ? Cette action est irréversible.',
    resetCycle: 'Réinitialiser le cycle',
    calendar: 'Calendrier', monthView: 'Mois', weekView: 'Semaine', events: 'Événements', addEvent: 'Ajouter un événement', editEvent: 'Modifier',
    eventTitle: 'Titre de l\'événement', eventDesc: 'Description (optionnelle)', noEvents: 'Aucun événement pour ce jour',
    goalMet: 'Objectif atteint', goalNotMet: 'Objectif non atteint',
    goalAchievedTitle: 'Objectif Quotidien Atteint',
    daysShort: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    waves: 'Vagues', fire: 'Feu de camp', forest: 'Forêt', cafe: 'Café'
  }
};

// --- ICONOS DE EVENTOS ---
const EVENT_ICONS = {
  default: CalendarDays,
  book: Book,
  briefcase: Briefcase,
  cake: Cake,
  dumbbell: Dumbbell,
  star: Star
};

// --- VERSÍCULOS BÍBLICOS MULTILINGÜES ---
const BIBLE_VERSES = {
  es: [
    "Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis. - Jeremías 29:11",
    "Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas. - Josué 1:9",
    "Todo lo puedo en Cristo que me fortalece. - Filipenses 4:13",
    "No temas, porque yo estoy contigo; no desmayes, porque yo soy tu Dios que te esfuerzo; siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia. - Isaías 41:10",
    "Confía en Jehová con todo tu corazón, Y no te apoyes en tu propia prudencia. Reconócelo en todos tus caminos, Y él enderezará tus veredas. - Proverbios 3:5-6",
    "Jehová es mi pastor; nada me faltará. - Salmos 23:1",
    "Él da esfuerzo al cansado, y multiplica las fuerzas al que no tiene ningunas. - Isaías 40:29",
    "Mas los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas; correrán, y no se cansarán; caminarán, y no se fatigarán. - Isaías 40:31",
    "La paz os dejo, mi paz os doy; yo no os la doy como el mundo la da. No se turbe vuestro corazón, ni tenga miedo. - Juan 14:27",
    "Echa sobre Jehová tu carga, y él te sustentará; No dejará para siempre caído al justo. - Salmos 55:22"
  ],
  en: [
    "For I know the plans I have for you, declares the Lord, plans for welfare and not for evil, to give you a future and a hope. - Jeremiah 29:11",
    "Have I not commanded you? Be strong and courageous. Do not be frightened, and do not be dismayed, for the Lord your God is with you wherever you go. - Joshua 1:9",
    "I can do all things through him who strengthens me. - Philippians 4:13",
    "Fear not, for I am with you; be not dismayed, for I am your God; I will strengthen you, I will help you, I will uphold you with my righteous right hand. - Isaiah 41:10",
    "Trust in the Lord with all your heart, and do not lean on your own understanding. In all your ways acknowledge him, and he will make straight your paths. - Proverbs 3:5-6",
    "The Lord is my shepherd; I shall not want. - Psalm 23:1",
    "He gives power to the faint, and to him who has no might he increases strength. - Isaiah 40:29",
    "But they who wait for the Lord shall renew their strength; they shall mount up with wings like eagles; they shall run and not be weary; they shall walk and not faint. - Isaiah 40:31",
    "Peace I leave with you; my peace I give to you. Not as the world gives do I give to you. Let not your hearts be troubled, neither let them be afraid. - John 14:27",
    "Cast your burden on the Lord, and he will sustain you; he will never permit the righteous to be moved. - Psalm 55:22"
  ],
  fr: [
    "Car je connais les projets que j'ai formés sur vous, dit l'Éternel, projets de paix et non de malheur, afin de vous donner un avenir et de l'espérance. - Jérémie 29:11",
    "Ne t'ai-je pas donné cet ordre : Fortifie-toi et prends courage ? Ne t'effraie point et ne t'épouvante point, car l'Éternel, ton Dieu, est avec toi dans tout ce que tu entreprendras. - Josué 1:9",
    "Je puis tout par celui qui me fortifie. - Philippiens 4:13",
    "Ne crains rien, car je suis avec toi ; Ne promène pas des regards inquiets, car je suis ton Dieu ; Je te fortifie, je viens à ton secours, Je te soutiens de ma droite triomphante. - Ésaïe 41:10",
    "Confie-toi en l'Éternel de tout ton coeur, Et ne t'appuie pas sur ta sagesse ; Reconnais-le dans toutes tes voies, Et il aplanira tes sentiers. - Proverbes 3:5-6",
    "L'Éternel est mon berger : je ne manquerai de rien. - Psaumes 23:1",
    "Il donne de la force à celui qui est fatigué, Et il augmente la vigueur de celui qui tombe en défaillance. - Ésaïe 40:29",
    "Mais ceux qui se confient en l'Éternel renouvellent leur force. Ils prennent le vol comme les aigles ; Ils courent, et ne se lassent point, Ils marchent, et ne se fatiguent point. - Ésaïe 40:31",
    "Je vous laisse la paix, je vous donne ma paix. Je ne vous donne pas comme le monde donne. Que votre coeur ne se trouble point, et ne s'alarme point. - Jean 14:27",
    "Remets ton sort à l'Éternel, et il te soutiendra, Il ne laissera jamais chanceler le juste. - Psaumes 55:22"
  ]
};

// --- DEFINICIÓN DE TEMAS ---
const THEMES = {
  coral: {
    id: 'coral', name: 'Coral Cálido', preview: '#FFB4A2',
    vars: {
      '--bg-main': '#FFF9F0', '--bg-panel': '#FFFFFF', '--bg-glass': 'rgba(255, 255, 255, 0.6)',
      '--text-main': '#7A6A61', '--text-muted': '#B09E99', '--text-soft': '#C9B9B5',
      '--text-on-light': '#8C5A42', '--text-on-solid': '#FFFFFF', '--text-on-cat': '#FFFFFF',
      '--accent-primary': '#E58C8A', '--accent-solid': '#FFB4A2', '--accent-light': '#FFCDB2', '--border-main': '#FFF0E5',
      '--type-unidad-bg': '#FFCDB2', '--type-unidad-text': '#7A3B22', '--type-parcial-bg': '#FFB4A2', '--type-parcial-text': '#7A2222',
      '--type-final-bg': '#E5989B', '--type-final-text': '#7A1C35', '--type-tarea-bg': '#F2CC8F', '--type-tarea-text': '#7A5B22',
      '--type-tp-bg': '#F4A261', '--type-tp-text': '#7A4011',
    },
    cats: ['#FFB4A2', '#FFCDB2', '#F2CC8F', '#F4A261', '#E5989B', '#E8C2CA', '#FDE2E4'],
    catsText: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF']
  },
  pink: {
    id: 'pink', name: 'Rosa Pastel', preview: '#F8B4C4',
    vars: {
      '--bg-main': '#FFF0F5', '--bg-panel': '#FFFFFF', '--bg-glass': 'rgba(255, 255, 255, 0.6)',
      '--text-main': '#6B5B65', '--text-muted': '#A89BA4', '--text-soft': '#C2B8C0',
      '--text-on-light': '#8A5A6D', '--text-on-solid': '#FFFFFF', '--text-on-cat': '#FFFFFF',
      '--accent-primary': '#F497A9', '--accent-solid': '#F8B4C4', '--accent-light': '#FBD4DC', '--border-main': '#FFE6EB',
      '--type-unidad-bg': '#FBD4DC', '--type-unidad-text': '#8A5A6D', '--type-parcial-bg': '#F8B4C4', '--type-parcial-text': '#8A3B52',
      '--type-final-bg': '#F497A9', '--type-final-text': '#7A1C35', '--type-tarea-bg': '#FFC6D9', '--type-tarea-text': '#8A4A62',
      '--type-tp-bg': '#F9A8C1', '--type-tp-text': '#8A324F',
    },
    cats: ['#F8B4C4', '#FBD4DC', '#FFC6D9', '#F9A8C1', '#F194B4', '#E6A8BB', '#FDE2E4'],
    catsText: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF']
  },
  lilac: {
    id: 'lilac', name: 'Lila Pastel', preview: '#D0B4EA',
    vars: {
      '--bg-main': '#F8F4FF', '--bg-panel': '#FFFFFF', '--bg-glass': 'rgba(255, 255, 255, 0.6)',
      '--text-main': '#5B5565', '--text-muted': '#9D97A8', '--text-soft': '#BDB8C7',
      '--text-on-light': '#5E4382', '--text-on-solid': '#FFFFFF', '--text-on-cat': '#FFFFFF',
      '--accent-primary': '#B697D6', '--accent-solid': '#D0B4EA', '--accent-light': '#E2D4F5', '--border-main': '#EFE6FF',
      '--type-unidad-bg': '#E2D4F5', '--type-unidad-text': '#5E4382', '--type-parcial-bg': '#D0B4EA', '--type-parcial-text': '#4B2A70',
      '--type-final-bg': '#B697D6', '--type-final-text': '#361A54', '--type-tarea-bg': '#DBC6F4', '--type-tarea-text': '#493068',
      '--type-tp-bg': '#C4A8E0', '--type-tp-text': '#3C2258',
    },
    cats: ['#D0B4EA', '#E2D4F5', '#C4A8E0', '#DBC6F4', '#EBDFF9', '#C2B4D6', '#E4D9F2'],
    catsText: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF']
  },
  sepia: {
    id: 'sepia', name: 'Sepia', preview: '#D4B895',
    vars: {
      '--bg-main': '#F4ECD8', '--bg-panel': '#FCF8F2', '--bg-glass': 'rgba(252, 248, 242, 0.6)',
      '--text-main': '#5C4E3A', '--text-muted': '#9E8D76', '--text-soft': '#C2B4A3',
      '--text-on-light': '#523A1B', '--text-on-solid': '#FFFFFF', '--text-on-cat': '#FFFFFF',
      '--accent-primary': '#B28C5A', '--accent-solid': '#D4B895', '--accent-light': '#E6D3B8', '--border-main': '#E8DEC7',
      '--type-unidad-bg': '#E6D3B8', '--type-unidad-text': '#523A1B', '--type-parcial-bg': '#D4B895', '--type-parcial-text': '#42280A',
      '--type-final-bg': '#B28C5A', '--type-final-text': '#2E1903', '--type-tarea-bg': '#E0C5A3', '--type-tarea-text': '#4A3215',
      '--type-tp-bg': '#C4A682', '--type-tp-text': '#3A240A',
    },
    cats: ['#D4B895', '#E6D3B8', '#C4A682', '#E0C5A3', '#EFE0CC', '#BFA68A', '#D9C6B0'],
    catsText: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF']
  },
  dark: {
    id: 'dark', name: 'Modo Oscuro (Color)', preview: '#FDE047',
    vars: {
      '--bg-main': '#0A0A0A', '--bg-panel': '#171717', '--bg-glass': 'rgba(23, 23, 23, 0.8)',
      '--text-main': '#EDEDED', '--text-muted': '#A3A3A3', '--text-soft': '#737373',
      '--text-on-light': '#EDEDED', '--text-on-solid': '#0A0A0A', 
      '--text-on-cat': '#0A0A0A', 
      '--accent-primary': '#FFFFFF', '--accent-solid': '#D4D4D4', '--accent-light': '#404040', '--border-main': '#262626',
      '--type-unidad-bg': '#262626', '--type-unidad-text': '#EDEDED', '--type-parcial-bg': '#525252', '--type-parcial-text': '#FFFFFF',
      '--type-final-bg': '#A3A3A3', '--type-final-text': '#0A0A0A', '--type-tarea-bg': '#404040', '--type-tarea-text': '#EDEDED',
      '--type-tp-bg': '#737373', '--type-tp-text': '#0A0A0A',
    },
    cats: ['#FCA5A5', '#FDBA74', '#FDE047', '#86EFAC', '#93C5FD', '#C4B5FD', '#F472B6'],
    catsText: ['#0A0A0A', '#0A0A0A', '#0A0A0A', '#0A0A0A', '#0A0A0A', '#0A0A0A', '#0A0A0A']
  },
  dark_mono: {
    id: 'dark_mono', name: 'Modo Oscuro (Mono)', preview: '#737373',
    vars: {
      '--bg-main': '#0A0A0A', '--bg-panel': '#171717', '--bg-glass': 'rgba(23, 23, 23, 0.8)',
      '--text-main': '#EDEDED', '--text-muted': '#A3A3A3', '--text-soft': '#737373',
      '--text-on-light': '#EDEDED', '--text-on-solid': '#0A0A0A', 
      '--text-on-cat': '#EDEDED',
      '--accent-primary': '#FFFFFF', '--accent-solid': '#D4D4D4', '--accent-light': '#404040', '--border-main': '#262626',
      '--type-unidad-bg': '#262626', '--type-unidad-text': '#EDEDED', '--type-parcial-bg': '#525252', '--type-parcial-text': '#FFFFFF',
      '--type-final-bg': '#A3A3A3', '--type-final-text': '#0A0A0A', '--type-tarea-bg': '#404040', '--type-tarea-text': '#EDEDED',
      '--type-tp-bg': '#737373', '--type-tp-text': '#0A0A0A',
    },
    cats: ['#FFFFFF', '#E5E5E5', '#A3A3A3', '#737373', '#525252', '#404040', '#262626'],
    catsText: ['#0A0A0A', '#0A0A0A', '#0A0A0A', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF']
  }
};

const PRIORITY_COLORS = { 'Alta': '#FF9B9B', 'Media': '#FFD075', 'Baja': '#A8E6CF' };

const initialCategories = [
  { id: 'c1', name: 'Estudio Profundo', colorIndex: 0, pomodoroTime: 50, shortBreak: 5, longBreak: 15, longBreakInterval: 4 },
  { id: 'c2', name: 'Lectura', colorIndex: 1, pomodoroTime: 30, shortBreak: 5, longBreak: 15, longBreakInterval: 4 },
  { id: 'c3', name: 'Trabajo Práctico', colorIndex: 2, pomodoroTime: 40, shortBreak: 5, longBreak: 15, longBreakInterval: 4 },
];

const loadData = (key, defaultData) => {
  try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) : defaultData; } 
  catch (e) { return defaultData; }
};

const playChime = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(); const gainNode = ctx.createGain();
    osc.connect(gainNode); gainNode.connect(ctx.destination);
    osc.type = 'sine'; osc.frequency.setValueAtTime(523.25, ctx.currentTime); 
    osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.3); 
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 1.5);
  } catch (e) { console.warn("AudioContext no soportado o bloqueado"); }
};

const notifyUser = (title, body) => {
  playChime();
  if (Notification.permission === 'granted') new Notification(title, { body, icon: '🌸' });
};

const applyNodeAction = (nodes, actionType, nodeId, payload) => {
  const toggleNodeAndChildren = (node, status) => {
      let n = { ...node, completed: status };
      if (n.subItems) n.subItems = n.subItems.map(child => toggleNodeAndChildren(child, status));
      return n;
  };
  const processNodes = (currentNodes) => {
      let result = [];
      for (let i = 0; i < currentNodes.length; i++) {
          let n = { ...currentNodes[i] };
          if (n.id === nodeId) {
              if (actionType === 'TOGGLE') n = toggleNodeAndChildren(n, !n.completed);
              if (actionType === 'EDIT') { n.text = payload.text; n.description = payload.description; }
              if (actionType === 'DELETE') continue;
              if (actionType === 'ADD_CHILD') n.subItems = [...(n.subItems || []), { id: Date.now().toString(), text: payload.text, description: payload.description, completed: false, subItems: [] }];
          } else if (n.subItems) {
              n.subItems = processNodes(n.subItems);
          }
          result.push(n);
      }
      return result;
  };
  const fixCompletions = (currentNodes) => {
      return currentNodes.map(n => {
          let updatedNode = { ...n };
          if (updatedNode.subItems && updatedNode.subItems.length > 0) {
              updatedNode.subItems = fixCompletions(updatedNode.subItems);
              updatedNode.completed = updatedNode.subItems.every(c => c.completed);
          }
          return updatedNode;
      });
  };
  return fixCompletions(processNodes(nodes));
};

const countProgress = (nodes) => {
  let total = 0; let completed = 0;
  const traverse = (nList) => {
      nList.forEach(n => { total++; if (n.completed) completed++; if (n.subItems) traverse(n.subItems); });
  };
  traverse(nodes);
  return { total, completed };
};

// --- COMPONENTES AUXILIARES ---
function CustomSelect({ value, options, onChange, icon: Icon, variant = 'default', color, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isObj = options.length > 0 && typeof options[0] === 'object';
  const displayValue = isObj ? options.find(o => o.value === value)?.label || value : value;

  const baseClasses = "flex items-center justify-between w-full outline-none transition-colors";
  const variantClasses = {
    default: "bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-xl p-2.5 text-sm font-bold text-[var(--text-main)] hover:border-[var(--accent-light)] shadow-sm min-w-0 sm:min-w-[120px]",
    pill: "bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-full px-4 py-2.5 text-sm font-bold shadow-sm hover:border-[var(--accent-light)] w-full justify-between"
  };

  return (
    <div className={`relative w-full ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`} ref={dropdownRef}>
      <button 
        type="button" 
        onClick={() => !disabled && setIsOpen(!isOpen)} 
        className={`${baseClasses} ${variantClasses[variant]}`}
        style={color ? { color } : {}}
      >
        <span className="flex items-center truncate">
          {Icon && <Icon size={14} className="mr-2 text-[var(--text-muted)] flex-shrink-0" />}
          <span className="truncate">{displayValue}</span>
        </span>
        <ChevronDown size={14} className={`ml-2 flex-shrink-0 text-[var(--text-muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-[100] top-full mt-2 left-0 w-full min-w-[140px] bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 max-h-60 overflow-y-auto">
          {options.map((opt) => {
            const optVal = isObj ? opt.value : opt; const optLabel = isObj ? opt.label : opt;
            const isSelected = value === optVal;
            return (
              <div 
                key={optVal} 
                onClick={() => { onChange(optVal); setIsOpen(false); }} 
                className={`px-4 py-3 text-sm font-bold cursor-pointer transition-all border-b border-[var(--border-main)] last:border-0 text-center ${isSelected ? 'bg-[var(--accent-light)] text-[var(--text-on-light)]' : 'text-[var(--text-main)] hover:bg-[var(--bg-main)] hover:text-[var(--accent-primary)]'}`}
              >
                {optLabel}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TaskNode({ node, level, onAction, t, getTypeColor, PRIORITY_COLORS, dragProps }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ text: node.text, description: node.description || '' });
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [newChildForm, setNewChildForm] = useState({ text: '', description: '' });

  const hasChildren = node.subItems && node.subItems.length > 0;
  const maxLevel = 2;

  const handleSaveEdit = () => { if (!editForm.text.trim()) return; onAction('EDIT', node.id, editForm); setIsEditing(false); };
  const handleAddChild = (e) => {
      e.preventDefault(); if (!newChildForm.text.trim()) return;
      onAction('ADD_CHILD', node.id, newChildForm);
      setNewChildForm({ text: '', description: '' }); setIsAddingChild(false); setIsExpanded(true);
  };

  const iconSize = level === 0 ? 22 : (level === 1 ? 18 : 16);
  const textSize = level === 0 ? 'text-sm' : (level === 1 ? 'text-sm' : 'text-xs');

  return (
      <li className="flex flex-col transition-all w-full mt-2" {...dragProps}>
          <div className="flex items-start space-x-2 group/row">
              {dragProps && (
                <div className="mt-1 opacity-20 hover:opacity-100 cursor-grab active:cursor-grabbing text-[var(--text-soft)]">
                  <GripVertical size={16} />
                </div>
              )}
              {level < maxLevel ? (
                  <button onClick={() => setIsExpanded(!isExpanded)} className="mt-[3px] text-[var(--text-soft)] hover:text-[var(--accent-primary)] focus:outline-none transition-transform flex-shrink-0 w-5 h-5 flex items-center justify-center">
                      {hasChildren ? (isExpanded ? <ChevronDown size={18}/> : <ChevronRight size={18}/>) : <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-soft)] opacity-40"></span>}
                  </button>
              ) : <div className="w-5 flex-shrink-0" />}

              <button onClick={() => onAction('TOGGLE', node.id)} className={`mt-[3px] hover:scale-110 transition-transform flex-shrink-0 ${level === 0 ? 'text-[var(--accent-light)]' : 'text-[var(--accent-solid)]'}`}>
                  {node.completed ? <CheckCircle size={iconSize} fill="currentColor"/> : <Circle size={iconSize} />}
              </button>

              <div className={`flex-1 flex justify-between items-start min-w-0 gap-2 transition-opacity ${node.completed ? 'opacity-50' : ''}`}>
                  {isEditing ? (
                      <div className="flex flex-col gap-2 bg-[var(--bg-main)] p-3 rounded-xl border border-[var(--border-main)] shadow-sm animate-in fade-in mb-2 mr-2 w-full">
                          <input type="text" value={editForm.text} onChange={e => setEditForm({...editForm, text: e.target.value})} className="w-full bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-lg p-2 text-sm outline-none focus:ring-1 focus:ring-[var(--accent-light)] text-[var(--text-main)]" autoFocus />
                          <textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} className="w-full bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-[var(--accent-light)] resize-none h-14 text-[var(--text-main)]" placeholder={t('addDesc')} />
                          <div className="flex flex-wrap justify-end gap-1.5 mt-1 w-full">
                              <button onClick={() => setIsEditing(false)} className="p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-panel)] hover:text-[var(--text-main)] rounded-lg transition-colors" title={t('cancel')}><X size={16} strokeWidth={2.5} /></button>
                              <button onClick={handleSaveEdit} className="p-1.5 bg-[var(--accent-light)] text-[var(--text-on-light)] rounded-lg shadow-sm hover:brightness-95" title={t('save')}><Check size={16} strokeWidth={2.5} /></button>
                          </div>
                      </div>
                  ) : (
                      <>
                          <div className="flex flex-col pb-1 flex-1 min-w-0">
                              <p className={`font-semibold ${textSize} transition-all break-words ${node.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-main)]'}`}>{node.text}</p>
                              {node.description && <p className="text-xs text-[var(--text-muted)] mt-1 flex items-start break-words whitespace-pre-wrap pr-2"><AlignLeft size={12} className="mr-1 mt-[2px] opacity-70 flex-shrink-0" />{node.description}</p>}
                              
                              {((level === 0 && getTypeColor && node.type) || (level === 0 && node.priority)) && (
                                  <div className="flex items-center mt-1.5 space-x-2 flex-wrap gap-y-2">
                                      {level === 0 && getTypeColor && node.type && <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${getTypeColor(node.type)}`}>{t('type_' + node.type.replace(' ', '')) || node.type}</span>}
                                      {level === 0 && node.priority && <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[var(--bg-main)] border border-[var(--border-main)] text-[var(--text-muted)]"><Flag size={10} fill={PRIORITY_COLORS[node.priority]} className="mr-1" style={{ color: PRIORITY_COLORS[node.priority] }} />{t('prio_' + node.priority)}</span>}
                                  </div>
                              )}
                          </div>
                          
                          <div className="opacity-0 group-hover/row:opacity-100 flex items-center space-x-1 transition-opacity flex-shrink-0 mt-0.5">
                              {level < maxLevel && <button type="button" onClick={() => { setIsExpanded(true); setIsAddingChild(true); }} className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] p-1" title={level === 0 ? t('subtask') : t('subSubtask')}><Plus size={14} /></button>}
                              <button type="button" onClick={() => setIsEditing(true)} className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] p-1" title={t('edit')}><Edit2 size={14} /></button>
                              <button type="button" onClick={() => onAction('DELETE', node.id)} className="text-[var(--text-soft)] hover:text-red-400 p-1" title={t('delete')}><Trash2 size={14} /></button>
                          </div>
                      </>
                  )}
              </div>
          </div>

          {isExpanded && hasChildren && !isEditing && (
              <ul className="ml-5 md:ml-7 mt-1 space-y-1 border-l-2 border-[var(--border-main)] pl-3 md:pl-4">
                  {node.subItems.map(child => <TaskNode key={child.id} node={child} level={level + 1} onAction={onAction} t={t} getTypeColor={getTypeColor} PRIORITY_COLORS={PRIORITY_COLORS} />)}
              </ul>
          )}

          {isExpanded && isAddingChild && !isEditing && (
              <form onSubmit={handleAddChild} className="ml-5 md:ml-7 mt-3 bg-[var(--bg-main)] rounded-xl p-3 border border-[var(--border-main)] shadow-sm animate-in fade-in zoom-in-95 mr-2">
                  <input type="text" placeholder={level === 0 ? t('subtaskTitle') : t('subSubtaskTitle')} value={newChildForm.text} onChange={e => setNewChildForm({...newChildForm, text: e.target.value})} className="w-full bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-lg p-2 text-sm outline-none focus:border-[var(--accent-light)] focus:ring-1 focus:ring-[var(--accent-light)] mb-2 text-[var(--text-main)]" autoFocus />
                  <textarea placeholder={t('subtaskDesc')} value={newChildForm.description} onChange={e => setNewChildForm({...newChildForm, description: e.target.value})} className="w-full bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-lg p-2 text-xs outline-none focus:border-[var(--accent-light)] focus:ring-1 focus:ring-[var(--accent-light)] resize-none h-14 text-[var(--text-main)]" />
                  <div className="flex flex-wrap justify-end gap-1.5 mt-2 w-full">
                      <button type="button" onClick={() => setIsAddingChild(false)} className="p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-panel)] hover:text-[var(--text-main)] rounded-lg transition-colors" title={t('cancel')}><X size={16} strokeWidth={2.5} /></button>
                      <button type="submit" className="p-1.5 bg-[var(--accent-light)] text-[var(--text-on-light)] rounded-lg shadow-sm hover:brightness-95" title={t('add')}><Check size={16} strokeWidth={2.5} /></button>
                  </div>
              </form>
          )}
      </li>
  );
}

// --- COMPONENTE PRINCIPAL ---
export default function App() {
  const [activeTab, setActiveTab] = useState('pomodoro'); 
  const [isZenMode, setIsZenMode] = useState(false);
  
  // Migración segura si alguien tenía guardado "dark" antes, para no romper nada.
  const getInitialTheme = () => {
    const savedTheme = localStorage.getItem('pomo_theme');
    if (savedTheme === 'dark') return 'dark_color'; // Renombrado para no romper
    return savedTheme || 'coral';
  };

  const [currentThemeId, setCurrentThemeId] = useState(getInitialTheme);
  const [lang, setLang] = useState(() => localStorage.getItem('pomo_lang') || 'es');
  const [categories, setCategories] = useState(() => loadData('pomo_cats', initialCategories));
  const [subjects, setSubjects] = useState(() => loadData('pomo_subs', []));
  const [workTasks, setWorkTasks] = useState(() => loadData('pomo_work_tasks', [])); 
  const [sessions, setSessions] = useState(() => loadData('pomo_sess', [])); 
  const [events, setEvents] = useState(() => loadData('pomo_events', [])); 
  const [cycleCount, setCycleCount] = useState(() => parseInt(localStorage.getItem('pomo_cycle')) || 0);
  const [dailyGoal, setDailyGoal] = useState(() => parseInt(localStorage.getItem('pomo_daily_goal')) || 120);
  
  const [bgSound, setBgSound] = useState('none');

  // --- LÓGICA GLOBAL DEL TEMPORIZADOR ---
  const [activeCategoryId, setActiveCategoryId] = useState(() => {
    const saved = localStorage.getItem('pomo_active_cat');
    return saved || (categories.length > 0 ? categories[0].id : null);
  });
  
  const activeCategory = categories.find(c => c.id === activeCategoryId) || categories[0];
  const activeShortBreak = activeCategory?.shortBreak || 5;
  const activeLongBreak = activeCategory?.longBreak || 15;
  const activeInterval = activeCategory?.longBreakInterval || 4;

  const [timerMode, setTimerMode] = useState(() => localStorage.getItem('pomo_mode') || 'focus'); 
  const [timeLeft, setTimeLeft] = useState(() => {
    const saved = localStorage.getItem('pomo_time');
    return saved !== null ? parseInt(saved) : (activeCategory?.pomodoroTime || 25) * 60;
  });
  const [isActive, setIsActive] = useState(false);

  // Versículo diario según el idioma seleccionado
  const dailyVerse = useMemo(() => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const verses = BIBLE_VERSES[lang] || BIBLE_VERSES['es'];
    return verses[dayOfYear % verses.length];
  }, [lang]);

  // Persistencia
  useEffect(() => { localStorage.setItem('pomo_theme', currentThemeId); }, [currentThemeId]);
  useEffect(() => { localStorage.setItem('pomo_lang', lang); }, [lang]);
  useEffect(() => { localStorage.setItem('pomo_cats', JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem('pomo_subs', JSON.stringify(subjects)); }, [subjects]);
  useEffect(() => { localStorage.setItem('pomo_work_tasks', JSON.stringify(workTasks)); }, [workTasks]);
  useEffect(() => { localStorage.setItem('pomo_sess', JSON.stringify(sessions)); }, [sessions]);
  useEffect(() => { localStorage.setItem('pomo_events', JSON.stringify(events)); }, [events]);
  useEffect(() => { localStorage.setItem('pomo_cycle', cycleCount.toString()); }, [cycleCount]);
  useEffect(() => { localStorage.setItem('pomo_daily_goal', dailyGoal.toString()); }, [dailyGoal]);
  useEffect(() => { localStorage.setItem('pomo_mode', timerMode); }, [timerMode]);
  useEffect(() => { localStorage.setItem('pomo_time', timeLeft.toString()); }, [timeLeft]);
  useEffect(() => { localStorage.setItem('pomo_active_cat', activeCategoryId); }, [activeCategoryId]);

  const t = (key) => TRANSLATIONS[lang][key] || TRANSLATIONS['es'][key] || key;

  useEffect(() => { if (Notification.permission === 'default') Notification.requestPermission(); }, []);

  // Web Audio API para sonidos (Reemplazado por Audio de Google Action Sounds)
  useEffect(() => {
    let audio = null;
    if (bgSound !== 'none') {
      const soundUrls = {
        rain: 'https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg',
        whiteNoise: 'https://actions.google.com/sounds/v1/household/box_fan.ogg', 
        brownNoise: 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
        waves: 'https://actions.google.com/sounds/v1/water/ocean_waves_crashing.ogg',
        fire: 'https://actions.google.com/sounds/v1/ambiences/fire.ogg',
        forest: 'https://actions.google.com/sounds/v1/ambiences/outdoor_summer_ambience.ogg',
        cafe: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg'
      };
      
      const url = soundUrls[bgSound];
      if (url) {
        audio = new Audio(url);
        audio.loop = true;
        audio.volume = 0.3; // Volumen suave unificado para estudiar
        
        audio.play().catch(err => {
          console.warn("Reproducción automática bloqueada por el navegador. Requiere un clic inicial.", err);
        });
      }
    }
    
    return () => {
      if (audio) {
        audio.pause();
        audio.src = '';
      }
    };
  }, [bgSound]);

  const handleCategoryChange = (newCatId) => {
    setActiveCategoryId(newCatId); setIsActive(false);
    if (timerMode === 'focus') {
      const cat = categories.find(c => c.id === newCatId);
      if (cat) setTimeLeft(cat.pomodoroTime * 60);
    }
  };

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => { setTimeLeft(t => t - 1); }, 1000);
    } else if (isActive && timeLeft === 0) {
      clearInterval(interval); setIsActive(false);
      if (timerMode === 'focus') {
        setSessions(prev => [...prev, { id: Date.now().toString(), date: new Date().toISOString(), duration: activeCategory.pomodoroTime, categoryId: activeCategory.id }]);
        const nextCycle = cycleCount + 1; setCycleCount(nextCycle);
        if (nextCycle % activeInterval === 0) {
          setTimerMode('longBreak'); setTimeLeft(activeLongBreak * 60);
          notifyUser(t('greatEffort'), `${t('takeLong')} ${activeLongBreak} min.`);
        } else {
          setTimerMode('shortBreak'); setTimeLeft(activeShortBreak * 60);
          notifyUser(t('pomoDone'), `${t('takeShort')} ${activeShortBreak} min.`);
        }
      } else {
        setTimerMode('focus'); setTimeLeft(activeCategory.pomodoroTime * 60);
        notifyUser(t('breakOver'), t('backToFocus'));
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, activeCategory, cycleCount, timerMode, activeInterval, activeLongBreak, activeShortBreak, t]);

  const toggleTimer = () => { if (!isActive) playChime(); setIsActive(!isActive); };
  const resetTimer = () => {
    setIsActive(false);
    if (timerMode === 'focus') setTimeLeft(activeCategory.pomodoroTime * 60);
    if (timerMode === 'shortBreak') setTimeLeft(activeShortBreak * 60);
    if (timerMode === 'longBreak') setTimeLeft(activeLongBreak * 60);
  };
  const skipStage = () => {
    setIsActive(false);
    if (timerMode === 'focus') {
      setSessions(prev => [...prev, { id: Date.now().toString(), date: new Date().toISOString(), duration: activeCategory.pomodoroTime, categoryId: activeCategory.id }]);
      const nextCycle = cycleCount + 1; setCycleCount(nextCycle);
      if (nextCycle % activeInterval === 0) {
        setTimerMode('longBreak'); setTimeLeft(activeLongBreak * 60);
      } else {
        setTimerMode('shortBreak'); setTimeLeft(activeShortBreak * 60);
      }
    } else {
      setTimerMode('focus'); setTimeLeft(activeCategory.pomodoroTime * 60);
    }
  };

  const resetCycle = () => {
    const sessionsToRemove = cycleCount % activeInterval;
    if (sessionsToRemove > 0) {
      setSessions(prev => prev.slice(0, prev.length - sessionsToRemove));
      setCycleCount(prev => prev - sessionsToRemove);
    }
  };

  const activeTheme = THEMES[currentThemeId] || THEMES['coral'];

  return (
    <div style={activeTheme.vars} className={`min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col font-sans selection:bg-[var(--accent-solid)] selection:text-[var(--text-on-solid)] transition-colors duration-500`}>
      <style>{fontStyles}</style>
      
      {!isZenMode && (
        <header className="pt-8 pb-4 px-6 text-center relative flex flex-col items-center">
          <div className="absolute top-4 right-4 md:right-8 z-10 flex space-x-2">
            <LanguageSwitcher lang={lang} setLang={setLang} />
            <ThemeSwitcher currentThemeId={currentThemeId} setCurrentThemeId={setCurrentThemeId} />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[var(--accent-primary)] tracking-tight">PomoStudy</h1>
          <p className="text-sm md:text-base text-[var(--text-muted)] mt-2">{t('subtitle')}</p>
        </header>
      )}

      <main className={`flex-1 w-full flex flex-col items-center ${isZenMode ? 'justify-center absolute inset-0 z-50 bg-[var(--bg-main)] p-4 h-full' : 'max-w-5xl mx-auto p-4 md:p-6 mb-24 md:mb-6 justify-start'}`}>
        {(activeTab === 'pomodoro' || isZenMode) && (
          <PomodoroView 
            categories={categories} setCategories={setCategories} sessions={sessions} t={t}
            activeTheme={activeTheme} cycleCount={cycleCount} dailyGoal={dailyGoal} setDailyGoal={setDailyGoal}
            activeCategoryId={activeCategoryId} handleCategoryChange={handleCategoryChange}
            activeCategory={activeCategory} timerMode={timerMode} timeLeft={timeLeft} 
            isActive={isActive} toggleTimer={toggleTimer} resetTimer={resetTimer} skipStage={skipStage} resetCycle={resetCycle}
            isZenMode={isZenMode} setIsZenMode={setIsZenMode}
            bgSound={bgSound} setBgSound={setBgSound} dailyVerse={dailyVerse}
          />
        )}
        {!isZenMode && activeTab === 'faculty' && (
          <div className="w-full"><FacultyView subjects={subjects} setSubjects={setSubjects} t={t} /></div>
        )}
        {!isZenMode && activeTab === 'work' && (
          <div className="w-full"><WorkView tasks={workTasks} setTasks={setWorkTasks} t={t} /></div>
        )}
        {!isZenMode && activeTab === 'calendar' && (
          <div className="w-full"><CalendarView events={events} setEvents={setEvents} activeTheme={activeTheme} t={t} lang={lang} /></div>
        )}
        {!isZenMode && activeTab === 'stats' && (
          <div className="w-full"><StatsView sessions={sessions} setSessions={setSessions} dailyGoal={dailyGoal} categories={categories} activeTheme={activeTheme} t={t} lang={lang} /></div>
        )}
      </main>

      {!isZenMode && (
        <nav className="fixed bottom-0 w-full glass-panel border-t-2 border-[var(--bg-panel)] md:relative md:w-auto md:mx-auto md:rounded-full md:mb-6 md:border-2 shadow-soft z-40">
          <div className="flex justify-around items-center p-2 max-w-md mx-auto overflow-x-auto">
            <NavItem icon={<Clock size={22} />} label={t('pomodoro')} isActive={activeTab === 'pomodoro'} onClick={() => setActiveTab('pomodoro')} />
            <NavItem icon={<Book size={22} />} label={t('faculty')} isActive={activeTab === 'faculty'} onClick={() => setActiveTab('faculty')} />
            <NavItem icon={<Briefcase size={22} />} label={t('work')} isActive={activeTab === 'work'} onClick={() => setActiveTab('work')} />
            <NavItem icon={<CalendarDays size={22} />} label={t('calendar')} isActive={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} />
            <NavItem icon={<BarChart2 size={22} />} label={t('stats')} isActive={activeTab === 'stats'} onClick={() => setActiveTab('stats')} />
          </div>
        </nav>
      )}
    </div>
  );
}

function LanguageSwitcher({ lang, setLang }) {
  const langs = ['es', 'en', 'fr'];
  const cycleLang = () => { setLang(langs[(langs.indexOf(lang) + 1) % langs.length]); };
  return (
    <button onClick={cycleLang} className="flex items-center justify-center space-x-1 bg-[var(--bg-panel)] p-2 rounded-full shadow-sm border border-[var(--border-main)] hover:scale-110 transition-transform text-[var(--text-muted)]" title="Cambiar Idioma">
      <Globe size={16} />
      <span className="text-[10px] font-bold uppercase">{lang}</span>
    </button>
  );
}

function ThemeSwitcher({ currentThemeId, setCurrentThemeId }) {
  return (
    <div className="flex space-x-2 bg-[var(--bg-panel)] p-2 rounded-full shadow-sm border border-[var(--border-main)] items-center">
      <Palette size={16} className="text-[var(--text-muted)] mx-1 hidden sm:block" />
      {Object.values(THEMES).map(theme => (
        <button
          key={theme.id} onClick={() => setCurrentThemeId(theme.id)}
          className={`w-5 h-5 rounded-full transition-all duration-300 ${currentThemeId === theme.id ? 'scale-125 ring-2 ring-[var(--text-muted)] ring-offset-1 ring-offset-[var(--bg-panel)]' : 'hover:scale-110'}`}
          style={{ backgroundColor: theme.preview, border: `1px solid var(--border-main)` }} title={theme.name}
        />
      ))}
    </div>
  );
}

function NavItem({ icon, label, isActive, onClick }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center p-2 rounded-2xl transition-all duration-300 w-16 md:w-20 ${isActive ? 'text-[var(--accent-primary)] bg-[var(--bg-panel)] shadow-sm scale-110' : 'text-[var(--text-soft)] hover:bg-[var(--bg-glass)] hover:text-[var(--accent-primary)]'}`}>
      {icon}
      <span className="text-[10px] font-bold mt-1 truncate w-full text-center">{label}</span>
    </button>
  );
}

// --- VISTA 1: POMODORO ---
function PomodoroView({ 
  categories, setCategories, sessions, activeTheme, cycleCount, dailyGoal, setDailyGoal, t,
  activeCategoryId, handleCategoryChange, activeCategory, timerMode, timeLeft, isActive, toggleTimer, resetTimer, skipStage, resetCycle,
  isZenMode, setIsZenMode, bgSound, setBgSound, dailyVerse
}) {
  
  const activeCategoryColor = activeTheme.cats[activeCategory?.colorIndex] || activeTheme.cats[0];
  const activeCategoryTextColor = activeTheme.catsText[activeCategory?.colorIndex] || activeTheme.catsText[0];
  
  const activeShortBreak = activeCategory?.shortBreak || 5;
  const activeLongBreak = activeCategory?.longBreak || 15;
  const activeInterval = activeCategory?.longBreakInterval || 4;

  const [showSettings, setShowSettings] = useState(false);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState(dailyGoal);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60); const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const todayStr = new Date().toDateString();
  const minutesToday = sessions
    .filter(s => new Date(s.date).toDateString() === todayStr)
    .reduce((acc, s) => acc + s.duration, 0);
  const goalProgress = Math.min((minutesToday / dailyGoal) * 100, 100);
  const goalReached = minutesToday >= dailyGoal;

  let totalSeconds = 1; let strokeColor = activeCategoryColor; 
  let modeLabel = t('focus'); let modeIcon = <Play size={20} className="mr-2 opacity-70" />;

  if (timerMode === 'focus') {
    totalSeconds = activeCategory ? activeCategory.pomodoroTime * 60 : 1;
  } else if (timerMode === 'shortBreak') {
    totalSeconds = activeShortBreak * 60; strokeColor = activeTheme.vars['--text-soft'];
    modeLabel = t('shortBreak'); modeIcon = <Coffee size={20} className="mr-2 opacity-70" />;
  } else if (timerMode === 'longBreak') {
    totalSeconds = activeLongBreak * 60; strokeColor = activeTheme.vars['--text-soft'];
    modeLabel = t('longBreak'); modeIcon = <Coffee size={20} className="mr-2 opacity-70" />;
  }

  // Forzar color blanco para el reloj y el modo zen en el tema oscuro monocromático
  if (activeTheme.id === 'dark_mono') {
    strokeColor = '#FFFFFF';
  }

  const progressPercent = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  const radius = 110; const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className={`relative flex flex-col items-center justify-center animate-in fade-in duration-500 w-full ${isZenMode ? 'h-full flex-1' : 'py-4'}`}>
      
      {/* Zona invisible para saltar etapa (lado derecho) */}
      {isZenMode && <div className="fixed top-0 right-0 w-[15vw] h-full z-0 cursor-pointer" onClick={skipStage} title={t('skipStage')} />}

      {isZenMode ? (
        <>
          {/* ZEN EXIT BUTTON */}
          <button 
            onClick={() => setIsZenMode(false)} 
            className="absolute top-8 right-8 p-3 bg-[var(--bg-panel)] rounded-full text-[var(--text-muted)] hover:text-[var(--accent-primary)] shadow-sm transition-opacity opacity-0 hover:opacity-100 z-50" 
            title="Salir del Modo Zen"
          >
            <Minimize size={24} />
          </button>

          {/* MAIN ZEN DISPLAY (CENTERED) */}
          <div className="flex flex-col items-center justify-center w-full max-w-2xl px-6 relative z-10 flex-1">
              <div onClick={toggleTimer} className="cursor-pointer group flex flex-col items-center mb-6 mt-4">
                 <div className="flex items-center justify-center text-xs md:text-sm font-bold uppercase tracking-widest text-[var(--text-muted)] select-none mb-3 md:mb-4 opacity-80">
                   {isActive ? (
                     <span className="flex items-center">{modeIcon} {modeLabel}</span>
                   ) : (
                     <span className="flex items-center"><Pause size={16} className="mr-1.5" /> {t('paused')}</span>
                   )}
                 </div>
                 <span className="text-[5rem] md:text-[7.5rem] leading-none font-bold tracking-wider transition-all select-none" style={{ color: strokeColor }}>
                    {formatTime(timeLeft)}
                 </span>
              </div>
              
              {/* Zen Mountain Progress Bar (Compact) */}
              <div className="w-64 md:w-72 h-8 md:h-10 bg-[var(--bg-panel)] rounded-2xl overflow-hidden relative shadow-sm border border-[var(--border-main)] mb-6">
                 <div className="absolute top-0 left-0 w-64 md:w-72 h-full text-[var(--text-soft)] opacity-30">
                     <MountainSVG />
                 </div>
                 
                 <div className="absolute top-0 left-0 h-full overflow-hidden transition-all duration-1000 ease-linear" style={{ width: `${progressPercent}%` }}>
                    <div className="w-64 md:w-72 h-full" style={{ color: strokeColor }}>
                       <MountainSVG />
                    </div>
                 </div>
              </div>

              {/* BIBLE VERSE (ZEN MODE) */}
              <div className="px-4 max-w-xl text-center animate-in fade-in slide-in-from-bottom-4 duration-700 pointer-events-none mt-2">
                <p className="text-[var(--text-muted)] italic leading-relaxed font-medium text-sm md:text-base opacity-70">
                  "{dailyVerse}"
                </p>
              </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center w-full max-w-md relative z-10 space-y-6">
          
          {/* META DIARIA */}
          <div className={`w-full flex flex-col items-center px-6 py-3 rounded-3xl border ${goalReached ? 'bg-[var(--bg-glass)] border-[var(--accent-primary)]' : 'bg-[var(--bg-panel)] border-[var(--border-main)]'} shadow-sm transition-colors duration-500`}>
            <div className="flex items-center space-x-2 text-sm font-bold mb-2 h-6">
              <Trophy size={18} className={goalReached ? 'text-[var(--accent-primary)] animate-pulse-glow' : 'text-[var(--text-soft)]'} />
              {isEditingGoal ? (
                <div className="flex items-center space-x-1 animate-in slide-in-from-left-2">
                  <span className="text-[var(--text-muted)]">{t('dailyGoal')}:</span>
                  <input type="number" value={tempGoal} onChange={(e) => setTempGoal(Number(e.target.value))} onBlur={() => { setDailyGoal(tempGoal || 1); setIsEditingGoal(false); }} onKeyDown={(e) => { if (e.key === 'Enter') { setDailyGoal(tempGoal || 1); setIsEditingGoal(false); } }} className="w-14 bg-[var(--bg-main)] text-center rounded border border-[var(--border-main)] text-[var(--text-main)] outline-none focus:border-[var(--accent-primary)]" autoFocus min="1" />
                  <span className="text-[var(--text-muted)]">{t('min')}</span>
                </div>
              ) : (
                <span className={`cursor-pointer hover:opacity-80 flex items-center transition-opacity ${goalReached ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}`} onClick={() => { setTempGoal(dailyGoal); setIsEditingGoal(true); }}>
                  {t('dailyGoal')}: {minutesToday} / {dailyGoal} {t('min')} <Edit2 size={12} className="ml-1.5 opacity-60" />
                </span>
              )}
            </div>
            <div className="w-48 h-2.5 bg-[var(--bg-main)] rounded-full overflow-hidden border border-[var(--border-main)]">
              <div className={`h-full transition-all duration-1000 rounded-full ${goalReached ? 'bg-[var(--accent-primary)]' : 'bg-[var(--accent-solid)]'}`} style={{ width: `${goalProgress}%` }} />
            </div>
          </div>

          {/* BARRA DE CONTROLES: ZEN, AUDIO Y CATEGORIA */}
          <div className="flex flex-wrap items-center justify-center gap-2 w-full relative z-50">
            <button onClick={() => setIsZenMode(true)} className="p-2.5 bg-[var(--bg-panel)] rounded-full text-[var(--text-muted)] hover:text-[var(--accent-primary)] shadow-sm transition-colors border border-[var(--border-main)]" title={t('zenMode')}>
              <Maximize size={18} />
            </button>
            
            <div className="w-36 relative">
              <CustomSelect 
                 value={bgSound} onChange={setBgSound} 
                 options={[
                   {value: 'none', label: t('none')},
                   {value: 'rain', label: t('rain')},
                   {value: 'whiteNoise', label: t('whiteNoise')},
                   {value: 'brownNoise', label: t('brownNoise')},
                   {value: 'waves', label: t('waves')},
                   {value: 'fire', label: t('fire')},
                   {value: 'forest', label: t('forest')},
                   {value: 'cafe', label: t('cafe')}
                 ]}
                 icon={Headphones}
              />
            </div>

            {timerMode === 'focus' ? (
              <div className="flex-1 min-w-[140px] relative">
                <CustomSelect 
                  value={activeCategoryId} onChange={(val) => handleCategoryChange(val)} 
                  options={categories.map(cat => ({ value: cat.id, label: cat.name }))} 
                  variant="pill" color={strokeColor} disabled={isActive}
                />
              </div>
            ) : (
              <div className="flex-1 bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-full px-4 py-2.5 shadow-sm text-center">
                <span className="font-bold text-sm text-[var(--text-main)] flex items-center justify-center">{modeIcon} {modeLabel}</span>
              </div>
            )}

            {timerMode === 'focus' && !isActive && (
              <button onClick={() => setShowSettings(true)} className="p-2.5 bg-[var(--bg-panel)] rounded-full text-[var(--text-muted)] hover:text-[var(--accent-primary)] shadow-sm transition-colors border border-[var(--border-main)]">
                <Settings size={18} />
              </button>
            )}
          </div>

          {/* RELOJ Y BOTONES */}
          <div className="flex flex-col items-center space-y-6 relative z-10 w-full mt-4">
            <div className="relative flex items-center justify-center w-64 h-64 md:w-72 md:h-72">
              <svg viewBox="0 0 288 288" className="transform -rotate-90 absolute drop-shadow-md w-full h-full">
                <circle cx="144" cy="144" r={radius} stroke="var(--border-main)" strokeWidth="12" fill="transparent" className="opacity-80" />
                <circle cx="144" cy="144" r={radius} stroke={strokeColor} strokeWidth="12" fill="transparent" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" className="transition-all duration-1000 ease-linear" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-5xl md:text-6xl font-bold tracking-wider" style={{ color: strokeColor }}>{formatTime(timeLeft)}</span>
              </div>
            </div>

            <div className="flex items-center space-x-6 relative z-10">
              <button onClick={toggleTimer} className="flex items-center justify-center w-16 h-16 rounded-full shadow-soft hover:scale-105 active:scale-95 transition-transform" style={{ backgroundColor: timerMode === 'focus' ? activeCategoryColor : 'var(--text-soft)', color: timerMode === 'focus' ? activeCategoryTextColor : 'var(--bg-panel)' }}>
                {isActive ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
              </button>
              <button onClick={resetTimer} className="flex items-center justify-center w-14 h-14 rounded-full bg-[var(--bg-panel)] text-[var(--text-muted)] shadow-soft hover:scale-105 active:scale-95 transition-transform hover:text-[var(--accent-primary)]">
                <RotateCcw size={22} />
              </button>
              <button onClick={skipStage} className="flex items-center justify-center w-14 h-14 rounded-full bg-[var(--bg-panel)] text-[var(--text-muted)] shadow-soft hover:scale-105 active:scale-95 transition-transform hover:text-[var(--accent-primary)]" title={t('skipStage')}>
                <SkipForward size={22} />
              </button>
            </div>
            
            <div className="flex items-center justify-center space-x-2 relative z-10">
              <span className="text-xs font-bold text-[var(--text-soft)] uppercase tracking-wider">
                {t('currentCycle')}: {(cycleCount % activeInterval) + 1} / {activeInterval}
              </span>
              <button onClick={resetCycle} className="p-1 text-[var(--text-soft)] hover:text-[var(--accent-primary)] transition-transform hover:scale-110 active:scale-95 rounded-full" title={t('resetCycle')}>
                <RotateCcw size={14} strokeWidth={2.5} />
              </button>
            </div>
          </div>
          
          {/* BIBLE VERSE (NON-ZEN) */}
          <div className="px-4 text-center animate-in fade-in slide-in-from-bottom-4 duration-700 pt-4 pointer-events-none relative z-10 w-full">
            <p className="text-[var(--text-muted)] italic leading-relaxed font-medium text-sm md:text-base">
              "{dailyVerse}"
            </p>
          </div>
        </div>
      )}

      {showSettings && (
        <CategoriesModal categories={categories} setCategories={setCategories} onClose={() => setShowSettings(false)} activeTheme={activeTheme} t={t} />
      )}
    </div>
  );
}

function CategoriesModal({ categories, setCategories, onClose, activeTheme, t }) {
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editTime, setEditTime] = useState(25);
  const [editColorIndex, setEditColorIndex] = useState(0);
  const [editShortBreak, setEditShortBreak] = useState(5);
  const [editLongBreak, setEditLongBreak] = useState(15);
  const [editInterval, setEditInterval] = useState(4);

  const handleAdd = () => {
    const newCat = {
      id: Date.now().toString(), name: t('addCategory'), colorIndex: Math.floor(Math.random() * activeTheme.cats.length),
      pomodoroTime: 25, shortBreak: 5, longBreak: 15, longBreakInterval: 4
    };
    setCategories([...categories, newCat]);
    startEditing(newCat);
  };

  const startEditing = (cat) => {
    setEditingId(cat.id); setEditName(cat.name); setEditTime(cat.pomodoroTime); setEditColorIndex(cat.colorIndex);
    setEditShortBreak(cat.shortBreak || 5); setEditLongBreak(cat.longBreak || 15); setEditInterval(cat.longBreakInterval || 4);
  };

  const saveEdit = () => {
    setCategories(categories.map(c => 
      c.id === editingId ? { ...c, name: editName, pomodoroTime: editTime, colorIndex: editColorIndex, shortBreak: editShortBreak, longBreak: editLongBreak, longBreakInterval: editInterval } : c
    ));
    setEditingId(null);
  };

  const deleteCategory = (id) => {
    if (categories.length <= 1) { alert(t('needOneCategory')); return; }
    setCategories(categories.filter(c => c.id !== id));
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4 transition-all">
      <div className="bg-[var(--bg-main)] rounded-[2rem] p-6 w-full max-w-md shadow-xl border-4 border-[var(--bg-panel)] max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-[var(--accent-primary)]">{t('yourCategories')}</h2>
          <button onClick={onClose} className="p-2 bg-[var(--bg-panel)] rounded-full text-[var(--text-soft)] hover:text-red-400 shadow-sm transition-colors"><X size={20} /></button>
        </div>

        <div className="overflow-y-auto flex-1 pr-2 space-y-4">
          {categories.map(cat => (
            <div key={cat.id} className="bg-[var(--bg-panel)] rounded-2xl p-4 shadow-sm border border-[var(--border-main)] transition-all">
              {editingId === cat.id ? (
                <div className="space-y-4 animate-in fade-in">
                  <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full bg-[var(--bg-main)] border-none rounded-xl p-3 focus:ring-2 focus:ring-[var(--accent-solid)] font-semibold text-[var(--text-main)] outline-none" placeholder={t('name')} />
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div className="flex flex-col">
                      <label className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1">{t('focusMin')}</label>
                      <input type="number" value={editTime} onChange={(e) => setEditTime(Number(e.target.value))} className="bg-[var(--bg-main)] rounded-xl p-2 font-bold text-[var(--text-main)] outline-none focus:ring-2 focus:ring-[var(--accent-solid)]" min="1"/>
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1">{t('shortBreakInput')}</label>
                      <input type="number" value={editShortBreak} onChange={(e) => setEditShortBreak(Number(e.target.value))} className="bg-[var(--bg-main)] rounded-xl p-2 font-bold text-[var(--text-main)] outline-none focus:ring-2 focus:ring-[var(--accent-solid)]" min="1"/>
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1">{t('longBreakInput')}</label>
                      <input type="number" value={editLongBreak} onChange={(e) => setEditLongBreak(Number(e.target.value))} className="bg-[var(--bg-main)] rounded-xl p-2 font-bold text-[var(--text-main)] outline-none focus:ring-2 focus:ring-[var(--accent-solid)]" min="1"/>
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1">{t('cycles')}</label>
                      <input type="number" value={editInterval} onChange={(e) => setEditInterval(Number(e.target.value))} className="bg-[var(--bg-main)] rounded-xl p-2 font-bold text-[var(--text-main)] outline-none focus:ring-2 focus:ring-[var(--accent-solid)]" min="1"/>
                    </div>
                  </div>
                  <div className="flex space-x-2 pt-2">
                    {activeTheme.cats.map((color, idx) => (
                      <button key={idx} onClick={() => setEditColorIndex(idx)} className={`w-8 h-8 rounded-full transition-transform ${editColorIndex === idx ? 'scale-125 ring-2 ring-[var(--text-muted)]' : ''}`} style={{ backgroundColor: color }} />
                    ))}
                  </div>
                  <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[var(--border-main)] mt-4">
                    <button onClick={() => setEditingId(null)} className="px-4 py-2 text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text-main)]">{t('cancel')}</button>
                    <button onClick={saveEdit} className="px-4 py-2 bg-[var(--accent-solid)] text-[var(--text-on-solid)] rounded-xl text-sm font-bold shadow-soft hover:opacity-90">{t('save')}</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: activeTheme.cats[cat.colorIndex] }} />
                    <div>
                      <h3 className="font-bold text-[var(--text-main)]">{cat.name}</h3>
                      <p className="text-xs text-[var(--text-muted)] font-semibold">{cat.pomodoroTime}m <span>•</span> desc: {cat.shortBreak || 5}m/{cat.longBreak || 15}m</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button onClick={() => startEditing(cat)} className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-light)] bg-[var(--bg-main)] rounded-full transition-colors"><Edit2 size={16} /></button>
                    <button onClick={() => deleteCategory(cat.id)} className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-primary)] bg-[var(--bg-main)] rounded-full transition-colors"><Trash2 size={16} /></button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <button onClick={handleAdd} className="mt-6 w-full py-4 border-2 border-dashed border-[var(--accent-solid)] text-[var(--accent-solid)] rounded-2xl font-bold flex items-center justify-center space-x-2 hover:bg-[var(--accent-solid)] hover:text-[var(--text-on-solid)] transition-colors">
          <Plus size={20} /><span>{t('addCategory')}</span>
        </button>
      </div>
    </div>
  );
}

// --- VISTA 2: FACULTAD (MATERIAS) ---
function FacultyView({ subjects, setSubjects, t }) {
  const [newSubjectName, setNewSubjectName] = useState('');
  
  const addSubject = (e) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    setSubjects([...subjects, { id: Date.now().toString(), name: newSubjectName, items: [] }]);
    setNewSubjectName('');
  };

  const deleteSubject = (id) => {
    if(window.confirm(t('confirmDelete'))) setSubjects(subjects.filter(s => s.id !== id));
  };

  const handleNodeAction = (subjectId, actionType, nodeId, payload) => {
    setSubjects(prev => prev.map(sub => {
      if (sub.id !== subjectId) return sub;
      
      if (actionType === 'ADD_ROOT') {
        const newItem = { 
          id: Date.now().toString(), 
          text: payload.text, 
          description: payload.description, 
          completed: false, 
          type: payload.type, 
          priority: payload.priority, 
          subItems: [] 
        };
        return { ...sub, items: [...sub.items, newItem] };
      }
      
      return { ...sub, items: applyNodeAction(sub.items, actionType, nodeId, payload) };
    }));
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-10">
      <form onSubmit={addSubject} className="glass-panel p-2 pl-6 rounded-[2rem] flex items-center shadow-soft max-w-2xl mx-auto border border-[var(--bg-panel)] bg-[var(--bg-glass)]">
        <input type="text" value={newSubjectName} onChange={(e) => setNewSubjectName(e.target.value)} placeholder={t('addSubject')} className="flex-1 bg-transparent border-none outline-none font-semibold text-[var(--text-main)] placeholder:text-[var(--text-soft)]" />
        <button type="submit" className="p-4 bg-[var(--accent-light)] text-[var(--text-on-light)] rounded-full hover:scale-105 transition-transform shadow-sm"><Plus size={20} strokeWidth={3} /></button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {subjects.map(subject => <SubjectCard key={subject.id} subject={subject} onAction={handleNodeAction} onDelete={() => deleteSubject(subject.id)} t={t} />)}
        {subjects.length === 0 && (
          <div className="col-span-full text-center py-12 text-[var(--text-soft)] font-semibold">
            <Book size={48} className="mx-auto mb-4 opacity-30" />
            {t('noSubjects')}
          </div>
        )}
      </div>
    </div>
  );
}

function SubjectCard({ subject, onAction, onDelete, t }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItemText, setNewItemText] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemType, setNewItemType] = useState('Unidad');
  const [newItemPriority, setNewItemPriority] = useState('Media');

  const { total: totalCount, completed: completedCount } = countProgress(subject.items);
  const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const addItem = (e) => {
    e.preventDefault(); if (!newItemText.trim()) return;
    const isTaskOrTP = newItemType === 'Tarea' || newItemType === 'Trabajo Práctico';
    const payload = { text: newItemText, description: newItemDesc, type: newItemType, priority: isTaskOrTP ? newItemPriority : null };
    
    onAction(subject.id, 'ADD_ROOT', null, payload); 
    setNewItemText(''); setNewItemDesc('');
    setIsAddingItem(false);
  };

  const handleAction = (actionType, nodeId, payload) => {
    onAction(subject.id, actionType, nodeId, payload);
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'Parcial': return 'bg-[var(--type-parcial-bg)] text-[var(--type-parcial-text)]';
      case 'Final': return 'bg-[var(--type-final-bg)] text-[var(--type-final-text)]';
      case 'Tarea': return 'bg-[var(--type-tarea-bg)] text-[var(--type-tarea-text)]';
      case 'Trabajo Práctico': return 'bg-[var(--type-tp-bg)] text-[var(--type-tp-text)]';
      default: return 'bg-[var(--type-unidad-bg)] text-[var(--type-unidad-text)]';
    }
  };
  
  const sortedItems = useMemo(() => {
    return [...subject.items].sort((a, b) => {
      if (a.completed && !b.completed) return 1;
      if (!a.completed && b.completed) return -1;
      
      const typeRank = { 'Tarea': 1, 'Trabajo Práctico': 2, 'Unidad': 3, 'Parcial': 4, 'Final': 5 };
      const rankA = typeRank[a.type] || 99;
      const rankB = typeRank[b.type] || 99;
      
      if (rankA !== rankB) return rankA - rankB;
      
      if (a.priority && b.priority) {
        const priorityScore = { 'Alta': 3, 'Media': 2, 'Baja': 1 };
        const scoreA = priorityScore[a.priority] || 0;
        const scoreB = priorityScore[b.priority] || 0;
        if (scoreA !== scoreB) return scoreB - scoreA;
      }
      return 0; 
    });
  }, [subject.items]);

  const typeOptions = [
    {value: 'Unidad', label: t('type_Unidad')}, {value: 'Parcial', label: t('type_Parcial')}, {value: 'Final', label: t('type_Final')}, {value: 'Tarea', label: t('type_Tarea')}, {value: 'Trabajo Práctico', label: t('type_TrabajoPráctico')}
  ];
  const prioOptions = [ {value: 'Alta', label: t('prio_Alta')}, {value: 'Media', label: t('prio_Media')}, {value: 'Baja', label: t('prio_Baja')} ];

  return (
    <div className="bg-[var(--bg-panel)] rounded-[2rem] p-5 shadow-soft border border-[var(--border-main)] flex flex-col h-fit self-start transition-all relative">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
          <div className="flex items-center space-x-2">
            <h3 className="text-xl font-bold text-[var(--text-main)] leading-tight">{subject.name}</h3>
            {isExpanded ? <ChevronUp size={18} className="text-[var(--text-soft)]" /> : <ChevronDown size={18} className="text-[var(--text-soft)]" />}
          </div>
          <div className="mt-3 flex items-center space-x-3">
            <div className="flex-1 h-3 bg-[var(--bg-main)] rounded-full overflow-hidden border border-[var(--border-main)]">
              <div className="h-full bg-gradient-to-r from-[var(--accent-light)] to-[var(--accent-solid)] transition-all duration-500 rounded-full" style={{ width: `${progressPercent}%` }} />
            </div>
            <span className="text-xs font-bold text-[var(--text-muted)]">{progressPercent}%</span>
          </div>
        </div>
        <button onClick={onDelete} className="p-2 ml-4 text-[var(--text-soft)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-main)] rounded-full transition-colors"><Trash2 size={18} /></button>
      </div>

      {isExpanded && (
        <div className="mt-4 border-t border-dashed border-[var(--border-main)] pt-4 flex-1 flex flex-col animate-in fade-in">
          <ul className="space-y-1 flex-1 mb-6">
            {sortedItems.map(item => (
              <TaskNode key={item.id} node={item} level={0} onAction={handleAction} t={t} getTypeColor={getTypeColor} PRIORITY_COLORS={PRIORITY_COLORS} />
            ))}
            {subject.items.length === 0 && <p className="text-xs text-center text-[var(--text-muted)] font-semibold italic py-4">{t('noSyllabus')}</p>}
          </ul>

          {!isAddingItem ? (
            <button onClick={() => setIsAddingItem(true)} className="mt-auto w-full py-3 border-2 border-dashed border-[var(--border-main)] text-[var(--text-muted)] rounded-2xl flex items-center justify-center hover:bg-[var(--bg-main)] hover:text-[var(--accent-primary)] transition-colors" title={t('addUnit')}>
              <Plus size={20} />
            </button>
          ) : (
            <form onSubmit={addItem} className="flex flex-col gap-2 mt-auto bg-[var(--bg-main)] p-3 rounded-2xl border border-[var(--border-main)] shadow-inner animate-in fade-in zoom-in-95">
              <div className="flex flex-col gap-2">
                <input type="text" value={newItemText} onChange={(e) => setNewItemText(e.target.value)} placeholder={t('addUnit')} className="w-full bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-xl p-2.5 text-sm font-semibold outline-none focus:border-[var(--accent-light)] focus:ring-1 focus:ring-[var(--accent-light)] text-[var(--text-main)] transition-all" autoFocus />
                <input type="text" value={newItemDesc} onChange={(e) => setNewItemDesc(e.target.value)} placeholder={t('addDesc')} className="w-full bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-xl p-2.5 text-xs outline-none focus:border-[var(--accent-light)] focus:ring-1 focus:ring-[var(--accent-light)] text-[var(--text-main)] transition-all" />
              </div>
              <div className="flex flex-col sm:flex-row gap-2 mt-1">
                <div className="flex-1 flex gap-2">
                  <div className="flex-1">
                    <CustomSelect value={newItemType} onChange={setNewItemType} options={typeOptions} />
                  </div>
                  {(newItemType === 'Tarea' || newItemType === 'Trabajo Práctico') && (
                    <div className="flex-1 animate-in fade-in slide-in-from-left-2">
                      <CustomSelect value={newItemPriority} onChange={setNewItemPriority} options={prioOptions} icon={Flag} />
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-1.5 w-full sm:w-auto ml-auto">
                  <button type="button" onClick={() => setIsAddingItem(false)} className="p-2.5 text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)] rounded-xl transition-colors" title={t('cancel')}>
                    <X size={18} strokeWidth={2.5} />
                  </button>
                  <button type="submit" className="p-2.5 bg-[var(--accent-light)] text-[var(--text-on-light)] rounded-xl hover:opacity-90 transition-all shadow-sm" title={t('add')}>
                    <Check size={18} strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

// --- VISTA 4: TRABAJO (Solo Tareas) ---
function WorkView({ tasks, setTasks, t }) {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Media');
  
  // Drag & Drop state
  const [isManualSort, setIsManualSort] = useState(() => localStorage.getItem('pomo_manual_sort') === 'true');
  const [draggedItemIndex, setDraggedItemIndex] = useState(null);
  const [dragOverItemIndex, setDragOverItemIndex] = useState(null);

  useEffect(() => { localStorage.setItem('pomo_manual_sort', isManualSort); }, [isManualSort]);

  const { total: totalCount, completed: completedCount } = countProgress(tasks);
  const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const handleNodeAction = (actionType, nodeId, payload) => {
      if (actionType === 'ADD_ROOT') {
        const newTask = { id: Date.now().toString(), text: payload.text, description: payload.description, priority: payload.priority, completed: false, subItems: [] };
        setTasks([...tasks, newTask]);
      } else {
        setTasks(applyNodeAction(tasks, actionType, nodeId, payload));
      }
  };

  const addTask = (e) => {
    e.preventDefault(); if (!newTaskText.trim()) return;
    handleNodeAction('ADD_ROOT', null, { text: newTaskText, description: newTaskDesc, priority: newTaskPriority });
    setNewTaskText(''); setNewTaskDesc('');
    setIsAddingTask(false);
  };

  const displayTasks = useMemo(() => {
    if (isManualSort) return tasks;
    return [...tasks].sort((a, b) => {
      if (a.completed && !b.completed) return 1;
      if (!a.completed && b.completed) return -1;
      const priorityScore = { 'Alta': 3, 'Media': 2, 'Baja': 1 };
      return (priorityScore[b.priority] || 0) - (priorityScore[a.priority] || 0);
    });
  }, [tasks, isManualSort]);

  const handleDragStart = (e, index) => { setDraggedItemIndex(index); setIsManualSort(true); };
  const handleDragEnter = (e, index) => setDragOverItemIndex(index);
  const handleDragEnd = () => {
      if (draggedItemIndex !== null && dragOverItemIndex !== null && draggedItemIndex !== dragOverItemIndex) {
          const newTasks = [...displayTasks];
          const draggedItem = newTasks[draggedItemIndex];
          newTasks.splice(draggedItemIndex, 1);
          newTasks.splice(dragOverItemIndex, 0, draggedItem);
          setTasks(newTasks);
      }
      setDraggedItemIndex(null); setDragOverItemIndex(null);
  };

  const prioOptions = [ {value: 'Alta', label: t('prio_Alta')}, {value: 'Media', label: t('prio_Media')}, {value: 'Baja', label: t('prio_Baja')} ];

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-10 max-w-2xl mx-auto">
      <div className="bg-[var(--bg-panel)] rounded-[2rem] p-6 shadow-soft border border-[var(--border-main)] flex flex-col relative overflow-hidden">
        <div className="flex items-center space-x-3 mb-2 relative z-10">
          <Briefcase className="text-[var(--accent-primary)]" size={24}/>
          <h2 className="text-xl font-bold text-[var(--text-main)]">{t('board')}</h2>
        </div>
        <p className="text-sm text-[var(--text-muted)] mb-4 relative z-10">{t('completedTasks')}: {completedCount} / {totalCount}</p>
        <div className="w-full h-3 bg-[var(--bg-main)] rounded-full overflow-hidden border border-[var(--border-main)] relative z-10">
          <div className="h-full bg-gradient-to-r from-[var(--accent-light)] to-[var(--accent-solid)] transition-all duration-500 rounded-full" style={{ width: `${progressPercent}%` }} />
        </div>
        <Briefcase className="absolute -bottom-6 -right-6 text-[var(--bg-main)] opacity-50" size={120}/>
      </div>

      <div className="bg-[var(--bg-panel)] rounded-[2rem] p-5 shadow-soft border border-[var(--border-main)] flex flex-col min-h-[300px]">
        <div className="flex justify-end mb-4">
            <button onClick={() => setIsManualSort(!isManualSort)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${isManualSort ? 'bg-[var(--bg-main)] border-[var(--border-main)] text-[var(--text-muted)]' : 'bg-[var(--accent-light)] border-transparent text-[var(--text-on-light)]'}`}>
                {isManualSort ? t('manualSort') : t('prioritySort')}
            </button>
        </div>

        <ul className="space-y-1 mb-6">
          {displayTasks.map((task, index) => {
            const dragProps = { draggable: isManualSort, onDragStart: (e) => handleDragStart(e, index), onDragEnter: (e) => handleDragEnter(e, index), onDragEnd: handleDragEnd, onDragOver: (e) => e.preventDefault() };
            return (
              <div key={task.id} className={`transition-all duration-300 ${dragOverItemIndex === index ? 'pt-8 relative' : ''}`}>
                 {dragOverItemIndex === index && <div className="absolute top-3 left-0 w-full h-1 bg-[var(--accent-light)] rounded-full animate-pulse" />}
                 <TaskNode node={task} level={0} onAction={handleNodeAction} t={t} getTypeColor={null} PRIORITY_COLORS={PRIORITY_COLORS} dragProps={isManualSort ? dragProps : null} />
              </div>
            );
          })}
          {tasks.length === 0 && (
            <div className="text-center py-8 text-[var(--text-muted)] font-semibold flex flex-col items-center">
              <CheckCircle size={32} className="mb-2 opacity-20" /><p>{t('noTasks')}</p>
            </div>
          )}
        </ul>

        {!isAddingTask ? (
          <button onClick={() => setIsAddingTask(true)} className="mt-auto w-full py-3 border-2 border-dashed border-[var(--border-main)] text-[var(--text-muted)] rounded-2xl flex items-center justify-center hover:bg-[var(--bg-main)] hover:text-[var(--accent-primary)] transition-colors" title={t('newTask')}>
            <Plus size={20} />
          </button>
        ) : (
          <form onSubmit={addTask} className="flex flex-col gap-2 mt-auto bg-[var(--bg-main)] p-3 rounded-2xl border border-[var(--border-main)] shadow-inner animate-in fade-in zoom-in-95">
            <input type="text" value={newTaskText} onChange={(e) => setNewTaskText(e.target.value)} placeholder={t('newTask')} className="w-full bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-xl p-2.5 text-sm font-semibold outline-none focus:border-[var(--accent-light)] focus:ring-1 focus:ring-[var(--accent-light)] text-[var(--text-main)] transition-all" autoFocus />
            <input type="text" value={newTaskDesc} onChange={(e) => setNewTaskDesc(e.target.value)} placeholder={t('subtaskDesc')} className="w-full bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-xl p-2.5 text-xs outline-none focus:border-[var(--accent-light)] focus:ring-1 focus:ring-[var(--accent-light)] text-[var(--text-main)] transition-all" />
            <div className="flex gap-2 mt-1">
              <div className="flex-1 min-w-[120px]">
                <CustomSelect value={newTaskPriority} onChange={setNewTaskPriority} options={prioOptions} icon={Flag} />
              </div>
              <div className="flex justify-end gap-1.5 w-full sm:w-auto ml-auto">
                <button type="button" onClick={() => setIsAddingTask(false)} className="p-2.5 text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)] rounded-xl transition-colors" title={t('cancel')}>
                  <X size={18} strokeWidth={2.5} />
                </button>
                <button type="submit" className="p-2.5 bg-[var(--accent-light)] text-[var(--text-on-light)] rounded-xl hover:opacity-90 transition-all shadow-sm" title={t('add')}>
                  <Check size={18} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// --- VISTA 5: ESTADÍSTICAS ---
function StatsView({ sessions, setSessions, dailyGoal, categories, activeTheme, t, lang }) {
  const localeMap = { es: 'es-ES', en: 'en-US', fr: 'fr-FR' };
  const currentLocale = localeMap[lang] || 'es-ES';

  const todayStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
  const isDark = activeTheme.id === 'dark' || activeTheme.id === 'dark_mono';

  const weeklyData = useMemo(() => {
    const data = []; const today = new Date(); today.setHours(0,0,0,0);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const rawDayLabel = d.toLocaleDateString(currentLocale, { weekday: 'long' });
      const dayLabel = rawDayLabel.charAt(0).toUpperCase() + rawDayLabel.slice(1);
      const dayData = { name: dayLabel, dateObj: d };
      categories.forEach(c => dayData[c.name] = 0);
      sessions.forEach(s => {
        const sDate = new Date(s.date); sDate.setHours(0,0,0,0);
        if (sDate.getTime() === d.getTime()) {
          const cat = categories.find(c => c.id === s.categoryId);
          if (cat) dayData[cat.name] += s.duration;
        }
      });
      data.push(dayData);
    }
    return data;
  }, [sessions, categories, currentLocale]);

  const monthlyData = useMemo(() => {
    const data = []; const now = new Date();
    for (let i = 3; i >= 0; i--) {
      const weekEnd = new Date(now); weekEnd.setDate(weekEnd.getDate() - (i * 7));
      const weekStart = new Date(weekEnd); weekStart.setDate(weekStart.getDate() - 6);
      let totalMinutes = 0;
      sessions.forEach(s => {
        const sDate = new Date(s.date);
        if (sDate >= weekStart && sDate <= weekEnd) totalMinutes += s.duration;
      });
      data.push({ name: `${t('week')} ${4-i}`, [t('totalMinutes')]: totalMinutes });
    }
    return data;
  }, [sessions, t]);

  const totalMinutesAllTime = sessions.reduce((acc, s) => acc + s.duration, 0);
  const totalHours = Math.floor(totalMinutesAllTime / 60);
  const remainingMinutes = totalMinutesAllTime % 60;

  const handleClearProgress = () => {
    if (window.confirm(t('confirmClear'))) {
      setSessions([]);
      localStorage.removeItem('pomo_sess');
    }
  };

  // --- LOGICA DEL CALENDARIO DE LOGROS ---
  const [goalMonth, setGoalMonth] = useState(new Date());
  
  const goalCalendarDays = useMemo(() => {
    const year = goalMonth.getFullYear();
    const month = goalMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday
    
    const days = [];
    // Espacios en blanco al inicio del mes
    for (let i = 0; i < (firstDayIndex === 0 ? 6 : firstDayIndex - 1); i++) {
        days.push(null);
    }
    // Días reales y calculo de progreso
    for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        
        const minutesThisDay = sessions.reduce((acc, s) => {
            const sDate = new Date(s.date);
            if (sDate.getFullYear() === year && sDate.getMonth() === month && sDate.getDate() === i) {
                return acc + s.duration;
            }
            return acc;
        }, 0);

        days.push({ day: i, dateStr, metGoal: minutesThisDay >= dailyGoal, totalMin: minutesThisDay });
    }
    return days;
  }, [goalMonth, sessions, dailyGoal]);

  const prevGoalMonth = () => setGoalMonth(new Date(goalMonth.getFullYear(), goalMonth.getMonth() - 1, 1));
  const nextGoalMonth = () => setGoalMonth(new Date(goalMonth.getFullYear(), goalMonth.getMonth() + 1, 1));

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-500 pb-10 max-w-4xl mx-auto w-full">
      <div className={`rounded-[2rem] p-6 shadow-soft flex flex-col md:flex-row items-center justify-between ${isDark ? 'bg-[var(--bg-panel)] border border-[var(--border-main)]' : 'bg-gradient-to-br from-[var(--accent-solid)] to-[var(--accent-light)] border-4 border-[var(--bg-panel)]'}`}>
        <div>
          <h2 className={`text-xl font-bold opacity-90 ${isDark ? 'text-[var(--text-main)]' : 'text-[var(--text-on-solid)]'}`}>{t('totalFocus')}</h2>
          <p className={`text-4xl font-extrabold mt-1 drop-shadow-sm ${isDark ? 'text-[var(--text-main)]' : 'text-[var(--text-on-solid)]'}`}>{totalHours}h {remainingMinutes}m</p>
        </div>
        <div className="flex flex-col items-end gap-3 mt-4 md:mt-0">
            <div className={`${isDark ? 'bg-[var(--bg-main)] text-[var(--text-main)] border border-[var(--border-main)]' : 'bg-[var(--bg-panel)]/20 text-[var(--text-on-solid)]'} px-4 py-2 rounded-2xl backdrop-blur-sm`}>
            <p className="text-sm font-bold flex items-center space-x-2"><CheckCircle size={16} /><span>{sessions.length} {t('pomodorosDone')}</span></p>
            </div>
            
            <button 
                onClick={handleClearProgress}
                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl transition-colors ${isDark ? 'bg-[var(--bg-main)] text-[var(--text-muted)] hover:text-red-400 border border-[var(--border-main)]' : 'bg-white/20 hover:bg-white/30 text-[var(--text-on-solid)]'}`}
                title={t('clearProgress')}
            >
                <Trash2 size={14} /> {t('clearProgress')}
            </button>
        </div>
      </div>

      {/* CONTENEDOR VERTICAL PARA GRÁFICOS ENSANCHADOS */}
      <div className="flex flex-col gap-6 w-full">
        <div className="bg-[var(--bg-panel)] p-6 rounded-[2rem] shadow-soft border border-[var(--border-main)] w-full">
          <h3 className="text-lg font-bold text-[var(--text-main)] mb-6 flex items-center"><BarChart2 className="mr-2 text-[var(--accent-solid)]" /> {t('weeklyProgress')}</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 5, right: 0, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-main)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-muted)', fontWeight: 600 }} interval={0} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-muted)', fontWeight: 600 }} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontWeight: 'bold', color: 'var(--text-main)', backgroundColor: 'var(--bg-panel)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', fontWeight: 600, paddingTop: '15px', color: 'var(--text-main)' }} />
                {categories.map((cat, index) => <Bar key={cat.id} dataKey={cat.name} stackId="a" maxBarSize={60} fill={activeTheme.cats[cat.colorIndex]} radius={index === categories.length - 1 ? [6, 6, 0, 0] : [0, 0, 0, 0]} />)}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[var(--bg-panel)] p-6 rounded-[2rem] shadow-soft border border-[var(--border-main)] w-full">
          <h3 className="text-lg font-bold text-[var(--text-main)] mb-6 flex items-center"><BarChart2 className="mr-2 text-[var(--accent-light)]" /> {t('monthlyTrend')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-main)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-muted)', fontWeight: 600 }} interval={0} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-muted)', fontWeight: 600 }} />
                <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontWeight: 'bold', color: 'var(--text-main)', backgroundColor: 'var(--bg-panel)' }} />
                <Line type="monotone" dataKey={t('totalMinutes')} stroke="var(--accent-light)" strokeWidth={4} dot={{ r: 6, fill: "var(--accent-light)", stroke: "var(--bg-panel)", strokeWidth: 2 }} activeDot={{ r: 8, fill: "var(--accent-solid)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CALENDARIO DE METAS DIARIAS */}
        <div className="bg-[var(--bg-panel)] p-6 rounded-[2rem] shadow-soft border border-[var(--border-main)] w-full">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-[var(--text-main)] flex items-center"><Trophy className="mr-2 text-[var(--accent-solid)]" /> {t('goalAchievedTitle')}</h3>
                <div className="flex items-center space-x-4">
                    <button onClick={prevGoalMonth} className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"><ChevronLeft size={20} /></button>
                    <span className="font-bold text-[var(--text-main)] min-w-[120px] text-center capitalize">{goalMonth.toLocaleDateString(currentLocale, { month: 'long', year: 'numeric' })}</span>
                    <button onClick={nextGoalMonth} className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"><ChevronRight size={20} /></button>
                </div>
            </div>
            
            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold text-[var(--text-muted)] uppercase">
                {(t('daysShort') || ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']).map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2 md:gap-3">
                {goalCalendarDays.map((d, i) => (
                    <div key={i} className={`aspect-square rounded-xl flex flex-col items-center justify-center relative overflow-hidden transition-all duration-300 ${!d ? 'bg-transparent' : (d.dateStr === todayStr ? 'bg-[var(--bg-main)] border-2 border-[var(--accent-solid)] shadow-sm z-10' : 'bg-[var(--bg-main)] border border-[var(--border-main)]')}`}>
                        {d && (
                            <>
                                <span className={`text-sm font-bold z-10 ${d.metGoal ? 'text-[var(--text-on-solid)]' : (d.dateStr === todayStr ? 'text-[var(--accent-solid)]' : 'text-[var(--text-main)]')}`}>{d.day}</span>
                                {d.metGoal && (
                                    <div className="absolute inset-0 bg-[var(--accent-solid)] animate-in fade-in zoom-in-50" title={`${t('goalMet')}: ${d.totalMin} min`}></div>
                                )}
                                {!d.metGoal && d.totalMin > 0 && (
                                     <div className="absolute bottom-0 left-0 w-full bg-[var(--accent-light)] opacity-30 transition-all duration-1000" style={{height: `${(d.totalMin / dailyGoal) * 100}%`}}></div>
                                )}
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
}

// --- VISTA 6: CALENDARIO DE EVENTOS ---
function CalendarView({ events, setEvents, activeTheme, t, lang }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month'); 
  const [selectedDate, setSelectedDate] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [modalMode, setModalMode] = useState('list'); // 'list' o 'add'
  const [newEvent, setNewEvent] = useState({ id: null, title: '', desc: '', colorIndex: 0, iconKey: 'default' });
  const [detailedEvent, setDetailedEvent] = useState(null);

  const localeMap = { es: 'es-ES', en: 'en-US', fr: 'fr-FR' };
  const currentLocale = localeMap[lang] || 'es-ES';

  const todayStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;

  const getLocalDate = (dStr) => {
      if (!dStr) return new Date();
      const [y, m, d] = dStr.split('-');
      return new Date(y, m - 1, d);
  };

  const navigatePrev = () => {
      const d = new Date(currentDate);
      if (viewMode === 'month') d.setMonth(d.getMonth() - 1);
      else d.setDate(d.getDate() - 7);
      setCurrentDate(d);
  };
  
  const navigateNext = () => {
      const d = new Date(currentDate);
      if (viewMode === 'month') d.setMonth(d.getMonth() + 1);
      else d.setDate(d.getDate() + 7);
      setCurrentDate(d);
  };

  const openModal = (dateStr) => {
      setSelectedDate(dateStr);
      setModalMode('list');
      setShowEventModal(true);
  };

  const handleEditEvent = (ev) => {
      setNewEvent({ id: ev.id, title: ev.title, desc: ev.description, colorIndex: ev.colorIndex, iconKey: ev.iconKey || 'default' });
      setModalMode('add');
  };

  const handleSaveEvent = (e) => {
      e.preventDefault();
      if (!newEvent.title.trim()) return;
      
      if (newEvent.id) {
          // Editar evento existente
          setEvents(events.map(ev => ev.id === newEvent.id ? { ...ev, title: newEvent.title, description: newEvent.desc, colorIndex: newEvent.colorIndex, iconKey: newEvent.iconKey } : ev));
      } else {
          // Crear nuevo
          const eventItem = { id: Date.now().toString(), date: selectedDate, title: newEvent.title, description: newEvent.desc, colorIndex: newEvent.colorIndex, iconKey: newEvent.iconKey || 'default' };
          setEvents([...events, eventItem]);
      }
      setModalMode('list');
  };

  const handleDeleteEvent = (id) => {
      setEvents(events.filter(ev => ev.id !== id));
  };

  const renderMonthView = () => {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const firstDayIndex = new Date(year, month, 1).getDay();
      const grid = [];

      for (let i = 0; i < (firstDayIndex === 0 ? 6 : firstDayIndex - 1); i++) {
          grid.push(<div key={`blank-${i}`} className="bg-transparent" />);
      }
      
      for (let i = 1; i <= daysInMonth; i++) {
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
          const dayEvents = events.filter(e => e.date === dateStr);
          const isToday = dateStr === todayStr;
          
          grid.push(
              <div key={dateStr} onClick={() => openModal(dateStr)} className={`bg-[var(--bg-main)] rounded-xl p-2 h-24 md:h-32 hover:border-[var(--accent-light)] transition-colors cursor-pointer flex flex-col overflow-hidden shadow-sm relative group ${isToday ? 'border-2 border-[var(--accent-solid)] bg-[var(--accent-light)]/5' : 'border border-[var(--border-main)]'}`}>
                  <span className={`text-xs font-bold mb-1 ${isToday ? 'text-[var(--accent-solid)]' : 'text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]'}`}>{i}</span>
                  <div className="flex flex-col gap-1 overflow-y-auto w-full flex-1 pr-1">
                      {dayEvents.map(ev => {
                          const IconComp = EVENT_ICONS[ev.iconKey || 'default'] || CalendarDays;
                          return (
                              <div key={ev.id} className="text-[10px] font-bold px-1.5 py-1 rounded truncate w-full flex items-center justify-between group/ev" style={{ backgroundColor: activeTheme.cats[ev.colorIndex], color: activeTheme.catsText[ev.colorIndex] }}>
                                  <span className="truncate flex items-center gap-1"><IconComp size={10} className="flex-shrink-0" /> {ev.title}</span>
                              </div>
                          );
                      })}
                  </div>
              </div>
          );
      }
      return grid;
  };

  const renderWeekView = () => {
      const dayOfWeek = currentDate.getDay(); 
      const diff = currentDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      const startOfWeek = new Date(new Date(currentDate).setDate(diff));
      
      const weekDays = [];
      for (let i = 0; i < 7; i++) {
          const d = new Date(startOfWeek);
          d.setDate(startOfWeek.getDate() + i);
          
          const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          const dayEvents = events.filter(e => e.date === dateStr);
          const dayName = d.toLocaleDateString(currentLocale, { weekday: 'short' });
          const isToday = dateStr === todayStr;
          
          weekDays.push(
              <div key={dateStr} className={`flex flex-col h-[60vh] bg-[var(--bg-main)] rounded-2xl overflow-hidden shadow-sm transition-colors ${isToday ? 'border-2 border-[var(--accent-solid)]' : 'border border-[var(--border-main)]'}`}>
                  <div className={`p-3 text-center border-b cursor-pointer transition-colors ${isToday ? 'bg-[var(--accent-light)]/20 border-[var(--accent-solid)] hover:bg-[var(--accent-light)]/30' : 'bg-[var(--bg-panel)] border-[var(--border-main)] hover:bg-[var(--bg-glass)]'}`} onClick={() => openModal(dateStr)}>
                      <span className={`block text-xs font-bold uppercase ${isToday ? 'text-[var(--accent-solid)]' : 'text-[var(--text-muted)]'}`}>{dayName}</span>
                      <span className={`block text-lg font-bold ${isToday ? 'text-[var(--accent-solid)]' : 'text-[var(--text-main)]'}`}>{d.getDate()}</span>
                      <button className="mt-2 p-1 bg-[var(--bg-main)] text-[var(--accent-primary)] rounded-full mx-auto shadow-sm"><Plus size={14}/></button>
                  </div>
                  <div className="flex-1 p-2 overflow-y-auto flex flex-col gap-2">
                      {dayEvents.map(ev => {
                          const IconComp = EVENT_ICONS[ev.iconKey || 'default'] || CalendarDays;
                          return (
                              <div key={ev.id} onClick={(e) => { e.stopPropagation(); setDetailedEvent(ev); }} className="p-2 rounded-xl shadow-sm flex flex-col relative group cursor-pointer hover:brightness-95 transition-all" style={{ backgroundColor: activeTheme.cats[ev.colorIndex], color: activeTheme.catsText[ev.colorIndex] }}>
                                  <span className="text-xs font-bold leading-tight flex items-center gap-1"><IconComp size={12} className="flex-shrink-0"/> {ev.title}</span>
                                  {ev.description && <span className="text-[10px] opacity-80 mt-1 leading-tight line-clamp-3 pl-4">{ev.description}</span>}
                              </div>
                          );
                      })}
                      {dayEvents.length === 0 && <span className="text-[10px] font-semibold text-[var(--text-soft)] text-center mt-4 italic">{t('noEvents')}</span>}
                  </div>
              </div>
          );
      }
      return weekDays;
  };

  return (
      <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-10 max-w-5xl mx-auto w-full">
          <div className="bg-[var(--bg-panel)] rounded-[2rem] p-4 md:p-6 shadow-soft border border-[var(--border-main)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                  <button onClick={navigatePrev} className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-main)] rounded-full transition-colors"><ChevronLeft size={24} /></button>
                  <h2 className="text-xl md:text-2xl font-bold text-[var(--text-main)] min-w-[160px] text-center capitalize">
                      {viewMode === 'month' ? currentDate.toLocaleDateString(currentLocale, { month: 'long', year: 'numeric' }) : `${t('week')} ${currentDate.toLocaleDateString(currentLocale, { day: 'numeric', month: 'short' })}`}
                  </h2>
                  <button onClick={navigateNext} className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-main)] rounded-full transition-colors"><ChevronRight size={24} /></button>
              </div>
              <div className="flex bg-[var(--bg-main)] p-1.5 rounded-2xl border border-[var(--border-main)]">
                  <button onClick={() => setViewMode('month')} className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${viewMode === 'month' ? 'bg-[var(--bg-panel)] shadow-sm text-[var(--accent-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'}`}>{t('monthView')}</button>
                  <button onClick={() => setViewMode('week')} className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${viewMode === 'week' ? 'bg-[var(--bg-panel)] shadow-sm text-[var(--accent-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'}`}>{t('weekView')}</button>
              </div>
          </div>

          <div className="bg-[var(--bg-panel)] rounded-[2rem] p-4 md:p-6 shadow-soft border border-[var(--border-main)] overflow-x-auto">
              {viewMode === 'month' ? (
                  <div className="min-w-[600px]">
                      <div className="grid grid-cols-7 gap-2 mb-3 text-center text-sm font-bold text-[var(--text-muted)] uppercase">
                          {(t('daysShort') || ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']).map(d => <div key={d}>{d}</div>)}
                      </div>
                      <div className="grid grid-cols-7 gap-2">
                          {renderMonthView()}
                      </div>
                  </div>
              ) : (
                  <div className="grid grid-cols-7 gap-2 min-w-[800px]">
                      {renderWeekView()}
                  </div>
              )}
          </div>

          {detailedEvent && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[70] p-4 transition-all" onClick={() => setDetailedEvent(null)}>
                  <div className="bg-[var(--bg-main)] rounded-[2rem] p-6 w-full max-w-sm shadow-xl border-4 border-[var(--bg-panel)] flex flex-col" onClick={e => e.stopPropagation()}>
                      <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-3">
                              <div className="p-3 rounded-2xl shadow-sm" style={{ backgroundColor: activeTheme.cats[detailedEvent.colorIndex], color: activeTheme.catsText[detailedEvent.colorIndex] }}>
                                  {React.createElement(EVENT_ICONS[detailedEvent.iconKey || 'default'] || CalendarDays, { size: 24 })}
                              </div>
                              <h2 className="text-xl font-bold text-[var(--text-main)] break-words leading-tight pr-4">{detailedEvent.title}</h2>
                          </div>
                          <button type="button" onClick={() => setDetailedEvent(null)} className="p-2 bg-[var(--bg-panel)] rounded-full text-[var(--text-soft)] hover:text-red-400 shadow-sm transition-colors flex-shrink-0"><X size={18} /></button>
                      </div>
                      <div className="text-xs font-bold text-[var(--text-muted)] mb-4 bg-[var(--bg-panel)] p-2.5 rounded-xl border border-[var(--border-main)] text-center capitalize">
                          {getLocalDate(detailedEvent.date).toLocaleDateString(currentLocale, { weekday: 'long', day: 'numeric', month: 'long' })}
                      </div>
                      {detailedEvent.description ? (
                          <div className="bg-[var(--bg-panel)] rounded-xl p-4 border border-[var(--border-main)] text-sm text-[var(--text-main)] whitespace-pre-wrap max-h-48 overflow-y-auto">
                              {detailedEvent.description}
                          </div>
                      ) : (
                          <p className="text-sm italic text-[var(--text-soft)] text-center my-4">Sin descripción</p>
                      )}
                      <div className="flex gap-2 mt-6">
                          <button onClick={() => { handleEditEvent(detailedEvent); setDetailedEvent(null); setShowEventModal(true); }} className="flex-1 py-3 bg-[var(--bg-panel)] border border-[var(--border-main)] text-[var(--text-muted)] hover:text-[var(--accent-primary)] rounded-xl text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2"><Edit2 size={16}/> {t('editEvent')}</button>
                          <button onClick={() => { handleDeleteEvent(detailedEvent.id); setDetailedEvent(null); }} className="flex-1 py-3 bg-[var(--bg-panel)] border border-[var(--border-main)] text-[var(--text-muted)] hover:text-red-400 rounded-xl text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2"><Trash2 size={16}/> {t('delete')}</button>
                      </div>
                  </div>
              </div>
          )}

          {showEventModal && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4 transition-all">
                  {modalMode === 'list' ? (
                      <div className="bg-[var(--bg-main)] rounded-[2rem] p-6 w-full max-w-sm shadow-xl border-4 border-[var(--bg-panel)] flex flex-col max-h-[80vh]">
                          <div className="flex justify-between items-center mb-4 border-b border-[var(--border-main)] pb-4">
                              <h2 className="text-lg font-bold text-[var(--text-main)] capitalize">
                                  {selectedDate ? getLocalDate(selectedDate).toLocaleDateString(currentLocale, { weekday: 'long', day: 'numeric', month: 'long' }) : ''}
                              </h2>
                              <button type="button" onClick={() => setShowEventModal(false)} className="p-2 bg-[var(--bg-panel)] rounded-full text-[var(--text-soft)] hover:text-red-400 shadow-sm transition-colors"><X size={18} /></button>
                          </div>
                          
                          <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
                              {events.filter(ev => ev.date === selectedDate).length > 0 ? (
                                  events.filter(ev => ev.date === selectedDate).map(ev => {
                                      const IconComp = EVENT_ICONS[ev.iconKey || 'default'] || CalendarDays;
                                      return (
                                          <div key={ev.id} className="p-3 rounded-xl shadow-sm flex flex-col relative group" style={{ backgroundColor: activeTheme.cats[ev.colorIndex], color: activeTheme.catsText[ev.colorIndex] }}>
                                              <div className="flex justify-between items-start">
                                                  <div className="flex items-center gap-2 pr-12 overflow-hidden">
                                                      <IconComp size={16} className="flex-shrink-0" />
                                                      <span className="text-sm font-bold leading-tight truncate">{ev.title}</span>
                                                  </div>
                                                  <div className="flex gap-1 absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                      <button onClick={() => handleEditEvent(ev)} className="p-1.5 bg-black/20 rounded-lg hover:bg-black/30 transition-colors"><Edit2 size={12} /></button>
                                                      <button onClick={() => handleDeleteEvent(ev.id)} className="p-1.5 bg-black/20 rounded-lg hover:bg-black/30 transition-colors"><Trash2 size={12} /></button>
                                                  </div>
                                              </div>
                                              {ev.description && <span className="text-xs opacity-90 mt-1.5 leading-relaxed pl-6">{ev.description}</span>}
                                          </div>
                                      );
                                  })
                              ) : (
                                  <div className="text-center py-8">
                                      <CalendarDays size={32} className="mx-auto text-[var(--text-soft)] opacity-30 mb-2" />
                                      <p className="text-sm font-semibold text-[var(--text-muted)] italic">{t('noEvents')}</p>
                                  </div>
                              )}
                          </div>

                          <button onClick={() => { setNewEvent({ id: null, title: '', desc: '', colorIndex: 0, iconKey: 'default' }); setModalMode('add'); }} className="w-full py-3 border-2 border-dashed border-[var(--border-main)] text-[var(--text-muted)] hover:text-[var(--accent-primary)] hover:border-[var(--accent-light)] bg-[var(--bg-panel)] rounded-xl text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2">
                              <Plus size={18}/> {t('addEvent')}
                          </button>
                      </div>
                  ) : (
                      <form onSubmit={handleSaveEvent} className="bg-[var(--bg-main)] rounded-[2rem] p-6 w-full max-w-sm shadow-xl border-4 border-[var(--bg-panel)] flex flex-col">
                          <div className="flex justify-between items-center mb-6">
                              <button type="button" onClick={() => setModalMode('list')} className="p-2 bg-[var(--bg-panel)] rounded-full text-[var(--text-muted)] hover:text-[var(--accent-primary)] shadow-sm transition-colors"><ChevronLeft size={18} /></button>
                              <h2 className="text-xl font-bold text-[var(--accent-primary)]">{newEvent.id ? t('editEvent') : t('addEvent')}</h2>
                              <button type="button" onClick={() => setShowEventModal(false)} className="p-2 bg-[var(--bg-panel)] rounded-full text-[var(--text-soft)] hover:text-red-400 shadow-sm transition-colors"><X size={18} /></button>
                          </div>
                          
                          <div className="text-xs font-bold text-[var(--text-muted)] mb-4 bg-[var(--bg-panel)] p-2.5 rounded-xl border border-[var(--border-main)] text-center capitalize">
                              {selectedDate ? getLocalDate(selectedDate).toLocaleDateString(currentLocale, { weekday: 'long', day: 'numeric', month: 'long' }) : ''}
                          </div>

                          <div className="space-y-3">
                              <input type="text" value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} placeholder={t('eventTitle')} className="w-full bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-xl p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-[var(--accent-solid)] text-[var(--text-main)]" autoFocus />
                              <textarea value={newEvent.desc} onChange={e => setNewEvent({...newEvent, desc: e.target.value})} placeholder={t('eventDesc')} className="w-full bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-[var(--accent-solid)] resize-none h-20 text-[var(--text-main)]" />
                              
                              <div className="flex justify-center space-x-2 pt-1">
                                  {Object.keys(EVENT_ICONS).map(key => {
                                      const IconComp = EVENT_ICONS[key];
                                      return (
                                          <button type="button" key={key} onClick={() => setNewEvent({...newEvent, iconKey: key})} className={`p-2 rounded-xl transition-all ${newEvent.iconKey === key ? 'bg-[var(--accent-light)] text-[var(--text-on-light)] shadow-sm' : 'text-[var(--text-muted)] hover:bg-[var(--bg-panel)] hover:text-[var(--text-main)]'}`}>
                                              <IconComp size={16} />
                                          </button>
                                      );
                                  })}
                              </div>

                              <div className="flex justify-center space-x-3 pt-2 pb-4">
                                  {activeTheme.cats.map((color, idx) => (
                                      <button type="button" key={idx} onClick={() => setNewEvent({...newEvent, colorIndex: idx})} className={`w-8 h-8 rounded-full transition-transform ${newEvent.colorIndex === idx ? 'scale-125 ring-2 ring-[var(--text-muted)] ring-offset-2 ring-offset-[var(--bg-main)]' : 'hover:scale-110'}`} style={{ backgroundColor: color }} />
                                  ))}
                              </div>
                          </div>
                          <button type="submit" className="w-full py-3 bg-[var(--accent-solid)] text-[var(--text-on-solid)] rounded-xl text-sm font-bold shadow-soft hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                              {newEvent.id ? <Check size={18} /> : <Plus size={18}/>} {t('save')}
                          </button>
                      </form>
                  )}
              </div>
          )}
      </div>
  );
}