const curriculumSource =
  "https://plateforme.education.mg/bibliotheque-numerique/theme/biblio/pix/pdf/COEFFICIENT%20ET%20VOLUME%20HORAIRE%20NIVEAU%20LYCEE.pdf";

const disciplineNames = [
  "Malagasy",
  "Français",
  "Anglais",
  "Allemand, Espagnol ou Russe",
  "Mathématiques",
  "Sciences physiques",
  "Sciences de la vie et de la Terre",
  "Histoire-Géographie",
  "Éducation à la citoyenneté",
  "Sciences économiques et sociales",
  "Éducation physique et sportive",
  "Philosophie",
  "TICE"
];

const subjects = disciplineNames.map((name, index) => ({
  id: `matiere-${index + 1}`,
  name,
  courseId: `cours-${index + 1}`
}));

const courses = subjects.map((subject) => ({
  id: subject.courseId,
  subjectId: subject.id,
  title: "Séance de démonstration",
  label: "Contenu synthétique · à valider",
  summary:
    "Cette séance montre le parcours de cours. Son contenu ne constitue pas un programme officiel et devra être remplacé par une ressource pédagogique validée."
}));

const documents = [
  {
    id: "fiche-demonstration",
    title: "Fiche de révision — démonstration",
    description:
      "Document de démonstration uniquement. Aucun document officiel n'est distribué.",
    priceAr: 1000,
    priceLabel: "1 000 Ar · tarif de test",
    demoOnly: true
  }
];

module.exports = {
  courses,
  curriculumSource,
  documents,
  subjects
};
