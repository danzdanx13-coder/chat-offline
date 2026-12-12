const SB_URL = 'https://mccctqiokfdsfbelxcxt.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jY2N0cWlva2Zkc2ZiZWx4Y3h0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NjIwMTAsImV4cCI6MjExMjAzODAxMH0.bVp4dzj6Fwb8nUIP3Dok4KpnfyPpyivmP2tKGATyWrI';
const ADMIN_PHONE = '62882006038555';
const sb = supabase.createClient(SB_URL, SB_KEY);

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BADGE = '<svg class="verify" viewBox="0 0 24 24"><path d="M23.0 12.0 L22.8 12.6 L22.4 13.1 L21.8 13.6 L21.3 14.0 L21.1 14.4 L21.1 15.0 L21.3 15.6 L21.5 16.2 L21.7 16.9 L21.5 17.5 L21.1 17.9 L20.5 18.1 L19.7 18.3 L19.1 18.4 L18.6 18.6 L18.4 19.1 L18.3 19.7 L18.1 20.5 L17.9 21.1 L17.5 21.5 L16.9 21.7 L16.2 21.5 L15.6 21.3 L15.0 21.1 L14.4 21.1 L14.0 21.3 L13.6 21.8 L13.1 22.4 L12.6 22.8 L12.0 23.0 L11.4 22.8 L10.9 22.4 L10.4 21.8 L10.0 21.3 L9.6 21.1 L9.0 21.1 L8.4 21.3 L7.8 21.5 L7.1 21.7 L6.5 21.5 L6.1 21.1 L5.9 20.5 L5.7 19.7 L5.6 19.1 L5.4 18.6 L4.9 18.4 L4.3 18.3 L3.5 18.1 L2.9 17.9 L2.5 17.5 L2.3 16.9 L2.5 16.2 L2.7 15.6 L2.9 15.0 L2.9 14.4 L2.7 14.0 L2.2 13.6 L1.6 13.1 L1.2 12.6 L1.0 12.0 L1.2 11.4 L1.6 10.9 L2.2 10.4 L2.7 10.0 L2.9 9.6 L2.9 9.0 L2.7 8.4 L2.5 7.8 L2.3 7.1 L2.5 6.5 L2.9 6.1 L3.5 5.9 L4.3 5.7 L4.9 5.6 L5.4 5.4 L5.6 4.9 L5.7 4.3 L5.9 3.5 L6.1 2.9 L6.5 2.5 L7.1 2.3 L7.8 2.5 L8.4 2.7 L9.0 2.9 L9.6 2.9 L10.0 2.7 L10.4 2.2 L10.9 1.6 L11.4 1.2 L12.0 1.0 L12.6 1.2 L13.1 1.6 L13.6 2.2 L14.0 2.7 L14.4 2.9 L15.0 2.9 L15.6 2.7 L16.2 2.5 L16.9 2.3 L17.5 2.5 L17.9 2.9 L18.1 3.5 L18.3 4.3 L18.4 4.9 L18.6 5.4 L19.1 5.6 L19.7 5.7 L20.5 5.9 L21.1 6.1 L21.5 6.5 L21.7 7.1 L21.5 7.8 L21.3 8.4 L21.1 9.0 L21.1 9.6 L21.3 10.0 L21.8 10.4 L22.4 10.9 L22.8 11.4 Z" fill="#1D9BF0"/><path d="M7.6 12.3l3 3 5.8-6.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const normPhone = p => String(p).replace(/\D/g, '');
const emailOf = p => p + '@mail.chat';
const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const jset = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const cacheKey = id => 'c_' + id;
const getCache = id => jget(cacheKey(id), []);
const go = id => document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
const avHtml = p => p && p.avatar_url ? `<img src="${esc(p.avatar_url)}">` : esc(((p && p.name) || '?')[0].toUpperCase());

let me = null, peer = null, peers = {}, rtc = null, pc = null, localStream = null;
let callPeer = null, pendingIce = [], reg = false, recorder = null, chunks = [], flushing = false;

