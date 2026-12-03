const subjectsList = document.querySelector("#subjects-list");
const coursePanel = document.querySelector("#course-panel");
const documentsList = document.querySelector("#documents-list");
const purchaseForm = document.querySelector("#purchase-form");
const purchaseMessage = document.querySelector("#purchase-message");
const mockActions = document.querySelector("#mock-actions");
const appError = document.querySelector("#app-error");

let appData;
let selectedDocument;
let currentOrder;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function showAppError(message) {
  appError.textContent = message;
  appError.hidden = false;
}

function clearAppError() {
  appError.hidden = true;
  appError.textContent = "";
}

function formatPrice(amount) {
  return `${new Intl.NumberFormat("fr-MG").format(amount)} Ar`;
}

function renderSubjects() {
  subjectsList.replaceChildren();
  for (const subject of appData.subjects) {
    const course = appData.courses.find((item) => item.id === subject.courseId);
    const button = createElement("button", "subject-row");
    button.type = "button";
    button.setAttribute("aria-label", `${subject.name} — ouvrir le programme`);

    const name = createElement("span", "subject-name", subject.name);
    const description = createElement("span", "subject-description", course.label);
    const arrow = createElement("span", "subject-arrow", "↗");
    arrow.setAttribute("aria-hidden", "true");
    button.append(name, description, arrow);
    button.addEventListener("click", () => renderCourse(subject, course));
    subjectsList.append(button);
  }
}

