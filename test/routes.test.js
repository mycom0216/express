const assert = require("node:assert/strict");
const { test } = require("node:test");
const app = require("../app");

test("calculator forms, valid operations, and invalid inputs", async () => {
    const server = app.listen(0, "127.0.0.1");
    try {
        await new Promise((resolve, reject) => {
            server.once("listening", resolve);
            server.once("error", reject);
        });
        const base = "http://127.0.0.1:" + server.address().port;
        let response = await fetch(base + "/ex02Cal.html");
        assert.equal(response.status, 200);
        response = await fetch(base + "/cal?num1=7.5&num2=2.5&cal=%2F");
        assert.equal(await response.text(), "결과값: 3");
        response = await fetch(base + "/cal?num1=1&num2=0&cal=%2F");
        assert.equal(response.status, 400);
        response = await fetch(base + "/plus?num1=2bad&num2=5");
        assert.equal(response.status, 400);
        response = await fetch(base + "/Grade", {
            method: "POST",
            body: new URLSearchParams({ name: "테스트", java: "79", web: "79", android: "79", iot: "79" })
        });
        assert.equal(response.status, 200);
        assert.match(await response.text(), /학점: F/);
    } finally {
        server.close();
    }
});