// ---------- LOGIN (cukup nomor HP, tanpa OTP dan tanpa password) ----------
const COUNTRIES = [['62','Indonesia'],['60','Malaysia'],['65','Singapura'],['63','Filipina'],['66','Thailand'],['84','Vietnam'],['91','India'],['966','Arab Saudi'],['61','Australia'],['81','Jepang'],['82','Korea Selatan'],['44','Inggris'],['1','Amerika Serikat']];
const ccOpts = COUNTRIES.map(([c, n]) => `<option value="${c}">${n} (+${c})</option>`).join('');
$('inCountry').innerHTML = ccOpts;
$('inTargetCc').innerHTML = ccOpts;
const fullPhone = (cc, local) => {
  let d = String(local).replace(/\D/g, '').replace(/^0+/, '');
  if (d.startsWith(cc) && d.length > cc.length + 6) d = d.slice(cc.length); // kode negara ikut diketik
  return cc + d;
};
const setErr = m => { $('authErr').textContent = m; };
const showStep = s => ['stepPhone', 'stepName'].forEach(id => $(id).classList.toggle('hide', id !== s));
let authPhone = '';

// Nomor = akun. Password dibuat otomatis dari nomor, jadi user tidak mengisi apa pun.
$('btnSendOtp').onclick = async () => {
  setErr('');
  authPhone = fullPhone($('inCountry').value, $('inPhone').value);
  if (authPhone.length < 8) return setErr('Nomor tidak valid.');
  const email = emailOf(authPhone), password = 'chat-' + authPhone;
  $('btnSendOtp').disabled = true;
  let { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    const r = await sb.auth.signUp({ email, password });
    if (r.error) error = r.error;
    else if (!r.data.session) error = { message: 'Matikan "Confirm email" di Supabase lalu coba lagi.' };
    else error = null;
  }
  $('btnSendOtp').disabled = false;
  if (error) return setErr(error.message);
  start();
};

$('btnSaveProfile').onclick = async () => {
  setErr('');
  const name = $('inName').value.trim();
  if (!name) return setErr('Isi nama dulu.');
  const { data: { session } } = await sb.auth.getSession();
  const { error } = await sb.from('profiles').insert({ id: session.user.id, phone: authPhone, name });
  if (error) return setErr('Nomor sudah terdaftar.');
  start();
};

// ---------- START ----------
async function start() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { showStep('stepPhone'); return go('sLogin'); }
  const { data: prof, error } = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
  if (!error && !prof) {
    authPhone = normPhone(session.user.phone || session.user.email.split('@')[0]);
    showStep('stepName'); return go('sLogin');
  }
  me = (!error && prof) ? prof : (jget('me', null) || { id: session.user.id, phone: normPhone(session.user.phone || session.user.email.split('@')[0]), name: 'User', verified: false });
  jset('me', me);
  peers = jget('profiles', {});

  rtc = sb.channel('rtc-global', { config: { broadcast: { self: false } } })
    .on('broadcast', { event: 'sig' }, ({ payload }) => handleSig(payload)).subscribe();
  sb.channel('msg-live')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, ({ new: r }) => onIncoming(r))
    .subscribe();

  renderList(); go('sList');
  flush(); syncList();
}

// ---------- CHAT LIST ----------
async function syncList() {
  let byPeer = {};
  const { data, error } = await sb.from('messages').select('*')
    .or(`sender_id.eq.${me.id},receiver_id.eq.${me.id}`).order('created_at').limit(2000);
  if (!error && data) {
    data.forEach(m => { const pid = m.sender_id === me.id ? m.receiver_id : m.sender_id; (byPeer[pid] ??= []).push(m); });
    Object.entries(byPeer).forEach(([pid, arr]) => {
      const tmps = getCache(pid).filter(x => /^(tmp|rx)/.test(String(x.id)));
      jset(cacheKey(pid), arr.concat(tmps).slice(-500));
    });
  }
  const ids = [...new Set([...jget('peerIds', []), ...Object.keys(byPeer)])];
  jset('peerIds', ids);
  if (ids.length) {
    const { data: ps } = await sb.from('profiles').select('id,phone,name,avatar_url,verified,about').in('id', ids);
    (ps || []).forEach(p => peers[p.id] = p);
    jset('profiles', peers);
  }
  renderList();
}

