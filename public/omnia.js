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

  function validUpload(file, allowPdf = false) {
    if (!file) {
      showToast("Veuillez sélectionner le justificatif demandé.");
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Le fichier dépasse la limite de 5 Mo.");
      return false;
    }
    const isImage = file.type.startsWith("image/");
    const isPdf = allowPdf && (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
    if (!isImage && !isPdf) {
      showToast(allowPdf ? "Le justificatif doit être une image ou un PDF." : "La photo doit être une image.");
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
    setFeedback(feedbackSelector, "Dossier transmis. Pour un élève, le paiement initial doit être vérifié par l’administration avant toute délivrance de ticket. Aucun accès aux cours n’est ouvert à ce stade.", "success");
    renderAdmin();
    showToast("Dossier transmis à l’administration.");
  }

  $("#student-form").addEventListener("submit", (event) => {
    event.preventDefault();
    setFeedback("#student-feedback", "", "");
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const photo = $("#student-photo").files[0];
    const receipt = $("#student-payment-receipt").files[0];
    if (!validUpload(photo) || !validUpload(receipt, true)) return;
    if (!$("#student-terms").checked) {
      setFeedback("#student-feedback", "Veuillez accepter les conditions d’abonnement pour continuer.", "error");
      return;
    }
    const firstName = $("#student-first").value.trim();
    const lastName = $("#student-last").value.trim();
    const email = $("#student-email").value.trim();
    const phone = $("#student-phone").value.trim();
    const paymentReference = $("#student-payment-reference").value.trim();
    if (!paymentReference) {
      setFeedback("#student-feedback", "La référence de transaction MVola est obligatoire.", "error");
      return;
    }
    const member = {
      id: makeId(), role: "student", name: firstName + " " + lastName,
      firstName, lastName, email, phone, photoName: photo.name,
      status: "pending_payment_review", ticket: null, createdAt: new Date().toISOString(),
      subscriptionStartsAt: null, subscriptionEndsAt: null, subscriptionStatus: "awaiting-payment-validation",
      paymentProof: {
        reference: paymentReference, receiptName: receipt.name,
        submittedAt: new Date().toISOString(), status: "pending"
      },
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
    if (!validUpload(diploma, true)) return;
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
    if (!member || !["pending", "pending_payment_review"].includes(member.status)) return;
    if (member.role === "student" && (!member.paymentProof || member.paymentProof.status !== "pending" || !member.paymentProof.reference || !member.paymentProof.receiptName)) {
      showToast("Impossible de délivrer un ticket : la preuve du paiement initial est incomplète.");
      return;
    }
    try {
      member.ticket = generateTicket(member.role, store);
    } catch (error) {
      showToast(error.message);
      return;
    }
    const now = new Date();
    member.status = "approved";
    member.approvedAt = now.toISOString();
    if (member.role === "student") {
      member.paymentProof.status = "validated";
      member.paymentProof.validatedAt = now.toISOString();
      member.subscriptionStartsAt = now.toISOString();
      const expiry = new Date(now);
      expiry.setDate(expiry.getDate() + 30);
      member.subscriptionEndsAt = expiry.toISOString();
      member.subscriptionStatus = "active";
    }
    store.mailbox.unshift({
      id: makeId(), recipient: member.email, recipientName: member.name,
      role: member.role, ticket: member.ticket, createdAt: now.toISOString(),
      subject: "Votre accès OMNIA Pédagogie est activé", kind: "activation",
      subscriptionEndsAt: member.subscriptionEndsAt || null
    });
    saveStore(store);
    renderAdmin();
    showToast(member.role === "student"
      ? "Paiement validé : ticket généré et période de 30 jours activée."
      : "Candidature approuvée. Un e-mail de démonstration a été préparé.");
  }

  function approveRenewal(id) {
    const store = loadStore();
    const member = store.members.find((item) => item.id === id);
    if (!member || !member.pendingRenewal || member.pendingRenewal.status !== "pending") return;
    if (!member.pendingRenewal.reference || !member.pendingRenewal.receiptName) {
      showToast("La référence ou le reçu de renouvellement est manquant.");
      return;
    }
    const now = new Date();
    const currentExpiry = member.subscriptionEndsAt ? new Date(member.subscriptionEndsAt) : now;
    const start = currentExpiry > now ? currentExpiry : now;
    const nextExpiry = new Date(start);
    nextExpiry.setDate(nextExpiry.getDate() + 30);
    member.pendingRenewal.status = "validated";
    member.pendingRenewal.validatedAt = now.toISOString();
    member.subscriptionEndsAt = nextExpiry.toISOString();
    member.subscriptionStatus = "active";
    member.status = "approved";
    member.renewalHistory = Array.isArray(member.renewalHistory) ? member.renewalHistory : [];
    member.renewalHistory.push({ ...member.pendingRenewal });
    const renewal = member.pendingRenewal;
    member.pendingRenewal = null;
    store.mailbox.unshift({
      id: makeId(), recipient: member.email, recipientName: member.name,
      role: "student", ticket: null, createdAt: now.toISOString(),
      subject: "Votre renouvellement OMNIA Pédagogie est validé",
      kind: "renewal", subscriptionEndsAt: member.subscriptionEndsAt
    });
    saveStore(store);
    renderAdmin();
    showToast("Renouvellement validé : 30 jours supplémentaires ont été ajoutés.");
  }

  function rejectMember(id) {
    const store = loadStore();
    const member = store.members.find((item) => item.id === id);
    if (!member || !["pending", "pending_payment_review"].includes(member.status)) return;
    member.status = "rejected";
    member.rejectedAt = new Date().toISOString();
    if (member.paymentProof) member.paymentProof.status = "rejected";
    saveStore(store);
    renderAdmin();
    showToast("Dossier refusé dans la maquette.");
  }

  function rejectRenewal(id) {
    const store = loadStore();
    const member = store.members.find((item) => item.id === id);
    if (!member || !member.pendingRenewal || member.pendingRenewal.status !== "pending") return;
    member.pendingRenewal.status = "rejected";
    member.pendingRenewal.rejectedAt = new Date().toISOString();
    saveStore(store);
    renderAdmin();
    showToast("Preuve de renouvellement refusée dans la maquette.");
  }

  function formatDate(value) {
    if (!value) return "—";
    return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(value));
  }

  function statusLabel(status) {
    return ({
      pending: "En attente",
      pending_payment_review: "Paiement à vérifier",
      approved: "Approuvé",
      rejected: "Refusé",
      suspended: "Suspendu"
    })[status] || status;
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

  function actionButton(label, className, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "small-button " + className;
    button.textContent = label;
    button.addEventListener("click", callback);
    return button;
  }

  function renderAdmin() {
    const store = loadStore();
    const initialReviews = store.members.filter((item) => ["pending", "pending_payment_review"].includes(item.status)).length;
    const renewalReviews = store.members.filter((item) => item.pendingRenewal && item.pendingRenewal.status === "pending").length;
    const approved = store.members.filter((item) => item.status === "approved").length;
    const students = store.members.filter((item) => item.role === "student").length;
    $("#admin-stats").replaceChildren(
      statCard(String(initialReviews + renewalReviews), "Opérations à vérifier"),
      statCard(String(approved), "Comptes actifs"),
      statCard(String(students), "Inscriptions élèves")
    );
    $("#pending-count").textContent = (initialReviews + renewalReviews) + " à vérifier";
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

      if (member.role === "student" && member.paymentProof) {
        const payment = document.createElement("p");
        payment.className = "request-meta payment-admin-detail";
        payment.textContent = "PAIEMENT INITIAL · Référence : " + member.paymentProof.reference +
          " · Reçu : " + member.paymentProof.receiptName +
          " · Statut : " + (member.paymentProof.status === "validated" ? "validé" : member.paymentProof.status === "rejected" ? "refusé" : "à contrôler");
        card.append(payment);
      }

      if (["pending", "pending_payment_review"].includes(member.status)) {
        const actions = document.createElement("div");
        actions.className = "request-actions";
        const approveLabel = member.role === "student" ? "Valider le paiement et envoyer le ticket" : "Approuver et envoyer le ticket";
        actions.append(
          actionButton(approveLabel, "approve", () => approveMember(member.id)),
          actionButton("Refuser le dossier", "reject", () => rejectMember(member.id))
        );
        card.append(actions);
      }

      if (member.pendingRenewal) {
        const renewal = document.createElement("p");
        renewal.className = "request-meta payment-admin-detail";
        renewal.textContent = "RENOUVELLEMENT · Référence : " + member.pendingRenewal.reference +
          " · Reçu : " + member.pendingRenewal.receiptName +
          " · Statut : " + (member.pendingRenewal.status === "pending" ? "à contrôler" : member.pendingRenewal.status === "validated" ? "validé" : "refusé");
        card.append(renewal);
        if (member.pendingRenewal.status === "pending") {
          const actions = document.createElement("div");
          actions.className = "request-actions";
          actions.append(
            actionButton("Valider le renouvellement (+30 jours)", "approve", () => approveRenewal(member.id)),
            actionButton("Refuser le renouvellement", "reject", () => rejectRenewal(member.id))
          );
          card.append(actions);
        }
      }

      if (member.status === "approved" || member.status === "suspended") {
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
      body.textContent = mail.kind === "renewal"
        ? "Votre paiement de renouvellement a été validé. Votre nouvel abonnement est actif jusqu’au " + formatDate(mail.subscriptionEndsAt) + "."
        : "Votre inscription a été approuvée. Utilisez ce ticket pour vous connecter à OMNIA Pédagogie.";
      const note = document.createElement("p");
      note.textContent = "E-mail simulé · " + formatDate(mail.createdAt);
      card.append(title, recipient, body);
      if (mail.ticket) {
        const code = document.createElement("p");
        code.className = "mail-ticket";
        code.textContent = mail.ticket;
        card.append(code);
      }
      card.append(note);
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
    const isStudent = member.role === "student";
    const now = new Date();
    const remaining = isStudent && member.subscriptionEndsAt
      ? Math.ceil((new Date(member.subscriptionEndsAt) - now) / 86400000)
      : null;
    const expired = isStudent && (!member.subscriptionEndsAt || remaining <= 0 || member.subscriptionStatus === "expired");
    if (isStudent && expired) {
      member.status = "suspended";
      member.subscriptionStatus = "expired";
      const store = loadStore();
      const savedMember = store.members.find((item) => item.id === member.id);
      if (savedMember) {
        savedMember.status = "suspended";
        savedMember.subscriptionStatus = "expired";
        saveStore(store);
      }
    }

    $("#dashboard-title").textContent = "Bienvenue, " + member.name + ".";
    $("#dashboard-subtitle").textContent = isStudent
      ? (expired ? "Votre accès aux cours est suspendu. Vous pouvez régulariser votre abonnement ici." : "Votre espace élève est actif.")
      : "Votre espace enseignant est actif.";
    $("#student-dashboard").hidden = !isStudent;
    $("#teacher-dashboard").hidden = isStudent;
    $("#subscription-alert").hidden = true;
    $("#renewal-panel").hidden = true;
    $("#renewal-feedback").textContent = "";
    
    if (isStudent) {
      $("#student-member-name").textContent = member.name;
      $("#student-member-email").textContent = member.email;
      $("#subscription-date").textContent = "Échéance : " + formatDate(member.subscriptionEndsAt);
      $("#subscription-status").textContent = expired ? "Suspendu" : "Actif";
      $("#student-course-link").hidden = expired;

      if (expired) {
        $("#subscription-alert").hidden = false;
        $("#subscription-alert").textContent = "Votre abonnement est arrivé à échéance. L’accès aux cours est suspendu jusqu’à validation de votre prochain paiement.";
      } else if (remaining <= 3) {
        $("#subscription-alert").hidden = false;
        $("#subscription-alert").textContent = "Votre abonnement arrive à échéance dans " + remaining + " jour(s). Déposez votre preuve de renouvellement pour éviter une interruption.";
      }

      const renewalPending = member.pendingRenewal && member.pendingRenewal.status === "pending";
      $("#renew-button").disabled = Boolean(renewalPending);
      $("#renew-button").textContent = renewalPending ? "Preuve transmise · en attente de validation" : "Déposer une preuve de renouvellement ↗";
      $("#renewal-form").hidden = renewalPending;
      $("#renewal-pending-note").hidden = !renewalPending;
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
    const member = store.members.find((item) =>
      item.ticket === ticket &&
      (item.status === "approved" || (item.status === "suspended" && item.role === "student" && item.subscriptionStatus === "expired"))
    );
    if (!member) {
      setFeedback("#login-feedback", "Ticket inconnu ou compte non encore approuvé. Vérifiez le code transmis par e-mail.", "error");
      return;
    }
    if (member.role === "student" && member.subscriptionEndsAt && new Date(member.subscriptionEndsAt) <= new Date()) {
      member.status = "suspended";
      member.subscriptionStatus = "expired";
      saveStore(store);
    }
    setFeedback("#login-feedback", "", "");
    renderMember(member);
  });

  $("#renew-button").addEventListener("click", () => {
    $("#renewal-panel").hidden = !$("#renewal-panel").hidden;
    if (!$("#renewal-panel").hidden) $("#renewal-panel").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  $("#renewal-form").addEventListener("submit", (event) => {
    event.preventDefault();
    setFeedback("#renewal-feedback", "", "");
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const receipt = $("#renewal-receipt").files[0];
    if (!validUpload(receipt, true)) return;
    const reference = $("#renewal-reference").value.trim();
    if (!reference) {
      setFeedback("#renewal-feedback", "La référence MVola est obligatoire.", "error");
      return;
    }
    const ticket = $("#ticket-code").value.trim();
    const store = loadStore();
    const member = store.members.find((item) => item.ticket === ticket && item.role === "student");
    if (!member) {
      setFeedback("#renewal-feedback", "Impossible de retrouver votre compte dans cette maquette. Reconnectez-vous avec votre ticket.", "error");
      return;
    }
    if (member.pendingRenewal && member.pendingRenewal.status === "pending") {
      setFeedback("#renewal-feedback", "Une preuve de renouvellement est déjà en cours de vérification.", "error");
      return;
    }
    member.pendingRenewal = {
      reference, receiptName: receipt.name, submittedAt: new Date().toISOString(), status: "pending"
    };
    saveStore(store);
    form.reset();
    setFeedback("#renewal-feedback", "Votre preuve a été transmise. Votre échéance sera prolongée uniquement après validation administrative.", "success");
    renderMember(member);
    $("#renewal-panel").hidden = false;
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
  let changed = false;
  store.members.forEach((member) => {
    if (member.role === "student" && member.status === "approved" && member.subscriptionEndsAt &&
        new Date(member.subscriptionEndsAt) <= new Date()) {
      member.status = "suspended";
      member.subscriptionStatus = "expired";
      changed = true;
    }
  });
  if (changed) saveStore(store);
  renderAdmin();
})();