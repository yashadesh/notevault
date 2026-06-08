function isAdmin() {
  return !!localStorage.getItem('adminToken');
}

const subjects=[{semester:1,code:'BE24101',name:'Biological Science for Engineers',credits:2,type:'Lecture'},{semester:1,code:'CS24101',name:'Programming for Problem Solving',credits:4,type:'Lecture'},{semester:1,code:'CS24102',name:'Programming for Problem Solving Lab',credits:1,type:'Sessional'},{semester:1,code:'EE24101',name:'Basics of Electrical Engineering',credits:3,type:'Lecture'},{semester:1,code:'EE24102',name:'Electrical Engineering Lab',credits:1,type:'Sessional'},{semester:1,code:'HS24131',name:'Communication Skill - I',credits:1.5,type:'Sessional'},{semester:1,code:'MA24101',name:'Mathematics-I',credits:4,type:'Lecture'},{semester:1,code:'PH24101',name:'Physics',credits:4,type:'Lecture'},{semester:1,code:'PH24102',name:'Physics Lab',credits:1,type:'Sessional'},{semester:1,code:'MC24103',name:'PT and Games',credits:1,type:'Sessional'},{semester:2,code:'MC24102',name:'NSS',credits:1,type:'Sessional/Elective'},{semester:2,code:'CE24101',name:'Environmental Science',credits:2,type:'Lecture'},{semester:2,code:'CH24101',name:'Chemistry',credits:4,type:'Lecture'},{semester:2,code:'CH24102',name:'Chemistry Lab',credits:1,type:'Sessional'},{semester:2,code:'EC24101',name:'Basic Electronics',credits:3,type:'Lecture'},{semester:2,code:'EC24102',name:'Basic Electronics Lab',credits:1,type:'Sessional'},{semester:2,code:'MA24101',name:'Mathematics-I',credits:4,type:'Lecture'},{semester:2,code:'ME24101',name:'Basics of Mechanical Engineering',credits:3,type:'Lecture'},{semester:2,code:'ME24102',name:'Engineering Graphics',credits:2,type:'Sessional'},{semester:2,code:'PE24102',name:'Workshop Practice',credits:1,type:'Sessional'}];

function renderSubjects(){const list=subjects.filter(s=>sem==='all'||s.semester===sem);$('#subjectGrid').innerHTML=list.map(s=>{const count=docsFor(s.code).length;return `<article class="card subject" data-code="${s.code}"><div class="subject-top"><span class="code mono">${s.code}</span><span class="badge ${creditClass(s.credits)}">${s.credits.toFixed(1)} cr</span></div><h3>${s.name}</h3><span class="type ${s.type==='Lecture'?'lecture':''}">${s.type}</span><div class="bar"><span style="width:${s.credits/4*100}%"></span></div><p><strong>${count}</strong> uploaded document${count===1?'':'s'} in this subject</p><button class="view" aria-label="Open ${s.name} workspace">Open Subject</button></article>`}).join('');$$('.subject').forEach(card=>card.onclick=()=>openSubject(card.dataset.code))} 

function creditClass(c){return c>=4?'c4':c>=3?'c3':c>=2?'c2':'c1'} 

function openSubject(code){
  currentSubject = code;

  $('#uploadSubject').value = code;

  renderSubjectStudio();

  document
    .querySelector('#subjectStudio')
    .scrollIntoView({
      behavior:'smooth'
    });
}