function renderList() {
  const ids = jget('peerIds', []);
  $('chatList').innerHTML = ids.map(id => {
    const p = peers[id] || { name: '...' };
    const arr = getCache(id), last = arr[arr.length - 1];
    const prev = last ? (last.kind === 'voice' ? 'Voice note' : last.kind === 'image' ? 'Foto' : last.content) : 'Belum ada pesan';
    const tm = last ? new Date(last.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';
    return `<div class="row" data-id="${id}"><div class="av">${avHtml(p)}</div>
      <div class="mid"><div class="nm">${esc(p.name)} ${p.verified ? BADGE : ''}</div>
      <div class="sub">${esc(prev)}</div></div><div class="tm">${tm}</div></div>`;
  }).join('') || '<p class="empty">Belum ada chat. Tekan + untuk mulai.</p>';
  document.querySelectorAll('#chatList .row').forEach(r => r.onclick = () => openChat(r.dataset.id));
  filterChats();
}

const filterChats = () => {
  const q = $('inSearch').value.trim().toLowerCase();
  document.querySelectorAll('#chatList .row').forEach(r => { r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none'; });
};
$('inSearch').oninput = filterChats;
$('btnNewChat').onclick = () => $('newSheet').classList.add('on');
$('btnCloseNew').onclick = () => $('newSheet').classList.remove('on');
$('btnStartChat').onclick = async () => {
  const phone = fullPhone($('inTargetCc').value, $('inTarget').value);
  const { data, error } = await sb.from('profiles').select('id,phone,name,avatar_url,verified,about').eq('phone', phone).maybeSingle();
  if (error || !data) return alert('Nomor tidak terdaftar.');
  peers[data.id] = data; jset('profiles', peers); addPeer(data.id);
  $('newSheet').classList.remove('on'); $('inTarget').value = '';
  openChat(data.id);
};
function addPeer(id) {
  const ids = jget('peerIds', []);
  if (!ids.includes(id)) { ids.push(id); jset('peerIds', ids); }
}

// ---------- MESSAGES ----------
function putMsg(pid, m) {
  const arr = getCache(pid);
  if (arr.some(x => x.id === m.id)) return;
  arr.push(m);
  arr.sort((a, b) => a.created_at.localeCompare(b.created_at));
  jset(cacheKey(pid), arr.slice(-500));
}

const TICK = '<svg class="tk" viewBox="0 0 16 11"><path d="M1 6l3 3 6-7M5 6l3 3 6-7" fill="none" stroke="#53bdeb" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function renderMsgs() {
  if (!peer) return;
  $('msgs').innerHTML = getCache(peer.id).map(m => {
    const mine = m.sender_id === me.id;
    const body = m.kind === 'image' ? `<img class="pimg" src="${esc(m.media_url)}">` : m.kind === 'voice' ? `<audio controls src="${esc(m.media_url)}"></audio>` : esc(m.content);
    const t = new Date(m.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    return `<div class="bub ${mine ? 'me' : ''} ${String(m.id).startsWith('tmp') ? 'q' : ''}">${body}<small>${t}${mine && !String(m.id).startsWith('tmp') ? TICK : ''}</small></div>`;
  }).join('');
  $('msgs').scrollTop = $('msgs').scrollHeight;
}

async function openChat(id) {
  peer = peers[id] || { id, name: 'User' };
  $('chatTitle').innerHTML = `${esc(peer.name)} ${peer.verified ? BADGE : ''}`;
  go('sChat'); renderMsgs();
  const { data, error } = await sb.from('messages').select('*')
    .or(`and(sender_id.eq.${me.id},receiver_id.eq.${id}),and(sender_id.eq.${id},receiver_id.eq.${me.id})`)
    .order('created_at').limit(500);
  if (!error && data) {
    const tmps = getCache(id).filter(x => /^(tmp|rx)/.test(String(x.id)));
    jset(cacheKey(id), data.concat(tmps)); renderMsgs();
  }
}

function onIncoming(r) {
  if (!me || (r.sender_id !== me.id && r.receiver_id !== me.id)) return;
  const pid = r.sender_id === me.id ? r.receiver_id : r.sender_id;
  if (r.sender_id === me.id) {
    const arr = getCache(pid);
    const i = arr.findIndex(x => String(x.id).startsWith('tmp') && x.content === r.content);
    if (i >= 0) { arr.splice(i, 1); jset(cacheKey(pid), arr); }
  }
  addPeer(pid); putMsg(pid, r);
  if (r.sender_id !== me.id && !(peer && peer.id === pid && !document.hidden)) notifyUser('chat', (peers[pid] && peers[pid].name) || 'Pesan baru', r.kind === 'voice' ? 'Pesan suara' : r.kind === 'image' ? 'Foto' : r.content);
  if (peer && peer.id === pid) renderMsgs();
  renderList();
}

async function sendText() {
  const text = $('inMsg').value.trim();
  if (!text || !peer) return;
  $('inMsg').value = '';
  const tmp = { id: 'tmp' + Date.now(), sender_id: me.id, receiver_id: peer.id, kind: 'text', content: text, created_at: new Date().toISOString() };
  addPeer(peer.id); putMsg(peer.id, tmp); renderMsgs(); renderList();
  if (NB && NB.broadcast(JSON.stringify({ t: 'msg', m: tmp })) > 0) { // ada HP terdekat terhubung: kirim lewat Bluetooth/Wi-Fi lokal
    const sent = { ...tmp, id: 'rx' + tmp.id };
    jset(cacheKey(peer.id), getCache(peer.id).map(x => (x.id === tmp.id ? sent : x)));
    renderMsgs();
    return;
  }
  const ob = jget('outbox', []);
  ob.push({ tmp: tmp.id, pid: peer.id, row: { sender_id: me.id, receiver_id: peer.id, kind: 'text', content: text } });
  jset('outbox', ob);
  flush();
}
$('btnSend').onclick = sendText;
$('inMsg').addEventListener('keydown', e => { if (e.key === 'Enter') sendText(); });

// Offline outbox: pesan disimpan lokal, dikirim otomatis saat online
async function flush() {
  if (flushing || !navigator.onLine || !me) return;
  flushing = true;
  try {
    let ob = jget('outbox', []);
    while (ob.length) {
      const it = ob[0];
      const { data, error } = await sb.from('messages').insert(it.row).select().single();
      if (error) break;
      jset(cacheKey(it.pid), getCache(it.pid).filter(x => x.id !== it.tmp));
      putMsg(it.pid, data);
      ob.shift(); jset('outbox', ob);
      renderMsgs(); renderList();
    }
  } finally { flushing = false; }
}
window.addEventListener('online', () => { $('offbar').classList.remove('on'); flush(); syncList(); });
window.addEventListener('offline', () => $('offbar').classList.add('on'));
if (!navigator.onLine) $('offbar').classList.add('on');
setInterval(() => { if (me) flush(); }, 15000);

$('btnBack').onclick = () => { peer = null; renderList(); go('sList'); };

// ---------- VOICE NOTE (tekan untuk rekam, tekan lagi untuk kirim) ----------
$('btnMic').onclick = async () => {
  if (recorder) { recorder.stop(); return; }
  if (!peer) return;
  if (!navigator.onLine) return alert('Voice note butuh internet.');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    chunks = [];
    const rec = new MediaRecorder(stream);
    recorder = rec;
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      recorder = null; $('btnMic').classList.remove('rec');
      const path = `voice/${me.id}/${Date.now()}.webm`;
      const up = await sb.storage.from('media').upload(path, blob, { contentType: blob.type });
      if (up.error) return alert(up.error.message);
      const url = sb.storage.from('media').getPublicUrl(path).data.publicUrl;
      const { data, error } = await sb.from('messages').insert({ sender_id: me.id, receiver_id: peer.id, kind: 'voice', media_url: url }).select().single();
      if (error) return alert(error.message);
      addPeer(peer.id); putMsg(peer.id, data); renderMsgs(); renderList();
    };
    rec.start(); $('btnMic').classList.add('rec');
  } catch (e) { alert('Mic ditolak: ' + e.message); }
};

// ---------- MENU HAPUS CHAT ----------
$('btnChatMenu').onclick = () => $('chatMenu').classList.add('on');
$('btnCloseMenu').onclick = () => $('chatMenu').classList.remove('on');
$('btnDelChat').onclick = async () => {
  if (!peer || !confirm('Hapus semua pesan dengan ' + peer.name + '? Akan hilang juga di HP lawan chat.')) return;
  if (!navigator.onLine) return alert('Hapus chat butuh internet.');
  const { error } = await sb.from('messages').delete()
    .or(`and(sender_id.eq.${me.id},receiver_id.eq.${peer.id}),and(sender_id.eq.${peer.id},receiver_id.eq.${me.id})`);
  if (error) return alert(error.message);
  jset(cacheKey(peer.id), []);
  jset('outbox', jget('outbox', []).filter(o => o.pid !== peer.id));
  jset('peerIds', jget('peerIds', []).filter(id => id !== peer.id));
  $('chatMenu').classList.remove('on');
  peer = null; renderList(); go('sList');
};

// ---------- PANGGILAN SUARA / VIDEO (WebRTC, sinyal via Supabase Realtime) ----------
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
const sig = (type, extra = {}) => rtc && rtc.send({ type: 'broadcast', event: 'sig', payload: { type, from: me.id, to: callPeer, ...extra } });

function newPc() {
  pc = new RTCPeerConnection(ICE);
  pc.onicecandidate = e => { if (e.candidate) sig('ice', { cand: e.candidate }); };
  pc.ontrack = e => { $('rv').classList.remove('hide'); $('rv').srcObject = e.streams[0]; $('callSt').textContent = 'Tersambung'; };
  pc.onconnectionstatechange = () => { if (['failed', 'closed', 'disconnected'].includes(pc.connectionState)) endCall(false); };
}

async function getMedia(video) {
  localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video });
  $('lv').srcObject = localStream;
  $('lv').classList.toggle('hide', !video);
  localStream.getTracks().forEach(t => pc.addTrack(t, localStream));
}

