(function () {
  const GAS_URL = 'https://script.google.com/macros/s/AKfycbzJF1b8GaBQePazNrz4aUp3QRg9dbKWwSKRKwPXP_X59ufBFaTprZNe_U-635i-Lvxhig/exec';

  function mountWidget() {
    if (!document.body) return;

    // 1. 플로팅 버튼: 방문예약만 생성
    let floatingWrap = document.querySelector('.bv_floating_btns');
    if (!floatingWrap) {
      floatingWrap = document.createElement('div');
      floatingWrap.className = 'bv_floating_btns';
      floatingWrap.setAttribute('aria-label', '방문예약 메뉴');
      floatingWrap.innerHTML = `
        <button type="button" id="openVisitModalBtn" class="bv_visit_ring_btn" aria-label="방문예약">
          <span class="bv_visit_ring_text" style="background-image:url('img/main/section01_banner_text.png');"></span>
          <img src="img/main/방문예약_banner.png" alt="방문예약">
        </button>
      `;
      document.body.appendChild(floatingWrap);
    } else {
      floatingWrap.querySelectorAll('.open_banner').forEach((el) => el.remove());
      if (!document.getElementById('openVisitModalBtn')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'openVisitModalBtn';
        btn.className = 'bv_visit_ring_btn';
        btn.setAttribute('aria-label', '방문예약');
        btn.innerHTML = `
          <span class="bv_visit_ring_text" style="background-image:url('img/main/section01_banner_text.png');"></span>
          <img src="img/main/방문예약_banner.png" alt="방문예약">
        `;
        floatingWrap.appendChild(btn);
      }
    }

    // 2. 방문예약 모달(이미 있으면 중복 생성 방지)
    if (!document.getElementById('bvVisitModal')) {
      const modalWrap = document.createElement('div');
      modalWrap.innerHTML = `
        <div id="bvVisitModal" class="bv_modal" aria-hidden="true">
          <div class="bv_modal_box" role="dialog" aria-modal="true" aria-labelledby="bvModalTitle">
            <button type="button" id="bvVisitClose" class="bv_modal_close" aria-label="닫기">&times;</button>

            <div class="bv_modal_head">
              <span class="bv_modal_eyebrow">GWANG-AN CENTUM VISTA DONGWON · VIP RESERVATION</span>
              <h3 id="bvModalTitle">방문예약 신청</h3>
              <p id="bvModalSub" class="bv_modal_sub">희망 하시는 방문일정을 선택해 주세요.</p>
            </div>

            <div class="bv_modal_body_stage">
              <form id="bvVisitForm" class="bv_modal_form bv_stage_panel is-active">
                <div class="bv_form_grid">
                  <div class="bv_field">
                    <label for="bvName">성함</label>
                    <input type="text" id="bvName" required>
                  </div>
                  <div class="bv_field">
                    <label for="bvPhone1">연락처</label>
                    <div class="bv_phone_split">
                      <input type="tel" id="bvPhone1" inputmode="numeric" maxlength="3" pattern="[0-9]{3}" required>
                      <span class="bv_dash">-</span>
                      <input type="tel" id="bvPhone2" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required>
                      <span class="bv_dash">-</span>
                      <input type="tel" id="bvPhone3" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required>
                    </div>
                  </div>
                  <div class="bv_field">
                    <label for="bvDate">방문일자</label>
                    <input type="date" id="bvDate" required>
                  </div>
                  <div class="bv_field">
                    <label for="bvTime">방문시간</label>
                    <select id="bvTime" required>
                      <option value="">시간 선택</option>
                      <option value="10:00">오전 10:00</option>
                      <option value="11:00">오전 11:00</option>
                      <option value="12:00">오후 12:00</option>
                      <option value="13:00">오후 01:00</option>
                      <option value="14:00">오후 02:00</option>
                      <option value="15:00">오후 03:00</option>
                      <option value="16:00">오후 04:00</option>
                      <option value="17:00">오후 05:00</option>
                      <option value="18:00">오후 06:00</option>
                    </select>
                  </div>
                </div>

                <label class="bv_agree">
                  <input type="checkbox" id="bvAgree" required>
                  <span>개인정보 수집·이용에 동의합니다. (상담 및 방문예약 안내 목적)</span>
                </label>

                <button type="submit" id="bvSubmitBtn" class="bv_3d_gold_btn bv_submit_gold">방문예약 신청하기</button>
                <p id="bvStatusMsg" aria-live="polite"></p>
              </form>

              <div id="bvCompleteView" class="bv_complete_view bv_stage_panel" aria-live="polite" aria-hidden="true">
                <div class="bv_complete_badge" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <h4>방문예약 접수가 완료되었습니다</h4>
                <p class="bv_complete_desc">담당 상담원이 확인 후 기재하신 연락처로 안내드리겠습니다.</p>
                <dl class="bv_complete_summary">
                  <div><dt>성함</dt><dd id="bvSumName">-</dd></div>
                  <div><dt>연락처</dt><dd id="bvSumPhone">-</dd></div>
                  <div><dt>방문일시</dt><dd id="bvSumDatetime">-</dd></div>
                </dl>
                <button type="button" id="bvCompleteCloseBtn" class="bv_3d_gold_btn bv_submit_gold">확인</button>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modalWrap.firstElementChild);
    }

    // 3. 이벤트 바인딩 (중복 바인딩 방지)
    if (window.__bvVisitWidgetBound) return;
    window.__bvVisitWidgetBound = true;

    const modal = document.getElementById('bvVisitModal');
    const popup = document.querySelector('.popup_zone');
    const form = document.getElementById('bvVisitForm');
    const completeView = document.getElementById('bvCompleteView');
    const dateInput = document.getElementById('bvDate');
    const statusEl = document.getElementById('bvStatusMsg');
    const modalTitle = document.getElementById('bvModalTitle');
    const modalSub = document.getElementById('bvModalSub');
    const p1 = document.getElementById('bvPhone1');
    const p2 = document.getElementById('bvPhone2');
    const p3 = document.getElementById('bvPhone3');

    let closeTimer = null;
    let switchTimer = null;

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

    if (dateInput) {
      dateInput.min = new Date().toISOString().split('T')[0];
      function openCalendarPicker() {
        try {
          if (typeof dateInput.showPicker === 'function') dateInput.showPicker();
        } catch (_) {}
      }
      dateInput.addEventListener('click', openCalendarPicker);
      dateInput.addEventListener('focus', openCalendarPicker);
    }

    function syncPopupZoneState() {
      const remaining = popup?.querySelectorAll('.bv_popup_item.open').length || 0;
      if (remaining === 0) popup?.classList.remove('open');
    }

    function resetModalToForm() {
      clearTimeout(switchTimer);
      switchTimer = null;
      modal?.classList.remove('is-complete');
      if (modalTitle) modalTitle.textContent = '방문예약 신청';
      if (modalSub) modalSub.textContent = '희망 하시는 방문일정을 선택해 주세요.';
      form?.classList.add('is-active');
      completeView?.classList.remove('is-active');
      completeView?.setAttribute('aria-hidden', 'true');
      if (statusEl) statusEl.textContent = '';
      const btn = document.getElementById('bvSubmitBtn');
      if (btn) btn.disabled = false;
    }

    function openModal() {
      clearTimeout(closeTimer);
      closeTimer = null;
      resetModalToForm();
      popup?.querySelectorAll('.bv_popup_item').forEach((item) => item.classList.remove('open'));
      popup?.classList.remove('open');
      modal?.classList.add('is-open');
      modal?.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
      clearTimeout(closeTimer);
      clearTimeout(switchTimer);
      closeTimer = null;
      switchTimer = null;
      modal?.classList.remove('is-open');
      modal?.setAttribute('aria-hidden', 'true');
    }

    function showCompleteView(summary) {
      const sumName = document.getElementById('bvSumName');
      const sumPhone = document.getElementById('bvSumPhone');
      const sumDt = document.getElementById('bvSumDatetime');
      if (sumName) sumName.textContent = summary.name || '-';
      if (sumPhone) sumPhone.textContent = summary.phone || '-';
      if (sumDt) sumDt.textContent = `${summary.visit_date || ''} ${summary.visit_time || ''}`.trim() || '-';
      if (statusEl) statusEl.textContent = '';
      modal?.classList.add('is-complete');
      if (modalTitle) modalTitle.textContent = '예약확정';
      if (modalSub) modalSub.textContent = '';

      clearTimeout(switchTimer);
      form?.classList.remove('is-active');
      switchTimer = setTimeout(function () {
        form?.reset();
        completeView?.classList.add('is-active');
        completeView?.setAttribute('aria-hidden', 'false');
      }, 180);
    }

    document.addEventListener('click', function (e) {
      if (e.target.closest('#openVisitModalBtn, #openVisitFromPopup')) {
        e.preventDefault();
        openModal();
        return;
      }
      if (e.target.closest('#bvCompleteCloseBtn')) {
        closeModal();
        return;
      }
      const itemCloseBtn = e.target.closest('[data-close-popup-item]');
      if (itemCloseBtn) {
        itemCloseBtn.closest('.bv_popup_item')?.classList.remove('open');
        syncPopupZoneState();
        return;
      }
      if (e.target.closest('#closePopupZone')) {
        popup?.querySelectorAll('.bv_popup_item').forEach((item) => item.classList.remove('open'));
        popup?.classList.remove('open');
        return;
      }
      if (e.target.closest('#bvVisitClose') || e.target === modal) {
        closeModal();
      }
    });

    form?.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = document.getElementById('bvSubmitBtn');
      if (!btn || btn.disabled) return;

      const phone1 = (p1?.value || '').trim();
      const phone2 = (p2?.value || '').trim();
      const phone3 = (p3?.value || '').trim();
      if (phone1.length < 3 || phone2.length < 4 || phone3.length < 4) {
        if (statusEl) statusEl.textContent = '연락처를 3자리-4자리-4자리로 입력해 주세요.';
        return;
      }

      btn.disabled = true;
      if (statusEl) statusEl.textContent = '접수 중...';

      const payload = {
        type: 'visit',
        name: document.getElementById('bvName').value.trim(),
        phone: `${phone1}-${phone2}-${phone3}`,
        visit_date: document.getElementById('bvDate').value,
        visit_time: document.getElementById('bvTime').value,
        agree: 'Y',
        url: location.href
      };

      let done = false;
      const finishOnce = function () {
        if (done) return;
        done = true;
        clearTimeout(fallbackTimer);
        showCompleteView(payload);
      };

      const fallbackTimer = setTimeout(finishOnce, 1200);

      try {
        fetch(GAS_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
          keepalive: true
        })
          .then(finishOnce)
          .catch(finishOnce);
      } catch (_) {
        finishOnce();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountWidget);
  } else {
    mountWidget();
  }
})();