function renderCourse(subject, course) {
  coursePanel.replaceChildren();
  coursePanel.hidden = false;

  const header = createElement("div", "course-panel-header");
  const titleGroup = createElement("div");
  titleGroup.append(
    createElement("p", "section-kicker", subject.name),
    createElement("h3", "course-title", course.title)
  );
  const closeButton = createElement("button", "text-button", "Fermer");
  closeButton.type = "button";
  closeButton.addEventListener("click", () => {
    coursePanel.hidden = true;
  });
  header.append(titleGroup, closeButton);

  const demoLabel = createElement("p", "demo-label", course.label);
  const weeklyPlan = createElement(
    "p",
    "course-summary",
    `Charge hebdomadaire unifiée : ${formatDuration(course.unifiedWeeklyMinutes)}.`
  );
  const trackHours = createElement(
    "p",
    "lesson-source-hours",
    `Références par matière : L ${formatHours(course.weeklyHoursByTrack.L)} h · S ${formatHours(course.weeklyHoursByTrack.S)} h · OSE ${formatHours(course.weeklyHoursByTrack.OSE)} h par semaine.`
  );
  const lessonsHeading = createElement("h4", "lesson-list-heading", "Leçons et séances");
  const lessonList = createElement("ol", "curriculum-lesson-list");
  for (const lesson of course.lessons) {
    const item = createElement("li", "curriculum-lesson");
    const lessonHeader = createElement("div", "lesson-header");
    lessonHeader.append(
      createElement("strong", "lesson-title", lesson.title),
      createElement("span", "lesson-duration", `${formatDuration(lesson.unifiedMinutes)} au total`)
    );
    const sourceHours = createElement(
      "p",
      "lesson-source-hours",
      `Durées PE T12 : L ${formatOptionalHours(lesson.hoursByTrack.L)} · S ${formatOptionalHours(lesson.hoursByTrack.S)} · OSE ${formatOptionalHours(lesson.hoursByTrack.OSE)}`
    );
    const sessionPlan = createElement(
      "p",
      "lesson-session-plan",
      `Séances : ${formatSessionPlan(lesson.unifiedSessions)}`
    );
    item.append(lessonHeader, sourceHours, sessionPlan);
    lessonList.append(item);
  }
  const unscheduled = course.unscheduledReason
    ? createElement("p", "unscheduled-note", course.unscheduledReason)
    : null;
  const source = createElement("a", "source-link", "Consulter le PE T12 dans la bibliothèque officielle ↗");
  source.href = appData.curriculum.source;
  source.target = "_blank";
  source.rel = "noreferrer";
  coursePanel.append(header, demoLabel, weeklyPlan, trackHours, lessonsHeading);
  if (course.lessons.length) coursePanel.append(lessonList);
  if (unscheduled) coursePanel.append(unscheduled);
  coursePanel.append(source);
  coursePanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function formatHours(hours) {
  return Number(hours).toString().replace(".", ",");
}

function formatOptionalHours(hours) {
  return hours === null ? "—" : `${formatHours(hours)} h`;
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (!hours) return `${remainingMinutes} min`;
  if (!remainingMinutes) return `${hours} h`;
  return `${hours} h ${remainingMinutes} min`;
}

function formatSessionPlan(plan) {
  const parts = [];
  if (plan.twoHourSessions) parts.push(`${plan.twoHourSessions} × 2 h`);
  if (plan.remainderMinutes) parts.push(`1 × ${formatDuration(plan.remainderMinutes)}`);
  return parts.join(" + ");
}

function renderDocuments() {
  documentsList.replaceChildren();
  for (const document of appData.documents) {
    const row = createElement("article", "document-row");
    const details = createElement("div", "document-details");
    details.append(
      createElement("h3", "document-title", document.title),
      createElement("p", "document-description", document.description)
    );
    const price = createElement("span", "document-price", document.priceLabel);
    const buyButton = createElement("button", "buy-button", "Commander");
    buyButton.type = "button";
    buyButton.addEventListener("click", () => openPurchase(document));
    row.append(details, price, buyButton);
    documentsList.append(row);
  }
}

function openPurchase(catalogDocument) {
  selectedDocument = catalogDocument;
  currentOrder = undefined;
  purchaseForm.hidden = false;
  document.querySelector("#purchase-title").textContent = catalogDocument.title;
  document.querySelector("#purchase-price").textContent =
    `${formatPrice(catalogDocument.priceAr)} · montant de test, non commercial`;
  purchaseMessage.textContent = "";
  purchaseMessage.className = "purchase-message";
  mockActions.hidden = true;
  document.querySelector("#phone").focus();
  purchaseForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

function setOrderState(order) {
  currentOrder = order;
  purchaseMessage.className = `purchase-message state-${order.status}`;
  purchaseMessage.textContent =
    order.status === "pending"
      ? "Commande en attente. Aucun paiement réel n’a été lancé."
      : order.status === "paid"
        ? "Paiement de démonstration confirmé. Aucun paiement réel n’a été effectué."
        : "Simulation échouée. Vous pouvez créer une nouvelle commande.";
  mockActions.hidden = order.status !== "pending" || order.paymentMode !== "mock";
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Le serveur a renvoyé une réponse illisible.");
  }
  if (!response.ok) {
    throw new Error(payload.error?.message || "La demande n’a pas abouti.");
  }
  return payload;
}

purchaseForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearAppError();
  const submitButton = purchaseForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  purchaseMessage.className = "purchase-message";
  purchaseMessage.textContent = "Création de la commande…";
  try {
    const result = await requestJson("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId: selectedDocument.id,
        phone: document.querySelector("#phone").value
      })
    });
    setOrderState(result.order);
  } catch (error) {
    purchaseMessage.className = "purchase-message state-failed";
    purchaseMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

mockActions.addEventListener("click", async (event) => {
  const result = event.target.dataset.result;
  if (!result || !currentOrder) return;
  for (const button of mockActions.querySelectorAll("button")) button.disabled = true;
  purchaseMessage.textContent = "Mise à jour de la commande…";
  try {
    const response = await requestJson(`/api/orders/${currentOrder.id}/mock-result`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ result })
    });
    setOrderState(response.order);
  } catch (error) {
    purchaseMessage.className = "purchase-message state-failed";
    purchaseMessage.textContent = error.message;
  } finally {
    for (const button of mockActions.querySelectorAll("button")) button.disabled = false;
  }
});

document.querySelector("#cancel-purchase").addEventListener("click", () => {
  purchaseForm.hidden = true;
  selectedDocument = undefined;
  currentOrder = undefined;
});

async function initialize() {
  try {
    appData = await requestJson("/api/bootstrap");
    const curriculumNote = document.querySelector("#curriculum-note");
    curriculumNote.textContent = appData.curriculum.note;
    curriculumNote.hidden = false;
    renderSubjects();
    renderDocuments();
  } catch (error) {
    showAppError(`Impossible de charger Akademia : ${error.message}`);
    subjectsList.replaceChildren(createElement("p", "loading-message", "Réessayez après avoir actualisé la page."));
    documentsList.replaceChildren();
  }
}

initialize();