function openCall(label) { $('call').classList.add('on'); $('callSt').textContent = label; }

async function callStart(video) {
  if (!peer || pc) return;
  callPeer = peer.id; openCall('Memanggil...');
  try {
    newPc(); await getMedia(video);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    sig('offer', { sdp: offer, video });
  } catch (e) { alert('Gagal memulai panggilan: ' + e.message); endCall(false); }
}

async function handleSig(p) {
  if (!me || p.to !== me.id) return;
  if (p.type === 'offer') {
    if (pc) return;
    callPeer = p.from;
    const who = (peers[p.from] && peers[p.from].name) || 'Seseorang';
    notifyUser('call', 'Panggilan masuk', 'Dari ' + who);
    if (!confirm(`Panggilan ${p.video ? 'video' : 'suara'} dari ${who}. Terima?`)) { sig('bye'); callPeer = null; return; }
    openCall('Menyambung...');
    try {
      newPc(); await getMedia(p.video);
      await pc.setRemoteDescription(p.sdp);
      for (const c of pendingIce) await pc.addIceCandidate(c);
      pendingIce = [];
      const ans = await pc.createAnswer();
      await pc.setLocalDescription(ans);
      sig('answer', { sdp: ans });
    } catch (e) { alert('Gagal menerima panggilan: ' + e.message); endCall(true); }
  } else if (p.type === 'answer' && pc) {
    await pc.setRemoteDescription(p.sdp);
    for (const c of pendingIce) await pc.addIceCandidate(c);
    pendingIce = [];
  } else if (p.type === 'ice' && p.cand) {
    if (pc && pc.remoteDescription) { try { await pc.addIceCandidate(p.cand); } catch {} }
    else pendingIce.push(p.cand);
  } else if (p.type === 'bye') {
    endCall(false);
  }
}

