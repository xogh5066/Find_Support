# 시연용 가상 공고 20건 · 실제 신청 불가

## sch-life-01 · [샘플] 대학생 생활비 장학금

```json
{
  "id": "sch-life-01",
  "name": "[샘플] 대학생 생활비 장학금",
  "category": "장학금",
  "provider": "중앙정부",
  "org": "예시 교육부",
  "amount": "학기당 최대 150만원",
  "statuses": [
    "대학생",
    "휴학생"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": [
    1500000,
    2500000,
    3200000,
    3900000
  ],
  "extraPerMember": 600000,
  "applyStart": "2026-11-01",
  "applyEnd": "2026-12-03",
  "recurring": false,
  "updatedAt": "2026-11-20",
  "channel": "온라인 포털 신청",
  "reviewer": "장학심사위원회 (소득·재학 확인)",
  "docs": [
    {
      "name": "재학증명서",
      "how": "학교 포털 또는 학생증명 발급기에서 출력"
    },
    {
      "name": "소득증빙서류",
      "how": "홈택스 소득금액증명 또는 건강보험 자격득실확인서"
    }
  ],
  "steps": [
    "자격 사전확인",
    "온라인 신청서 작성",
    "서류 업로드",
    "심사 후 결과 확인"
  ],
  "rejectReasons": [
    "소득 기준 초과",
    "재학 확인 불가",
    "서류 누락"
  ]
}
```

## sch-gpa-02 · [샘플] 성적우수 장학금

```json
{
  "id": "sch-gpa-02",
  "name": "[샘플] 성적우수 장학금",
  "category": "장학금",
  "provider": "재단",
  "org": "예시 장학재단",
  "amount": "학기당 200만원",
  "statuses": [
    "대학생"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": 3.5,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": "2026-11-15",
  "applyEnd": "2026-12-20",
  "recurring": false,
  "updatedAt": "2026-11-10",
  "channel": "재단 홈페이지 신청",
  "reviewer": "재단 선발위원회 (성적 평가)",
  "docs": [
    {
      "name": "성적증명서",
      "how": "학교 포털에서 발급 (직전 학기 기준)"
    },
    {
      "name": "재학증명서",
      "how": "학교 포털 또는 발급기"
    }
  ],
  "steps": [
    "성적 기준 확인",
    "온라인 신청",
    "추천서 제출(선택)",
    "선발 결과 확인"
  ],
  "rejectReasons": [
    "학점 기준 미달",
    "신청 기간 초과",
    "성적증명서 기준 학기 불일치"
  ]
}
```

## sch-bus-03 · [샘플] 부산 지역인재 장학금

```json
{
  "id": "sch-bus-03",
  "name": "[샘플] 부산 지역인재 장학금",
  "category": "장학금",
  "provider": "지자체",
  "org": "예시 부산시",
  "amount": "학기당 100만원",
  "statuses": [
    "대학생"
  ],
  "regions": [
    "부산"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": "2026-11-20",
  "applyEnd": "2026-12-20",
  "recurring": false,
  "updatedAt": "2026-11-22",
  "channel": "지자체 복지 포털",
  "reviewer": "시 장학위원회 (거주지·재학 확인)",
  "docs": [
    {
      "name": "주민등록등본",
      "how": "정부24 또는 주민센터 발급"
    },
    {
      "name": "재학증명서",
      "how": "학교 포털 발급"
    }
  ],
  "steps": [
    "거주지 확인",
    "지자체 포털 신청",
    "서류 제출",
    "결과 발표"
  ],
  "rejectReasons": [
    "거주지 요건 미충족",
    "주소지 확인 불가"
  ]
}
```

## sch-work-04 · [샘플] 교내 근로장학

