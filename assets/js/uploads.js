function getDocs(){
  return JSON.parse(
    localStorage.getItem('notevault_subject_docs') || '[]'
  );
}

function setDocs(docs){
  localStorage.setItem(
    'notevault_subject_docs',
    JSON.stringify(docs)
  );
}

function getTutorials(){
  return JSON.parse(
    localStorage.getItem('notevault_subject_tutorials') || '[]'
  );
}

function setTutorials(items){
  localStorage.setItem(
    'notevault_subject_tutorials',
    JSON.stringify(items)
  );
}

function tutorialsFor(subjectCode){
  return getTutorials().filter(
    item => item.subjectCode === subjectCode
  );
}