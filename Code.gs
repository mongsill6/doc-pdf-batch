/**
 * doc-pdf-batch
 * Google Docs를 PDF로 일괄 변환하는 Apps Script
 */

// ─── 커스텀 메뉴 ───
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('📄 PDF 변환')
    .addItem('전체 변환 실행', 'convertAllDocsToPdf')
    .addItem('설정 확인', 'showConfig')
    .addToUi();
}

// ─── 메인 변환 함수 ───
function convertAllDocsToPdf() {
  const ui = SpreadsheetApp.getUi();
  const sourceFolder = getSourceFolder_();
  if (!sourceFolder) {
    ui.alert('❌ 소스 폴더를 찾을 수 없습니다.\nConfig.gs에서 SOURCE_FOLDER_ID를 설정하세요.');
    return;
  }

  const outputFolder = getOrCreateOutputFolder_();
  const docs = getDocsFromFolder_(sourceFolder);

  if (docs.length === 0) {
    ui.alert('ℹ️ 변환할 Google Docs 파일이 없습니다.');
    return;
  }

  const logSheet = getOrCreateLogSheet_();
  const existingPdfs = CONFIG.SKIP_ALREADY_CONVERTED ? getExistingPdfNames_(outputFolder) : new Set();

  let converted = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < docs.length; i++) {
    const doc = docs[i];
    const pdfName = formatFileName_(doc.getName());

    // 진행률 표시
    SpreadsheetApp.getActiveSpreadsheet().toast(
      `변환 중... (${i + 1}/${docs.length}) ${doc.getName()}`,
      '📄 PDF 변환', 3
    );

    // 중복 체크
    if (existingPdfs.has(pdfName)) {
      logToSheet_(logSheet, doc.getName(), pdfName, '스킵 (이미 존재)');
      skipped++;
      continue;
    }

    try {
      const pdfBlob = exportDocAsPdf_(doc.getId());
      pdfBlob.setName(pdfName);
      outputFolder.createFile(pdfBlob);
      logToSheet_(logSheet, doc.getName(), pdfName, '✅ 성공');
      converted++;
    } catch (e) {
      logToSheet_(logSheet, doc.getName(), pdfName, `❌ 실패: ${e.message}`);
      failed++;
    }
  }

  ui.alert(
    '📄 PDF 변환 완료',
    `전체: ${docs.length}개\n✅ 변환: ${converted}개\n⏭️ 스킵: ${skipped}개\n❌ 실패: ${failed}개`,
    ui.ButtonSet.OK
  );
}

// ─── Drive API PDF Export ───
function exportDocAsPdf_(docId) {
  const url = `https://docs.google.com/document/d/${docId}/export?format=pdf`;
  const options = {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  };
  const response = UrlFetchApp.fetch(url, options);
  if (response.getResponseCode() !== 200) {
    throw new Error(`HTTP ${response.getResponseCode()}`);
  }
  return response.getBlob().setContentType('application/pdf');
}

// ─── 파일명 포맷팅 ───
function formatFileName_(originalName) {
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd');
  return CONFIG.FILENAME_PATTERN
    .replace('{name}', originalName)
    .replace('{date}', today)
    .replace('{suffix}', CONFIG.FILENAME_SUFFIX);
}

// ─── 폴더 내 Docs 스캔 ───
function getDocsFromFolder_(folder) {
  const docs = [];
  const files = folder.getFilesByType(MimeType.GOOGLE_DOCS);
  while (files.hasNext()) {
    docs.push(files.next());
  }
  return docs;
}

// ─── 출력 폴더 기존 PDF 목록 ───
function getExistingPdfNames_(folder) {
  const names = new Set();
  const files = folder.getFilesByType(MimeType.PDF);
  while (files.hasNext()) {
    names.add(files.next().getName());
  }
  return names;
}

// ─── 소스 폴더 가져오기 ───
function getSourceFolder_() {
  try {
    return DriveApp.getFolderById(CONFIG.SOURCE_FOLDER_ID);
  } catch (e) {
    return null;
  }
}

// ─── 출력 폴더 가져오기/생성 ───
function getOrCreateOutputFolder_() {
  if (CONFIG.OUTPUT_FOLDER_ID) {
    try {
      return DriveApp.getFolderById(CONFIG.OUTPUT_FOLDER_ID);
    } catch (e) { /* fall through to create */ }
  }
  // 소스 폴더 하위에 생성
  const sourceFolder = getSourceFolder_();
  const parent = sourceFolder || DriveApp.getRootFolder();
  const existing = parent.getFoldersByName(CONFIG.OUTPUT_FOLDER_NAME);
  if (existing.hasNext()) return existing.next();
  return parent.createFolder(CONFIG.OUTPUT_FOLDER_NAME);
}

// ─── 로그 시트 ───
function getOrCreateLogSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.LOG_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.LOG_SHEET_NAME);
    sheet.appendRow(['타임스탬프', '원본 파일', 'PDF 파일명', '상태']);
    sheet.getRange('1:1').setFontWeight('bold');
  }
  return sheet;
}

function logToSheet_(sheet, originalName, pdfName, status) {
  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
  sheet.appendRow([timestamp, originalName, pdfName, status]);
}

// ─── 설정 확인 ───
function showConfig() {
  const ui = SpreadsheetApp.getUi();
  ui.alert(
    '⚙️ 현재 설정',
    `소스 폴더 ID: ${CONFIG.SOURCE_FOLDER_ID || '(미설정)'}\n` +
    `출력 폴더 ID: ${CONFIG.OUTPUT_FOLDER_ID || '(자동 생성)'}\n` +
    `파일명 패턴: ${CONFIG.FILENAME_PATTERN}\n` +
    `중복 스킵: ${CONFIG.SKIP_ALREADY_CONVERTED ? '예' : '아니오'}`,
    ui.ButtonSet.OK
  );
}