```json
{
  "id": "sch-work-04",
  "name": "[샘플] 교내 근로장학",
  "category": "장학금",
  "provider": "학교",
  "org": "예시 대학교",
  "amount": "시간당 최저임금 이상 (학기 중 근로)",
  "statuses": [
    "대학생",
    "대학원생"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": null,
  "applyEnd": null,
  "recurring": true,
  "updatedAt": "2026-11-25",
  "channel": "학교 학생지원팀 방문 또는 포털",
  "reviewer": "학과 행정팀",
  "docs": [
    {
      "name": "통장사본",
      "how": "은행 앱에서 계좌 사본 이미지 저장"
    },
    {
      "name": "학생증",
      "how": "재학 중인 학교의 학생증 사본"
    }
  ],
  "steps": [
    "학교 공지 확인",
    "근로 희망 부서 신청",
    "면접(선택)",
    "배정 후 근로 시작"
  ],
  "rejectReasons": [
    "근무 시간 충돌",
    "다른 장학과 중복 수혜 제한"
  ]
}
```

## sch-grad-05 · [샘플] 대학원 연구장학

```json
{
  "id": "sch-grad-05",
  "name": "[샘플] 대학원 연구장학",
  "category": "장학금",
  "provider": "민간기관",
  "org": "예시 학술재단",
  "amount": "월 30만원 (최대 2년)",
  "statuses": [
    "대학원생"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": 3,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": "2026-12-01",
  "applyEnd": "2027-01-10",
  "recurring": false,
  "updatedAt": "2026-11-27",
  "channel": "재단 온라인 접수",
  "reviewer": "지도교수 추천 + 재단 심사",
  "docs": [
    {
      "name": "연구계획서",
      "how": "지정 양식 다운로드 후 작성"
    },
    {
      "name": "지도교수 추천서",
      "how": "지도교수에게 요청 (2주 전 권장)"
    },
    {
      "name": "성적증명서",
      "how": "학교 포털 발급"
    }
  ],
  "steps": [
    "연구계획서 작성",
    "교수 추천서 요청",
    "온라인 접수",
    "면접 심사"
  ],
  "rejectReasons": [
    "연구계획서 미흡",
    "추천서 기한 초과",
    "학점 기준 미달"
  ]
}
```

## sch-high-06 · [샘플] 고교생 진로 장학

```json
{
  "id": "sch-high-06",
  "name": "[샘플] 고교생 진로 장학",
  "category": "장학금",
  "provider": "재단",
  "org": "예시 교육재단",
  "amount": "연 120만원",
  "statuses": [
    "고등학생"
  ],
  "regions": [
    "전국"
  ],
  "grades": [
    1,
    2,
    3
  ],
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": [
    2000000,
    3000000,
    3800000,
    4500000
  ],
  "extraPerMember": 500000,
  "applyStart": "2026-11-10",
  "applyEnd": "2026-12-07",
  "recurring": false,
  "updatedAt": "2026-11-12",
  "channel": "재단 홈페이지 신청",
  "reviewer": "재단 심사팀 (소득·진로계획 확인)",
  "docs": [
    {
      "name": "진로계획서",
      "how": "지정 양식 작성 (1쪽)"
    },
    {
      "name": "소득증빙서류",
      "how": "건강보험 자격득실확인서"
    }
  ],
  "steps": [
    "진로계획서 작성",
    "온라인 신청",
    "서류 제출",
    "결과 발표"
  ],
  "rejectReasons": [
    "소득 기준 초과",
    "진로계획서 미제출"
  ]
}
```

## sch-hope-07 · [샘플] 청년 희망 장학금

```json
{
  "id": "sch-hope-07",
  "name": "[샘플] 청년 희망 장학금",
  "category": "장학금",
  "provider": "중앙정부",
  "org": "예시 청년정책국",
  "amount": "연 300만원",
  "statuses": [
    "대학생",
    "휴학생",
    "졸업·취업준비"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": 19,
  "maxAge": 34,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": "2026-10-01",
  "applyEnd": "2026-11-25",
  "recurring": false,
  "updatedAt": "2026-11-05",
  "channel": "온라인 포털 신청",
  "reviewer": "청년정책 심사위원회",
  "docs": [
    {
      "name": "신분증 사본",
      "how": "주민등록증 또는 운전면허증 사본"
    }
  ],
  "steps": [
    "자격 확인",
    "온라인 신청",
    "결과 확인"
  ],
  "rejectReasons": [
    "신청 기간 초과",
    "나이 기준 불일치"
  ]
}
```

