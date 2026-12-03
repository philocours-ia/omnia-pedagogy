(() => {
  "use strict";
  const STORAGE_KEY = "omnia-pedagogy-prototype-v1";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  let toastTimer;

  function loadStore() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        members: Array.isArray(saved.members) ? saved.members : [],
        mailbox: Array.isArray(saved.mailbox) ? saved.mailbox : []
      };
    } catch {
      return { members: [], mailbox: [] };
    }
  }

  function saveStore(store) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3600);
  }

  function setFeedback(selector, message, type) {
    const element = $(selector);
    element.textContent = message;
    element.className = "form-feedback" + (type ? " is-" + type : "");
  }

  function setTab(tab) {
    const login = tab === "login";
    $("#login-panel").hidden = !login;
    $("#register-panel").hidden = login;
    $("#tab-login").classList.toggle("is-active", login);
    $("#tab-register").classList.toggle("is-active", !login);
    $("#tab-login").setAttribute("aria-selected", String(login));
    $("#tab-register").setAttribute("aria-selected", String(!login));
    $("#espace").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openRegister() { setTab("register"); }
  function openLogin() { setTab("login"); $("#ticket-code").focus({ preventScroll: true }); }

  function switchRole(role) {
    const student = role === "student";
    $$(".role-option").forEach((button) => {
      const selected = button.dataset.role === role;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    $("#student-form").hidden = !student;
    $("#teacher-form").hidden = student;
  }

  function validUpload(file) {
    if (!file) return false;
    if (file.size > 5 * 1024 * 1024) {
      showToast("Le fichier dépasse la limite de 5 Mo.");
      return false;
    }
    return true;
  }

  function makeId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "m-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
  }

  function submitMember(member, feedbackSelector, form) {
    const store = loadStore();
    const duplicate = store.members.some((item) =>
      item.email.toLowerCase() === member.email.toLowerCase() && item.role === member.role
    );
    if (duplicate) {
      setFeedback(feedbackSelector, "Une demande existe déjà pour cette adresse e-mail et ce profil.", "error");
      return;
    }
    store.members.push(member);
    saveStore(store);
    form.reset();
    setFeedback(feedbackSelector, "Votre demande a bien été enregistrée. Elle est en attente de vérification administrative. Aucun ticket n’est délivré avant l’approbation.", "success");
    renderAdmin();
    showToast("Demande transmise à l’administration.");
  }

  $("#student-form").addEventListener("submit", (event) => {
    event.preventDefault();
    setFeedback("#student-feedback", "", "");
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const photo = $("#student-photo").files[0];
    if (!validUpload(photo)) return;
    if (!$("#student-terms").checked) {
      setFeedback("#student-feedback", "Veuillez accepter les conditions d’abonnement pour continuer.", "error");
      return;
    }
    const firstName = $("#student-first").value.trim();
    const lastName = $("#student-last").value.trim();
    const email = $("#student-email").value.trim();
    const phone = $("#student-phone").value.trim();
    const member = {
      id: makeId(), role: "student", name: firstName + " " + lastName,
      firstName, lastName, email, phone, photoName: photo.name,
      status: "pending", ticket: null, createdAt: new Date().toISOString(),
      subscriptionEndsAt: null, subscriptionStatus: "awaiting-approval",
      acceptedMonthlyFee: true, monthlyFeeAr: 15000
    };
    submitMember(member, "#student-feedback", form);
  });

  $("#teacher-form").addEventListener("submit", (event) => {
    event.preventDefault();
    setFeedback("#teacher-feedback", "", "");
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const level = $("#teacher-level").value;
    const levelRank = { "Baccalauréat": 0, "Bac +2": 1, "Licence": 2, "Master": 3, "Doctorat": 4 };
    if ((levelRank[level] ?? -1) < 2) {
      setFeedback("#teacher-feedback", "Le niveau Licence est le minimum requis pour une candidature enseignante.", "error");
      return;
    }
    const diploma = $("#teacher-diploma").files[0];
    if (!validUpload(diploma)) return;
    const member = {
      id: makeId(), role: "teacher", name: $("#teacher-name").value.trim(),
      email: $("#teacher-email").value.trim(), phone: $("#teacher-phone").value.trim(),
      educationLevel: level, subject: $("#teacher-subject").value,
      diplomaName: diploma.name, status: "pending", ticket: null,
      createdAt: new Date().toISOString()
    };
    submitMember(member, "#teacher-feedback", form);
  });

  function generateTicket(role, store) {
    const length = role === "student" ? 4 : 6;
    let code = "";
    let attempts = 0;
    do {
      const values = new Uint32Array(length);
      crypto.getRandomValues(values);
      code = Array.from(values, (value) => String(value % 10)).join("");
      attempts += 1;
    } while (store.members.some((member) => member.ticket === code) && attempts < 100);
    if (store.members.some((member) => member.ticket === code)) {
      throw new Error("Impossible de générer un ticket disponible. Réessayez.");
    }
    return code;
  }

  function approveMember(id) {
    const store = loadStore();
    const member = store.members.find((item) => item.id === id);
    if (!member || member.status !== "pending") return;
    try {
      member.ticket = generateTicket(member.role, store);
    } catch (error) {
      showToast(error.message);
      return;
    }
    member.status = "approved";
    member.approvedAt = new Date().toISOString();
    if (member.role === "student") {
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + 30);
      member.subscriptionEndsAt = expiry.toISOString();
      member.subscriptionStatus = "active";
    }
    store.mailbox.unshift({
      id: makeId(), recipient: member.email, recipientName: member.name,
      role: member.role, ticket: member.ticket, createdAt: new Date().toISOString(),
      subject: "Votre accès OMNIA Pédagogie est activé"
    });
    saveStore(store);
    renderAdmin();
    showToast("Compte approuvé. Un e-mail de démonstration a été préparé.");
  }

  function rejectMember(id) {
    const store = loadStore();
    const member = store.members.find((item) => item.id === id);
    if (!member || member.status !== "pending") return;
    member.status = "rejected";
    member.rejectedAt = new Date().toISOString();
    saveStore(store);
    renderAdmin();
    showToast("Demande refusée dans la maquette.");
  }

  function formatDate(value) {
    if (!value) return "—";
    return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(value));
  }

  function statusLabel(status) {
    return ({ pending: "En attente", approved: "Approuvé", rejected: "Refusé", suspended: "Suspendu" })[status] || status;
  }

  function statCard(value, label) {
    const card = document.createElement("article");
    card.className = "admin-stat";
    const number = document.createElement("strong");
    number.textContent = value;
    const text = document.createElement("span");
    text.textContent = label;
    card.append(number, text);
    return card;
  }

  function emptyState(message) {
    const element = document.createElement("p");
    element.className = "empty-state";
    element.textContent = message;
    return element;
  }

  function renderAdmin() {
    const store = loadStore();
    const pending = store.members.filter((item) => item.status === "pending").length;
    const approved = store.members.filter((item) => item.status === "approved").length;
    const students = store.members.filter((item) => item.role === "student").length;
    $("#admin-stats").replaceChildren(
      statCard(String(pending), "Demandes à examiner"),
      statCard(String(approved), "Comptes approuvés"),
      statCard(String(students), "Inscriptions élèves")
    );
    $("#pending-count").textContent = pending + " en attente";
    const list = $("#admin-requests");
    list.replaceChildren();
    if (!store.members.length) list.append(emptyState("Aucune demande pour le moment."));
    store.members.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).forEach((member) => {
      const card = document.createElement("article");
      card.className = "request-card";
      const head = document.createElement("div");
      head.className = "request-head";
      const info = document.createElement("div");
      const title = document.createElement("h4");
      title.textContent = member.name;
      const meta = document.createElement("p");
      meta.className = "request-meta";
      const profile = member.role === "student" ? "Élève" : "Enseignant";
      const details = member.role === "student"
        ? "Photo : " + member.photoName + " · Abonnement : 15 000 Ar/mois"
        : member.educationLevel + " · " + member.subject + " · Justificatif : " + member.diplomaName;
      meta.textContent = profile + " · " + member.email + " · " + member.phone + " · " + details;
      const state = document.createElement("span");
      state.className = "status-pill";
      state.textContent = statusLabel(member.status);
      info.append(title, meta);
      head.append(info, state);
      card.append(head);
      if (member.status === "pending") {
        const actions = document.createElement("div");
        actions.className = "request-actions";
        const approve = document.createElement("button");
        approve.type = "button"; approve.className = "small-button approve";
        approve.textContent = "Approuver et envoyer le ticket";
        approve.addEventListener("click", () => approveMember(member.id));
        const reject = document.createElement("button");
        reject.type = "button"; reject.className = "small-button reject";
        reject.textContent = "Refuser";
        reject.addEventListener("click", () => rejectMember(member.id));
        actions.append(approve, reject);
        card.append(actions);
      } else if (member.status === "approved") {
        const approvedMeta = document.createElement("p");
        approvedMeta.className = "request-meta";
        approvedMeta.textContent = "Ticket attribué · " + (member.role === "student" ? "4 chiffres" : "6 chiffres") +
          (member.subscriptionEndsAt ? " · Échéance : " + formatDate(member.subscriptionEndsAt) : "");
        card.append(approvedMeta);
      }
      list.append(card);
    });

    const mailbox = $("#admin-mailbox");
    mailbox.replaceChildren();
    if (!store.mailbox.length) mailbox.append(emptyState("Aucun e-mail de démonstration."));
    store.mailbox.slice(0, 8).forEach((mail) => {
      const card = document.createElement("article");
      card.className = "mail-card";
      const title = document.createElement("h4");
      title.textContent = mail.subject;
      const recipient = document.createElement("p");
      recipient.textContent = "À : " + mail.recipient + " · " + mail.recipientName;
      const body = document.createElement("p");
      body.textContent = "Votre inscription a été approuvée. Utilisez ce ticket pour vous connecter à OMNIA Pédagogie.";
      const code = document.createElement("p");
      code.className = "mail-ticket";
      code.textContent = mail.ticket;
      const note = document.createElement("p");
      note.textContent = "E-mail simulé · " + formatDate(mail.createdAt);
      card.append(title, recipient, body, code, note);
      mailbox.append(card);
    });
  }

  function showOnly(section) {
    $("#member-dashboard").hidden = section !== "member";
    $("#admin-panel").hidden = section !== "admin";
    $(".hero").hidden = section !== "auth";
    $(".numbers").hidden = section !== "auth";
    $(".access-section").hidden = section !== "auth";
    $(".steps-section").hidden = section !== "auth";
  }

  function renderMember(member) {
    showOnly("member");
    $("#dashboard-title").textContent = "Bienvenue, " + member.name + ".";
    $("#dashboard-subtitle").textContent = member.role === "student"
      ? "Votre espace élève est actif."
      : "Votre espace enseignant est actif.";
    $("#student-dashboard").hidden = member.role !== "student";
    $("#teacher-dashboard").hidden = member.role !== "teacher";
    $("#subscription-alert").hidden = true;

    if (member.role === "student") {
      $("#student-member-name").textContent = member.name;
      $("#student-member-email").textContent = member.email;
      $("#subscription-date").textContent = "Échéance : " + formatDate(member.subscriptionEndsAt);
      const remaining = Math.ceil((new Date(member.subscriptionEndsAt) - new Date()) / 86400000);
      if (remaining <= 3 && remaining > 0) {
        $("#subscription-alert").hidden = false;
        $("#subscription-alert").textContent = "Votre abonnement arrive à échéance dans " + remaining + " jour(s). Pensez à le renouveler pour conserver votre accès.";
      }
      $("#subscription-status").textContent = remaining < 0 ? "Échu" : "Actif";
    } else {
      $("#teacher-member-name").textContent = member.name;
      $("#teacher-member-email").textContent = member.email;
      $("#teacher-member-level").textContent = "Niveau validé : " + member.educationLevel;
      $("#teacher-discipline").textContent = member.subject;
    }
    $("#member-dashboard").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("#login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const ticket = $("#ticket-code").value.trim();
    if (!/^[0-9]{4,6}$/.test(ticket)) {
      setFeedback("#login-feedback", "Saisissez un ticket de 4 à 6 chiffres.", "error");
      return;
    }
    const store = loadStore();
    const member = store.members.find((item) => item.ticket === ticket && item.status === "approved");
    if (!member) {
      setFeedback("#login-feedback", "Ticket inconnu ou compte non encore approuvé. Vérifiez le code transmis par e-mail.", "error");
      return;
    }
    if (member.role === "student" && member.subscriptionEndsAt && new Date(member.subscriptionEndsAt) < new Date()) {
      member.status = "suspended";
      member.subscriptionStatus = "expired";
      saveStore(store);
      setFeedback("#login-feedback", "Votre abonnement est arrivé à échéance. L’accès est suspendu dans cette maquette.", "error");
      return;
    }
    setFeedback("#login-feedback", "", "");
    renderMember(member);
  });

  $("#renew-button").addEventListener("click", () => {
    $("#renew-feedback").textContent = "Maquette uniquement : le parcours de renouvellement et le paiement MVola seront intégrés ultérieurement.";
  });

  $("#logout-button").addEventListener("click", () => {
    showOnly("auth");
    openLogin();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("#open-admin").addEventListener("click", () => {
    renderAdmin();
    showOnly("admin");
    $("#admin-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("#admin-close").addEventListener("click", () => {
    showOnly("auth");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("#tab-login").addEventListener("click", () => setTab("login"));
  $("#tab-register").addEventListener("click", openRegister);
  $$("[data-open-register]").forEach((button) => button.addEventListener("click", openRegister));
  $$("[data-open-login]").forEach((button) => button.addEventListener("click", openLogin));
  $$(".role-option").forEach((button) => button.addEventListener("click", () => switchRole(button.dataset.role)));

  const store = loadStore();
  store.members.forEach((member) => {
    if (member.role === "student" && member.status === "approved" && member.subscriptionEndsAt &&
        new Date(member.subscriptionEndsAt) < new Date()) {
      member.status = "suspended";
      member.subscriptionStatus = "expired";
    }
  });
  saveStore(store);
  renderAdmin();
})();