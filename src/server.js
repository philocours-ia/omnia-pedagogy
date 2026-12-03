const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { courses, curriculum, documents, subjects } = require("./catalog");

const publicDirectory = path.resolve(__dirname, "..", "public");
const phonePattern = /^(?:0|261|\+261)3[23478]\d{7}$/;
const allowedMockResults = new Set(["paid", "failed"]);
const terminalStatuses = new Set(["paid", "failed"]);

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(JSON.stringify(payload));
}

function sendError(response, statusCode, code, message) {
  sendJson(response, statusCode, {
    error: { code, message }
  });
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 10_000) {
        reject(new Error("REQUEST_TOO_LARGE"));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch {
        reject(new Error("INVALID_JSON"));
      }
    });
    request.on("error", reject);
  });
}

function safeOrder(order) {
  return {
    id: order.id,
    documentId: order.documentId,
    documentTitle: order.documentTitle,
    amountAr: order.amountAr,
    currency: order.currency,
    status: order.status,
    paymentMode: order.paymentMode,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt
  };
}

function createServer(options = {}) {
  const paymentMode = options.paymentMode || process.env.PAYMENT_MODE || "mock";
  const dataDirectory =
    options.dataDirectory ||
    process.env.AKADEMIA_DATA_DIR ||
    path.resolve(process.cwd(), ".data");
  const ordersFile = path.join(dataDirectory, "orders.json");

  if (!["mock", "live"].includes(paymentMode)) {
    throw new Error("PAYMENT_MODE must be either 'mock' or 'live'.");
  }

  let orders = {};
  try {
    orders = JSON.parse(fs.readFileSync(ordersFile, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw new Error(`Could not read payment orders: ${error.message}`);
    }
  }

  function persistOrders() {
    fs.mkdirSync(dataDirectory, { recursive: true });
    const temporaryFile = `${ordersFile}.${crypto.randomUUID()}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(orders, null, 2), {
      encoding: "utf8",
      flag: "wx"
    });
    fs.renameSync(temporaryFile, ordersFile);
  }

  async function handleApi(request, response, url) {
    if (request.method === "GET" && url.pathname === "/api/bootstrap") {
      return sendJson(response, 200, {
        class: { id: "terminale", name: "Terminale", grouping: "unique" },
        subjects,
        courses,
        documents,
        curriculum: {
          ...curriculum,
          note:
            "Répartition et durées relevées dans le Programme d’études PE T12. L, S et OSE désignent les références du document, jamais des groupes d’élèves."
        },
        paymentMode
      });
    }

    if (request.method === "POST" && url.pathname === "/api/orders") {
      let body;
      try {
        body = await readBody(request);
      } catch (error) {
        const statusCode = error.message === "REQUEST_TOO_LARGE" ? 413 : 400;
        const code = error.message === "REQUEST_TOO_LARGE" ? "REQUEST_TOO_LARGE" : "INVALID_JSON";
        const message =
          statusCode === 413
            ? "La demande est trop volumineuse."
            : "Le formulaire n'est pas un JSON valide.";
        return sendError(response, statusCode, code, message);
      }

      const document = documents.find((item) => item.id === body.documentId);
      if (!document) {
        return sendError(
          response,
          404,
          "DOCUMENT_NOT_FOUND",
          "Ce document n'est plus disponible."
        );
      }
      if (typeof body.phone !== "string" || !phonePattern.test(body.phone.replace(/[\s-]/g, ""))) {
        return sendError(
          response,
          400,
          "INVALID_PHONE",
          "Saisissez un numéro MVola valide au format 034 12 345 67."
        );
      }
      if (paymentMode === "live") {
        return sendError(
          response,
          503,
          "MVOLA_NOT_CONFIGURED",
          "L'intégration MVola réelle n'est pas encore disponible. Aucune commande n'est créée en mode live."
        );
      }

      const now = new Date().toISOString();
      const order = {
        id: crypto.randomUUID(),
        documentId: document.id,
        documentTitle: document.title,
        amountAr: document.priceAr,
        currency: "MGA",
        status: "pending",
        paymentMode,
        createdAt: now,
        updatedAt: now
      };
      orders[order.id] = order;
      try {
        persistOrders();
      } catch {
        delete orders[order.id];
        return sendError(
          response,
          500,
          "ORDER_STORAGE_FAILED",
          "La commande n'a pas pu être enregistrée. Réessayez."
        );
      }
      return sendJson(response, 201, { order: safeOrder(order) });
    }

    const mockResultMatch = url.pathname.match(/^\/api\/orders\/([^/]+)\/mock-result$/);
    if (request.method === "POST" && mockResultMatch) {
      if (paymentMode !== "mock") {
        return sendError(
          response,
          403,
          "MOCK_PAYMENT_DISABLED",
          "La simulation de paiement est désactivée."
        );
      }

      let body;
      try {
        body = await readBody(request);
      } catch {
        return sendError(
          response,
          400,
          "INVALID_JSON",
          "La réponse de simulation n'est pas valide."
        );
      }
      if (!allowedMockResults.has(body.result)) {
        return sendError(
          response,
          400,
          "INVALID_PAYMENT_RESULT",
          "Choisissez une issue de test valide."
        );
      }

      const order = orders[mockResultMatch[1]];
      if (!order) {
        return sendError(response, 404, "ORDER_NOT_FOUND", "Commande introuvable.");
      }
      if (terminalStatuses.has(order.status)) {
        if (order.status === body.result) {
          return sendJson(response, 200, { order: safeOrder(order) });
        }
        return sendError(
          response,
          409,
          "PAYMENT_ALREADY_FINAL",
          "Cette commande a déjà reçu un résultat définitif."
        );
      }

      const previousStatus = order.status;
      const previousUpdatedAt = order.updatedAt;
      order.status = body.result;
      order.updatedAt = new Date().toISOString();
      try {
        persistOrders();
      } catch {
        order.status = previousStatus;
        order.updatedAt = previousUpdatedAt;
        return sendError(
          response,
          500,
          "ORDER_STORAGE_FAILED",
          "Le résultat du paiement n'a pas pu être enregistré. Réessayez."
        );
      }
      return sendJson(response, 200, { order: safeOrder(order) });
    }

    const orderMatch = url.pathname.match(/^\/api\/orders\/([^/]+)$/);
    if (request.method === "GET" && orderMatch) {
      const order = orders[orderMatch[1]];
      if (!order) {
        return sendError(response, 404, "ORDER_NOT_FOUND", "Commande introuvable.");
      }
      return sendJson(response, 200, { order: safeOrder(order) });
    }

    return sendError(response, 404, "API_ROUTE_NOT_FOUND", "Cette adresse API n'existe pas.");
  }

  const server = http.createServer((request, response) => {
    const url = new URL(request.url, "http://localhost");
    if (url.pathname.startsWith("/api/")) {
      handleApi(request, response, url).catch(() => {
        if (!response.headersSent) {
          sendError(
            response,
            500,
            "INTERNAL_ERROR",
            "Une erreur inattendue est survenue. Réessayez."
          );
        }
      });
      return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { Allow: "GET, HEAD" });
      response.end();
      return;
    }

    const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
    const filePath = path.resolve(publicDirectory, `.${requestedPath}`);
    if (!filePath.startsWith(`${publicDirectory}${path.sep}`)) {
      response.writeHead(403);
      response.end();
      return;
    }
    fs.readFile(filePath, (error, contents) => {
      if (error) {
        response.writeHead(404);
        response.end("Not found");
        return;
      }
      const contentTypes = {
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript; charset=utf-8"
      };
      response.writeHead(200, {
        "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Content-Security-Policy":
          "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
      });
      response.end(request.method === "HEAD" ? undefined : contents);
    });
  });
  return server;
}

if (require.main === module) {
  const server = createServer();
  const port = Number(process.env.PORT || 3000);
  server.listen(port, () => {
    console.log(`Akademia disponible sur http://localhost:${port}`);
    if (process.env.PAYMENT_MODE === "live") {
      console.warn(
        "PAYMENT_MODE=live: les paiements restent refusés tant que l'intégration MVola officielle n'est pas configurée."
      );
    }
  });
}

module.exports = { createServer };