## sch-single-08 · [샘플] 한부모 가정 장학금

```json
{
  "id": "sch-single-08",
  "name": "[샘플] 한부모 가정 장학금",
  "category": "장학금",
  "provider": "지자체",
  "org": "예시 서울시",
  "amount": "학기당 80만원",
  "statuses": [
    "고등학생",
    "대학생"
  ],
  "regions": [
    "서울",
    "경기"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": [
    "한부모 가정"
  ],
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": "2026-11-01",
  "applyEnd": "2026-12-31",
  "recurring": false,
  "updatedAt": "2026-11-18",
  "channel": "지자체 복지 포털",
  "reviewer": "복지과 심사 (가족관계증명 확인)",
  "docs": [
    {
      "name": "가족관계증명서",
      "how": "정부24 발급"
    },
    {
      "name": "주민등록등본",
      "how": "정부24 또는 주민센터"
    }
  ],
  "steps": [
    "가구 유형 확인",
    "온라인 신청",
    "가족관계 확인",
    "지급"
  ],
  "rejectReasons": [
    "가족관계 증명 불일치",
    "거주지 요건 미충족"
  ]
}
```

## house-rent-09 · [샘플] 청년 전월세 보증금 지원

```json
{
  "id": "house-rent-09",
  "name": "[샘플] 청년 전월세 보증금 지원",
  "category": "주거지원",
  "provider": "중앙정부",
  "org": "예시 주거공사",
  "amount": "보증금 대출 이자 지원 (최대 1억원 한도)",
  "statuses": [
    "대학원생",
    "졸업·취업준비",
    "대학생"
  ],
  "regions": [
    "서울",
    "경기",
    "인천"
  ],
  "grades": null,
  "minAge": 19,
  "maxAge": 34,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": [
    2000000,
    3300000,
    4200000,
    5000000
  ],
  "extraPerMember": 700000,
  "applyStart": "2026-12-10",
  "applyEnd": "2027-01-15",
  "recurring": false,
  "updatedAt": "2026-11-28",
  "channel": "주거 포털 온라인 신청",
  "reviewer": "주거공사 심사 (소득·임대차계약 확인)",
  "docs": [
    {
      "name": "임대차계약서",
      "how": "계약 체결 후 확정일자 받은 사본"
    },
    {
      "name": "주민등록등본",
      "how": "정부24 발급"
    },
    {
      "name": "소득증빙서류",
      "how": "홈택스 또는 건강보험 자격득실확인서"
    }
  ],
  "steps": [
    "자격 사전진단",
    "온라인 신청",
    "임대차계약 확인",
    "대출 실행"
  ],
  "rejectReasons": [
    "계약서 확정일자 누락",
    "소득 기준 초과",
    "보증금 한도 초과"
  ]
}
```

## house-dorm-10 · [샘플] 기숙사 입사 지원

```json
{
  "id": "house-dorm-10",
  "name": "[샘플] 기숙사 입사 지원",
  "category": "주거지원",
  "provider": "학교",
  "org": "예시 대학교",
  "amount": "월 임대료 일부 지원",
  "statuses": [
    "대학생",
    "대학원생"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": "2026-11-10",
  "applyEnd": "2026-12-01",
  "recurring": false,
  "updatedAt": "2026-11-18",
  "channel": "학교 기숙사 포털",
  "reviewer": "기숙사 운영위원회 (거리·소득 점수)",
  "docs": [
    {
      "name": "재학증명서",
      "how": "학교 포털 발급"
    }
  ],
  "steps": [
    "기숙사 공고 확인",
    "포털 신청",
    "선발 결과 확인",
    "입사 서류 제출"
  ],
  "rejectReasons": [
    "신청 기간 초과",
    "거리 점수 부족"
  ]
}
```

