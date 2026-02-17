# 📄 doc-pdf-batch

Google Docs를 PDF로 일괄 변환하는 Google Apps Script 프로젝트입니다.

## 주요 기능

- **폴더 스캔**: 지정 폴더 내 모든 Google Docs 자동 탐색
- **PDF 변환**: Drive API를 통한 고품질 PDF export
- **출력 관리**: 출력 폴더 자동 생성, 파일명 포맷팅 (원본명_날짜.pdf)
- **중복 방지**: 이미 변환된 파일 자동 스킵
- **변환 로그**: 스프레드시트에 변환 이력 자동 기록
- **커스텀 메뉴**: 스프레드시트 메뉴에서 원클릭 실행

## 설치 방법

1. [Google Apps Script](https://script.google.com)에서 새 프로젝트 생성
2. `Code.gs`와 `Config.gs` 파일 추가
3. `Config.gs`에서 `SOURCE_FOLDER_ID` 설정
4. 스프레드시트에 바인딩하여 사용

## 설정

`Config.gs`에서 다음 항목을 설정합니다:

| 항목 | 설명 | 기본값 |
|------|------|--------|
| `SOURCE_FOLDER_ID` | 변환할 Docs가 있는 폴더 ID | (필수) |
| `OUTPUT_FOLDER_ID` | PDF 저장 폴더 ID | (자동 생성) |
| `FILENAME_PATTERN` | 파일명 패턴 | `{name}_{date}.pdf` |
| `SKIP_ALREADY_CONVERTED` | 중복 변환 방지 | `true` |

### 파일명 패턴 변수

- `{name}` — 원본 파일명
- `{date}` — 변환일 (YYYYMMDD)
- `{suffix}` — 사용자 지정 접미사

## 사용 방법

1. 바인딩된 스프레드시트를 열면 **📄 PDF 변환** 메뉴가 나타남
2. **전체 변환 실행** 클릭
3. 진행률 토스트 알림으로 진행 상태 확인
4. 완료 후 결과 요약 다이얼로그 확인
5. `변환로그` 시트에서 상세 이력 확인

## 이커머스 활용 예시

### 📋 계약서 일괄 PDF화
입점 업체 계약서를 Google Docs로 작성 후, 월말에 일괄 PDF 변환하여 전자문서 보관.

### 📦 제품 스펙시트 배포
제품별 스펙시트를 Docs로 관리하고, 거래처 배포 시 PDF로 일괄 변환.

### 📊 주간 리포트 아카이브
주간 매출/운영 리포트를 매주 PDF로 아카이브하여 읽기 전용 보관.

### 🧾 거래명세서 자동 생성
거래명세서 템플릿에서 생성된 Docs를 PDF로 변환하여 거래처에 자동 발송.

## 라이선스

MIT License
