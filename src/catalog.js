const { courses, curriculum, subjects } = require("./curriculum");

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
  curriculum,
  documents,
  subjects
};
