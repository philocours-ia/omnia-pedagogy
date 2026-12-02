const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createServer } = require("../src/server");

async function withServer(run, options = {}) {
  const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "akademia-test-"));
  const server = createServer({ dataDirectory, ...options });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    await run(baseUrl, dataDirectory);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    );
    fs.rmSync(dataDirectory, { recursive: true, force: true });
  }
}

test("Terminale is one class with verified disciplines and no series groups", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/bootstrap`);
    const data = await response.json();

    assert.equal(data.class.name, "Terminale");
    assert.equal(data.class.grouping, "unique");
    assert.equal(data.subjects.length, 13);
    assert.equal(data.subjects.some((subject) => "series" in subject), false);
    assert.equal(data.courses.every((course) => course.label.includes("synthétique")), true);
  });
});

test("invalid MVola numbers are rejected before creating an order", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId: "fiche-demonstration",
        phone: "123"
      })
    });

    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, "INVALID_PHONE");
  });
});

test("mock orders persist and cannot change after a final payment result", async () => {
  await withServer(async (baseUrl, dataDirectory) => {
    const createResponse = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId: "fiche-demonstration",
        phone: "034 12 345 67"
      })
    });
    assert.equal(createResponse.status, 201);
    const { order } = await createResponse.json();
    assert.equal(order.status, "pending");
    assert.equal(order.paymentMode, "mock");
    assert.equal("phone" in order, false);

    const failResponse = await fetch(`${baseUrl}/api/orders/${order.id}/mock-result`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ result: "failed" })
    });
    assert.equal(failResponse.status, 200);
    assert.equal((await failResponse.json()).order.status, "failed");

    const conflictResponse = await fetch(`${baseUrl}/api/orders/${order.id}/mock-result`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ result: "paid" })
    });
    assert.equal(conflictResponse.status, 409);

    const persistedOrders = JSON.parse(
      fs.readFileSync(path.join(dataDirectory, "orders.json"), "utf8")
    );
    assert.equal(persistedOrders[order.id].status, "failed");
  });
});

test("mock payment can be confirmed and repeated results are idempotent", async () => {
  await withServer(async (baseUrl) => {
    const createResponse = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId: "fiche-demonstration",
        phone: "261341234567"
      })
    });
    const { order } = await createResponse.json();

    const paidResponse = await fetch(`${baseUrl}/api/orders/${order.id}/mock-result`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ result: "paid" })
    });
    assert.equal((await paidResponse.json()).order.status, "paid");

    const repeatResponse = await fetch(`${baseUrl}/api/orders/${order.id}/mock-result`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ result: "paid" })
    });
    assert.equal(repeatResponse.status, 200);
  });
});

test("live mode refuses to create an order rather than simulating MVola", async () => {
  await withServer(
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: "fiche-demonstration",
          phone: "034 12 345 67"
        })
      });
      assert.equal(response.status, 503);
      assert.equal((await response.json()).error.code, "MVOLA_NOT_CONFIGURED");
    },
    { paymentMode: "live" }
  );
});