## house-local-11 · [샘플] 부산 청년 월세 지원

```json
{
  "id": "house-local-11",
  "name": "[샘플] 부산 청년 월세 지원",
  "category": "주거지원",
  "provider": "지자체",
  "org": "예시 부산시",
  "amount": "월 최대 20만원, 최대 12개월",
  "statuses": [
    "대학생",
    "졸업·취업준비"
  ],
  "regions": [
    "부산"
  ],
  "grades": null,
  "minAge": 19,
  "maxAge": 34,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": [
    1800000,
    3000000,
    3800000,
    4500000
  ],
  "extraPerMember": 600000,
  "applyStart": "2026-11-20",
  "applyEnd": "2026-12-15",
  "recurring": false,
  "updatedAt": "2026-11-24",
  "channel": "지자체 복지 포털",
  "reviewer": "시 주거복지과 (거주·소득 확인)",
  "docs": [
    {
      "name": "월세 계약서",
      "how": "임대인과 체결한 계약서 사본"
    },
    {
      "name": "주민등록등본",
      "how": "정부24 발급"
    },
    {
      "name": "통장사본",
      "how": "월세 이체 내역이 보이는 통장 사본"
    }
  ],
  "steps": [
    "자격 진단",
    "포털 신청",
    "서류 제출",
    "매월 지원금 지급"
  ],
  "rejectReasons": [
    "월세 이체 내역 부족",
    "부산 거주 요건 미충족"
  ]
}
```

## house-single-12 · [샘플] 1인 가구 임대료 지원

```json
{
  "id": "house-single-12",
  "name": "[샘플] 1인 가구 임대료 지원",
  "category": "주거지원",
  "provider": "재단",
  "org": "예시 주거재단",
  "amount": "월 최대 15만원",
  "statuses": [
    "졸업·취업준비",
    "대학생"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": [
    "1인 가구"
  ],
  "incomeLimits": [
    1500000
  ],
  "extraPerMember": 0,
  "applyStart": null,
  "applyEnd": null,
  "recurring": true,
  "updatedAt": "2026-10-30",
  "channel": "재단 홈페이지 상시 접수",
  "reviewer": "재단 심사팀",
  "docs": [
    {
      "name": "임대차계약서",
      "how": "계약서 사본"
    },
    {
      "name": "소득증빙서류",
      "how": "건강보험 자격득실확인서"
    }
  ],
  "steps": [
    "자격 확인",
    "상시 접수",
    "심사",
    "지원금 지급"
  ],
  "rejectReasons": [
    "1인 가구 증빙 부족",
    "소득 기준 초과"
  ]
}
```

## house-emergency-13 · [샘플] 주거 안정 긴급 지원

```json
{
  "id": "house-emergency-13",
  "name": "[샘플] 주거 안정 긴급 지원",
  "category": "긴급지원",
  "provider": "중앙정부",
  "org": "예시 복지부",
  "amount": "최대 300만원 (1회)",
  "statuses": [
    "고등학생",
    "대학생",
    "대학원생",
    "휴학생",
    "졸업·취업준비"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": [
    1200000,
    1900000,
    2500000,
    3000000
  ],
  "extraPerMember": 400000,
  "applyStart": "2026-11-15",
  "applyEnd": "2026-12-28",
  "recurring": false,
  "updatedAt": "2026-11-26",
  "channel": "주민센터 방문 또는 온라인",
  "reviewer": "지역 복지위원회 (사유·소득 심사)",
  "docs": [
    {
      "name": "퇴거 통보서 또는 사유서",
      "how": "집주인 통보 문자 캡처 또는 사유서 양식"
    },
    {
      "name": "소득증빙서류",
      "how": "주민센터 상담 시 안내"
    }
  ],
  "steps": [
    "주민센터 상담",
    "사유 확인",
    "신청서 제출",
    "심사 후 지원"
  ],
  "rejectReasons": [
    "긴급성 입증 부족",
    "소득 기준 초과"
  ]
}
```

