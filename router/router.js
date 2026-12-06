const express = require("express");
const router = express.Router();

// HTTP 쿼리/폼 값은 대개 문자열이다. 숫자 접두사만 읽는 변환 대신 전체 문자열과 안전 정수 범위를 모두 검증한다.
function integer(value) {
    if (typeof value !== "string" || !/^[+-]?\d+$/.test(value.trim())) return null;
    const n = Number(value);
    return Number.isSafeInteger(n) ? n : null;
}
// 이 함수는 사용자 이름을 HTML 본문에 일반 텍스트로 표시하기 위한 경계다. 임의의 자바스크립트나 URL 컨텍스트 변환 함수는 아니다.
function escapeHtml(value) {
    return value.replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
}
function page(response, body, status = 200) {
    return response.status(status).type("html").send("<!doctype html><html lang=\"ko\"><meta charset=\"utf-8\"><body>" + body + "</body></html>");
}
// 폼 입력은 숫자로 보이더라도 HTTP 요청에서는 문자열입니다.
// 연산 전에 허용하는 정수 형식인지 검사하고, 생성한 HTML에 사용자 입력을 넣는 경우에는 숫자 변환과 별도로 이스케이프를 적용합니다.
function calculate(request, response, op) {
    const a = integer(request.query.num1);
    const b = integer(request.query.num2);
    if (a === null || b === null) return page(response, "정수를 입력해 주세요.", 400);
    let result;
    // 연산자는 서버가 지원하는 네 경우만 허용한다. 같은 함수가 덧셈 전용과 일반 사칙연산 경로에서 재사용된다.
    switch (op) {
        case "+": result = a + b; break;
        case "-": result = a - b; break;
        case "*": result = a * b; break;
        case "/":
            if (b === 0) return page(response, "0으로 나눌 수 없습니다.", 400);
            result = a / b; break;
        default: return page(response, "지원하지 않는 연산입니다.", 400);
    }
    // 입력 두 개가 안전 정수여도 합·곱 결과가 계산 범위를 넘을 수 있어 연산 뒤 결과를 다시 확인한다.
    if (!Number.isFinite(result) || Math.abs(result) > Number.MAX_SAFE_INTEGER) {
        return page(response, "계산 범위를 초과했습니다.", 400);
    }
    return page(response, "결과값 : " + result);
}
router.get("/plus", (req, res) => calculate(req, res, "+"));
router.get("/cal", (req, res) => calculate(req, res, req.query.cal));
router.post("/Grade", (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    // 폼의 name 속성과 서버가 찾는 키가 같아야 한다. 평균을 계산하기 전에 이름과 각 과목 점수를 따로 검증한다.
    const scores = ["java", "web", "iot", "android"].map(key => integer(body[key]));
    if (!name || name.length > 100 || scores.some(x => x === null || x < 0 || x > 100)) {
        return page(res, "이름과 0~100 사이의 정수 점수를 입력해 주세요.", 400);
    }
    const [java, web, iot, android] = scores;
    const avg = scores.reduce((a,b) => a+b, 0) / scores.length;
    // 높은 기준부터 검사해야 95점 이상이 다른 하위 조건에 먼저 걸리지 않는다. 85점 미만은 이 예제의 기준 미정 값이다.
    const grade = avg >= 95 ? "A+" : avg >= 90 ? "A" : avg >= 85 ? "B+" : "기준 미정";
    return page(res, "이름 : " + escapeHtml(name) + "<br>자바 : " + java +
        "<br>웹 : " + web + "<br>IoT : " + iot + "<br>안드로이드 : " + android +
        "<br>AVG : " + avg + "<br>학점 : " + grade);
});
module.exports = router;
