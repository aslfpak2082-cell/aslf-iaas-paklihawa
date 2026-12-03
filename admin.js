firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const $ = id => document.getElementById(id);

auth.onAuthStateChanged(user => {
  if (!user) { location.href = 'login.html'; return; }
  document.body.classList.remove('hidden');
  loadNotices();
  loadMembers();
  loadPhotos();
  loadActivities();
  loadMessages();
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

// ----- Gallery -----
const pForm = $('photoForm');
let editingPhoto = null;

function resetPhoto() {
  pForm.reset();
  editingPhoto = null;
  $('pSaveBtn').textContent = 'Add photo';
  $('pCancel').hidden = true;
}
$('pCancel').addEventListener('click', resetPhoto);

pForm.addEventListener('submit', async e => {
  e.preventDefault();
  const data = {
    title: $('pTitle').value.trim(),
    caption: $('pCaption').value.trim(),
    imageUrl: $('pUrl').value.trim()
  };
  try {
    if (editingPhoto) {
      await db.collection('gallery').doc(editingPhoto).update(data);
    } else {
      data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      await db.collection('gallery').add(data);
    }
    resetPhoto();
  } catch (err) {
    alert('Save hune bhayena: ' + err.message);
  }
});

function loadPhotos() {
  db.collection('gallery').orderBy('createdAt', 'desc').onSnapshot(snap => {
    $('countPhotos').textContent = snap.size;
    const list = $('photoList');
    list.replaceChildren();
    if (snap.empty) { list.textContent = 'Kunai photo chaina. Mathi ko form bata pahilo photo thapnus.'; return; }
    snap.forEach(doc => {
      const p = doc.data();
      const row = document.createElement('div');
      row.className = 'notice-row';
      const left = document.createElement('div');
      left.className = 'left';
      const img = document.createElement('img');
      img.className = 'thumb'; img.src = p.imageUrl; img.alt = '';
      const info = document.createElement('div');
      const t = document.createElement('strong'); t.textContent = p.title;
      const c = document.createElement('small'); c.textContent = p.caption || '';
      info.append(t, c);
      left.append(img, info);
      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const edit = document.createElement('button');
      edit.textContent = 'Edit';
      edit.onclick = () => {
        editingPhoto = doc.id;
        $('pTitle').value = p.title; $('pCaption').value = p.caption || ''; $('pUrl').value = p.imageUrl;
        $('pSaveBtn').textContent = 'Save changes';
        $('pCancel').hidden = false;
        pForm.scrollIntoView({ behavior: 'smooth' });
      };
      const del = document.createElement('button');
      del.textContent = 'Delete'; del.className = 'danger';
      del.onclick = () => { if (confirm('Yo photo delete garne?')) doc.ref.delete(); };
      actions.append(edit, del);
      row.append(left, actions);
      list.append(row);
    });
  });
}

// ----- Activities -----
const aForm = $('activityForm');
let editingActivity = null;

function resetActivity() {
  aForm.reset();
  editingActivity = null;
  $('activityDate').valueAsDate = new Date();
  $('activitySaveBtn').textContent = 'Add Activity';
  $('activityCancel').hidden = true;
}

resetActivity();

$('activityCancel').addEventListener('click', resetActivity);

aForm.addEventListener('submit', async e => {
  e.preventDefault();

  const data = {
    title: $('activityTitle').value.trim(),
    date: $('activityDate').value,
    description: $('activityDesc').value.trim(),
    imageUrl: $('activityImg').value.trim()
  };

  try {
    if (editingActivity) {
      await db.collection('activities').doc(editingActivity).update(data);
    } else {
      await db.collection('activities').add(data);
    }

    resetActivity();
    alert('Activity saved successfully!');
  } catch (err) {
    alert('Save huna sakena: ' + err.message);
  }
});

function loadActivities() {
  db.collection('activities').orderBy('date', 'desc').onSnapshot(snap => {
    $('countActivities').textContent = snap.size;

    const list = $('activityList');
    list.replaceChildren();

    if (snap.empty) {
      list.textContent = 'Kunai activity chaina. Mathi ko form bata activity thapnus.';
      return;
    }

    snap.forEach(doc => {
      const a = doc.data();

      const row = document.createElement('div');
      row.className = 'notice-row';

      const info = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = a.title;

      const date = document.createElement('small');
      date.textContent = a.date;

      info.append(title, date);

      const actions = document.createElement('div');
      actions.className = 'row-actions';

      const edit = document.createElement('button');
      edit.textContent = 'Edit';

      edit.onclick = () => {
        editingActivity = doc.id;

        $('activityTitle').value = a.title;
        $('activityDate').value = a.date;
        $('activityDesc').value = a.description || '';
        $('activityImg').value = a.imageUrl || '';

        $('activitySaveBtn').textContent = 'Save changes';
        $('activityCancel').hidden = false;

        aForm.scrollIntoView({ behavior: 'smooth' });
      };

      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.className = 'danger';

      del.onclick = async () => {
        if (confirm('Yo activity delete garne?')) {
          await doc.ref.delete();
        }
      };

      actions.append(edit, del);
      row.append(info, actions);
      list.append(row);
    });
  });
}


// ----- Messages (from the contact form) -----
function loadMessages() {
  db.collection('messages').orderBy('createdAt', 'desc').onSnapshot(snap => {
    const list = $('messageList');
    list.replaceChildren();
    const unread = snap.docs.filter(d => !d.data().read).length;
    $('countMessages').textContent = snap.size;
    $('newMsgs').textContent = unread;
    if (snap.empty) { list.textContent = 'Kunai message aayeko chhaina.'; return; }
    snap.forEach(doc => {
      const m = doc.data();
      const box = document.createElement('div');
      box.className = 'msg' + (m.read ? '' : ' unread');
      const t = document.createElement('strong'); t.textContent = m.subject;
      const who = document.createElement('small');
      const when = m.createdAt ? m.createdAt.toDate().toLocaleString() : '';
      who.textContent = m.name + ' \u00b7 ' + m.email + (when ? ' \u00b7 ' + when : '');
      const body = document.createElement('p'); body.textContent = m.message;
      const actions = document.createElement('div'); actions.className = 'row-actions';
      const reply = document.createElement('a');
      reply.className = 'reply'; reply.textContent = 'Reply';
      reply.href = 'mailto:' + m.email + '?subject=' + encodeURIComponent('Re: ' + m.subject);
      const mark = document.createElement('button');
      mark.textContent = m.read ? 'Mark unread' : 'Mark read';
      mark.className = 'secondary';
      mark.onclick = () => doc.ref.update({ read: !m.read });
      const del = document.createElement('button');
      del.textContent = 'Delete'; del.className = 'danger';
      del.onclick = () => { if (confirm('Yo message delete garne?')) doc.ref.delete(); };
      actions.append(reply, mark, del);
      box.append(t, who, body, actions);
      list.append(box);
    });
  });
}
