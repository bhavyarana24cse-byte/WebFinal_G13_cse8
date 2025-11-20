// script.js
// COMPLETE VERSION — with working loadSongs(), player, search, chat, all UI

const CHAT_FILE = 'chat.json';

let songs = [];         // GLOBAL songs array
let currentIndex = 0;
let isPlaying = false;
let audio = null;
let simulateInterval = null;
let simulatePos = 0;

// Utility
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

function fmtTime(sec){
  if (!sec && sec !== 0) return '0:00';
  sec = Math.floor(sec);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// ✅ Load songs from backend API
async function loadSongs() {
  try {
    console.log("Fetching songs...");
    const res = await fetch("http://localhost:3000/api/songs");

    if (!res.ok) {
      throw new Error("API responded with status " + res.status);
    }

    const data = await res.json();

    if (!Array.isArray(data)) {
      throw new Error("Invalid JSON: expected array");
    }

    songs = data;
    console.log("Songs loaded from API:", songs);

  } catch (err) {
    console.error("Error loading songs:", err);
    songs = [];
  }
}

// Load chat seed file
async function loadChatSeed(){
  try {
    const res = await fetch(CHAT_FILE);
    const j = await res.json();
    return j.messages || [];
  } catch(e){
    console.error("chat load failed", e);
    return [];
  }
}

// Render Genre cards
function renderGenres(){
  const target = $('#genreGrid');
  if (!target) return;

  const genres = [
    {name:'Bollywood', img:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=60'},
    {name:'Punjabi Beats', img:'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=60'},
    {name:'Acoustic Vibes', img:'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=60'},
    {name:'Classical', img:'https://images.unsplash.com/photo-1506152983153-a2e4e6f1f4b3?auto=format&fit=crop&w=800&q=60'},
    {name:'Lo-fi', img:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=60'}
  ];

  target.innerHTML = '';
  genres.forEach(g=>{
    const el = document.createElement('div');
    el.className = 'disc-card';
    el.innerHTML = `
      <div class="disc-cover" style="background-image:url('${g.img}')"></div>
      <div class="disc-meta"><strong>${g.name}</strong><div>120+ Tracks</div></div>
    `;
    el.addEventListener('click', ()=>{
      $('#search').value = g.name;
      renderTracks(g.name);
      window.scrollTo({top:0, behavior:'smooth'});
    });
    target.appendChild(el);
  });
}

// Render Track List
function renderTracks(filter=''){
  const target = $('#tracks');
  if (!target || !songs) return;

  target.innerHTML = '';
  const q = (filter || $('#search')?.value || '').toLowerCase();

  const list = songs.filter(s => {
    if (!q) return true;
    return (s.title + ' ' + s.artist + ' ' + (s.genre||'') + ' ' + (s.album||''))
            .toLowerCase()
            .includes(q);
  });

  list.forEach((s, idx)=>{
    const div = document.createElement('div');
    div.className = 'track-row';
    div.innerHTML = `
      <div class="track-index">${String(idx + 1).padStart(2, '0')}</div>
      <div style="display:flex;gap:12px;align-items:center">
        <div class="track-thumb" style="background-image:url('${s.cover}')"></div>
        <div>
          <div class="track-title">${s.title}</div>
          <div class="track-meta">${s.artist} • ${s.album || ''}</div>
        </div>
      </div>
      <div class="track-meta">${s.duration ? fmtTime(s.duration) : '03:45'}</div>
      <div style="text-align:center">
        <button class="play-btn" data-index="${songs.indexOf(s)}">▶</button>
      </div>
    `;
    target.appendChild(div);
  });

  // Bind play buttons
  $$('.play-btn').forEach(b =>
    b.addEventListener('click', (e)=>{
      const idx = parseInt(e.currentTarget.dataset.index, 10);
      playIndex(idx);
    })
  );
}

// Render Top Artists, Recent lists
function renderSideLists(){
  const topEl = $('#topArtists');
  if (topEl) {
    const artists = [...new Set(songs.map(s=>s.artist))].slice(0, 6);
    topEl.innerHTML = '';
    artists.forEach(a=>{
      const li = document.createElement('li');
      li.innerHTML = `
        <div style="display:flex;gap:10px;align-items:center">
          <img src="https://i.pravatar.cc/48?u=${encodeURIComponent(a)}"
               style="width:36px;height:36px;border-radius:50%">
          <div>${a}</div>
        </div>
        <small>Play</small>
      `;
      topEl.appendChild(li);
    });
  }

  const recent = JSON.parse(localStorage.getItem('zynk_recent') || '[]');

  const recEl = $('#recentPlayed');
  if (recEl){
    recEl.innerHTML='';
    recent.slice(0,6).forEach(r=>{
      const li = document.createElement('li');
      li.innerHTML = `
        <div style="display:flex;gap:10px;align-items:center">
          <img src="${r.cover}" style="width:36px;height:36px;border-radius:50%">
          <div><strong>${r.title}</strong>
          <small style="display:block;color:#bbb">${r.artist}</small></div>
        </div>
        <small>5m</small>
      `;
      recEl.appendChild(li);
    });
  }
}

// Player UI update
function setPlayerUI(song){
  if (!song) return;
  $('#playerTitle').textContent = song.title;
  $('#playerArtist').textContent = song.artist;
  $('#playerCover').src = song.cover || '';
}

// Play by index
function playIndex(idx){
  if (idx < 0 || idx >= songs.length) return;

  currentIndex = idx;
  const song = songs[idx];

  stopPlayback();
  setPlayerUI(song);

  if (song.audio){
    audio = new Audio(song.audio);
    audio.addEventListener('timeupdate', onAudioTime);
    audio.addEventListener('ended', onAudioEnd);
    audio.play();
    isPlaying = true;
    $('#play').textContent = '⏸';
  } else {
    simulatePos = 0;
    const dur = song.duration || 180;
    isPlaying = true;
    $('#play').textContent = '⏸';

    simulateInterval = setInterval(()=>{
      simulatePos++;
      updateProgress(simulatePos, dur);
      if (simulatePos >= dur){
        clearInterval(simulateInterval);
        simulateInterval = null;
        onAudioEnd();
      }
    }, 1000);
  }

  saveRecent(song);
}

function stopPlayback(){
  if (audio){ audio.pause(); audio=null; }
  if (simulateInterval){ clearInterval(simulateInterval); simulateInterval=null; }
}

function onAudioTime(){
  if (!audio) return;
  updateProgress(audio.currentTime, audio.duration || 0);
}

function onAudioEnd(){ nextTrack(); }

function updateProgress(cur, dur){
  const pct = dur ? (cur / dur) * 100 : 0;
  $('#progress').value = Math.min(100, pct);
  $('#curTime').textContent = fmtTime(cur);
  $('#durTime').textContent = fmtTime(dur);
}

// Player buttons
function togglePlay(){
  if (isPlaying){
    isPlaying=false;
    $('#play').textContent='▶';
    if (audio) audio.pause();
    if (simulateInterval){ clearInterval(simulateInterval); simulateInterval=null; }
  } else {
    isPlaying=true;
    $('#play').textContent='⏸';
    if (audio) audio.play();
    else {
      const song = songs[currentIndex];
      const dur = song.duration || 180;
      simulateInterval = setInterval(()=>{
        simulatePos++;
        updateProgress(simulatePos, dur);
        if (simulatePos >= dur){ 
          clearInterval(simulateInterval); 
          simulateInterval=null;
          onAudioEnd();
        }
      },1000);
    }
  }
}

function prevTrack(){
  playIndex((currentIndex - 1 + songs.length) % songs.length);
}
function nextTrack(){
  playIndex((currentIndex + 1) % songs.length);
}

function saveRecent(song){
  try{
    const key = 'zynk_recent';
    let arr = JSON.parse(localStorage.getItem(key) || '[]');

    arr = arr.filter(x=>!(x.title===song.title && x.artist===song.artist));
    arr.unshift({title:song.title, artist:song.artist, cover:song.cover});

    if (arr.length > 12) arr.pop();
    localStorage.setItem(key, JSON.stringify(arr));
    renderSideLists();

  } catch(e){
    console.error(e);
  }
}

// Search
function initSearch(){
  const s = $('#search');
  if (!s) return;

  s.addEventListener('input', e => renderTracks(e.target.value));
  s.addEventListener('keydown', e=>{
    if (e.key === 'Enter'){
      const first = document.querySelector('.play-btn');
      first && first.click();
    }
  });
}

// Chat
async function initChat(){
  const seed = await loadChatSeed();
  const stored = JSON.parse(localStorage.getItem('zynk_chat') || 'null');
  const messages = stored || seed;

  const win = $('#chatWindow');
  if (win){
    win.innerHTML='';
    messages.forEach(m => appendMsg(m));

    const form = $('#chatForm');
    if (form){
      form.addEventListener('submit', (e)=>{
        e.preventDefault();
        const inp = $('#chatInput');
        const txt = inp.value.trim();
        if (!txt) return;

        const msg = {
          user:'roomies',
          text:txt,
          time:new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}),
          avatar:'https://i.pravatar.cc/44?img=12'
        };

        appendMsg(msg, true);
        messages.push(msg);
        localStorage.setItem('zynk_chat', JSON.stringify(messages));
        inp.value='';
        win.scrollTop = win.scrollHeight;
      });
    }
  }
}

function appendMsg(msg){
  const win = $('#chatWindow');
  if (!win) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'msg' + (msg.user==='roomies' ? ' me' : '');

  wrapper.innerHTML = `
    <img class="avatar" src="${msg.avatar || 'https://i.pravatar.cc/44?u='+encodeURIComponent(msg.user)}" />
    <div class="bubble">
      <strong>${msg.user}</strong>
      <div>${msg.text}</div>
      <div style="font-size:11px;color:#aaa;margin-top:6px">${msg.time || ''}</div>
    </div>
  `;
  win.appendChild(wrapper);
}

// UI button bindings
function bindUI(){
  $('#play')?.addEventListener('click', togglePlay);
  $('#prev')?.addEventListener('click', prevTrack);
  $('#next')?.addEventListener('click', nextTrack);
}

// Boot sequence
async function boot(){
  await loadSongs();           // ← REQUEST API SONGS
  renderGenres();
  renderTracks();
  renderSideLists();
  initSearch();
  bindUI();

  if ($('#chatWindow')) await initChat();

  if (songs.length){
    playIndex(0);
    stopPlayback();        // Start paused
    isPlaying = false;
    $('#play').textContent = '▶';
  }
}

document.addEventListener('DOMContentLoaded', boot);