## emer-living-14 · [샘플] 긴급 생활비 지원

```json
{
  "id": "emer-living-14",
  "name": "[샘플] 긴급 생활비 지원",
  "category": "긴급지원",
  "provider": "지자체",
  "org": "예시 시청",
  "amount": "1회 최대 50만원",
  "statuses": [
    "고등학생",
    "대학생",
    "대학원생",
    "휴학생",
    "졸업·취업준비"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": null,
  "applyEnd": null,
  "recurring": true,
  "updatedAt": "2026-11-01",
  "channel": "주민센터 또는 지자체 콜센터",
  "reviewer": "사회복지사 상담 후 결정",
  "docs": [
    {
      "name": "신분증",
      "how": "주민등록증 또는 모바일 신분증"
    }
  ],
  "steps": [
    "상담 신청",
    "생활 어려움 확인",
    "지원 결정"
  ],
  "rejectReasons": [
    "위기 사유 입증 어려움"
  ]
}
```

## emer-food-15 · [샘플] 긴급 식료품 지원

```json
{
  "id": "emer-food-15",
  "name": "[샘플] 긴급 식료품 지원",
  "category": "긴급지원",
  "provider": "민간기관",
  "org": "예시 나눔재단",
  "amount": "식료품 꾸러미 (월 1회)",
  "statuses": [
    "고등학생",
    "대학생",
    "대학원생",
    "휴학생",
    "졸업·취업준비"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": [
    1000000,
    1600000,
    2100000,
    2500000
  ],
  "extraPerMember": 400000,
  "applyStart": null,
  "applyEnd": null,
  "recurring": true,
  "updatedAt": "2026-10-15",
  "channel": "재단 온라인 신청",
  "reviewer": "재단 자원봉사 심사",
  "docs": [
    {
      "name": "신분증 사본",
      "how": "신청자 본인 확인용"
    }
  ],
  "steps": [
    "온라인 신청",
    "수령 장소 선택",
    "꾸러미 수령"
  ],
  "rejectReasons": [
    "소득 기준 초과",
    "수령 장소 미선택"
  ]
}
```

## emer-medical-16 · [샘플] 긴급 의료비 지원

```json
{
  "id": "emer-medical-16",
  "name": "[샘플] 긴급 의료비 지원",
  "category": "긴급지원",
  "provider": "중앙정부",
  "org": "예시 보건복지부",
  "amount": "본인부담금 일부 지원",
  "statuses": [
    "고등학생",
    "대학생",
    "대학원생",
    "휴학생",
    "졸업·취업준비"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": "2026-11-20",
  "applyEnd": "2026-12-09",
  "recurring": false,
  "updatedAt": "2026-11-21",
  "channel": "건강보험공단 또는 보건소",
  "reviewer": "보건소 심사",
  "docs": [
    {
      "name": "진료비 영수증",
      "how": "병원에서 발급"
    },
    {
      "name": "진단서",
      "how": "담당 병원 발급"
    }
  ],
  "steps": [
    "진료비 영수증 준비",
    "보건소 신청",
    "심사",
    "지원금 입금"
  ],
  "rejectReasons": [
    "진단서 누락",
    "진료 기간 초과"
  ]
}
```

## trans-17 · [샘플] 대중교통 할인 지원

```json
{
  "id": "trans-17",
  "name": "[샘플] 대중교통 할인 지원",
  "category": "교통비 지원",
  "provider": "지자체",
  "org": "예시 서울시",
  "amount": "월 정기권 할인 지원",
  "statuses": [
    "고등학생",
    "대학생",
    "대학원생"
  ],
  "regions": [
    "서울",
    "경기"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": null,
  "applyEnd": null,
  "recurring": true,
  "updatedAt": "2026-11-08",
  "channel": "교통카드 앱 등록",
  "reviewer": "자동 등록 (재학 확인)",
  "docs": [
    {
      "name": "재학증명서",
      "how": "학교 포털 발급"
    }
  ],
  "steps": [
    "교통카드 앱 로그인",
    "재학 인증",
    "할인 적용"
  ],
  "rejectReasons": [
    "재학 인증 실패",
    "거주지 불일치"
  ]
}
```

