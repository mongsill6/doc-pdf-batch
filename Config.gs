/**
 * doc-pdf-batch 설정
 * 사용 전 SOURCE_FOLDER_ID와 OUTPUT_FOLDER_ID를 설정하세요.
 */
const CONFIG = {
  // Google Drive 폴더 ID
  SOURCE_FOLDER_ID: '',      // 변환할 Docs가 있는 폴더
  OUTPUT_FOLDER_ID: '',      // PDF 출력 폴더 (비어있으면 자동 생성)
  OUTPUT_FOLDER_NAME: 'PDF_Output',  // 자동 생성 시 폴더명

  // 파일명 패턴
  // {name}: 원본 파일명, {date}: YYYYMMDD, {suffix}: 접미사
  FILENAME_PATTERN: '{name}_{date}.pdf',
  FILENAME_SUFFIX: '',       // 선택적 접미사

  // 변환 옵션
  SKIP_ALREADY_CONVERTED: true,  // 이미 변환된 파일 스킵
  LOG_SHEET_NAME: '변환로그',     // 로그 시트 이름

  // PDF 옵션 (Drive API export 파라미터)
  PDF_OPTIONS: {
    size: 'A4',        // A4, Letter, Legal
    portrait: true,    // true: 세로, false: 가로
    fitWidth: true,    // 너비 맞춤
    gridlines: false,  // 그리드라인 표시
  }
};
