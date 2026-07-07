const tracks = [{
        title: "Amber Light",
        artist: "The Fireside Quartet",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
        title: "Slow Static",
        artist: "Mara & the Dial Tones",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
        title: "Oak Room Sessions",
        artist: "Delphine Cole",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    },
    {
        title: "Copper Wire",
        artist: "The Fireside Quartet",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
    },
    {
        title: "Last Call at the Lounge",
        artist: "Nine East",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
    }
];

let currentIndex = 0;
let isPlaying = false;
let autoplayNext = true;

const audio = document.getElementById('audio');
const vinyl = document.getElementById('vinyl');
const tonearm = document.getElementById('tonearm');
const titleEl = document.getElementById('title');
const artistEl = document.getElementById('artist');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const progressTrack = document.getElementById('progressTrack');
const progressFill = document.getElementById('progressFill');
const curTimeEl = document.getElementById('curTime');
const durTimeEl = document.getElementById('durTime');
const volumeSlider = document.getElementById('volume');
const playlistEl = document.getElementById('playlist');
const autoToggle = document.getElementById('autoToggle');

const ICON_PLAY = '<path d="M8 5v14l11-7z"/>';
const ICON_PAUSE = '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>';

function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + String(s).padStart(2, "0");
}

function renderPlaylist() {
    playlistEl.innerHTML = "";
    tracks.forEach((t, i) => {
        const row = document.createElement('div');
        row.className = 'track' + (i === currentIndex ? ' active' : '') + (i === currentIndex && isPlaying ? ' playing' : '');
        row.innerHTML = `
        <div class="track-num">${String(i+1).padStart(2,'0')}</div>
        <div class="track-bars"><span></span><span></span><span></span></div>
        <div class="track-title">${t.title}</div>
        <div class="track-artist">${t.artist}</div>
        <div class="track-dur" data-dur="${i}">--:--</div>
      `;
        row.addEventListener('click', () => {
            loadTrack(i);
            playAudio();
        });
        playlistEl.appendChild(row);
    });
    preloadDurations();
}

function preloadDurations() {
    tracks.forEach((t, i) => {
        const el = document.querySelector(`.track-dur[data-dur="${i}"]`);
        if (!el) return;
        const probe = document.createElement('audio');
        probe.preload = 'metadata';
        probe.src = t.src;
        probe.addEventListener('loadedmetadata', () => {
            el.textContent = fmtTime(probe.duration);
        });
    });
}

function loadTrack(index) {
    currentIndex = (index + tracks.length) % tracks.length;
    const t = tracks[currentIndex];
    audio.src = t.src;
    titleEl.textContent = t.title;
    artistEl.textContent = t.artist;
    progressFill.style.width = "0%";
    curTimeEl.textContent = "0:00";
    durTimeEl.textContent = "--:--";
    renderPlaylist();
}

function playAudio() {
    audio.play().then(() => {
        isPlaying = true;
        updatePlayState();
    }).catch(() => {});
}

function pauseAudio() {
    audio.pause();
    isPlaying = false;
    updatePlayState();
}

function updatePlayState() {
    playIcon.innerHTML = isPlaying ? ICON_PAUSE : ICON_PLAY;
    vinyl.classList.toggle('spinning', isPlaying);
    tonearm.classList.toggle('playing', isPlaying);
    renderPlaylist();
}

playBtn.addEventListener('click', () => {
    if (isPlaying) pauseAudio();
    else playAudio();
});

prevBtn.addEventListener('click', () => {
    loadTrack(currentIndex - 1);
    playAudio();
});

nextBtn.addEventListener('click', () => {
    loadTrack(currentIndex + 1);
    playAudio();
});

audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
        progressFill.style.width = (audio.currentTime / audio.duration * 100) + "%";
        curTimeEl.textContent = fmtTime(audio.currentTime);
    }
});

audio.addEventListener('loadedmetadata', () => {
    durTimeEl.textContent = fmtTime(audio.duration);
});

audio.addEventListener('ended', () => {
    if (autoplayNext) {
        loadTrack(currentIndex + 1);
        playAudio();
    } else {
        isPlaying = false;
        updatePlayState();
    }
});

progressTrack.addEventListener('click', (e) => {
    const rect = progressTrack.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    if (audio.duration) {
        audio.currentTime = pct * audio.duration;
    }
});

volumeSlider.addEventListener('input', () => {
    audio.volume = volumeSlider.value / 100;
});
audio.volume = volumeSlider.value / 100;

autoToggle.addEventListener('click', () => {
    autoplayNext = !autoplayNext;
    autoToggle.classList.toggle('on', autoplayNext);
});
autoToggle.classList.add('on');

// init
loadTrack(0);