// ============================================
// Google Apps Script - Google Sheets에 붙여넣기
// ============================================
// 사용법:
// 1. Google Sheets 새 문서 생성
// 2. 확장 프로그램 > Apps Script 클릭
// 3. 아래 코드를 붙여넣기
// 4. 배포 > 새 배포 > 웹 앱 선택
//    - 실행 주체: 본인
//    - 액세스 권한: 모든 사용자
// 5. 배포 후 나오는 URL을 복사
// 6. js/chatbot.js의 GOOGLE_SCRIPT_URL에 붙여넣기
// ============================================

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // 헤더가 없으면 추가
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['접수일시', '이름', '연락처', '기업명', '문의유형', '문의내용']);
    }

    // FormData 또는 JSON 모두 지원
    var raw = e.postData.contents;
    var data;
    try {
      data = JSON.parse(raw);
    } catch(err) {
      // FormData로 전송된 경우 'data' 파라미터에서 추출
      data = JSON.parse(e.parameter.data);
    }

    sheet.appendRow([
      new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
      data.name,
      data.contact,
      data.company,
      data.type,
      data.message
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ result: 'ok', message: 'CLAB Chatbot API is running' }))
    .setMimeType(ContentService.MimeType.JSON);
}
