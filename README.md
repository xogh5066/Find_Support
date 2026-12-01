# Support Finder — Render Web Service

1. 팩트챗 Studio에서 추천 챗봇과 검토 챗봇을 **서로 다른 모델**로 구성합니다. 추천에는 `challenge/agent-instructions.md`와 `challenge/sample-notices.md`, 검토에는 `challenge/verifier-instructions.md`를 등록합니다. 두 챗봇 모두 공유 → API 접근을 켭니다.
2. 압축을 풀어 GitHub에 올리고 Render에서 **Web Service**, Build Command `npm ci` 대신 `echo 'No dependencies'`, Start Command `npm start`, Health Check Path `/api/status`를 사용합니다. Node 22 이상을 사용하세요. 여기서 health check는 서버가 응답하는지만 확인합니다.
3. Render 환경변수에 `FACTCHAT_BASE_URL`(Gateway 연결 정보의 Base URL), `FACTCHAT_PRIMARY_ID`, `FACTCHAT_VERIFIER_ID`(서로 다른 챗봇 ID), `FACTCHAT_PRIMARY_KEY`, 선택 `FACTCHAT_VERIFIER_KEY`(생략 시 1차 키 사용)를 설정합니다. 키를 브라우저나 채팅에 넣지 마세요.
4. 배포 주소에서 상담 카드에 상황을 입력해 진단합니다. 상태 표시의 ‘설정됨’은 외부 API 인증 성공을 뜻하지 않습니다. 실제 클릭과 두 결과를 확인하세요. 한 요청은 추천 뒤 검토를 순차 실행합니다. 서버 제한은 인스턴스당 분당 12건·동시 3건입니다.

가상 공고 20건. 실제 신청 불가. 입력과 결과는 서버에서 별도 파일에 저장하지 않습니다. 브라우저에 추가한 메모와 저장된 진단 정보가 남을 수 있습니다. `npm test`는 모의 응답 단위 테스트이며 실제 Studio 호출은 키와 권한을 설정한 뒤 확인해야 합니다.
