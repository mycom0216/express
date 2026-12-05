const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const app = require("../app");
let server, base;
// 포트 0은 테스트용 빈 포트를 OS가 고르게 한다. 고정 포트 충돌 없이 HTTP 요청과 응답을 실제로 검증한다.
before(async () => {
    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    base = "http://127.0.0.1:" + server.address().port;
});
after(async () => {
    if (server) await new Promise((resolve, reject) =>
        server.close(error => error ? reject(error) : resolve()));
});
async function request(path, options) {
    const response = await fetch(base + path, options);
    return { status: response.status, body: await response.text() };
}
test("addition, subtraction, multiplication and division", async () => {
    assert.match((await request("/plus?num1=2&num2=3")).body, /결과값 : 5/);
    for (const [op, expected] of [["-", 3], ["*", 10], ["/", 2.5], ["+", 7]]) {
        const r = await request("/cal?" + new URLSearchParams({num1:"5",num2:"2",cal:op}));
        assert.equal(r.status, 200);
        assert.ok(r.body.includes("결과값 : " + expected));
    }
});
test("reject malformed and unsafe input", async () => {
    for (const path of ["/plus?num1=1x&num2=2", "/plus?num1=1",
        "/cal?num1=1&num2=0&cal=%2F", "/cal?num1=1&num2=2&cal=x",
        "/plus?num1=9007199254740991&num2=1", "/plus?num1=1&num1=2&num2=3"]) {
        assert.equal((await request(path)).status, 400);
    }
});
function grade(name, score) {
    return request("/Grade", {method:"POST", body:new URLSearchParams({
        name, java:score, web:score, iot:score, android:score
    })});
}
test("grades, validation and HTML escaping", async () => {
    const r = await grade("<script>alert(1)</script>", "95");
    assert.equal(r.status, 200);
    assert.ok(r.body.includes("학점 : A+"));
    assert.ok(r.body.includes("&lt;script&gt;"));
    assert.ok(!r.body.includes("<script>"));
    assert.ok((await grade("student", "90")).body.includes("학점 : A"));
    assert.ok((await grade("student", "85")).body.includes("학점 : B+"));
    assert.ok((await grade("student", "84")).body.includes("기준 미정"));
    assert.equal((await grade("student", "101")).status, 400);
    assert.equal((await grade("", "95")).status, 400);
});
// 폼의 목적지와 필드 이름이 라우터 계약과 어긋나면 화면 입력은 가능해도 계산이 실패하므로 별도 검증한다.
test("forms are served with valid submission targets", async () => {
    for (const [path, action] of [["ex01plus.html","/plus"],["ex02Cal.html","/cal"],["ex03Grade.html","/Grade"]]) {
        const r = await request("/" + path);
        assert.equal(r.status, 200);
        assert.ok(r.body.includes('action="' + action + '"'));
        if (action === "/Grade") for (const field of ["name","java","web","iot","android"]) {
            assert.ok(r.body.includes('name="' + field + '"'));
        }
    }
});

test("the homepage links to each runnable exercise", async () => {
    const home = await request("/");
    assert.equal(home.status, 200);
    assert.match(home.body, /<html lang="ko">/);
    for (const path of ["/ex01plus.html", "/ex02Cal.html", "/ex03Grade.html"]) {
        assert.ok(home.body.includes('href="' + path + '"'));
        assert.equal((await request(path)).status, 200);
    }
});