function endCall(notify) {
  if (notify && callPeer) sig('bye');
  if (pc) pc.close();
  pc = null;
  if (localStream) localStream.getTracks().forEach(t => t.stop());
  localStream = null;
  $('lv').srcObject = null; $('rv').srcObject = null; $('rv').classList.add('hide');
  $('btnMute').style.background = '';
  $('call').classList.remove('on');
  pendingIce = []; callPeer = null;
}

$('btnVoiceCall').onclick = () => callStart(false);
$('btnVideoCall').onclick = () => callStart(true);
$('btnHangup').onclick = () => endCall(true);
$('btnMute').onclick = () => {
  if (!localStream) return;
  const t = localStream.getAudioTracks()[0];
  if (t) { t.enabled = !t.enabled; $('btnMute').style.background = t.enabled ? '' : '#ea0038'; }
};

// ---------- PENGATURAN PROFIL ----------
function saveMe() { jset('me', me); }
function renderSet() {
  renderMini();
  $('setAv').innerHTML = avHtml(me);
  $('setName').innerHTML = `${esc(me.name)} ${me.verified ? BADGE : ''}`;
  $('setPhone').textContent = me.phone;
  $('inNewName').value = me.name;
  $('setAbout').textContent = me.about || 'Atur isi Tentang';
}
$('btnOpenSet').onclick = () => $('listMenu').classList.add('on');
$('btnSetBack').onclick = () => go('sSettings');
$('btnEditName').onclick = () => { renderSet(); $('nameSheet').classList.add('on'); };
$('btnCloseName').onclick = () => $('nameSheet').classList.remove('on');
$('btnEditAbout').onclick = () => { $('inAbout').value = me.about || ''; $('aboutSheet').classList.add('on'); };
$('btnSaveAbout').onclick = async () => {
  const about = $('inAbout').value.trim();
  const { error } = await sb.from('profiles').update({ about }).eq('id', me.id);
  if (error) return alert(error.message);
  me.about = about; saveMe(); renderSet(); $('aboutSheet').classList.remove('on');
};
$('btnCloseAbout').onclick = () => $('aboutSheet').classList.remove('on');

