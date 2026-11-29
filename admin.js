firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const $ = id => document.getElementById(id);

auth.onAuthStateChanged(user => {
  if (!user) { location.href = 'login.html'; return; }
  document.body.classList.remove('hidden');
  loadNotices();
  loadMembers();
});

$('logoutBtn').addEventListener('click', () => auth.signOut());

// ----- Notices -----
const form = $('noticeForm');
let editingId = null;

function resetForm() {
  form.reset();
  editingId = null;
  $('noticeDate').valueAsDate = new Date();
  $('saveBtn').textContent = 'Publish notice';
  $('cancelEdit').hidden = true;
}
resetForm();

form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = {
    title: $('noticeTitle').value.trim(),
    date: $('noticeDate').value,
    description: $('noticeDesc').value.trim(),
    imageUrl: $('noticeImg').value.trim()
  };
  try {
    if (editingId) {
      await db.collection('notices').doc(editingId).update(data);
    } else {
      data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      await db.collection('notices').add(data);
    }
    resetForm();
  } catch (err) {
    alert('Save hune bhayena: ' + err.message);
  }
});
$('cancelEdit').addEventListener('click', resetForm);

function loadNotices() {
  db.collection('notices').orderBy('createdAt', 'desc').onSnapshot(snap => {
    $('countNotices').textContent = snap.size;
    const list = $('noticeList');
    list.replaceChildren();
    if (snap.empty) {
      list.textContent = 'Kunai notice chaina. Mathi ko form bata pahilo notice thapnus.';
      return;
    }
    snap.forEach(doc => {
      const n = doc.data();
      const row = document.createElement('div');
      row.className = 'notice-row';
      const info = document.createElement('div');
      const t = document.createElement('strong'); t.textContent = n.title;
      const d = document.createElement('small'); d.textContent = n.date;
      info.append(t, d);
      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const edit = document.createElement('button');
      edit.textContent = 'Edit';
      edit.onclick = () => {
        editingId = doc.id;
        $('noticeTitle').value = n.title;
        $('noticeDate').value = n.date;
        $('noticeDesc').value = n.description || '';
        $('noticeImg').value = n.imageUrl || '';
        $('saveBtn').textContent = 'Save changes';
        $('cancelEdit').hidden = false;
        form.scrollIntoView({ behavior: 'smooth' });
      };
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.className = 'danger';
      del.onclick = () => { if (confirm('Yo notice delete garne?')) doc.ref.delete(); };
      actions.append(edit, del);
      row.append(info, actions);
      list.append(row);
    });
  });
}

// ----- Team members -----
const mForm = $('memberForm');
let editingMember = null;
const groupName = { executive: 'Executive Board', board: 'Board Members', general: 'General Members' };

function resetMember() {
  mForm.reset();
  editingMember = null;
  $('mSaveBtn').textContent = 'Add member';
  $('mCancel').hidden = true;
}
$('mCancel').addEventListener('click', resetMember);

mForm.addEventListener('submit', async e => {
  e.preventDefault();
  const data = {
    name: $('mName').value.trim(),
    post: $('mPost').value.trim(),
    group: $('mGroup').value,
    photo: $('mPhoto').value.trim(),
    facebook: $('mFacebook').value.trim(),
    email: $('mEmail').value.trim(),
    order: Number($('mOrder').value) || 99
  };
  try {
    if (editingMember) await db.collection('members').doc(editingMember).update(data);
    else await db.collection('members').add(data);
    resetMember();
  } catch (err) {
    alert('Save hune bhayena: ' + err.message);
  }
});

function loadMembers() {
  db.collection('members').onSnapshot(snap => {
    $('countMembers').textContent = snap.size;
    const list = $('memberList');
    list.replaceChildren();
    if (snap.empty) { list.textContent = 'Kunai member chaina. Mathi ko form bata pahilo member thapnus.'; return; }
    const docs = snap.docs.slice().sort((a, b) =>
      a.data().group.localeCompare(b.data().group) || a.data().order - b.data().order);
    docs.forEach(doc => {
      const m = doc.data();
      const row = document.createElement('div');
      row.className = 'notice-row';
      const info = document.createElement('div');
      const t = document.createElement('strong'); t.textContent = m.name + ' \u2013 ' + m.post;
      const g = document.createElement('small'); g.textContent = groupName[m.group] + ' \u00b7 order ' + m.order;
      info.append(t, g);
      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const edit = document.createElement('button');
      edit.textContent = 'Edit';
      edit.onclick = () => {
        editingMember = doc.id;
        $('mName').value = m.name; $('mPost').value = m.post; $('mGroup').value = m.group;
        $('mPhoto').value = m.photo || ''; $('mFacebook').value = m.facebook || '';
        $('mEmail').value = m.email || ''; $('mOrder').value = m.order;
        $('mSaveBtn').textContent = 'Save changes';
        $('mCancel').hidden = false;
        mForm.scrollIntoView({ behavior: 'smooth' });
      };
      const del = document.createElement('button');
      del.textContent = 'Delete'; del.className = 'danger';
      del.onclick = () => { if (confirm('Yo member delete garne?')) doc.ref.delete(); };
      actions.append(edit, del);
      row.append(info, actions);
      list.append(row);
    });
  });
}
