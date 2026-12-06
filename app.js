(() => {
  const BUDGET_LIMIT = 7500000;
  const FIXED_STAFF_EQUIP = 1800000;
  const RESERVE_FUND = 500000;
  const PER_PERSON_BASE = {
    insurance: 3000,
    lunch: 14000,
    drink: 2000,
  };

  const VENUES = {
    A: { name: '리버사이드 체육센터', rent: 1200000, outdoor: 250, indoor: 200, seats: 170 },
    B: { name: '그린필드 운동장', rent: 900000, outdoor: 300, indoor: 120, seats: 120 },
    C: { name: '하모니 스포츠홀', rent: 1900000, outdoor: 0, indoor: 240, seats: 200 },
  };

  const PRESETS = {
    base160: { emp: 100, adult: 25, child: 35, venue: 'A', gift: 5000 },
    test161: { emp: 100, adult: 25, child: 36, venue: 'A', gift: 5000 },
    over180: { emp: 100, adult: 33, child: 47, venue: 'A', gift: 5000 },
    final180: { emp: 100, adult: 33, child: 47, venue: 'A', gift: 3000 },
  };

  const state = {
    emp: 100,
    adult: 33,
    child: 47,
    venue: 'A',
    gift: 3000,
    opsMode: '180',
    teamFilter: 'all',
    galleryMode: '180',
  };

  const fmtWon = (n) => `${n.toLocaleString('ko-KR')}원`;

  // --- 1. Hero Quick Snapshot Switch ---
  const heroModes = {
    '160': {
      budgetLabel: '1차 기준 예비비 포함 총예산',
      budgetValue: '7,340,000원',
      budgetDelta: '예산 한도 750만 원 대비 잔액 160,000원 · 기본형 기념품(5,000원) 적용',
      peopleValue: '160명',
      peopleDelta: '임직원 100 · 성인 25 · 아동 35',
      mealValue: '단일 회차',
      mealDelta: '170석 기준 +10석 여유 (전원 동시 식사)',
    },
    '180': {
      budgetLabel: '최종 변경안 예비비 포함 총예산',
      budgetValue: '7,460,000원',
      budgetDelta: '예산 한도 750만 원 대비 잔액 40,000원 · 절약형 기념품(3,000원) 적용',
      peopleValue: '180명',
      peopleDelta: '임직원 100 · 성인 33 · 아동 47',
      mealValue: '2회차 분산',
      mealDelta: '회차당 90명 (좌석 170석 기준)',
    },
  };

  document.querySelectorAll('[data-hero-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.heroMode;
      const d = heroModes[mode];
      document.querySelectorAll('[data-hero-mode]').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      document.getElementById('heroBudgetLabel').textContent = d.budgetLabel;
      document.getElementById('heroBudgetValue').textContent = d.budgetValue;
      document.getElementById('heroBudgetDelta').textContent = d.budgetDelta;
      document.getElementById('heroPeopleValue').textContent = d.peopleValue;
      document.getElementById('heroPeopleDelta').textContent = d.peopleDelta;
      document.getElementById('heroMealValue').textContent = d.mealValue;
      document.getElementById('heroMealDelta').textContent = d.mealDelta;
    });
  });

  // --- 2. Interactive Budget & Capacity Simulator ---
  const empRange = document.getElementById('empRange');
  const adultRange = document.getElementById('adultRange');
  const childRange = document.getElementById('childRange');

  function renderSimulator() {
    const totalPeople = state.emp + state.adult + state.child;
    const venue = VENUES[state.venue];
    const perPerson = PER_PERSON_BASE.insurance + PER_PERSON_BASE.lunch + PER_PERSON_BASE.drink + state.gift;
    const variableTotal = totalPeople * perPerson;
    const fixedTotal = venue.rent + FIXED_STAFF_EQUIP;
    const grandTotal = fixedTotal + variableTotal + RESERVE_FUND;
    const diff = BUDGET_LIMIT - grandTotal;
    const pct = (grandTotal / BUDGET_LIMIT) * 100;

    // Labels & sliders
    empRange.value = state.emp;
    adultRange.value = state.adult;
    childRange.value = state.child;
    document.getElementById('empVal').textContent = `${state.emp}명`;
    document.getElementById('adultVal').textContent = `${state.adult}명`;
    document.getElementById('childVal').textContent = `${state.child}명`;
    document.getElementById('simTotalPeopleTag').textContent = `총 ${totalPeople}명`;
    document.getElementById('simPerPersonTag').textContent = `인당 ${fmtWon(perPerson)}`;

    // Choice buttons active state
    document.querySelectorAll('[data-venue]').forEach((b) => {
      b.classList.toggle('active', b.dataset.venue === state.venue);
    });
    document.querySelectorAll('[data-gift]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.gift) === state.gift);
    });

    // Budget verdict
    const budgetBox = document.getElementById('budgetVerdictBox');
    document.getElementById('simTotalCost').textContent = fmtWon(grandTotal);
    if (diff >= 0) {
      budgetBox.className = 'verdict-box ok';
      document.getElementById('simBudgetDiff').textContent = `잔액 ${fmtWon(diff)} (예산 충족)`;
    } else {
      budgetBox.className = 'verdict-box danger';
      document.getElementById('simBudgetDiff').textContent = `${fmtWon(Math.abs(diff))} 초과 (조정 필요)`;
    }

    // Rain verdict
    const rainBox = document.getElementById('rainVerdictBox');
    const rainMargin = venue.indoor - totalPeople;
    if (rainMargin >= 0) {
      rainBox.className = 'verdict-box ok';
      document.getElementById('simRainStatus').textContent = '수용 가능';
      document.getElementById('simRainDetail').textContent = `실내 ${venue.indoor}명 (+${rainMargin}명 여유)`;
    } else {
      rainBox.className = 'verdict-box danger';
      document.getElementById('simRainStatus').textContent = '수용 불가';
      document.getElementById('simRainDetail').textContent = `실내 ${venue.indoor}명 (${rainMargin}명 부족)`;
    }

    // Seat verdict
    const seatBox = document.getElementById('seatVerdictBox');
    const seatMargin = venue.seats - totalPeople;
    if (seatMargin >= 0) {
      seatBox.className = 'verdict-box ok';
      document.getElementById('simSeatStatus').textContent = '단일 회차';
      document.getElementById('simSeatDetail').textContent = `${venue.seats}석 기준 +${seatMargin}석 여유`;
    } else {
      seatBox.className = 'verdict-box warn';
      document.getElementById('simSeatStatus').textContent = '2회차 분산';
      document.getElementById('simSeatDetail').textContent = `${venue.seats}석 기준 ${Math.abs(seatMargin)}석 부족`;
    }

    // Gauge
    const gaugeFill = document.getElementById('gaugeFill');
    document.getElementById('gaugePercent').textContent = `${pct.toFixed(1)}%`;
    gaugeFill.style.width = `${Math.min(pct, 100)}%`;
    gaugeFill.classList.toggle('over', diff < 0);

    // Breakdown bars (Design.md 4-color priority: #CF342B, #272222, #D58D8C, #D3CFCE)
    const items = [
      { label: `점심 · 음료 · 보험 (${totalPeople}명 × 19,000원)`, value: totalPeople * 19000, color: '#CF342B' },
      { label: `진행 및 장비 + 대관료 (${venue.name})`, value: fixedTotal, color: '#272222' },
      { label: `기념품 (${state.gift === 3000 ? '절약형' : '기본형'} · ${totalPeople}명 × ${fmtWon(state.gift)})`, value: totalPeople * state.gift, color: '#D58D8C' },
      { label: '예비비 (고정)', value: RESERVE_FUND, color: '#A38C8B' },
    ];

    const barsHtml = items
      .map((item) => {
        const ratio = Math.min((item.value / grandTotal) * 100, 100);
        return `
          <div>
            <div class="bar-item-head">
              <span>${item.label}</span>
              <strong>${fmtWon(item.value)}</strong>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width:${ratio.toFixed(1)}%; background:${item.color};"></div>
            </div>
          </div>
        `;
      })
      .join('');
    document.getElementById('costBreakdownBars').innerHTML = barsHtml;
  }

  function clearPresetActive() {
    document.querySelectorAll('#presetGroup .tab-btn').forEach((b) => b.classList.remove('active'));
  }

  empRange.addEventListener('input', () => { state.emp = Number(empRange.value); clearPresetActive(); renderSimulator(); });
  adultRange.addEventListener('input', () => { state.adult = Number(adultRange.value); clearPresetActive(); renderSimulator(); });
  childRange.addEventListener('input', () => { state.child = Number(childRange.value); clearPresetActive(); renderSimulator(); });

  document.querySelectorAll('[data-venue]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.venue = btn.dataset.venue;
      clearPresetActive();
      renderSimulator();
    });
  });

  document.querySelectorAll('[data-gift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.gift = Number(btn.dataset.gift);
      clearPresetActive();
      renderSimulator();
    });
  });

  document.querySelectorAll('#presetGroup .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = PRESETS[btn.dataset.preset];
      Object.assign(state, p);
      document.querySelectorAll('#presetGroup .tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderSimulator();
    });
  });

  document.querySelectorAll('.apply-venue-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.venue = btn.dataset.applyVenue;
      clearPresetActive();
      renderSimulator();
      document.getElementById('simulator').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // --- 3. Schedule & 4-Team Rotation Table ---
  const TEAM_ROTATIONS = {
    '1': ['순환 A (공 옮기기)', '순환 B (표적 던지기)', '순환 C (색깔 릴레이)', '순환 D (응원 배너)'],
    '2': ['순환 B (표적 던지기)', '순환 C (색깔 릴레이)', '순환 D (응원 배너)', '순환 A (공 옮기기)'],
    '3': ['순환 C (색깔 릴레이)', '순환 D (응원 배너)', '순환 A (공 옮기기)', '순환 B (표적 던지기)'],
    '4': ['순환 D (응원 배너)', '순환 A (공 옮기기)', '순환 B (표적 던지기)', '순환 C (색깔 릴레이)'],
  };

  function renderSchedule() {
    const is180 = state.opsMode === '180';
    const teamSize = is180 ? 45 : 40;
    const team = state.teamFilter;

    let rows = [
      {
        part: '접수',
        time: '09:30 ~ 10:00',
        prog: '출석 확인 및 4개 팀 배정',
        note: `팀당 ${teamSize}명 편성 · 팀별 색상 스티커 배부 (총 ${is180 ? 180 : 160}명)`,
      },
      {
        part: '오프닝',
        time: '10:00 ~ 10:15',
        prog: '행사 안내 및 준비운동',
        note: '전원 참여 · 우천 시 리버사이드 실내 체육관 집결',
      },
    ];

    if (team === 'all') {
      rows.push(
        { part: '순환 A', time: '10:15 ~ 11:35', prog: '가족 공 옮기기', note: '아동은 보호자와 함께 참여 가능 (20분씩 4개 팀 순환)' },
        { part: '순환 B', time: '10:15 ~ 11:35', prog: '콩주머니 표적 던지기', note: '실내외 운영 가능 (우천 시 실내 코트 전환)' },
        { part: '순환 C', time: '10:15 ~ 11:35', prog: '색깔 미션 릴레이', note: '걷기 코스 선택 가능 (전 연령 안전 배려)' },
        { part: '순환 D', time: '10:15 ~ 11:35', prog: '가족 응원 배너 만들기', note: '앉아서 참여 가능 (휴식·창작 체험 구역)' }
      );
    } else {
      const rot = TEAM_ROTATIONS[team];
      const slots = ['10:15 ~ 10:35', '10:35 ~ 10:55', '10:55 ~ 11:15', '11:15 ~ 11:35'];
      rot.forEach((prog, idx) => {
        rows.push({
          part: `${team}팀 · ${idx + 1}타임`,
          time: slots[idx],
          prog,
          note: `${team}팀 (${teamSize}명) 지정 구역 이동`,
        });
      });
    }

    if (is180) {
      if (team === 'all' || team === '1' || team === '2') {
        rows.push({
          part: '점심 1회차',
          time: '11:40 ~ 12:15',
          prog: '1팀 · 2팀 식사 배부 및 휴식 (90명)',
          note: '170석 중 90석 사용 (+80석 여유) · 3·4팀은 휴식/포토존 이용',
          accent: true,
        });
      }
      if (team === 'all' || team === '3' || team === '4') {
        rows.push({
          part: '점심 2회차',
          time: '12:25 ~ 13:00',
          prog: '3팀 · 4팀 식사 배부 및 휴식 (90명)',
          note: '10분 테이블 정비 후 교대 입장 · 170석 중 90석 사용',
          accent: true,
        });
      }
    } else {
      rows.push({
        part: '점심 (단일)',
        time: '11:40 ~ 13:00',
        prog: '전원 동시 식사 배부 및 휴식 (160명)',
        note: '동시 식사 좌석 170석 중 160석 사용 (+10석 여유)',
        accent: true,
      });
    }

    rows.push({
      part: '마무리',
      time: '13:00 ~ 14:00',
      prog: '가족 협동 미션 및 단체 사진',
      note: '사진 촬영은 참여 동의자 대상 · 기념품 배부 후 해산',
    });

    document.getElementById('scheduleTableBody').innerHTML = rows
      .map(
        (r) => `
          <tr class="${r.accent ? 'row-accent' : ''}">
            <td><strong>${r.part}</strong></td>
            <td style="white-space:nowrap;">${r.time}</td>
            <td><strong>${r.prog}</strong></td>
            <td>${r.note}</td>
          </tr>
        `
      )
      .join('');
  }

  document.querySelectorAll('#opsModeGroup .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.opsMode = btn.dataset.opsMode;
      document.querySelectorAll('#opsModeGroup .tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderSchedule();
    });
  });

  document.querySelectorAll('#teamFilterChips .team-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.teamFilter = btn.dataset.team;
      document.querySelectorAll('#teamFilterChips .team-chip').forEach((b) => b.classList.toggle('active', b === btn));
      renderSchedule();
    });
  });

  // --- 4. Verification Checklist Progress ---
  const checklist = document.getElementById('verificationChecklist');
  function updateChecklistProgress() {
    const boxes = checklist.querySelectorAll('input[type="checkbox"]');
    const checked = Array.from(boxes).filter((c) => c.checked).length;
    const pct = Math.round((checked / boxes.length) * 100);
    document.getElementById('checkProgressText').textContent = `${boxes.length}개 중 ${checked}개 항목 검수 완료 (${pct}%)`;
  }
  checklist.addEventListener('change', updateChecklistProgress);

  // --- 5. Poster & Banner Gallery Toggle + Lightbox ---
  const GALLERY_DATA = {
    '160': {
      caption: '1차 기준 (160명) — 단일 회차 점심 안내 버전 (클릭 시 확대)',
      posterSrc: './assets/poster_160.png',
      posterTitle: '직원 안내 포스터 (1차 · 160명)',
      posterSub: '준비물 · 우천 실내 전환 · 단일 점심 안내',
      bannerSrc: './assets/banner_160.png',
      bannerTitle: '현장 안내 현수막 (1차 · 160명)',
      bannerSub: '코카콜라 코리아 임직원 가족 운동회 현장 배너',
    },
    '180': {
      caption: '최종 변경안 (180명) — 점심 2회차 배정 안내 반영 (클릭 시 확대)',
      posterSrc: './assets/poster_180.png',
      posterTitle: '직원 안내 포스터 (변경안 · 180명)',
      posterSub: '준비물 · 우천 실내 전환 · 점심 2회차 안내 포함',
      bannerSrc: './assets/banner_180.png',
      bannerTitle: '현장 안내 현수막 (변경안 · 180명)',
      bannerSub: '브랜드 타이틀 · 일시 · 리버사이드 체육센터 표기',
    },
  };

  function renderGallery() {
    const d = GALLERY_DATA[state.galleryMode];
    document.getElementById('galleryCaption').textContent = d.caption;
    document.getElementById('posterImg').src = d.posterSrc;
    document.getElementById('posterTitle').textContent = d.posterTitle;
    document.getElementById('posterSub').textContent = d.posterSub;
    document.getElementById('bannerImg').src = d.bannerSrc;
    document.getElementById('bannerTitle').textContent = d.bannerTitle;
    document.getElementById('bannerSub').textContent = d.bannerSub;
  }

  document.querySelectorAll('#galleryModeGroup .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.galleryMode = btn.dataset.galleryMode;
      document.querySelectorAll('#galleryModeGroup .tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderGallery();
    });
  });

  // Modal helper
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');

  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.classList.add('open');
  }

  function closeModal() {
    modalBackdrop.classList.remove('open');
    modalBody.innerHTML = '';
  }

  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  document.querySelectorAll('[data-lightbox]').forEach((card) => {
    card.addEventListener('click', () => {
      const d = GALLERY_DATA[state.galleryMode];
      const isPoster = card.dataset.lightbox === 'poster';
      openModal(
        isPoster ? d.posterTitle : d.bannerTitle,
        `<img src="${isPoster ? d.posterSrc : d.bannerSrc}" alt="${isPoster ? d.posterTitle : d.bannerTitle}" />`
      );
    });
  });

  document.getElementById('previewPdfBtn').addEventListener('click', () => {
    openModal(
      '코카콜라_가족운동회_요약.pdf 미리보기',
      `<iframe src="./assets/summary.pdf" title="코카콜라 가족운동회 요약 PDF"></iframe>`
    );
  });

  // --- 6. Video Player Controls ---
  const video = document.getElementById('motionVideo');
  const togglePlayBtn = document.getElementById('togglePlayBtn');
  const heroPlayBtn = document.getElementById('heroPlayBtn');

  togglePlayBtn.addEventListener('click', () => {
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  });

  heroPlayBtn.addEventListener('click', () => {
    setTimeout(() => {
      video.play().catch(() => {});
    }, 450);
  });

  document.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      video.playbackRate = Number(btn.dataset.speed);
      document.querySelectorAll('.speed-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  // Video switcher (Main Motion Graphic vs 10s Riverside Sports Center Intro)
  const VIDEO_SOURCES = {
    main: {
      src: './assets/motion.mp4',
      poster: './assets/intro_cover.png',
      caption: '<strong>안티그래비티_입문_가족운동회_모션그래픽.mp4</strong> · 16:9 HD',
    },
    venue: {
      src: './assets/riverside_intro.mp4',
      poster: '',
      caption: '<strong>리버사이드 체육센터 소개 모션영상 (riverside_intro.mp4)</strong> · 10초 HD',
    },
  };

  document.querySelectorAll('#videoSwitchGroup .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = VIDEO_SOURCES[btn.dataset.videoKey];
      if (!v) return;
      document.querySelectorAll('#videoSwitchGroup .tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      const sourceEl = video.querySelector('source');
      sourceEl.src = v.src;
      video.poster = v.poster;
      video.load();
      video.play().catch(() => {});
      const cap = document.getElementById('videoCaptionText');
      if (cap) cap.innerHTML = v.caption;
    });
  });

  // --- 7. Intro Poster Popup (포스터_직원안내_1차_160명.png) ---
  const INTRO_HIDE_KEY = 'cocacola_intro_poster_hide_date';
  const introBackdrop = document.getElementById('introPopupBackdrop');
  const introHideCheck = document.getElementById('introPopupHideToday');

  function getTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function openIntroPopup() {
    if (introBackdrop) introBackdrop.classList.add('open');
  }

  function closeIntroPopup() {
    if (introHideCheck && introHideCheck.checked) {
      try {
        localStorage.setItem(INTRO_HIDE_KEY, getTodayStr());
      } catch {}
    }
    if (introBackdrop) introBackdrop.classList.remove('open');
  }

  if (introBackdrop) {
    let hiddenToday = false;
    try {
      hiddenToday = localStorage.getItem(INTRO_HIDE_KEY) === getTodayStr();
    } catch {}
    if (!hiddenToday) {
      openIntroPopup();
    }

    document.getElementById('introPopupCloseX')?.addEventListener('click', closeIntroPopup);
    document.getElementById('introPopupCloseBtn')?.addEventListener('click', closeIntroPopup);
    document.getElementById('openIntroPopupBtn')?.addEventListener('click', openIntroPopup);
    introBackdrop.addEventListener('click', (e) => {
      if (e.target === introBackdrop) closeIntroPopup();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && introBackdrop.classList.contains('open')) {
        closeIntroPopup();
      }
    });
  }

  // Initial renders
  renderSimulator();
  renderSchedule();
  renderGallery();
  updateChecklistProgress();
})();