function renderSubjectStudio(){const subject=subjects.find(s=>s.code===currentSubject)||subjects[0],docs=docsFor(subject.code),tutorials=tutorialsFor(subject.code);$('#studioTitle').textContent=`${subject.name}`;$('#studioSubtitle').textContent=`${subject.code} · Semester ${subject.semester} · ${subject.credits.toFixed(1)} credits · ${subject.type}`;$('#studioCount').textContent=`${docs.length} document${docs.length===1?'':'s'}`;$('#uploadSubject').value=subject.code;const grouped=docs.reduce((acc,doc)=>{(acc[doc.folderSlug] ||= {name:doc.folderName,items:[]}).items.push(doc);return acc},{});$('#subjectFolderView').innerHTML=docs.length?Object.values(grouped).map(folder=>`<section class="folder-card"><header><strong>${folder.name}</strong><span class="badge c3">${folder.items.length} doc${folder.items.length===1?'':'s'}</span></header>${folder.items.sort((a,b)=>a.partNumber-b.partNumber).map(doc=>`<div class="doc-row"><div><strong>Part ${doc.partNumber}: ${doc.title}</strong><br><small>${doc.fileName} · Unit ${doc.unit} · uploaded ${new Date(doc.createdAt).toLocaleDateString()}</small></div><button class="pill" onclick="removeDoc('${doc.id}')" aria-label="Remove document">Remove</button></div>`).join('')}</section>`).join(''):'<div class="empty">No documents yet. Add the first PDF, image, or DOCX from the upload panel.</div>';$('#subjectTutorialView').innerHTML=tutorials.length?tutorials.map(item=>`<div class="tutorial-row"><div><strong>${item.title}</strong><br><small>${item.url||'Classroom tutorial'} · saved ${new Date(item.createdAt).toLocaleDateString()}</small></div><button class="pill" onclick="removeTutorial('${item.id}')" aria-label="Remove tutorial">Remove</button></div>`).join(''):'<div class="empty">No tutorials yet. Add a topic explanation, YouTube lecture, or class recording link.</div>';renderRecentNotes();renderSubjects()}

function renderRecentNotes(){const docs=getDocs().slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,6);$('#recentNotes').innerHTML=docs.length?docs.map(doc=>`<article class="card note-card"><strong>${doc.fileType==='pdf'?'📄':doc.fileType==='docx'?'📝':'🖼'} ${doc.title}</strong><p>${doc.subjectCode} · ${doc.folderName}</p><small>Part ${doc.partNumber} · ${doc.fileName}</small><button class="view">Open</button></article>`).join(''):'<article class="card note-card"><strong>No uploads yet</strong><p>Add documents from Subject Studio and they will appear here.</p><small>Counts stay exact because they come from your uploaded files.</small></article>'}

$('#subjectUploadForm').onsubmit=e=>{
  e.preventDefault();

  if(!isAdmin()){
    alert('Admin login required');
    return;
  }

  const file=$('#uploadFile').files[0];
  if(!file)return;

  const folderName=$('#folderName').value.trim();
  const docs=getDocs();

  docs.push({
    id:crypto.randomUUID(),
    subjectCode:$('#uploadSubject').value,
    folderName,
    folderSlug:slugify(folderName),
    title:$('#uploadTitle').value.trim(),
    unit:+$('#uploadUnit').value,
    partNumber:+$('#partNumber').value,
    fileName:file.name,
    fileType:file.name.split('.').pop().toLowerCase(),
    fileSize:file.size,
    createdAt:new Date().toISOString()
  });

  setDocs(docs);

  currentSubject=$('#uploadSubject').value;

  e.target.reset();

  $('#uploadSubject').value=currentSubject;

  renderSubjectStudio();
};

$('#addTutorial').onclick=()=>{

  if(!isAdmin()){
    alert('Admin login required');
    return;
  }

  const title=$('#tutorialTitle').value.trim();

  if(!title)return;

  const tutorials=getTutorials();

  tutorials.push({
    id:crypto.randomUUID(),
    subjectCode:$('#uploadSubject').value,
    title,
    url:$('#tutorialUrl').value.trim(),
    createdAt:new Date().toISOString()
  });

  setTutorials(tutorials);

  currentSubject=$('#uploadSubject').value;

  $('#tutorialTitle').value='';
  $('#tutorialUrl').value='';

  renderSubjectStudio();
  showStudioMode('tutorials');
};

window.removeDoc=id=>{

  if(!isAdmin()){
    alert('Admin login required');
    return;
  }

  setDocs(
    getDocs().filter(doc=>doc.id!==id)
  );

  renderSubjectStudio();
};

window.removeTutorial=id=>{

  if(!isAdmin()){
    alert('Admin login required');
    return;
  }

  setTutorials(
    getTutorials().filter(item=>item.id!==id)
  );

  renderSubjectStudio();
};

function getTutorials(){
  return JSON.parse(
    localStorage.getItem('notevault_tutorials')
  ) || [];
}
function docsFor(subjectCode){
  return getDocs().filter(
    doc => doc.subjectCode === subjectCode
  );
}