# express
Express 수업용 계산기 및 성적 확인 서버입니다.

## 실행
Node.js 22에서 `npm ci`, `npm start`를 실행합니다. 기본 포트는 3001이며 PORT로 변경할 수 있습니다.
- http://localhost:3001/ — 실습 선택
- http://localhost:3001/ex01plus.html — 덧셈
- http://localhost:3001/ex02Cal.html — 사칙연산
- http://localhost:3001/ex03Grade.html — 성적 확인

기존 학점 기준 A+ (95 이상), A (90 이상), B+ (85 이상)를 유지합니다. 85 미만은 원래 기준이 없으므로 기준 미정으로 표시합니다.
입력 오류는 HTTP 400, 이름은 HTML 이스케이프 처리합니다.

## 테스트
`npm test`는 임시 포트에서 실제 HTTP 서버를 시작하여 계산, 입력 오류, 성적, HTML 이스케이프 및 폼을 검증합니다. GitHub Actions가 push/PR마다 실행합니다.
학습용 프로젝트이며 운영 서비스 인증이나 의존성 보안 검토는 별도입니다.
