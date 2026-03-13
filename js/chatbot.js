// ============================================
// CLAB Chatbot Widget
// ============================================

(function() {
  // ★★★ 아래 URL을 Google Apps Script 배포 URL로 교체하세요 ★★★
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwkKXgcCudb8HCkG8G82VmZ_Ik_vF7jDN7MY2HL5K8mvmWv3osquxeH4QZuY8ndTfjtdQ/exec';

  // 챗봇 HTML 삽입
  const chatbotHTML = `
    <div class="chatbot-widget" id="chatbotWidget">
      <!-- 플로팅 버튼 -->
      <button class="chatbot-toggle" id="chatbotToggle" aria-label="문의하기">
        <svg class="chatbot-icon-chat" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        <svg class="chatbot-icon-close" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none;">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>

      <!-- 챗봇 패널 -->
      <div class="chatbot-panel" id="chatbotPanel">
        <div class="chatbot-header">
          <div class="chatbot-header-info">
            <div class="chatbot-avatar">C</div>
            <div>
              <div class="chatbot-header-title">CLAB 문의하기</div>
              <div class="chatbot-header-status">보통 1영업일 내 답변드려요</div>
            </div>
          </div>
          <button class="chatbot-close" id="chatbotClose" aria-label="닫기">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <!-- 폼 상태 -->
        <div class="chatbot-body" id="chatbotBody">
          <div class="chatbot-welcome">
            <p>안녕하세요! CLAB입니다.<br>아래 내용을 입력해주시면 담당자가 확인 후 연락드리겠습니다.</p>
          </div>
          <form class="chatbot-form" id="chatbotForm">
            <div class="chatbot-field">
              <label for="cb-name">이름 <span class="required">*</span></label>
              <input type="text" id="cb-name" name="name" placeholder="홍길동" required>
            </div>
            <div class="chatbot-field">
              <label for="cb-contact">연락처 <span class="required">*</span></label>
              <input type="text" id="cb-contact" name="contact" placeholder="이메일 또는 전화번호" required>
            </div>
            <div class="chatbot-field">
              <label for="cb-company">기업명</label>
              <input type="text" id="cb-company" name="company" placeholder="소속 기업명">
            </div>
            <div class="chatbot-field">
              <label for="cb-type">문의 유형 <span class="required">*</span></label>
              <select id="cb-type" name="type" required>
                <option value="" disabled selected>선택해주세요</option>
                <option value="제휴문의">제휴문의</option>
                <option value="캠페인 문의">캠페인 문의</option>
                <option value="기타">기타</option>
              </select>
            </div>
            <div class="chatbot-field">
              <label for="cb-message">문의 내용 <span class="required">*</span></label>
              <textarea id="cb-message" name="message" placeholder="문의하실 내용을 입력해주세요" rows="3" required></textarea>
            </div>
            <button type="submit" class="chatbot-submit" id="chatbotSubmit">
              <span class="chatbot-submit-text">문의 보내기</span>
              <span class="chatbot-submit-loading" style="display:none;">
                <svg width="20" height="20" viewBox="0 0 24 24" class="spinner"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="30 70" stroke-linecap="round"/></svg>
                전송 중...
              </span>
            </button>
          </form>
        </div>

        <!-- 완료 상태 -->
        <div class="chatbot-body chatbot-success" id="chatbotSuccess" style="display:none;">
          <div class="chatbot-success-icon">&#x2705;</div>
          <h3>문의가 접수되었습니다!</h3>
          <p>입력하신 연락처로 담당자가<br>1영업일 내 답변드리겠습니다.</p>
          <button class="chatbot-reset" id="chatbotReset">새 문의하기</button>
        </div>
      </div>
    </div>
  `;

  // DOM에 삽입
  document.body.insertAdjacentHTML('beforeend', chatbotHTML);

  // 요소 참조
  const toggle = document.getElementById('chatbotToggle');
  const panel = document.getElementById('chatbotPanel');
  const closeBtn = document.getElementById('chatbotClose');
  const form = document.getElementById('chatbotForm');
  const body = document.getElementById('chatbotBody');
  const success = document.getElementById('chatbotSuccess');
  const resetBtn = document.getElementById('chatbotReset');
  const submitBtn = document.getElementById('chatbotSubmit');
  const iconChat = toggle.querySelector('.chatbot-icon-chat');
  const iconClose = toggle.querySelector('.chatbot-icon-close');

  let isOpen = false;

  function togglePanel() {
    isOpen = !isOpen;
    panel.classList.toggle('open', isOpen);
    toggle.classList.toggle('active', isOpen);
    iconChat.style.display = isOpen ? 'none' : 'block';
    iconClose.style.display = isOpen ? 'block' : 'none';
  }

  toggle.addEventListener('click', togglePanel);
  closeBtn.addEventListener('click', togglePanel);

  // 폼 제출
  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    const data = {
      name: document.getElementById('cb-name').value.trim(),
      contact: document.getElementById('cb-contact').value.trim(),
      company: document.getElementById('cb-company').value.trim(),
      type: document.getElementById('cb-type').value,
      message: document.getElementById('cb-message').value.trim()
    };

    // 유효성 검사
    if (!data.name || !data.contact || !data.type || !data.message) {
      alert('필수 항목을 모두 입력해주세요.');
      return;
    }

    // 전송 상태 UI
    submitBtn.disabled = true;
    submitBtn.querySelector('.chatbot-submit-text').style.display = 'none';
    submitBtn.querySelector('.chatbot-submit-loading').style.display = 'inline-flex';

    try {
      if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        // 데모 모드: URL 미설정 시 콘솔에 출력
        console.log('[CLAB Chatbot] 데모 모드 - 전송 데이터:', data);
        await new Promise(r => setTimeout(r, 1000));
      } else {
        // Google Apps Script로 전송 (iframe + hidden form 방식)
        await new Promise((resolve, reject) => {
          const iframe = document.createElement('iframe');
          iframe.name = 'chatbot-hidden-frame';
          iframe.style.display = 'none';
          document.body.appendChild(iframe);

          const hiddenForm = document.createElement('form');
          hiddenForm.method = 'POST';
          hiddenForm.action = GOOGLE_SCRIPT_URL;
          hiddenForm.target = 'chatbot-hidden-frame';
          hiddenForm.style.display = 'none';

          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = 'data';
          input.value = JSON.stringify(data);
          hiddenForm.appendChild(input);

          document.body.appendChild(hiddenForm);

          iframe.onload = () => {
            setTimeout(() => {
              iframe.remove();
              hiddenForm.remove();
            }, 100);
            resolve();
          };

          iframe.onerror = () => {
            iframe.remove();
            hiddenForm.remove();
            reject(new Error('전송 실패'));
          };

          hiddenForm.submit();
        });
      }

      // 성공
      body.style.display = 'none';
      success.style.display = 'flex';

    } catch (err) {
      console.error('전송 실패:', err);
      alert('전송 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector('.chatbot-submit-text').style.display = 'inline';
      submitBtn.querySelector('.chatbot-submit-loading').style.display = 'none';
    }
  });

  // 초기화
  resetBtn.addEventListener('click', function() {
    form.reset();
    body.style.display = 'block';
    success.style.display = 'none';
  });

})();