$('btnSaveName').onclick = async () => {
  const n = $('inNewName').value.trim();
  if (!n) return;
  const { error } = await sb.from('profiles').update({ name: n }).eq('id', me.id);
  if (error) return $('setErr').textContent = error.message;
  me.name = n; saveMe(); renderSet(); $('setErr').textContent = ''; $('nameSheet').classList.remove('on');
};

$('inAvatar').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  const path = `avatar/${me.id}-${Date.now()}.jpg`;
  const up = await sb.storage.from('media').upload(path, f, { contentType: f.type || 'image/jpeg' });
  if (up.error) return $('setErr').textContent = up.error.message;
  const url = sb.storage.from('media').getPublicUrl(path).data.publicUrl + '?t=' + Date.now();
  const { error } = await sb.from('profiles').update({ avatar_url: url }).eq('id', me.id);
  if (error) return $('setErr').textContent = error.message;
  me.avatar_url = url; saveMe(); renderSet(); e.target.value = '';
};

$('btnLogout').onclick = async () => {
  await Promise.race([sb.auth.signOut().catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
  Object.keys(localStorage).filter(k => k.startsWith('c_') || k === 'peerIds' || k === 'profiles' || k === 'me' || k === 'about')
    .forEach(k => localStorage.removeItem(k));
  me = null; peer = null; peers = {};
  $('inPhone').value = ''; $('inName').value = ''; $('authErr').textContent = '';
  start();
};

// ---------- MODE OFFLINE (APK Android, Nearby Connections) ----------
const NB = window.AndroidBridge || null;
window.nearbyEvent = (type, data) => {
  if (!me) return;
  if (type === 'connected') { if (NB) NB.broadcast(JSON.stringify({ t: 'hello', id: me.id, name: me.name, phone: me.phone })); return; }
  if (type !== 'payload') return;
  const msg = JSON.parse(data);
  if (msg.t === 'hello') {
    peers[msg.id] = { ...(peers[msg.id] || {}), id: msg.id, name: msg.name, phone: msg.phone };
    jset('profiles', peers); addPeer(msg.id); renderList(); return;
  }
  if (msg.t === 'msg' && msg.m.receiver_id === me.id) {
    addPeer(msg.m.sender_id);
    putMsg(msg.m.sender_id, { ...msg.m, id: 'rx' + msg.m.id });
    if (peer && peer.id === msg.m.sender_id) renderMsgs();
    notifyUser('chat', (peers[msg.m.sender_id] && peers[msg.m.sender_id].name) || 'Pesan baru', msg.m.content);
    renderList();
  }
};

// ---------- PENGATURAN & AKUN ----------
function renderMini() {
  if (!me) return;
  $('setAvMini').innerHTML = avHtml(me);
  $('setNameMini').innerHTML = esc(me.name) + ' ' + (me.verified ? BADGE : '');
  $('setAboutMini').textContent = me.about || 'Atur isi Tentang';
}
function renderAkun() {
  $('altPhoneTxt').textContent = me.alt_phone ? '+' + me.alt_phone : 'Belum ditambahkan';
  $('mailTxt').textContent = me.email || 'Belum ditautkan';
}
$('inAltCc').innerHTML = $('inCountry').innerHTML;
$('listMenu').onclick = e => { if (e.target.id === 'listMenu') $('listMenu').classList.remove('on'); };
$('btnListSettings').onclick = () => { $('listMenu').classList.remove('on'); renderMini(); go('sSettings'); };
$('btnSettingsBack').onclick = () => go('sList');
$('btnSetProfile').onclick = () => { renderSet(); go('sSet'); };
$('btnSetAkun').onclick = () => { renderAkun(); go('sAkun'); };
$('btnAkunBack').onclick = () => go('sSettings');
$('btnAddPhone').onclick = () => { $('inAlt').value = ''; $('altErr').textContent = ''; $('altSheet').classList.add('on'); };
$('btnCloseAlt').onclick = () => $('altSheet').classList.remove('on');
$('btnLinkMail').onclick = () => { $('inMail').value = me.email || ''; $('mailErr').textContent = ''; $('mailSheet').classList.add('on'); };
$('btnCloseMail').onclick = () => $('mailSheet').classList.remove('on');
document.querySelectorAll('[data-soon]').forEach(b => b.onclick = () => alert('Belum tersedia'));
$('btnSaveAlt').onclick = async () => {
  const alt = fullPhone($('inAltCc').value, $('inAlt').value);
  if (alt.length < 8) return $('altErr').textContent = 'Nomor tidak valid.';
  if (alt === me.phone) return $('altErr').textContent = 'Itu nomor utama kamu.';
  const { error } = await sb.from('profiles').update({ alt_phone: alt }).eq('id', me.id);
  if (error) return $('altErr').textContent = error.message;
  me.alt_phone = alt; saveMe(); renderAkun(); $('altSheet').classList.remove('on');
};
$('btnSaveMail').onclick = async () => {
  const mail = $('inMail').value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return $('mailErr').textContent = 'Email tidak valid.';
  const { error } = await sb.from('profiles').update({ email: mail }).eq('id', me.id);
  if (error) return $('mailErr').textContent = error.message;
  me.email = mail; saveMe(); renderAkun(); $('mailSheet').classList.remove('on');
};

// ---------- NOTIFIKASI, INFO KONTAK, PENGATURAN ----------
const tgGet = (k, def) => { const v = localStorage.getItem('tg_' + k); return v === null ? def : v === '1'; };
function notifyUser(kind, title, body) {
  if (!tgGet(kind === 'call' ? 'notifCall' : 'notifChat', true)) return;
  if (NB) NB.showNotif(title, body);
  else if ('Notification' in window && Notification.permission === 'granted' && document.hidden) new Notification(title, { body });
}
function openPeer(id) {
  const p = peers[id] || {};
  $('peerAv').innerHTML = avHtml(p);
  $('peerName').innerHTML = esc(p.name || '-') + (p.verified ? ' ' + BADGE : '');
  $('peerAbout').textContent = p.about || 'Belum ada';
  $('peerPhone').textContent = p.phone ? '+' + p.phone : '-';
  go('sPeer');
}
$('btnPeerProfile').onclick = () => { if (peer) openPeer(peer.id); };
$('btnPeerBack').onclick = () => go('sChat');
$('btnSetPrivasi').onclick = () => go('sPrivasi');
$('btnSetChat').onclick = () => go('sChatSet');
$('btnSetNotif').onclick = () => go('sNotif');
$('btnSetStorage').onclick = () => go('sStorage');
$('btnPrivasiBack').onclick = $('btnChatSetBack').onclick = $('btnNotifBack').onclick = $('btnStorageBack').onclick = () => go('sSettings');
document.querySelectorAll('.tg[data-key]').forEach(t => {
  t.classList.toggle('on', tgGet(t.dataset.key, t.dataset.def === '1'));
  t.onclick = () => {
    const on = !t.classList.contains('on');
    t.classList.toggle('on', on);
    localStorage.setItem('tg_' + t.dataset.key, on ? '1' : '0');
    if (on && t.dataset.key.startsWith('notif') && !NB && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  };
});
$('inMsg').addEventListener('keydown', e => { if (e.key === 'Enter' && tgGet('enter', false)) { e.preventDefault(); sendText(); } });

// ---------- TOMBOL BACK ANDROID ----------
const BACK_BTN = { sSettings: 'btnSettingsBack', sAkun: 'btnAkunBack', sPrivasi: 'btnPrivasiBack', sChatSet: 'btnChatSetBack', sNotif: 'btnNotifBack', sStorage: 'btnStorageBack', sSet: 'btnSetBack', sPeer: 'btnPeerBack', sChat: 'btnBack' };
window.handleBack = () => {
  const modal = document.querySelector('.modal.on');
  if (modal) { modal.classList.remove('on'); return 'handled'; }
  if ($('call').classList.contains('on')) { $('btnHangup').click(); return 'handled'; }
  const cur = document.querySelector('.screen.on');
  if (cur && BACK_BTN[cur.id]) { $(BACK_BTN[cur.id]).click(); return 'handled'; }
  return 'exit';
};

// ---------- KIRIM FOTO ----------
$('btnAttach').onclick = () => { if (peer) $('inPhoto').click(); };
async function shrinkImage(f) {
  try {
    const bmp = await createImageBitmap(f);
    const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return (await new Promise(res => c.toBlob(res, 'image/jpeg', 0.8))) || f;
  } catch (e) { return f; }
}
$('inPhoto').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f || !peer || !me) return;
  const blob = await shrinkImage(f);
  const path = `img/${me.id}/${Date.now()}.jpg`;
  const up = await sb.storage.from('media').upload(path, blob, { contentType: blob.type || 'image/jpeg' });
  if (up.error) return alert('Gagal kirim foto: ' + up.error.message);
  const url = sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  const { data, error } = await sb.from('messages').insert({ sender_id: me.id, receiver_id: peer.id, kind: 'image', media_url: url }).select().single();
  if (error) return alert(error.message);
  addPeer(peer.id); putMsg(peer.id, data); renderMsgs(); renderList();
};

// ---------- INIT ----------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
start();
