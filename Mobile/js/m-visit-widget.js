(function () {
  const GAS_URL = 'https://script.google.com/macros/s/AKfycbzJF1b8GaBQePazNrz4aUp3QRg9dbKWwSKRKwPXP_X59ufBFaTprZNe_U-635i-Lvxhig/exec';

  const BANNER_HTML = `
    <button type="button" class="m_visit_banner_wrap" data-open-visit-modal aria-label="방문예약 모달 열기">
      <span class="m_visit_ring">
        <img src="img/main/section01_banner_text.png?new" alt="방문예약 회전 링">
      </span>
      <span class="m_visit_circle">
        <img src="img/main/방문예약_banner.png?new" alt="방문예약">
      </span>
    </button>`;

  const WIDGET_HTML = `
    <div id="bvVisitModal" class="bv_modal m_visit_modal" aria-hidden="true">
      <div class="bv_modal_box" role="dialog" aria-modal="true" aria-labelledby="bvModalTitle">
        <button type="button" id="bvVisitClose" class="bv_modal_close" aria-label="닫기">&times;</button>
        <div class="bv_modal_head">
          <span class="bv_modal_eyebrow">VIP RESERVATION</span>
          <h3 id="bvModalTitle">방문예약 신청</h3>
          <p id="bvModalSub" class="bv_modal_sub">희망 하시는 방문일정을 선택해 주세요.</p>
        </div>
        <form id="bvVisitForm" class="bv_modal_form bv_stage_panel is-active">
          <div class="bv_form_grid">
            <div class="bv_field">
              <label for="bvName">성함</label>
              <input type="text" id="bvName" name="name" autocomplete="name" placeholder="성함을 입력해 주세요" required>
            </div>
            <div class="bv_field">
              <label for="bvPhone1">연락처</label>
              <div class="bv_phone_split">
                <input type="tel" id="bvPhone1" inputmode="numeric" maxlength="3" pattern="[0-9]{3}" placeholder="010" required>
                <span>-</span>
                <input type="tel" id="bvPhone2" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="0000" required>
                <span>-</span>
                <input type="tel" id="bvPhone3" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="0000" required>
              </div>
            </div>
            <div class="bv_field">
              <label for="bvDate">방문일자</label>
              <input type="date" id="bvDate" name="visit_date" required>
            </div>
            <div class="bv_field">
              <label for="bvTime">방문시간</label>
              <select id="bvTime" name="visit_time" required>
                <option value="">시간 선택</option>
                <option value="10:00">오전 10:00</option>
                <option value="11:00">오전 11:00</option>
                <option value="13:00">오후 01:00</option>
                <option value="14:00">오후 02:00</option>
                <option value="15:00">오후 03:00</option>
                <option value="16:00">오후 04:00</option>
                <option value="17:00">오후 05:00</option>
              </select>
            </div>
          </div>
          <label class="bv_agree">
            <input type="checkbox" id="bvAgree" required>
            <span>개인정보 수집·이용에 동의합니다.</span>
          </label>
          <button type="submit" id="bvSubmitBtn" class="bv_submit_gold">방문예약 신청하기</button>
          <p id="bvStatusMsg" aria-live="polite"></p>
        </form>
        <div id="bvCompleteView" class="bv_complete_view bv_stage_panel" aria-hidden="true">
          <h4>방문예약신청완료</h4>
          <dl class="bv_complete_summary">
            <div><dt>성함</dt><dd id="bvSumName">-</dd></div>
            <div><dt>연락처</dt><dd id="bvSumPhone">-</dd></div>
            <div><dt>방문일시</dt><dd id="bvSumDatetime">-</dd></div>
          </dl>
          <button type="button" id="bvCompleteCloseBtn" class="bv_submit_gold">확인</button>
        </div>
      </div>
    </div>`;

  function ensureBanner() {
    if (document.querySelector('.m_visit_banner_wrap')) return;
    document.body.insertAdjacentHTML('beforeend', BANNER_HTML.trim());
  }

  function ensureModal() {
    let modal = document.getElementById('bvVisitModal');
    if (modal) return modal;
    const holder = document.createElement('div');
    holder.innerHTML = WIDGET_HTML.trim();
    modal = holder.firstElementChild;
    document.body.appendChild(modal);
    return modal;
  }

  function buildMobileUrl() {
    const base = location.href.split('#')[0];
    return base + (base.indexOf('?') === -1 ? '?channel=mobile' : '&channel=mobile');
  }

  function init() {
    ensureBanner();
    const modal = ensureModal();
    const popup = document.getElementById('bvMobilePopup');
    const titleEl = document.getElementById('bvModalTitle');
    const subEl = document.getElementById('bvModalSub');
    const form = document.getElementById('bvVisitForm');
    const completeView = document.getElementById('bvCompleteView');
    const statusEl = document.getElementById('bvStatusMsg');
    const dateInput = document.getElementById('bvDate');
    const p1 = document.getElementById('bvPhone1');
    const p2 = document.getElementById('bvPhone2');
    const p3 = document.getElementById('bvPhone3');

    if (dateInput) {
      const now = new Date();
      const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
      dateInput.min = kst.toISOString().split('T')[0];

      const openPicker = function () {
        if (typeof dateInput.showPicker === 'function') {
          try { dateInput.showPicker(); } catch (_) {}
        }
      };
      dateInput.addEventListener('click', openPicker);
      dateInput.addEventListener('focus', openPicker);
    }

    [p1, p2, p3].forEach(function (el, idx) {
      if (!el) return;
      el.addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '');
        const maxLen = idx === 0 ? 3 : 4;
        if (this.value.length >= maxLen) {
          if (idx === 0 && p2) p2.focus();
          if (idx === 1 && p3) p3.focus();
        }
      });
    });

    function setStage(stage) {
      const isComplete = stage === 'complete';
      modal.classList.toggle('is-complete', isComplete);
      if (titleEl) titleEl.textContent = isComplete ? '예약신청완료' : '방문예약 신청';
      if (subEl) subEl.textContent = isComplete ? '' : '희망 하시는 방문일정을 선택해 주세요.';
      form?.classList.toggle('is-active', !isComplete);
      completeView?.classList.toggle('is-active', isComplete);
      completeView?.setAttribute('aria-hidden', String(!isComplete));
    }

    function openModal() {
      setStage('form');
      if (statusEl) statusEl.textContent = '';
      const submitBtn = document.getElementById('bvSubmitBtn');
      if (submitBtn) submitBtn.disabled = false;
      popup?.classList.remove('is-open');
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    }

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-open-visit-modal], #openVisitModalBtn, #openVisitFromPopup')) {
        e.preventDefault();
        openModal();
        return;
      }
      if (e.target.closest('#bvVisitClose, #bvCompleteCloseBtn') || e.target === modal) {
        closeModal();
      }
    });

    form?.addEventListener('submit', function (e) {
      e.preventDefault();
      const submitBtn = document.getElementById('bvSubmitBtn');
      if (!submitBtn || submitBtn.disabled) return;

      const phone1 = (p1?.value || '').trim();
      const phone2 = (p2?.value || '').trim();
      const phone3 = (p3?.value || '').trim();
      if (phone1.length < 3 || phone2.length < 4 || phone3.length < 4) {
        if (statusEl) statusEl.textContent = '연락처를 3자리-4자리-4자리로 입력해 주세요.';
        return;
      }

      submitBtn.disabled = true;
      if (statusEl) statusEl.textContent = '접수 중...';

      const payload = {
        type: 'visit',
        channel: 'mobile',
        name: document.getElementById('bvName').value.trim(),
        phone: `${phone1}-${phone2}-${phone3}`,
        visit_date: dateInput.value,
        visit_time: document.getElementById('bvTime').value,
        agree: 'Y',
        url: buildMobileUrl()
      };

      let settled = false;
      const finish = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        document.getElementById('bvSumName').textContent = payload.name;
        document.getElementById('bvSumPhone').textContent = payload.phone;
        document.getElementById('bvSumDatetime').textContent = `${payload.visit_date} ${payload.visit_time}`;
        form.reset();
        setStage('complete');
        if (statusEl) statusEl.textContent = '';
      };

      const timer = setTimeout(finish, 1200);

      try {
        fetch(GAS_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
          keepalive: true
        }).then(finish).catch(finish);
      } catch (_) {
        finish();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();