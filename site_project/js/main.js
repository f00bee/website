// main.js - basic behaviors for demo
(function(){
  // Demo datasets
  const vacancies = ['грузчик','администратор','водитель','кассир','менеджер продаж','инженер','программист','маркетолог','кладовщик','пекарь','бариста','охранник'];
  const resumes = ['Иванов Иван','Петров Петр','Сидоров Сергей','Ольга Петрова','Мария Смирнова','Алексей Кузнецов'];
  const companies = [
    {name:'ООО Ромашка', active:5, inn:'1234567890'},
    {name:'Завод Тех', active:0, inn:'2345678901'},
    {name:'Компания Плюс', active:2, inn:'3456789012'},
    {name:'Поставщик', active:7, inn:'4567890123'},
    {name:'Ритейл', active:1, inn:'5678901234'},
    {name:'Logistics', active:3, inn:'6789012345'}
  ];

  // elements
  const candidateBtn = document.getElementById('candidateBtn');
  const employerBtn = document.getElementById('employerBtn');
  const mainSelect = document.getElementById('mainSelect');
  const searchInput = document.getElementById('searchInput');
  const suggestions = document.getElementById('suggestions');
  const suggestList = document.getElementById('suggestList');
  const onlyActive = document.getElementById('onlyActive');
  const cookieBar = document.getElementById('cookieBar');
  const cookieOk = document.getElementById('cookieOk');
  const changeRegion = document.getElementById('changeRegion');
  const regionOverlay = document.getElementById('regionOverlay');
  const regionList = document.getElementById('regionList');
  const regionSearch = document.getElementById('regionSearch');

  // preload simple by creating Image objects (SVGs)
  ['assets/BACKGROUND_MAIN.svg','assets/BACKGROUND_POST.svg','assets/logo.svg'].forEach(src=>{
    const i=new Image(); i.src=src;
  });

  function setRole(role){
    if(role==='candidate'){
      candidateBtn.classList.add('active'); employerBtn.classList.remove('active');
      mainSelect.value='vacancies';
      document.body.classList.remove('employer');
    } else {
      employerBtn.classList.add('active'); candidateBtn.classList.remove('active');
      mainSelect.value='resumes';
      document.body.classList.add('employer');
    }
    localStorage.setItem('role', role);
  }

  candidateBtn && candidateBtn.addEventListener('click', ()=>setRole('candidate'));
  employerBtn && employerBtn.addEventListener('click', ()=>setRole('employer'));

  // restore role
  setRole(localStorage.getItem('role') || 'candidate');

  function escapeHtml(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  function getMatches(value){
    if(!value || value.length < 2) return [];
    const q = value.toLowerCase();
    const type = mainSelect.value;
    let arr = [];
    if(type==='vacancies') arr = vacancies;
    if(type==='resumes') arr = resumes;
    if(type==='companies') arr = companies;
    if(type!=='companies'){
      arr = arr.filter(item => item.toLowerCase().startsWith(q));
    } else {
      arr = arr.filter(obj => obj.name.toLowerCase().startsWith(q));
      if(onlyActive && onlyActive.checked) arr = arr.filter(o=>o.active>0);
    }
    if(type==='vacancies' || type==='resumes') arr = arr.slice(0,12);
    if(type==='companies') arr = arr.slice(0,6);
    return arr;
  }

  function highlight(text,q){
    if(!text.toLowerCase().startsWith(q.toLowerCase())) return escapeHtml(text);
    const before = text.slice(0, q.length);
    const after = text.slice(q.length);
    return '<strong>'+escapeHtml(before)+'</strong>'+escapeHtml(after);
  }

  function renderSuggestions(){
    const q = searchInput.value.trim();
    const matches = getMatches(q);
    suggestList.innerHTML = '';
    if(matches.length===0 || q.length<2){ suggestions.hidden=true; return; }
    matches.forEach(m=>{
      const div = document.createElement('div'); div.className='item';
      if(mainSelect.value==='companies'){
        div.innerHTML = '<div class="match">'+highlight(m.name,q)+'</div><div class="count">'+m.active+'</div>';
      } else {
        div.innerHTML = '<div class="match">'+highlight(m,q)+'</div>';
      }
      div.addEventListener('click', ()=>{ searchInput.value = (mainSelect.value==='companies'? m.name : (typeof m === 'string' ? m : '')); suggestions.hidden=true; });
      suggestList.appendChild(div);
    });
    // mark chosen
    Array.from(suggestList.children).forEach(o=>{
      if(o.textContent.trim().toLowerCase().startsWith(q.toLowerCase())) o.style.background='#fffde6';
    });
    suggestions.hidden = false;
  }

  searchInput && searchInput.addEventListener('input', ()=>{
    const v = searchInput.value.trim();
    document.getElementById('searchIcon').textContent = v ? '✖' : '🔍';
    renderSuggestions();
  });

  document.getElementById('searchIcon').addEventListener('click', ()=>{
    if(searchInput.value){ searchInput.value=''; renderSuggestions(); document.getElementById('searchIcon').textContent='🔍'; }
  });

  mainSelect && mainSelect.addEventListener('change', ()=>{
    if(mainSelect.value==='vacancies') searchInput.placeholder='Поиск вакансий';
    if(mainSelect.value==='resumes') searchInput.placeholder='Поиск резюме';
    if(mainSelect.value==='companies'){ searchInput.placeholder='Поиск компаний'; onlyActive.checked=true; }
    renderSuggestions();
  });

  // cookie bar behavior
  if(localStorage.getItem('cookiesAccepted')==='true') cookieBar && (cookieBar.style.display='none');
  cookieOk && cookieOk.addEventListener('click', ()=>{
    localStorage.setItem('cookiesAccepted','true'); if(cookieBar) cookieBar.style.display='none';
  });

  // region popup
  const regions = ['Нижегородская область','Москва','Санкт-Петербург','Казахстан','Астана','Новосибирск','Екатеринбург','Казань','Минск','Ростов-на-Дону'];
  function populateRegions(){
    regionList.innerHTML = '';
    regions.forEach(r=>{
      const d = document.createElement('div'); d.className='item'; d.textContent=r; d.style.padding='8px';
      d.addEventListener('click', ()=>{ document.getElementById('regionLink').textContent = r; regionOverlay.classList.remove('open'); localStorage.setItem('region', r); });
      regionList.appendChild(d);
    });
    const cur = localStorage.getItem('region') || 'Нижегородская область';
    Array.from(regionList.children).forEach(i=>{ if(i.textContent===cur) i.style.background='#e6f7ff'; });
  }

  changeRegion && changeRegion.addEventListener('click', (e)=>{
    e.preventDefault(); regionOverlay.classList.add('open'); populateRegions(); regionSearch && regionSearch.focus();
    regionOverlay.setAttribute('aria-hidden','false');
  });
  document.getElementById('regionClose') && document.getElementById('regionClose').addEventListener('click', ()=>{
    regionOverlay.classList.remove('open'); regionOverlay.setAttribute('aria-hidden','true');
  });
  regionSearch && regionSearch.addEventListener('input', ()=>{
    const q = regionSearch.value.trim().toLowerCase();
    Array.from(regionList.children).forEach(i=>{ i.style.display = q && !i.textContent.toLowerCase().includes(q) ? 'none' : 'block'; });
  });

  // registration popup on register page
  const openReg = document.getElementById('openReg');
  const regPopup = document.getElementById('regPopup');
  const regClose = document.getElementById('regClose');
  if(openReg) openReg.addEventListener('click', ()=>{ if(regPopup) regPopup.hidden = false; });
  if(regClose) regClose.addEventListener('click', ()=>{ if(regPopup) regPopup.hidden = true; });

  // phone mask simple
  const phone = document.getElementById('phone');
  if(phone) phone.addEventListener('input', ()=>{
    let v = phone.value.replace(/\D/g,'');
    if(v.startsWith('8')) v='7'+v.slice(1);
    if(v.length>11) v=v.slice(0,11);
    let res=''; if(v.length>0) res+='+'+v[0];
    if(v.length>1) res+=' ('+v.slice(1,4);
    if(v.length>=4) res+=') '+v.slice(4,7);
    if(v.length>=7) res+='-'+v.slice(7,9);
    if(v.length>=9) res+='-'+v.slice(9,11);
    phone.value = res;
  });

  // close overlay on Esc
  document.addEventListener('keydown', (e)=>{ if(e.key==='Escape'){ regionOverlay.classList.remove('open'); if(regPopup) regPopup.hidden=true; } });

  // set saved region on load
  const savedRegion = localStorage.getItem('region');
  if(savedRegion) document.getElementById('regionLink').textContent = savedRegion;

  // download example dadata credentials (exposed as demo)
  window.downloadDadataExample = function(){
    const txt = 'LOGIN=ВАШ_LOGIN\nKEY=ВАШ_КЛЮЧ';
    const blob = new Blob([txt],{type:'text/plain'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'dadata_credentials_example.txt'; a.click();
  };
})();