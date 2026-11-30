const express = require("express");
const router = express.Router();

function numberFrom(value) {
    if (typeof value !== "string" || value.trim() === "") return NaN;
    return Number(value);
}

function calculate(request, response, operator) {
    const first = numberFrom(request.query.num1);
    const second = numberFrom(request.query.num2);
    if (!Number.isFinite(first) || !Number.isFinite(second)) {
        return response.status(400).type("text").send("두 개의 숫자를 입력하세요.");
    }

    let result;
    switch (operator) {
        case "+": result = first + second; break;
        case "-": result = first - second; break;
        case "*": result = first * second; break;
        case "/":
            if (second === 0) return response.status(400).type("text").send("0으로 나눌 수 없습니다.");
            result = first / second;
            break;
        default: return response.status(400).type("text").send("연산을 선택하세요.");
    }
    if (!Number.isFinite(result)) return response.status(400).type("text").send("계산 범위를 초과했습니다.");
    return response.type("text").send("결과값: " + result);
}

router.get("/plus", (request, response) => calculate(request, response, "+"));
router.get("/cal", (request, response) => calculate(request, response, request.query.cal));

router.post("/Grade", (request, response) => {
    const { name, java, web, android, iot } = request.body ?? {};
    const scores = [java, web, android, iot].map(numberFrom);
    if (typeof name !== "string" || !name.trim() ||
        scores.some(score => !Number.isInteger(score) || score < 0 || score > 100)) {
        return response.status(400).type("text").send("이름과 0~100 사이의 정수 점수를 입력하세요.");
    }

    const avg = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    const grade = avg >= 95 ? "A+" : avg >= 90 ? "A" : avg >= 85 ? "B+" : avg >= 80 ? "B" : "F";
    return response.type("text").send([
        "이름: " + name.trim(),
        "Java: " + scores[0],
        "Web: " + scores[1],
        "Android: " + scores[2],
        "IoT: " + scores[3],
        "평균: " + avg,
        "학점: " + grade
    ].join("\n"));
});

module.exports = router;