## trans-18 · [샘플] 취업준비생 교통비 지원

```json
{
  "id": "trans-18",
  "name": "[샘플] 취업준비생 교통비 지원",
  "category": "교통비 지원",
  "provider": "민간기관",
  "org": "예시 취업지원센터",
  "amount": "월 최대 10만원",
  "statuses": [
    "졸업·취업준비"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": null,
  "employment": "unemployed",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": "2026-11-25",
  "applyEnd": "2026-12-05",
  "recurring": false,
  "updatedAt": "2026-11-25",
  "channel": "센터 온라인 접수",
  "reviewer": "취업지원센터 심사",
  "docs": [
    {
      "name": "구직활동 확인서",
      "how": "고용센터 또는 워크넷에서 출력"
    },
    {
      "name": "신분증 사본",
      "how": "본인 확인용"
    }
  ],
  "steps": [
    "구직 등록",
    "온라인 접수",
    "심사",
    "월별 지급"
  ],
  "rejectReasons": [
    "취업 상태 확인 불가",
    "구직활동 증빙 부족"
  ]
}
```

## living-19 · [샘플] 학자금 이자 지원

```json
{
  "id": "living-19",
  "name": "[샘플] 학자금 이자 지원",
  "category": "생활비 지원",
  "provider": "학교",
  "org": "예시 대학교",
  "amount": "학자금 대출 이자 전액 지원",
  "statuses": [
    "대학생",
    "대학원생"
  ],
  "regions": [
    "전국"
  ],
  "grades": null,
  "minAge": null,
  "maxAge": null,
  "minGpa": 2,
  "employment": "any",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": "2026-12-01",
  "applyEnd": "2027-02-28",
  "recurring": false,
  "updatedAt": "2026-11-29",
  "channel": "학교 학생지원팀 신청",
  "reviewer": "학생지원팀 (학점·대출 확인)",
  "docs": [
    {
      "name": "학자금 대출 확인서",
      "how": "대출기관 앱 또는 홈페이지 발급"
    },
    {
      "name": "성적증명서",
      "how": "학교 포털 발급"
    }
  ],
  "steps": [
    "대출 내역 확인",
    "학교 신청",
    "심사",
    "이자 환급"
  ],
  "rejectReasons": [
    "학점 기준 미달",
    "대출 내역 불일치"
  ]
}
```

## living-20 · [샘플] 청년 생활지원금

```json
{
  "id": "living-20",
  "name": "[샘플] 청년 생활지원금",
  "category": "생활비 지원",
  "provider": "지자체",
  "org": "예시 대전시",
  "amount": "월 30만원, 3개월",
  "statuses": [
    "졸업·취업준비",
    "휴학생"
  ],
  "regions": [
    "대전",
    "세종",
    "충남"
  ],
  "grades": null,
  "minAge": 19,
  "maxAge": 34,
  "minGpa": null,
  "employment": "unemployed",
  "householdTypes": null,
  "incomeLimits": null,
  "extraPerMember": 0,
  "applyStart": "2026-11-20",
  "applyEnd": "2026-12-07",
  "recurring": false,
  "updatedAt": "2026-11-23",
  "channel": "지자체 청년 포털",
  "reviewer": "청년정책과 심사 (구직 상태 확인)",
  "docs": [
    {
      "name": "구직활동 확인서",
      "how": "고용센터 또는 워크넷 출력"
    },
    {
      "name": "주민등록등본",
      "how": "정부24 발급"
    }
  ],
  "steps": [
    "자격 확인",
    "포털 신청",
    "구직 증빙 제출",
    "3개월간 지급"
  ],
  "rejectReasons": [
    "취업 상태 확인 불가",
    "거주지 요건 미충족"
  ]
}
```