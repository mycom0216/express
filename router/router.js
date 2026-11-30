const express = require("express");
const router = express.Router();

function integer(value) {
    if (typeof value !== "string" || !/^[+-]?\d+$/.test(value.trim())) return null;
    const n = Number(value);
    return Number.isSafeInteger(n) ? n : null;
}
function escapeHtml(value) {
    return value.replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
}
function page(response, body, status = 200) {
    return response.status(status).type("html").send("<!doctype html><html lang=\"ko\"><meta charset=\"utf-8\"><body>" + body + "</body></html>");
}
function calculate(request, response, op) {
    const a = integer(request.query.num1);
    const b = integer(request.query.num2);
    if (a === null || b === null) return page(response, "정수를 입력해 주세요.", 400);
    let result;
    switch (op) {
        case "+": result = a + b; break;
        case "-": result = a - b; break;
        case "*": result = a * b; break;
        case "/":
            if (b === 0) return page(response, "0으로 나눌 수 없습니다.", 400);
            result = a / b; break;
        default: return page(response, "지원하지 않는 연산입니다.", 400);
    }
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
    const scores = ["java", "web", "iot", "android"].map(key => integer(body[key]));
    if (!name || name.length > 100 || scores.some(x => x === null || x < 0 || x > 100)) {
        return page(res, "이름과 0~100 사이의 정수 점수를 입력해 주세요.", 400);
    }
    const [java, web, iot, android] = scores;
    const avg = scores.reduce((a,b) => a+b, 0) / scores.length;
    const grade = avg >= 95 ? "A+" : avg >= 90 ? "A" : avg >= 85 ? "B+" : "기준 미정";
    return page(res, "이름 : " + escapeHtml(name) + "<br>자바 : " + java +
        "<br>웹 : " + web + "<br>IoT : " + iot + "<br>안드로이드 : " + android +
        "<br>AVG : " + avg + "<br>학점 : " + grade);
});
module.exports = router;
