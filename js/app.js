/* ======================================================================
 * Webetu — app logic (vanilla JS SPA). Interface only, no backend.
 * ==================================================================== */
(function(){
  const $ = (s,el=document)=>el.querySelector(s);
  const app = $('#app');
  const DB = window.DB, I18N = window.I18N, ICON = window.ICON;

  // ---------------- state ----------------
  const state = {
    lang: localStorage.getItem('webetu.lang') || 'ar',
    theme: localStorage.getItem('webetu.theme') || 'light',
    tab: 'home',            // home | cards | profile
    route: null,            // null = tab root, else screen key
    sem: 'Semestre 3',
    session: 'regular',
    day: null,
    tyear: '2024/2025',
    meal: 'lunch',
    flipped: false,
  };
  const t = (k)=> (I18N[state.lang] && I18N[state.lang][k]) || (I18N.en[k]) || k;
  const dir = ()=> I18N[state.lang]._dir;

  function applyChrome(){
    document.documentElement.lang = state.lang;
    document.documentElement.dir = dir();
    document.documentElement.setAttribute('data-theme', state.theme);
    const tc = state.theme==='dark' ? '#0f141c' : '#1BB495';
    document.querySelector('meta[name=theme-color]').setAttribute('content', tc);
  }

  function toast(msg){
    const el = $('#toast'); el.textContent = msg; el.hidden=false;
    clearTimeout(el._t); el._t = setTimeout(()=>el.hidden=true, 2200);
  }

  // card storage (scanned card)
  const Cards = {
    get(){ try{ return JSON.parse(localStorage.getItem('webetu.card')||'null'); }catch(e){ return null; } },
    set(c){ localStorage.setItem('webetu.card', JSON.stringify(c)); },
  };

  // ======================================================================
  // LOGIN
  // ======================================================================
  function renderLogin(){
    app.innerHTML = `
    <div class="login">
      <div class="login-top"></div>
      <div class="login-body">
        <div class="progres-card">
          <div class="progres-logo">
            <svg class="progres-swoosh" viewBox="0 0 60 50"><path d="M4 40 C12 10 40 6 56 20" fill="none" stroke="#e03131" stroke-width="5" stroke-linecap="round"/><path d="M4 44 C14 16 42 12 56 26" fill="none" stroke="#2f9e44" stroke-width="5" stroke-linecap="round"/><path d="M4 48 C16 24 44 20 56 32" fill="none" stroke="#f08c00" stroke-width="5" stroke-linecap="round"/></svg>
            <span class="p-text">PROGRES</span>
          </div>
          <div class="progres-ministry-ar">${t('ministry')}
            <svg class="dz-flag" viewBox="0 0 60 40" aria-label="DZ">
              <rect width="30" height="40" fill="#fff"/><rect x="30" width="30" height="40" fill="#006233"/>
              <circle cx="31" cy="20" r="9" fill="#d21034"/><circle cx="33.5" cy="20" r="7" fill="#fff"/>
              <path d="M38 20l5.8-1.9-3.6 3 0-3.7 3.6 3z" fill="#d21034"/>
            </svg>
          </div>
          <div class="progres-ministry-fr">${t('ministry_fr')}</div>
        </div>

        <div class="login-title">${t('login_title')}</div>
        <div class="login-underline"></div>

        <form class="login-form" id="loginForm">
          <label class="field-label">${t('login_regLabel')}</label>
          <div class="field">${ICON('user')}<input id="reg" inputmode="numeric" autocomplete="username"></div>
          <label class="field-label">${t('login_pwdLabel')}</label>
          <div class="field">${ICON('lock')}<input id="pwd" type="password" autocomplete="current-password"></div>
          <button class="btn-primary" type="submit">${t('login_btn')}</button>
        </form>

        <div class="lang-row">
          ${['ar','fr','en'].map(l=>`<button data-lang="${l}" class="${l===state.lang?'active':''}">${I18N[l]._name}</button>`).join('')}
        </div>
        <div class="login-rights">${t('login_rights')}</div>
      </div>
    </div>`;

    $('#loginForm').addEventListener('submit', (e)=>{
      e.preventDefault();
      localStorage.setItem('webetu.auth','1');
      toast(t('loginOk'));
      // first run -> scan onboarding
      if(!Cards.get() && !localStorage.getItem('webetu.scanSkipped')){ renderScan(); }
      else { state.tab='home'; state.route=null; renderMain(); }
    });
    app.querySelectorAll('[data-lang]').forEach(b=> b.addEventListener('click',()=>{
      state.lang=b.dataset.lang; localStorage.setItem('webetu.lang',state.lang); applyChrome(); renderLogin();
    }));
  }

  // ======================================================================
  // SCAN ONBOARDING (camera + QR via BarcodeDetector when available)
  // ======================================================================
  let scanStream=null, scanTimer=null;
  function stopScan(){ if(scanTimer){cancelAnimationFrame(scanTimer);scanTimer=null;} if(scanStream){scanStream.getTracks().forEach(x=>x.stop());scanStream=null;} }

  function renderScan(){
    app.innerHTML = `
    <div class="scan">
      <div class="scan-head">
        <h2>${state.lang==='ar'?'امسح بطاقة الطالب':state.lang==='fr'?'Scannez votre carte étudiant':'Scan your student card'}</h2>
        <p>${state.lang==='ar'?'ضع البطاقة داخل الإطار':state.lang==='fr'?'Placez la carte dans le cadre':'Place the card inside the frame'}</p>
      </div>
      <div class="scan-view">
        <video id="scanVid" playsinline muted></video>
        <div class="scan-frame"></div>
      </div>
      <div class="scan-status" id="scanStatus"></div>
      <div class="scan-tools">
        <button class="btn-primary" id="capBtn">${state.lang==='ar'?'التقاط البطاقة':state.lang==='fr'?'Capturer la carte':'Capture card'}</button>
        <button class="scan-skip" id="skipBtn">${state.lang==='ar'?'تخطّي الآن':state.lang==='fr'?'Passer pour l\'instant':'Skip for now'}</button>
      </div>
    </div>`;

    const vid = $('#scanVid'), status = $('#scanStatus');
    const detector = ('BarcodeDetector' in window) ? new window.BarcodeDetector({formats:['qr_code']}) : null;

    navigator.mediaDevices?.getUserMedia({video:{facingMode:'environment'}})
      .then(s=>{ scanStream=s; vid.srcObject=s; vid.play();
        if(detector){ status.textContent = t('')==''? '' : (state.lang==='ar'?'جارٍ البحث عن رمز QR…':'Scanning for QR…'); scanLoop(); }
      })
      .catch(()=>{ status.textContent = state.lang==='ar'?'تعذّر الوصول إلى الكاميرا — استخدم الالتقاط اليدوي':state.lang==='fr'?'Caméra indisponible — utilisez la capture':'Camera unavailable — use capture'; });

    async function scanLoop(){
      if(!scanStream) return;
      try{
        const codes = await detector.detect(vid);
        if(codes && codes.length){ onScanned(codes[0].rawValue, grab()); return; }
      }catch(e){}
      scanTimer = requestAnimationFrame(scanLoop);
    }
    function grab(){
      const c=document.createElement('canvas');
      c.width=vid.videoWidth||640; c.height=vid.videoHeight||480;
      c.getContext('2d').drawImage(vid,0,0,c.width,c.height);
      return c.toDataURL('image/jpeg',0.8);
    }
    function onScanned(qr, img){
      stopScan();
      const card = buildCardFromScan(qr, img);
      Cards.set(card);
      toast(state.lang==='ar'?'تمت إضافة البطاقة':state.lang==='fr'?'Carte ajoutée':'Card added');
      state.tab='cards'; state.route=null; renderMain();
    }
    $('#capBtn').addEventListener('click', ()=> onScanned(null, grab()));
    $('#skipBtn').addEventListener('click', ()=>{ stopScan(); localStorage.setItem('webetu.scanSkipped','1'); state.tab='home'; state.route=null; renderMain(); });
  }

  // Build a card record. If the QR contains delimited/JSON fields, parse them;
  // otherwise fall back to the demo student + captured image + raw QR text.
  function buildCardFromScan(qr, img){
    const s = DB.student, u = DB.university;
    const card = {
      img: img || null, qr: qr || null,
      lastName: s.lastName_fr, firstName: s.firstName_fr, name_ar: s.name_ar,
      birthDate: s.birthDate, birthPlace: s.birthPlace_fr,
      university: u.name_fr, reg: u.regNumber, year: DB.enrollments.current.year,
    };
    if(qr){
      try{ const j=JSON.parse(qr); Object.assign(card, j); }
      catch(e){
        // try "key:value;key:value" or pipe/semicolon separated
        if(/[;|]/.test(qr)){
          qr.split(/[;|]/).forEach(p=>{ const [k,v]=p.split(/[:=]/); if(k&&v){ card[k.trim()]=v.trim(); } });
        } else { card.reg = qr.trim(); }
      }
    }
    return card;
  }

  // ======================================================================
  // MAIN SHELL
  // ======================================================================
  function renderMain(){
    stopScan();
    let body='';
    if(state.route){ body = renderScreen(state.route); }
    else if(state.tab==='home'){ body = renderHome(); }
    else if(state.tab==='cards'){ body = renderCards(); }
    else if(state.tab==='profile'){ body = renderProfile(); }

    app.innerHTML = `<div class="screen" id="screen">${body}</div>${renderNav()}`;
    bindNav();
    bindScreen(state.route || state.tab);
    document.getElementById('screen').scrollTop=0;
    window.scrollTo(0,0);
  }

  function renderNav(){
    const items=[['home','nav_home','home'],['cards','nav_cards','card'],['profile','nav_profile','profile']];
    return `<nav class="bottom-nav">${items.map(([k,lbl,ic])=>
      `<button class="nav-item ${(!state.route&&state.tab===k)?'active':''}" data-tab="${k}">${ICON(ic)}<span>${t(lbl)}</span></button>`).join('')}</nav>`;
  }
  function bindNav(){
    app.querySelectorAll('[data-tab]').forEach(b=> b.addEventListener('click',()=>{
      state.tab=b.dataset.tab; state.route=null; state.flipped=false; renderMain();
    }));
  }

  // ---------------- HOME ----------------
  function renderHome(){
    const u=DB.university;
    return `
    ${homeTop(t('appName'))}
    <div class="uni-card">
      <img class="uni-logo" src="icons/uni.png" alt="">
      <div><div class="uni-name">${state.lang==='ar'?u.name_ar:u.name_fr}</div>
      <div class="uni-reg">${u.regNumber}</div></div>
    </div>
    ${promo()}
    <div class="dots"><i class="on"></i><i></i></div>
    <div class="menu-grid">
      ${DB.menu.map(m=>`<button class="menu-tile" data-route="${m.key}">
        <span class="mt-ico">${ICON(m.icon)}</span>
        <span class="mt-label">${t(m.label)}</span></button>`).join('')}
    </div>`;
  }
  function homeTop(title){
    return `<header class="topbar home-top"><div class="tb-title">${title}</div>
      <button class="tb-ico" data-toggle="theme">${ICON(state.theme==='dark'?'sun':'moon')}</button></header>`;
  }
  function promo(){
    return `<div class="promo"><div><div class="p-ar">${t('joinNow')}</div><div class="p-sub">${t('joinSub')}</div></div>
      <div class="p-badge">STUDENT<br>CAMPUCE</div></div>`;
  }

  // ---------------- sub-screen header ----------------
  function subTop(title){
    return `<header class="topbar"><button class="tb-ico" data-back>${ICON(dir()==='rtl'?'chevron':'back')}</button>
      <div class="tb-title">${title}</div><button class="tb-ico" data-toggle="theme">${ICON(state.theme==='dark'?'sun':'moon')}</button></header>`;
  }

  // ======================================================================
  // SCREEN ROUTER
  // ======================================================================
  function renderScreen(key){
    switch(key){
      case 'discharge': return scrDischarge();
      case 'timetable': return scrTimetable();
      case 'group': return scrGroup();
      case 'examsSchedule': return scrExamsSchedule();
      case 'examGrades': return scrExamGrades();
      case 'assessment': return scrAssessment();
      case 'percentage': return scrPercentage();
      case 'transcripts': return scrTranscripts();
      case 'debts': return scrDebts();
      case 'vacation': return scrVacation();
      case 'enrollments': return scrEnrollments();
      case 'absences': return scrAbsences();
      case 'onou': return scrOnou();
      case 'restauration': return scrRestauration();
      case 'transport': return scrTransport();
      case 'other': return scrOther();
      case 'twoFA': return scrTwoFA();
      default: return subTop(t(key))+emptyState('calX', t('noData'));
    }
  }

  function emptyState(icon, title, sub){
    return `<div class="empty">${ICON(icon)}<div class="e-title">${title}</div>${sub?`<div class="e-sub">${sub}</div>`:''}</div>`;
  }

  // ---- Discharge ----
  function scrDischarge(){
    const d=DB.discharge;
    return subTop(t('discharge'))+`
    <div class="card" style="padding:0;overflow:hidden">
      <div class="status-head">
        <div class="ring" style="--p:${d.percent}%"><span>${d.percent}%</span></div>
        <div><div class="sh-title">${t('adminStatus')} · ${d.year}</div>
        <div class="sh-sub">${d.cleared} ${t('cleared')} · ${d.pending} ${t('pending')}</div>
        <div class="sh-sub">${state.lang==='ar'?d.level_ar:d.level_fr}</div></div>
      </div>
    </div>
    ${d.levels.map(l=>`<div class="list-row">
      <div class="row-ico" style="background:${l.color}">${ICON(l.icon)}</div>
      <div class="row-main"><div class="row-title">${t('lvl_'+l.key)}</div></div>
      <span class="badge ${l.status}">${t(l.status)}</span></div>`).join('')}
    <div class="note-line">${ICON('info')} ${t('clearanceNote')}</div>`;
  }

  // ---- Timetable ----
  function scrTimetable(){
    const tt=DB.timetable[state.sem]; const days=tt.days;
    if(!state.day) state.day = days[0];
    const sess=(tt.sessions[state.day])||[];
    const colors=['#16a34a','#f59e0b','#8b5cf6','#3b82f6','#ef4444'];
    return subTop(t('timetable'))+semTabs()+`
    <div class="day-tabs">${days.map((dd,i)=>`<button data-day="${dd}" class="${dd===state.day?'active':''}">
      <span>${t(dd)}</span><span class="d-num">${i+1}</span></button>`).join('')}</div>
    ${sess.length? sess.map((x,i)=>`<div class="sess">
      <div class="s-bar" style="background:${colors[i%colors.length]}"></div>
      <div class="s-main"><div class="s-type">${x.type}</div><div class="s-mod">${x.mod}</div>
      <div class="s-room">${ICON('pin')} ${x.room}</div></div>
      <div class="s-time"><b>${x.start}</b><small>${x.end}</small></div></div>`).join('')
      : emptyState('cal', t('noClasses'))}`;
  }
  function semTabs(){
    return `<div class="pill-tabs">${['Semestre 3','Semestre 4'].map(s=>
      `<button data-sem="${s}" class="${s===state.sem?'active':''}">${s==='Semestre 3'?t('sem3'):t('sem4')}</button>`).join('')}</div>`;
  }

  // ---- Group ----
  function scrGroup(){
    const g=DB.group;
    return subTop(t('group'))+`
    <div class="card">
      <div style="margin:4px 0 14px"><div class="pf-k">${t('period')}</div><div class="pf-v" style="font-size:16px">${g.period}</div></div>
      <hr style="border:none;border-top:1px solid var(--line)">
      <div style="margin:14px 0"><div class="pf-k">${t('section')}</div><div class="pf-v" style="font-size:16px">${g.section}</div></div>
      <hr style="border:none;border-top:1px solid var(--line)">
      <div style="margin:14px 0 4px"><div class="pf-k">${t('groupLbl')}</div><div class="pf-v" style="font-size:16px;color:var(--green)">${g.group}</div></div>
    </div>`;
  }

  function scrExamsSchedule(){ return subTop(t('examsSchedule'))+emptyState('calX', t('noData')); }
  function scrDebts(){ return subTop(t('debts'))+emptyState('calX', t('noData')); }
  function scrAbsences(){ return subTop(t('absences'))+emptyState('calX', t('noData')); }
  function scrVacation(){ return subTop(t('vacation'))+emptyState('cal', t('noVacation'), t('noVacationSub')); }
  function scrOther(){ return subTop(t('other'))+emptyState('grid', t('noData')); }

  // ---- Exam grades ----
  function scrExamGrades(){
    const set=DB.examGrades[state.sem]||{regular:[],resite:[]};
    const rows=set[state.session]||[];
    const body = rows.length? `<div class="section-pad"><table class="dtable">
      <thead><tr><th>${t('module')}</th><th>${t('coef')}</th><th style="text-align:end">${t('grade')}</th></tr></thead>
      <tbody>${rows.map(r=>`<tr><td>${r.mod}</td><td>${r.coef}</td>
        <td style="text-align:end" class="${r.grade==null?'':(r.grade>=10?'grade-pass':'grade-fail')}">${r.grade==null?'—':r.grade}</td></tr>`).join('')}</tbody>
      </table></div>` : emptyState('award', t('noData'));
    return `<div class="has-appeal">${subTop(t('examGrades'))}${semTabs()}
      <div class="seg">
        <button data-sess="regular" class="${state.session==='regular'?'active':''}">${t('regularSession')}</button>
        <button data-sess="resite" class="${state.session==='resite'?'active':''}">${t('resiteSession')}</button>
      </div>${body}</div>${appealBar()}`;
  }
  function appealBar(){ return `<div class="appeal"><b>${t('appealTitle')}</b><span>${t('appealSub')}</span></div>`; }

  // ---- Assessment ----
  function scrAssessment(){
    const rows=DB.assessment[state.sem]||[];
    const body = rows.length? rows.map(r=>`<div class="mini-row">
      <span class="mr-name">${r.mod}</span>
      <span class="chip type">${r.type}</span>
      ${r.grade==null?`<span class="chip empty">${ICON('lock','style="width:12px;height:12px"')} ${t('empty')}</span>`
        :`<span class="chip val">${ICON('lock','style="width:12px;height:12px"')} ${r.grade.toFixed(2)}</span>`}
      </div>`).join('') : emptyState('edit', t('noData'));
    return `<div class="has-appeal">${subTop(t('assessment'))}${semTabs()}${body}</div>${appealBar()}`;
  }

  // ---- Percentage ----
  function scrPercentage(){
    const rows=DB.percentage[state.sem]||[];
    const body = rows.length? rows.map(r=>`<div class="card" style="padding:14px">
      <div style="font-weight:600;font-size:14px;margin-bottom:10px">${r.mod}</div>
      <div style="display:flex;gap:10px">
        <span class="chip w">${t('exam')}: ${r.exam.toFixed(2)}</span>
        <span class="chip w">${t('ca')}: ${r.ca.toFixed(2)}</span>
      </div></div>`).join('') : emptyState('pie', t('noData'));
    return subTop(t('percentage'))+`<div class="pill-tabs"><button class="active">${t('sem3')}</button></div>`+body;
  }

  // ---- Transcripts ----
  function scrTranscripts(){
    const years=DB.transcripts.years;
    if(!DB.transcripts.data[state.tyear]) state.tyear='2024/2025';
    const d=DB.transcripts.data[state.tyear];
    const yrTabs=`<div class="pill-tabs">${years.map(y=>`<button data-year="${y}" class="${y===state.tyear?'active':''}">${y}</button>`).join('')}</div>`;
    if(!d) return subTop(t('transcripts'))+yrTabs+emptyState('folder', t('noData'));
    const sems=d.semesters.map(sm=>`
      <div style="padding:6px 16px"><div style="font-weight:700;color:var(--green);font-size:14px">${state.lang==='ar'?sm.name_ar:sm.name_fr} ${sm.average}</div>
      <div class="pf-k" style="text-align:end">${t('credits')} ${sm.credit}</div></div>
      <div class="section-pad"><table class="dtable"><thead><tr>
        <th>${t('module')}</th><th>${t('credits')}</th><th>${t('coef')}</th><th style="text-align:end">${t('grade')}</th></tr></thead>
      <tbody>${sm.modules.map(m=>`<tr>
        <td class="${m.fail?'grade-fail':''}">${m.code}</td><td>${m.credit}</td><td>${m.coef}</td>
        <td style="text-align:end" class="${m.fail?'grade-fail':'grade-pass'}">${m.avg}</td></tr>`).join('')}</tbody></table></div>`).join('');
    return subTop(t('transcripts'))+yrTabs+`
      <div class="card" style="background:var(--green-soft)">
        <div class="pf-k">${t('decision')}</div>
        <div style="font-weight:700;color:var(--green-d)">${state.lang==='ar'?d.decision_ar:d.decision_fr}</div>
        <div style="display:flex;gap:24px;margin-top:10px">
          <div><div class="pf-k">${t('annualAvg')}</div><div class="pf-v">${d.average} /20</div></div>
          <div><div class="pf-k">${t('credits')}</div><div class="pf-v">${d.credits}</div></div>
        </div>
      </div>
      <div style="padding:4px 16px;font-weight:800">${state.lang==='ar'?d.level_ar:d.level_fr}</div>
      ${sems}`;
  }

  // ---- Enrollments ----
  function scrEnrollments(){
    const e=DB.enrollments, c=e.current;
    return subTop(t('enrollments'))+`
    <div class="enr-current">
      <div class="enr-year">${ICON('cal','style="width:14px;height:14px"')} ${c.year}</div>
      <div class="enr-level">${state.lang==='ar'?c.level_ar:c.level_fr}<small>${c.badge}</small></div>
      <div class="enr-type">${state.lang==='ar'?c.type_ar:c.type_fr}</div>
      <div style="font-size:13px;margin-bottom:8px;opacity:.95">${c.university_fr}</div>
      <div class="enr-chips">${c.filieres.map(f=>`<span>${f}</span>`).join('')}</div>
    </div>
    <div class="enr-prev-title">${t('previousEnroll')}</div>
    ${e.previous.map(p=>`<div class="enr-prev">
      <div class="ep-ico" style="background:${p.color}">${ICON('badge')}</div>
      <div class="ep-main"><div class="row-title">${p.level_fr}<span class="ep-badge" style="background:${p.color}">${p.badge}</span></div>
      <div class="row-sub">${p.type} · ${p.year}</div></div>
      ${ICON('chevronD','style="width:18px;height:18px;color:var(--muted)"')}</div>`).join('')}`;
  }

  // ---- ONOU ----
  function scrOnou(){
    return subTop(t('onou'))+`
    <div class="onou-grid">
      <button class="onou-card" data-route="restauration" style="background:linear-gradient(135deg,#ff7a45,#e8590c)">
        <span class="oc-ico">${ICON('food')}</span>
        <div><div class="oc-t">${t('restauration')}</div><div class="oc-s">${t('restaurationSub')}</div></div>
      </button>
      <button class="onou-card" data-route="transport" style="background:linear-gradient(135deg,#20c997,#12b886)">
        <span class="oc-ico">${ICON('bus')}</span>
        <div><div class="oc-t">${t('transport')}</div><div class="oc-s">${t('transportSub')}</div></div>
      </button>
    </div>`;
  }
  function scrTransport(){ return subTop(t('transport'))+emptyState('bus', t('serviceUnavailable'), t('serviceUnavailableSub')); }

  function scrRestauration(){
    const meals=[['breakfast','coffee'],['lunch','food'],['dinner','moon']];
    return subTop(t('restauration'))+`
    <div class="input-card"><div class="select">${ICON('cal')}
      <input type="date" id="mealDate"></div></div>
    <div class="input-card"><div class="select">${ICON('food')}
      <select id="restSel"><option>${t('chooseRestaurant')}</option></select></div></div>
    <div class="pf-section-title">${t('meal')}</div>
    <div class="meal-row">${meals.map(([m,ic])=>`<button class="meal ${state.meal===m?'active':''}" data-meal="${m}">${ICON(ic)}<div>${t(m)}</div></button>`).join('')}</div>
    <div style="padding:10px 16px"><button class="btn-primary" id="confirmBook">${t('confirmBooking')}</button>
      <button class="card-actions" style="justify-content:center;width:100%;margin-top:10px"><button style="width:100%;border:1px solid var(--line);border-radius:999px;padding:12px">${t('showQr')}</button></button></div>
    <div class="note-box">${ICON('info','style="width:16px;height:16px;flex-shrink:0"')} ${t('bookNote1')}</div>
    <div class="note-box">${ICON('info','style="width:16px;height:16px;flex-shrink:0"')} ${t('bookNote2')}</div>`;
  }

  // ---- 2FA ----
  function scrTwoFA(){
    const f=DB.twoFA;
    return subTop(t('twoFATitle'))+`
    <div class="card center">
      <div style="font-weight:800;font-size:16px;margin-bottom:6px">${t('enable2fa')}</div>
      <div class="pf-k" style="margin-bottom:12px">${t('twoFADesc')}</div>
      <div class="badge cleared" style="margin-bottom:14px">${ICON('shield','style="width:14px;height:14px"')} ${t('twoFAProtect')}</div>
      <img src="${f.qr}" alt="QR" style="width:170px;height:170px;background:#fff;border-radius:10px;padding:8px">
      <div class="pf-k mt">${t('cantScan')}</div>
      <div class="field" style="margin-top:8px"><input readonly value="${f.secret}" style="font-size:12px">${ICON('copy')}</div>
      <div class="pf-section-title" style="padding-left:0">${t('enterCode')}</div>
      <div style="display:flex;gap:8px;justify-content:center;margin:8px 0">
        ${[...Array(6)].map(()=>`<input maxlength="1" inputmode="numeric" style="width:40px;height:48px;text-align:center;font-size:20px;border:1px solid var(--line);border-radius:10px;background:var(--field);color:var(--text)">`).join('')}
      </div>
      <button class="btn-primary">${t('turnOn2fa')}</button>
    </div>`;
  }

  // ======================================================================
  // CARDS TAB — flippable student card
  // ======================================================================
  function renderCards(){
    const c = Cards.get();
    const s=DB.student, u=DB.university;
    const d = c || {
      img:null, qr:null, lastName:s.lastName_fr, firstName:s.firstName_fr, name_ar:s.name_ar,
      birthDate:s.birthDate, birthPlace:s.birthPlace_fr, university:u.name_fr, reg:u.regNumber,
      year:DB.enrollments.current.year,
    };
    const front = `<div class="flip-face">${idCardMarkup(d)}</div>`;
    const back = `<div class="flip-face flip-back"><div class="id-card" style="direction:ltr">
        <div class="id-title">${t('appName')}</div><div class="id-wave"></div>
        ${d.img?`<img src="${d.img}" style="width:100%;height:150px;object-fit:cover;border-radius:6px">`
          :`<div style="color:#888;text-align:center;padding:40px 0">${d.qr||u.regNumber}</div>`}
        <div style="font-size:10px;color:#777;margin-top:8px">${d.reg||u.regNumber}</div>
      </div></div>`;
    return `${homeTop(t('appName'))}
      <div class="card-stage">
        <div class="flip ${state.flipped?'flipped':''}" id="flip"><div class="flip-inner">${front}${back}</div></div>
        <div class="card-hint">${state.lang==='ar'?'اضغط على البطاقة لقلبها':state.lang==='fr'?'Touchez la carte pour la retourner':'Tap the card to flip'}</div>
        <div class="card-actions">
          <button data-rescan>${ICON('camera','style="width:18px;height:18px"')} ${state.lang==='ar'?'إعادة المسح':state.lang==='fr'?'Rescanner':'Rescan'}</button>
        </div>
      </div>`;
  }
  function idCardMarkup(d){
    return `<div class="id-card">
      <div class="id-top"><img class="id-logo" src="icons/uni.png" alt=""><div class="id-year">${d.year} ${state.lang==='ar'?'السنة الجامعية':''}</div></div>
      <div class="id-title">${t('appName')}</div>
      <div class="id-wave"></div>
      <div class="id-body">
        <img class="id-photo" src="${d.img||DB.student.photo}" alt="">
        <div class="id-fields">
          <div>${state.lang==='ar'?'اللقب':'Nom'}: <b>${(d.lastName||'').toUpperCase()}</b></div>
          <div>${state.lang==='ar'?'الاسم':'Prénom'}: <b>${d.firstName||''}</b></div>
          <div>${state.lang==='ar'?'تاريخ الميلاد':'Né(e) le'}: <b>${d.birthDate||''}</b></div>
          <div>${state.lang==='ar'?'مكان الميلاد':'À'}: <b>${d.birthPlace||''}</b></div>
          <div>${state.lang==='ar'?'المؤسسة':'Établissement'}: <b>${d.university||''}</b></div>
        </div>
      </div>
      <img class="id-qr" src="icons/qr.png" alt="QR">
      <div class="id-reg">${d.reg||''}</div>
    </div>`;
  }

  // ======================================================================
  // PROFILE
  // ======================================================================
  function renderProfile(){
    const s=DB.student,u=DB.university;
    return `
    <div class="profile-head">
      <img class="pf-avatar" src="${s.photo}" alt="">
      <div class="pf-name">${s.name_ar}</div>
      <div class="pf-uni">${u.name_ar}</div>
    </div>
    <div class="pf-section-title">${t('personalInfo')}</div>
    <div class="pf-row">${ICON('pin')}<div class="pf-main"><div class="pf-k">${t('birthPlace')}</div><div class="pf-v">${state.lang==='ar'?s.birthPlace_ar:s.birthPlace_fr}</div></div></div>
    <div class="pf-row">${ICON('cal')}<div class="pf-main"><div class="pf-k">${t('birthDate')}</div><div class="pf-v">${s.birthDate}</div></div></div>
    <div class="pf-section-title">${t('settings')}</div>
    <div class="pf-row">${ICON('globe')}<div class="pf-main"><div class="pf-v">${t('changeLang')}</div></div>
      <div class="pf-toggle">${['ar','fr','en'].map(l=>`<button data-setlang="${l}" class="${l===state.lang?'active':''}">${l.toUpperCase()}</button>`).join('')}</div></div>
    <div class="pf-row">${ICON(state.theme==='dark'?'moon':'sun')}<div class="pf-main"><div class="pf-v">${t('theme')}</div></div>
      <div class="pf-toggle"><button data-settheme="light" class="${state.theme==='light'?'active':''}">${ICON('sun','style="width:16px;height:16px"')}</button>
      <button data-settheme="dark" class="${state.theme==='dark'?'active':''}">${ICON('moon','style="width:16px;height:16px"')}</button></div></div>
    <div class="pf-row" data-route="twoFA" style="cursor:pointer">${ICON('shield')}<div class="pf-main"><div class="pf-v">${t('twoFA')}</div></div>${ICON('chevron','style="width:18px;height:18px;color:var(--muted)"')}</div>
    <div class="pf-row">${ICON('info')}<div class="pf-main"><div class="pf-v">${t('adNote')}</div></div>${ICON('chevron','style="width:18px;height:18px;color:var(--muted)"')}</div>
    <button class="logout-btn" data-logout>${ICON('logout')} ${t('logout')}</button>
    <div class="note-line">${t('demoNote')}</div>`;
  }

  // ======================================================================
  // BINDINGS
  // ======================================================================
  function bindScreen(){
    // theme toggle buttons in topbars
    app.querySelectorAll('[data-toggle="theme"]').forEach(b=> b.addEventListener('click',()=>{
      state.theme=state.theme==='dark'?'light':'dark'; localStorage.setItem('webetu.theme',state.theme); applyChrome(); renderMain();
    }));
    // tiles / routes
    app.querySelectorAll('[data-route]').forEach(b=> b.addEventListener('click',()=>{
      state.route=b.dataset.route; state.day=null; renderMain();
    }));
    // back
    app.querySelectorAll('[data-back]').forEach(b=> b.addEventListener('click',()=>{
      // nested onou pages return to onou
      if(state.route==='restauration'||state.route==='transport'){ state.route='onou'; }
      else if(state.route==='twoFA'){ state.route=null; state.tab='profile'; }
      else { state.route=null; }
      renderMain();
    }));
    // semester / session / day / year
    app.querySelectorAll('[data-sem]').forEach(b=> b.addEventListener('click',()=>{ state.sem=b.dataset.sem; state.day=null; renderMain(); }));
    app.querySelectorAll('[data-sess]').forEach(b=> b.addEventListener('click',()=>{ state.session=b.dataset.sess; renderMain(); }));
    app.querySelectorAll('[data-day]').forEach(b=> b.addEventListener('click',()=>{ state.day=b.dataset.day; renderMain(); }));
    app.querySelectorAll('[data-year]').forEach(b=> b.addEventListener('click',()=>{ state.tyear=b.dataset.year; renderMain(); }));
    app.querySelectorAll('[data-meal]').forEach(b=> b.addEventListener('click',()=>{ state.meal=b.dataset.meal; renderMain(); }));
    // card flip + rescan
    const flip=$('#flip'); if(flip) flip.addEventListener('click',()=>{ state.flipped=!state.flipped; flip.classList.toggle('flipped'); });
    app.querySelectorAll('[data-rescan]').forEach(b=> b.addEventListener('click',()=> renderScan()));
    // profile settings
    app.querySelectorAll('[data-setlang]').forEach(b=> b.addEventListener('click',()=>{ state.lang=b.dataset.setlang; localStorage.setItem('webetu.lang',state.lang); applyChrome(); renderMain(); }));
    app.querySelectorAll('[data-settheme]').forEach(b=> b.addEventListener('click',()=>{ state.theme=b.dataset.settheme; localStorage.setItem('webetu.theme',state.theme); applyChrome(); renderMain(); }));
    app.querySelectorAll('[data-logout]').forEach(b=> b.addEventListener('click',()=>{ localStorage.removeItem('webetu.auth'); renderLogin(); }));
    const cb=$('#confirmBook'); if(cb) cb.addEventListener('click',()=> toast(state.lang==='ar'?'الخدمة تجريبية':state.lang==='fr'?'Service en démo':'Demo service'));
  }

  // ======================================================================
  // BOOT
  // ======================================================================
  function readHash(){
    const h=new URLSearchParams((location.hash||'').replace(/^#/,''));
    if(h.get('tab')) state.tab=h.get('tab');
    if(h.get('route')) state.route=h.get('route');
    if(h.get('lang')){ state.lang=h.get('lang'); }
    if(h.get('theme')){ state.theme=h.get('theme'); }
  }
  readHash();
  applyChrome();
  if(localStorage.getItem('webetu.auth') || state.route || location.hash.includes('tab=')){ renderMain(); }
  else { renderLogin(); }
})();
