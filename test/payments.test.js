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

test("Terminale has one shared class with PE T12 subjects and no series groups", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/bootstrap`);
    const data = await response.json();

    assert.equal(data.class.name, "Terminale");
    assert.equal(data.class.grouping, "unique");
    assert.equal(data.subjects.length, 12);
    assert.equal(data.subjects.some((subject) => "series" in subject), false);
    assert.deepEqual(data.curriculum.chapterWeeklyHoursByTrack, {
      L: 39,
      S: 39,
      OSE: 40
    });
    assert.deepEqual(data.curriculum.publishedWeeklyHoursByTrack, {
      L: 39,
      S: 39,
      OSE: 39
    });
    assert.ok(data.curriculum.discrepancy.includes("40 h en OSE"));
    assert.equal(data.courses.length, 12);
    for (const course of data.courses) {
      assert.equal(
        course.weeklySessions.twoHourSessions * 120 +
          course.weeklySessions.remainderMinutes,
        course.unifiedWeeklyMinutes
      );
      for (const lesson of course.lessons) {
        assert.equal(
          lesson.unifiedSessions.twoHourSessions * 120 +
            lesson.unifiedSessions.remainderMinutes,
          lesson.unifiedMinutes
        );
        assert.equal(
          lesson.unifiedMinutes,
          Math.round(
            ["L", "S", "OSE"].reduce(
              (total, track) => total + (lesson.hoursByTrack[track] || 0) * 60,
              0
            ) / 3
          )
        );
      }
    }

    const subjectsWithoutLessonDurations = data.subjects.filter(
      (subject) => subject.lessons.length === 0
    );
    assert.equal(subjectsWithoutLessonDurations.length, 3);
    assert.ok(subjectsWithoutLessonDurations.every((subject) => subject.unscheduledReason));
  });
});

test("PE T12 lesson source totals are preserved and remainders are not rounded up", async () => {
  await withServer(async (baseUrl) => {
    const data = await (await fetch(`${baseUrl}/api/bootstrap`)).json();
    const totalsByName = new Map(
      data.courses.map((course) => [
        data.subjects.find((subject) => subject.id === course.subjectId).name,
        ["L", "S", "OSE"].map((track) =>
          course.lessons.reduce(
            (total, lesson) => total + (lesson.hoursByTrack[track] || 0),
            0
          )
        )
      ])
    );

    assert.deepEqual(totalsByName.get("Français"), [165, 95, 95]);
    assert.deepEqual(totalsByName.get("Mathématiques"), [44, 195, 192]);
    assert.deepEqual(totalsByName.get("Sciences physiques"), [66, 198, 99]);
    assert.deepEqual(totalsByName.get("Histoire"), [50, 31, 50]);
    assert.deepEqual(totalsByName.get("Géographie"), [57, 37, 57]);
    assert.deepEqual(totalsByName.get("Sciences économiques et sociales"), [70, 66, 165]);
    assert.deepEqual(totalsByName.get("Éducation physique et sportive"), [56, 56, 56]);
    assert.deepEqual(totalsByName.get("Philosophie"), [200, 102, 102]);

    const shortRemainder = data.courses
      .flatMap((course) => course.lessons)
      .find((lesson) => lesson.unifiedMinutes % 120 > 0);
    assert.ok(shortRemainder);
    assert.ok(shortRemainder.unifiedSessions.remainderMinutes > 0);
    assert.ok(shortRemainder.unifiedSessions.remainderMinutes < 120);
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
