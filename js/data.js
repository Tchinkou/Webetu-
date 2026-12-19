/* =========================================================================
 * Webetu — Demo data
 * -------------------------------------------------------------------------
 * This mirrors the data shown in the reference app for the demo student.
 * There is NO connection to the real PROGRES backend. To plug the real API
 * later, replace the objects below with values fetched from the official
 * endpoints (keep the same shape and the UI will keep working).
 * ======================================================================= */
window.DB = {
  university: {
    name_fr: "université de béjaia",
    name_ar: "جامعة بجاية",
    regNumber: "UN060120262222330148002",
  },

  student: {
    firstName_fr: "Chakib",
    lastName_fr: "Bouaichi",
    name_ar: "بوعيشى شكيب",
    birthPlace_ar: "سيدي عيش",
    birthPlace_fr: "Sidi Aïch",
    birthDate: "2004-11-13",
    photo: "icons/avatar.png",
  },

  // Home menu tiles. key -> screen id, icon name, i18n label key
  menu: [
    { key: "discharge",    icon: "file",        label: "discharge" },
    { key: "timetable",    icon: "calendar",    label: "timetable" },
    { key: "group",        icon: "users",       label: "group" },
    { key: "examsSchedule",icon: "calClock",    label: "examsSchedule" },
    { key: "examGrades",   icon: "award",       label: "examGrades" },
    { key: "assessment",   icon: "edit",        label: "assessment" },
    { key: "percentage",   icon: "pie",         label: "percentage" },
    { key: "transcripts",  icon: "folder",      label: "transcripts" },
    { key: "debts",        icon: "wallet",      label: "debts" },
    { key: "vacation",     icon: "badge",       label: "vacation" },
    { key: "enrollments",  icon: "list",        label: "enrollments" },
    { key: "absences",     icon: "ban",         label: "absences" },
    { key: "onou",         icon: "grid",        label: "onou" },
    { key: "other",        icon: "dots",        label: "other" },
  ],

  // ---- Discharge / Administrative status ----
  discharge: {
    percent: 0,
    cleared: 0,
    pending: 5,
    year: "2024/2025",
    level_fr: "Licence 3ème Année",
    level_ar: "ليسانس سنة ثالثة",
    levels: [
      { key: "department",  icon: "office",    color: "#16a34a", status: "pending" },
      { key: "facultyLib",  icon: "library",   color: "#3b82f6", status: "pending" },
      { key: "centralLib",  icon: "library",   color: "#8b5cf6", status: "pending" },
      { key: "residence",   icon: "home",      color: "#f59e0b", status: "pending" },
      { key: "scholarship", icon: "coins",     color: "#ef4444", status: "pending" },
    ],
  },

  // ---- Group & Section ----
  group: { period: "Semestre 3", section: "M2-EN", group: "M2-EN1" },

  // ---- Timetable : by semester -> by day -> sessions ----
  timetable: {
    "Semestre 3": {
      days: ["sat","sun","mon","tue","wed","thu"],
      sessions: {
        sun: [
          { type: "CM", mod: "Mécanique de propulsion", start: "08:00", end: "09:30", room: "Salle 102 B07 Targa" },
          { type: "CM", mod: "Mécanique de propulsion", start: "09:40", end: "11:10", room: "Salle 102 B07 Targa" },
          { type: "CM", mod: "Moteurs à combustion interne approfondi", start: "13:00", end: "14:30", room: "Salle 102 B07 Targa" },
        ],
        mon: [
          { type: "CM", mod: "Cryogénie", start: "08:00", end: "09:30", room: "Salle 04 B07 Targa" },
          { type: "CM", mod: "Cryogénie", start: "09:40", end: "11:10", room: "Salle 04 B07 Targa" },
          { type: "CM", mod: "Moteurs à combustion interne approfondi", start: "13:00", end: "14:30", room: "Salle 04 B07 Targa" },
        ],
        wed: [
          { type: "CM",  mod: "Reserve Engineering", start: "08:00", end: "09:30", room: "Amphi 12 Targa" },
          { type: "ATL", mod: "Reserve Engineering", start: "09:40", end: "11:10", room: "Amphi 12 Targa" },
        ],
      },
    },
    "Semestre 4": { days: ["sat","sun","mon","tue","wed","thu"], sessions: {} },
  },

  examsSchedule: { available: false },

  // ---- Exam grades (Module / Coef / Grade) ----
  examGrades: {
    "Semestre 3": {
      regular: [
        { mod: "Cryogénie", coef: 2, grade: null },
        { mod: "Moteurs à combustion interne approfondi", coef: 2, grade: null },
        { mod: "Echangeurs de chaleur", coef: 2, grade: null },
        { mod: "Mécanique de propulsion", coef: 3, grade: null },
        { mod: "CFD et logiciels", coef: 2, grade: null },
        { mod: "Optimisation", coef: 2, grade: null },
        { mod: "TP Echangeurs de chaleur", coef: 1, grade: null },
        { mod: "Recherche documentaire et conception de mémoire", coef: 1, grade: null },
        { mod: "Reserve Engineering", coef: 2, grade: null },
      ],
      resite: [],
    },
    "Semestre 4": { regular: [], resite: [] },
  },

  // ---- Continuous assessment ----
  assessment: {
    "Semestre 3": [
      { mod: "Moteurs à combustion interne approfondi", type: "TD", grade: null },
      { mod: "Echangeurs de chaleur", type: "TD", grade: null },
      { mod: "Mécanique de propulsion", type: "TD", grade: null },
      { mod: "Optimisation", type: "TP", grade: null },
      { mod: "TP Echangeurs de chaleur", type: "TR", grade: null },
      { mod: "Reserve Engineering", type: "ATL", grade: null },
      { mod: "CFD et logiciels", type: "TP", grade: 15.5 },
      { mod: "Cryogénie", type: "TD", grade: 10.0 },
    ],
    "Semestre 4": [],
  },

  // ---- Percentage (Exam weight / CA weight) ----
  percentage: {
    "Semestre 3": [
      { mod: "Echangeurs de chaleur", exam: 0.60, ca: 0.40 },
      { mod: "Mécanique de propulsion", exam: 0.60, ca: 0.40 },
      { mod: "Moteurs à combustion interne approfondi", exam: 0.60, ca: 0.40 },
      { mod: "Optimisation", exam: 0.60, ca: 0.40 },
      { mod: "Recherche documentaire et conception de mémoire", exam: 1.00, ca: 0.00 },
      { mod: "Reserve Engineering", exam: 0.60, ca: 0.40 },
      { mod: "TP Echangeurs de chaleur", exam: 1.00, ca: 0.00 },
      { mod: "Cryogénie", exam: 0.60, ca: 0.40 },
      { mod: "CFD et logiciels", exam: 0.60, ca: 0.40 },
    ],
  },

  // ---- Academic transcripts (per academic year) ----
  transcripts: {
    years: ["2026/2027", "2025/2026", "2024/2025"],
    data: {
      "2025/2026": {
        decision_fr: "Admis(e) (session rattrapage)",
        decision_ar: "ناجح (دورة استدراكية)",
        average: "10", credits: 60,
        level_fr: "Master 1", level_ar: "ماستر سنة أولى",
        semesters: [
          {
            name_fr: "Average Semestre 1", name_ar: "معدل سداسي 1", average: "10.05", credit: 30,
            modules: [
              { code: "A00D00001M_S1", avg: 1.5,  credit: "0/1",  coef: "—", fail: true },
              { code: "Systèmes hydrauliques et pneumatiques", avg: 1.5, credit: 1, coef: 1, fail: true },
              { code: "A00F00002M_S1", avg: 7.24, credit: "4/10", coef: 1, fail: true },
              { code: "Transfert de chaleur et de masse approfondi", avg: 4.2, credit: 1, coef: 1, fail: true },
              { code: "Méthodes numériques approfondies", avg: 11.8, credit: 4, coef: 2 },
              { code: "A00F00001M_S1", avg: 12, credit: "8/8", coef: "—" },
              { code: "Machines thermiques", avg: 13.4, credit: 4, coef: 2 },
              { code: "Mécanique des fluides approfondie", avg: 10.6, credit: 4, coef: 2 },
            ],
          },
        ],
      },
      "2024/2025": {
        decision_fr: "Admis(e) (session rattrapage)",
        decision_ar: "ناجح (دورة استدراكية)",
        average: "10.01", credits: 60,
        level_fr: "Licence 3ème Année", level_ar: "ليسانس سنة ثالثة",
        semesters: [
          {
            name_fr: "Average Semestre 5", name_ar: "معدل سداسي الخامس", average: "9.23", credit: 11,
            modules: [
              { code: "A00D000015S", avg: 7.5,  credit: "1/2",  coef: "—", fail: true },
              { code: "Notions de Systèmes Asservis", avg: 10, credit: 1, coef: 1 },
              { code: "Notion d'éléments de machines", avg: 5, credit: 0, coef: 1, fail: true },
              { code: "A00F000015S", avg: 8.6, credit: "0/10", coef: "—", fail: true },
              { code: "Transfert de chaleur 1", avg: 9.5, credit: 0, coef: 2, fail: true },
              { code: "Mécanique des Fluides 2", avg: 8, credit: 0, coef: 3, fail: true },
              { code: "A00F000025S", avg: 8.73, credit: "0/9", coef: "—", fail: true },
              { code: "Turbomachines 1", avg: 9.05, credit: 0, coef: 2, fail: true },
              { code: "Conversion d'énergie", avg: 8.4, credit: 0, coef: 2, fail: true },
            ],
          },
        ],
      },
    },
  },

  debts: { available: false },
  vacation: { items: [] },

  // ---- Enrollments ----
  enrollments: {
    current: {
      year: "2026/2027", badge: "M2",
      level_fr: "Master 2", level_ar: "ماستر 2",
      type_fr: "master", type_ar: "ماستر",
      university_fr: "université de béjaia",
      filieres: ["Sciences et Technologies", "Génie mécanique", "Énergétique"],
    },
    previous: [
      { badge: "M1", level_fr: "Master 1", type: "master", year: "2025/2026", color: "#3b82f6" },
      { badge: "L3", level_fr: "Licence 3ème Année", type: "licence", year: "2024/2025", color: "#8b5cf6" },
      { badge: "L2", level_fr: "Licence 2ème année", type: "licence", year: "2023/2024", color: "#f59e0b" },
      { badge: "L1", level_fr: "Licence 1ère année", type: "licence", year: "2022/2023", color: "#ec4899" },
    ],
  },

  // ---- ONOU Services (Restauration + Transport) ----
  onou: {
    restaurant: { available: true, restaurants: ["اختر مطعم"], meals: ["breakfast","lunch","dinner"] },
    transport: { available: false },
  },

  twoFA: {
    enabled: false,
    secret: "XEGK S5YU GLP7 E6SL HOH7 NMGX DBDR Z66I",
    qr: "icons/qr.png",
  },
};
