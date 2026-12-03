const curriculumSource =
  "https://plateforme.education.mg/bibliotheque-numerique/theme/biblio/pix/pdf/PE%20T12.pdf";

const tracks = ["L", "S", "OSE"];
const publishedWeeklyHoursByTrack = { L: 39, S: 39, OSE: 39 };

const subjectData = [
  {
    id: "malagasy",
    name: "Malagasy",
    weeklyHoursByTrack: { L: 6, S: 3, OSE: 3 },
    unscheduledReason: "Le PE T12 indique le volume hebdomadaire, sans durée par leçon."
  },
  {
    id: "francais",
    name: "Français",
    weeklyHoursByTrack: { L: 6, S: 3, OSE: 3 },
    lessons: Array.from({ length: 5 }, (_, index) => ({
      title: `Thème ${index + 1}`,
      hoursByTrack: { L: 33, S: 19, OSE: 19 }
    }))
  },
  {
    id: "anglais",
    name: "Anglais",
    weeklyHoursByTrack: { L: 6, S: 3, OSE: 3 },
    unscheduledReason: "Le PE T12 indique le volume hebdomadaire, sans durée par leçon."
  },
  {
    id: "langue-etrangere",
    name: "Allemand, espagnol ou russe",
    weeklyHoursByTrack: { L: 2, S: 2, OSE: 2 },
    unscheduledReason:
      "Le PE T12 indique le volume hebdomadaire, sans durée par leçon pour les programmes de langue consultés."
  },
  {
    id: "mathematiques",
    name: "Mathématiques",
    weeklyHoursByTrack: { L: 2, S: 6, OSE: 6 },
    lessons: [
      { title: "Analyse", hoursByTrack: { L: 10, S: 60, OSE: 80 } },
      { title: "Algèbre", hoursByTrack: { L: 12, S: 45, OSE: 62 } },
      { title: "Géométrie", hoursByTrack: { S: 45 } },
      {
        title: "Traitement des données et probabilités",
        hoursByTrack: { L: 22, S: 45, OSE: 30 }
      },
      { title: "Mathématiques financières", hoursByTrack: { OSE: 20 } }
    ]
  },
  {
    id: "sciences-physiques",
    name: "Sciences physiques",
    weeklyHoursByTrack: { L: 2, S: 6, OSE: 3 },
    lessons: [
      { title: "Lumière et son", hoursByTrack: { L: 32, S: 22, OSE: 31 } },
      { title: "Matière", hoursByTrack: { L: 34, S: 52, OSE: 31 } },
      { title: "Électricité et magnétisme", hoursByTrack: { S: 50 } },
      { title: "Mouvement", hoursByTrack: { S: 20 } },
      { title: "Forces et interactions", hoursByTrack: { S: 32 } },
      { title: "Énergie", hoursByTrack: { S: 22, OSE: 37 } }
    ]
  },
  {
    id: "svt",
    name: "Sciences de la vie et de la Terre",
    weeklyHoursByTrack: { L: 2, S: 6, OSE: 3 },
    lessons: [
      { title: "Biologie moléculaire", hoursByTrack: { L: 23, S: 30 } },
      { title: "Reproduction humaine", hoursByTrack: { L: 31, S: 32, OSE: 31 } },
      { title: "Géologie", hoursByTrack: { L: 10, S: 25 } },
      { title: "Génétique", hoursByTrack: { S: 25 } },
      { title: "Physiologie humaine", hoursByTrack: { S: 25 } },
      { title: "Immunologie", hoursByTrack: { S: 25 } },
      { title: "Biotechnologies", hoursByTrack: { OSE: 25 } },
      { title: "Hydrogéologie", hoursByTrack: { OSE: 25 } }
    ]
  },
  {
    id: "histoire",
    name: "Histoire",
    weeklyHoursByTrack: { L: 2, S: 1.5, OSE: 3 },
    lessons: [
      { title: "Thème 1", hoursByTrack: { L: 6, S: 6, OSE: 6 } },
      { title: "Thème 2", hoursByTrack: { L: 16, S: 8, OSE: 16 } },
      { title: "Thème 3", hoursByTrack: { L: 16, S: 17, OSE: 16 } },
      { title: "Thème 4", hoursByTrack: { L: 12, OSE: 12 } }
    ]
  },
  {
    id: "geographie",
    name: "Géographie",
    weeklyHoursByTrack: { L: 2, S: 1.5, OSE: 3 },
    lessons: [
      { title: "Thème 1", hoursByTrack: { L: 12, S: 12, OSE: 12 } },
      { title: "Thème 2", hoursByTrack: { L: 25, S: 25, OSE: 25 } },
      { title: "Thème 3", hoursByTrack: { L: 20, OSE: 20 } }
    ]
  },
  {
    id: "ses",
    name: "Sciences économiques et sociales",
    weeklyHoursByTrack: { L: 2, S: 2, OSE: 6 },
    lessons: [
      { title: "Séquence 1", hoursByTrack: { L: 20, S: 24, OSE: 30 } },
      { title: "Séquence 2", hoursByTrack: { L: 16, S: 12, OSE: 30 } },
      { title: "Séquence 3", hoursByTrack: { L: 10, S: 8, OSE: 30 } },
      { title: "Séquence 4", hoursByTrack: { L: 10, S: 6, OSE: 20 } },
      { title: "Séquence 5", hoursByTrack: { L: 8, S: 8, OSE: 30 } },
      { title: "Séquence 6", hoursByTrack: { L: 6, S: 8, OSE: 25 } }
    ]
  },
  {
    id: "eps",
    name: "Éducation physique et sportive",
    weeklyHoursByTrack: { L: 2, S: 2, OSE: 2 },
    lessons: [
      { title: "Habiletés techniques", hoursByTrack: { L: 22, S: 22, OSE: 22 } },
      { title: "Habiletés tactiques", hoursByTrack: { L: 10, S: 10, OSE: 10 } },
      { title: "Condition physique", hoursByTrack: { L: 12, S: 12, OSE: 12 } },
      { title: "Secourisme", hoursByTrack: { L: 6, S: 6, OSE: 6 } },
      { title: "Relation à l’environnement", hoursByTrack: { L: 6, S: 6, OSE: 6 } }
    ]
  },
  {
    id: "philosophie",
    name: "Philosophie",
    weeklyHoursByTrack: { L: 5, S: 3, OSE: 3 },
    lessons: [
      { title: "Thème 1", hoursByTrack: { L: 20, S: 12, OSE: 12 } },
      { title: "Thème 2", hoursByTrack: { L: 30, S: 18, OSE: 18 } },
      { title: "Thème 3", hoursByTrack: { L: 30 } },
      { title: "Thème 4", hoursByTrack: { L: 75, S: 45, OSE: 45 } },
      { title: "Thème 5", hoursByTrack: { L: 45, S: 27, OSE: 27 } }
    ]
  }
];

