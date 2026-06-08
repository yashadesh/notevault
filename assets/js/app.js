    const slugify=value=>String(value||'General').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'general';
    
    const user=JSON.parse(localStorage.getItem('notevault_user')||'{"name":" Engineer"}'); $('#userName').textContent=user.name; $('#avatar').textContent=user.name[0]||'A';
    document.documentElement.dataset.theme=localStorage.getItem('notevault_theme')||'light'; $('#theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;localStorage.setItem('notevault_theme',t)};
    function clock(){const h=new Date().getHours(),g=h<12?'Good morning':h<18?'Good afternoon':'Good evening';$('#clock').textContent=`${g}, BITIAN 👋 · ${new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}`} clock(); setInterval(clock,1000);
    $$('.stat strong').forEach(el=>{let end=+el.dataset.count,n=0,step=end/60,t=setInterval(()=>{n+=step;if(n>=end){n=end;clearInterval(t)}el.textContent=end%1? n.toFixed(1):Math.round(n)},20)});
    ['All','Semester 1','Semester 2'].forEach((label,i)=>{const b=document.createElement('button');b.className='tab '+(i?'':'active');b.textContent=label;b.onclick=()=>{sem=i||'all';$$('#semTabs .tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderSubjects()};$('#semTabs').append(b)});
    renderSubjects();
    renderSubjectStudio();
    window.showStudioMode('notes');
    renderTracker();setInterval(renderTracker,5000);
    subjects.forEach(s=>{$('#taskSubject').innerHTML+=`<option value="${s.code}">${s.code} · ${s.name}</option>`;$('#uploadSubject').innerHTML+=`<option value="${s.code}">${s.code} · ${s.name}</option>`});['All','Pending','Completed','Overdue'].forEach(f=>{const b=document.createElement('button');b.className='tab '+(f==='All'?'active':'');b.textContent=f;b.onclick=()=>{todoFilter=f.toLowerCase();$$('#todoFilters .tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');};$('#todoFilters').append(b)});
    
    renderTodos();
    
    function showStudioMode(mode){studioMode=mode;$('#subjectFolderView').hidden=mode!=='notes';$('#subjectTutorialView').hidden=mode!=='tutorials';$('#notesTab').classList.toggle('active',mode==='notes');$('#tutorialTab').classList.toggle('active',mode==='tutorials')}$('#notesTab').onclick=()=>showStudioMode('notes');$('#tutorialTab').onclick=()=>showStudioMode('tutorials');
    
    
    document.addEventListener('scroll', () => {

  $$('.nav a').forEach(a => {

    const target = a.getAttribute('href');

    if (
      !target ||
      target === '#' ||
      !target.startsWith('#')
    ) return;

    const section =
      document.querySelector(target);

    if (!section) return;

    a.classList.toggle(
      'active',
      section.getBoundingClientRect().top < 140 &&
      section.getBoundingClientRect().bottom > 140
    );

  });

});  