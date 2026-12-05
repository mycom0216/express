const express = require("express");
const path = require("node:path");
const app = express();
app.disable("x-powered-by");
// HTML 폼 본문은 쿼리 문자열과 같은 인코딩을 사용한다. 여기서 파싱한 결과를 POST 라우터가 req.body로 읽는다.
app.use(express.urlencoded({ extended: false, limit: "16kb" }));
// 정적 폼 페이지와 계산 엔드포인트를 나눈다. 라우터는 요청 데이터 검증과 결과 응답만 담당한다.
app.use(express.static(path.join(__dirname, "public")));
app.use(require("./router/router.js"));

// 직접 실행할 때만 포트를 연다. 테스트에서는 같은 앱 객체를 원하는 포트에서 실행할 수 있다.
if (require.main === module) {
    const port = process.env.PORT || 3001;
    app.listen(port, () => console.log("Listening on port " + port));
}
module.exports = app;