function splitIntoSessions(totalMinutes) {
  return {
    twoHourSessions: Math.floor(totalMinutes / 120),
    remainderMinutes: totalMinutes % 120
  };
}

function buildLesson(lesson) {
  const hoursByTrack = Object.fromEntries(
    tracks.map((track) => [track, lesson.hoursByTrack[track] ?? null])
  );
  const unifiedMinutes = Math.round(
    tracks.reduce((total, track) => total + (hoursByTrack[track] ?? 0) * 60, 0) /
      tracks.length
  );

  return {
    title: lesson.title,
    hoursByTrack,
    unifiedMinutes,
    unifiedSessions: splitIntoSessions(unifiedMinutes)
  };
}

const subjects = subjectData.map((subject, index) => {
  const weeklyHoursByTrack = Object.fromEntries(
    tracks.map((track) => [track, subject.weeklyHoursByTrack[track]])
  );
  const unifiedWeeklyMinutes = Math.round(
    tracks.reduce((total, track) => total + weeklyHoursByTrack[track] * 60, 0) /
      tracks.length
  );
  const lessons = (subject.lessons || []).map(buildLesson);

  return {
    id: `matiere-${index + 1}`,
    curriculumId: subject.id,
    name: subject.name,
    courseId: `cours-${index + 1}`,
    weeklyHoursByTrack,
    unifiedWeeklyMinutes,
    weeklySessions: splitIntoSessions(unifiedWeeklyMinutes),
    lessons,
    unscheduledReason: subject.unscheduledReason || null
  };
});

const courses = subjects.map((subject) => ({
  id: subject.courseId,
  subjectId: subject.id,
  title: "Programme et séances",
  label: `${formatHours(subject.unifiedWeeklyMinutes)} h/semaine · séances de 2 h`,
  weeklyHoursByTrack: subject.weeklyHoursByTrack,
  unifiedWeeklyMinutes: subject.unifiedWeeklyMinutes,
  weeklySessions: subject.weeklySessions,
  lessons: subject.lessons,
  unscheduledReason: subject.unscheduledReason
}));

function formatHours(minutes) {
  return Number((minutes / 60).toFixed(2)).toString().replace(".", ",");
}

const chapterWeeklyHoursByTrack = Object.fromEntries(
  tracks.map((track) => [
    track,
    subjects.reduce((total, subject) => total + subject.weeklyHoursByTrack[track], 0)
  ])
);

const curriculum = {
  source: curriculumSource,
  tracks,
  publishedWeeklyHoursByTrack,
  chapterWeeklyHoursByTrack,
  unifiedWeeklyMinutes: Math.round(
    tracks.reduce(
      (total, track) => total + chapterWeeklyHoursByTrack[track] * 60,
      0
    ) / tracks.length
  ),
  policy:
    "Une classe Terminale unique : moyenne arithmétique égale des allocations hebdomadaires L, S et OSE par matière. Les durées de leçons sont elles aussi moyennées entre les trois références; une matière absente d’une référence compte 0 h pour cette leçon. Chaque durée est ensuite découpée en séances de 2 h et un reliquat exact.",
  discrepancy:
    "Le tableau récapitulatif du PE T12 annonce 39 h/semaine pour chaque série; les allocations hebdomadaires détaillées par chapitre totalisent 39 h en L, 39 h en S et 40 h en OSE. Les valeurs par chapitre sont conservées sans correction et cette divergence reste signalée."
};

module.exports = { courses, curriculum, subjects };
