/* ==========================================================================
   GLOBAL VARIABLES & CONFIGURATION
   ========================================================================== */
let ytPlayer = null;
let isPlaying = false;
let ytApiReady = false;
let lyricTimer = null;
let fallbackPlaybackTime = 0;
let fallbackTimer = null;

// Lyrics for "See You Again" by Tyler, The Creator
const lyrics = [
    { time: 0, text: "🌻 [Tocando: See You Again] 🌻" },
    { time: 4, text: "Ok, ok, ok, ok, ok, ok, oh..." },
    { time: 7, text: "You live in my dream state..." },
    { time: 11, text: "Relocate my fantasy..." },
    { time: 15, text: "I stay in reality..." },
    { time: 18, text: "You live in my dream state..." },
    { time: 22, text: "Anytime I count sheep, that's the only time we make appearance..." },
    { time: 26, text: "You live in my dream state, relocate my fantasy..." },
    { time: 30, text: "Can I get a kiss? And can you make it last forever?" },
    { time: 33, text: "I said, I'm 'bout to go to war, and I don't know if I'ma see you again..." },
    { time: 37, text: "Can I get a kiss? (Can I get a kiss?)" },
    { time: 41, text: "And can you make it last forever? (make it last forever)" },
    { time: 44, text: "I said, I'm 'bout to go to war (go to war)" },
    { time: 48, text: "And I don't know if I'ma see you again... (see you again)" },
    { time: 52, text: "Ok, ok, ok, ok, ok, ok, oh..." },
    { time: 55, text: "You live in my dream state..." },
    { time: 59, text: "Relocate my fantasy..." },
    { time: 63, text: "I stay in reality..." },
    { time: 66, text: "You live in my dream state..." },
    { time: 70, text: "Anytime I count sheep..." },
    { time: 74, text: "That's the only time we make appearance..." },
    { time: 78, text: "You live in my dream state, relocate my fantasy..." },
    { time: 82, text: "Can I get a kiss? And can you make it last forever?" },
    { time: 85, text: "I said, I'm 'bout to go to war, and I don't know if I'ma see you again..." },
    { time: 89, text: "Can I get a kiss? (Can I get a kiss?)" },
    { time: 93, text: "And can you make it last forever? (make it last forever)" },
    { time: 96, text: "I said, I'm 'bout to go to war (go to war)" },
    { time: 100, text: "And I don't know if I'ma see you again..." },
    { time: 104, text: "One more time: la la la la la la la..." },
    { time: 108, text: "la la la la la la la..." },
    { time: 112, text: "la la la la la la la..." },
    { time: 115, text: "la la la la la la la..." },
    { time: 119, text: "Can I get a kiss? And can you make it last forever?" },
    { time: 122, text: "I said, I'm 'bout to go to war, and I don't know if I'ma see you again..." },
    { time: 126, text: "Can I get a kiss? (Can I get a kiss?)" },
    { time: 130, text: "And can you make it last forever? (make it last forever)" },
    { time: 133, text: "I said, I'm 'bout to go to war (go to war)" },
    { time: 137, text: "And I don't know if I'ma see you again..." },
    { time: 141, text: "🌻 [Outro Instrumental] 🌻" }
];

// Fallback message lyrics for custom songs
const customSongMessages = [
    "Ouvindo essa música fofa com você... 💛",
    "Você deixa tudo mais bonito e especial, Valen. 🌻",
    "Você é meu raio de sol em forma de pessoa. ☀️",
    "O amor é da cor mais bonita de todas: amarelo. 💛",
    "You live in my dream state... 💭",
    "Pensando em você a cada segundo dessa melodia. 🐝",
    "Você é simplesmente incrível do seu jeitinho. 🥰",
    "Obrigado por iluminar meus dias. ✨",
    "🌻 [Fim da faixa - Repetindo amor] 🌻"
];

// Messages for the interactive sunflower petals
const petalMessages = [
    "Você tem a energia mais leve e incrível que eu já vi. ✨",
    "Seu sorriso é literalmente o meu raio de sol do dia. ☀️",
    "Adoro conversar com você sobre absolutamente tudo. 💬",
    "Seus gostos são os melhores (principalmente amarelo!). 💛",
    "O mundo fica muito mais colorido (e amarelo) perto de você. 🎨",
    "Você é uma pessoa totalmente única, Valen. Nunca se esqueça disso. 🌻",
    "Até nos piores dias, conversar com você muda tudo. 🐝",
    "Você é incrivelmente especial para mim. De verdade. 🥰"
];

/* ==========================================================================
   PLAYLIST ENGINE & DATA AGGREGATION
   ========================================================================== */
let activeTrackIndex = 0;
let tracks = [];

function initPlaylistData() {
    // Check if the generated localPlaylist from playlist.js is present
    if (typeof localPlaylist !== 'undefined' && localPlaylist.length > 0) {
        tracks = [...localPlaylist];
        
        // Also add the YouTube track as a backup option in the selector
        tracks.push({
            title: "See You Again (YouTube Stream)",
            artist: "Tyler, The Creator ft. Kali Uchis",
            src: "youtube",
            id: "X4bxEsf6y8w",
            hasLyrics: true
        });
    } else {
        // Fallback default if no local playlist has been generated
        tracks = [
            {
                title: "See You Again",
                artist: "Tyler, The Creator ft. Kali Uchis",
                src: "youtube",
                id: "X4bxEsf6y8w",
                hasLyrics: true
            }
        ];
    }

    // Populate Selector Dropdown
    const selector = document.getElementById('playlist-selector');
    if (selector) {
        selector.innerHTML = '';
        tracks.forEach((track, index) => {
            const opt = document.createElement('option');
            opt.value = index;
            opt.textContent = `${track.title} - ${track.artist}`;
            selector.appendChild(opt);
        });
    }
}

/* ==========================================================================
   YOUTUBE PLAYER API INTEGRATION
   ========================================================================== */
function onYouTubeIframeAPIReady() {
    ytPlayer = new YT.Player('yt-player', {
        height: '0',
        width: '0',
        videoId: 'X4bxEsf6y8w', // default ID
        playerVars: {
            'playsinline': 1,
            'controls': 0,
            'disablekb': 1,
            'fs': 0,
            'rel': 0,
            'modestbranding': 1
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange,
            'onError': onPlayerError
        }
    });
}

function onPlayerReady(event) {
    ytApiReady = true;
    console.log("YouTube API pronta e tocador carregado.");
}

function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.ENDED) {
        setPlaybackState(false);
    }
}

function onPlayerError(event) {
    console.warn("Erro no carregamento do YouTube. Ativando tocador alternativo sem áudio.");
    ytApiReady = false;
}

/* ==========================================================================
   PLAYBACK CONTROL FUNCTIONS (HYBRID PLAYER)
   ========================================================================== */
const localAudio = document.getElementById('local-audio');

function togglePlay() {
    if (!isPlaying) {
        playTrack();
    } else {
        pauseTrack();
    }
}

function playTrack() {
    const track = tracks[activeTrackIndex];
    setPlaybackState(true);
    
    // Update labels
    updateSongMetadata();

    if (track.src === 'youtube') {
        // Pause local audio
        if (localAudio) localAudio.pause();
        
        // Play YouTube
        if (ytApiReady && ytPlayer && typeof ytPlayer.playVideo === 'function') {
            ytPlayer.playVideo();
        } else {
            startFallbackTimer();
        }
    } else {
        // Pause YouTube
        if (ytApiReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
            try { ytPlayer.pauseVideo(); } catch (e) {}
        }
        stopFallbackTimer();
        
        // Play local file
        const absoluteSrc = window.location.origin + '/' + track.src;
        if (localAudio.src !== absoluteSrc && !localAudio.src.endsWith(track.src)) {
            localAudio.src = track.src;
        }
        localAudio.play().catch(err => {
            console.warn("Autoplay bloqueado pelo navegador. O usuário deve interagir com a página.", err);
            setPlaybackState(false);
        });
    }
}

function pauseTrack() {
    setPlaybackState(false);
    const track = tracks[activeTrackIndex];
    
    if (track.src === 'youtube') {
        if (ytApiReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
            ytPlayer.pauseVideo();
        } else {
            stopFallbackTimer();
        }
    } else {
        if (localAudio) {
            localAudio.pause();
        }
    }
}

function setPlaybackState(play) {
    isPlaying = play;
    
    const disc = document.getElementById('vinyl-disc');
    const arm = document.getElementById('tonearm');
    const visualizer = document.getElementById('visualizer');
    const btnPlayPause = document.getElementById('btn-play-pause');
    const iconPlay = btnPlayPause.querySelector('.icon-play');
    const iconPause = btnPlayPause.querySelector('.icon-pause');

    if (play) {
        disc.classList.add('spinning');
        arm.classList.add('playing');
        visualizer.classList.add('active');
        iconPlay.style.display = 'none';
        iconPause.style.display = 'block';
        startLyricsSync();
    } else {
        disc.classList.remove('spinning');
        arm.classList.remove('playing');
        visualizer.classList.remove('active');
        iconPlay.style.display = 'block';
        iconPause.style.display = 'none';
        stopLyricsSync();
    }
}

function updateSongMetadata() {
    const track = tracks[activeTrackIndex];
    document.getElementById('song-title').textContent = track.title;
    document.getElementById('song-artist').textContent = track.artist;
}

/* Fallback timer simulation when YT API can't play audio */
function startFallbackTimer() {
    stopFallbackTimer();
    fallbackTimer = setInterval(() => {
        fallbackPlaybackTime += 0.2;
        const currentLyrics = tracks[activeTrackIndex].hasLyrics ? lyrics : customSongMessages;
        if (fallbackPlaybackTime >= currentLyrics[currentLyrics.length - 1].time + 10) {
            fallbackPlaybackTime = 0; // loop
        }
    }, 200);
}

function stopFallbackTimer() {
    if (fallbackTimer) {
        clearInterval(fallbackTimer);
        fallbackTimer = null;
    }
}

/* ==========================================================================
   LYRIC SYNC ENGINE
   ========================================================================== */
function renderLyricsTemplate() {
    const container = document.getElementById('lyrics-container');
    container.innerHTML = '';
    
    const track = tracks[activeTrackIndex];
    
    if (track.hasLyrics) {
        lyrics.forEach((line, index) => {
            const p = document.createElement('p');
            p.className = `lyric-line line-${index}`;
            p.textContent = line.text;
            container.appendChild(p);
        });
    } else {
        // Create templates for custom songs (using 8-second segments)
        customSongMessages.forEach((msg, index) => {
            const p = document.createElement('p');
            p.className = `lyric-line line-${index}`;
            p.textContent = msg;
            container.appendChild(p);
        });
    }
}

function startLyricsSync() {
    stopLyricsSync();
    renderLyricsTemplate();

    const track = tracks[activeTrackIndex];

    // For local audio, we rely on the timeupdate event, no interval needed!
    if (track.src !== 'youtube') {
        return; 
    }

    // For YouTube or fallback, we poll the current playback time
    lyricTimer = setInterval(() => {
        let currentTime = 0;
        if (ytApiReady && ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
            currentTime = ytPlayer.getCurrentTime();
        } else {
            currentTime = fallbackPlaybackTime;
        }
        updateLyricsDisplay(currentTime);
    }, 200);
}

function stopLyricsSync() {
    if (lyricTimer) {
        clearInterval(lyricTimer);
        lyricTimer = null;
    }
}

function updateLyricsDisplay(time) {
    const track = tracks[activeTrackIndex];
    const container = document.getElementById('lyrics-container');
    
    if (track.hasLyrics) {
        let activeIndex = 0;
        
        for (let i = 0; i < lyrics.length; i++) {
            if (time >= lyrics[i].time) {
                activeIndex = i;
            } else {
                break;
            }
        }
        
        const lines = document.querySelectorAll('.lyric-line');
        lines.forEach((line, index) => {
            if (index === activeIndex) {
                if (!line.classList.contains('active')) {
                    line.classList.add('active');
                    line.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            } else {
                line.classList.remove('active');
            }
        });
    } else {
        // Calculate message index (changes every 8 seconds)
        const activeIndex = Math.min(
            Math.floor(time / 8), 
            customSongMessages.length - 1
        );
        
        const lines = document.querySelectorAll('.lyric-line');
        lines.forEach((line, index) => {
            if (index === activeIndex) {
                if (!line.classList.contains('active')) {
                    line.classList.add('active');
                    line.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            } else {
                line.classList.remove('active');
            }
        });
    }

    // Centered vertical scroll animation
    const activeLine = document.querySelector('.lyric-line.active');
    if (activeLine) {
        const offset = activeLine.offsetTop - 30;
        container.style.transform = `translateY(-${offset}px)`;
    }
}

/* Bind Local Audio events */
if (localAudio) {
    localAudio.addEventListener('timeupdate', () => {
        if (isPlaying && tracks[activeTrackIndex].src !== 'youtube') {
            updateLyricsDisplay(localAudio.currentTime);
        }
    });

    localAudio.addEventListener('ended', () => {
        setPlaybackState(false);
    });
}

/* ==========================================================================
   BACKGROUND FLOATING PARTICLES (Bees & Sunflowers)
   ========================================================================== */
function createParticle() {
    const container = document.getElementById('particles-container');
    if (!container) return;

    const particle = document.createElement('div');
    const isBee = Math.random() > 0.4;
    
    particle.className = isBee ? 'particle-bee' : 'particle-flower';
    particle.textContent = isBee ? '🐝' : (Math.random() > 0.5 ? '🌻' : '💛');
    
    const size = Math.random() * 1.5 + 1;
    const left = Math.random() * 100;
    const duration = Math.random() * 6 + 6;
    const delay = Math.random() * 4;
    const drift = (Math.random() * 200 - 100) + 'px';
    
    particle.style.fontSize = `${size}rem`;
    particle.style.left = `${left}%`;
    particle.style.animationDuration = `${duration}s`;
    particle.style.animationDelay = `${delay}s`;
    particle.style.setProperty('--drift', drift);

    container.appendChild(particle);

    setTimeout(() => {
        particle.remove();
    }, (duration + delay) * 1000);
}

function initFloatingParticles() {
    for (let i = 0; i < 15; i++) {
        createParticle();
    }
    setInterval(createParticle, 1200);
}

/* ==========================================================================
   SUNFLOWER INTERACTIVE GAME (BEM-ME-QUER)
   ========================================================================== */
let remainingPetals = 0;

function initSunflowerGame() {
    const petalsContainer = document.getElementById('petals-container');
    const messageBox = document.getElementById('petal-message-box');
    const flowerCenter = document.getElementById('sunflower-center');
    
    petalsContainer.innerHTML = '';
    remainingPetals = petalMessages.length;
    
    const totalPetals = petalMessages.length;
    const angleStep = 360 / totalPetals;
    const shuffledMessages = [...petalMessages].sort(() => Math.random() - 0.5);

    for (let i = 0; i < totalPetals; i++) {
        const petal = document.createElement('div');
        petal.className = 'petal';
        
        const angle = i * angleStep;
        const angleOffset = (Math.random() * 6 - 3);
        const finalAngle = angle + angleOffset;
        
        petal.style.transform = `rotate(${finalAngle}deg)`;
        petal.style.setProperty('--rot', `${finalAngle}deg`);
        
        const driftX = (Math.random() * 160 - 80) + 'px';
        petal.style.setProperty('--drift-x', driftX);
        
        petal.addEventListener('click', (e) => {
            e.stopPropagation();
            if (petal.classList.contains('plucked')) return;
            
            petal.classList.add('plucked');
            const message = shuffledMessages[i];
            messageBox.innerHTML = `<p>${message}</p>`;
            remainingPetals--;
            
            if (remainingPetals === 0) {
                setTimeout(() => {
                    flowerCenter.classList.add('win');
                    messageBox.innerHTML = `<p>✨ <strong>Você arrancou todas as pétalas!</strong> O girassol floresceu completamente no seu coração. 🌻💛</p>`;
                }, 1000);
            }
        });

        petalsContainer.appendChild(petal);
    }
}

/* ==========================================================================
   INITIALIZATION & EVENT LISTENERS
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // Initialize playlist data from playlist.js
    initPlaylistData();

    // 1. Intro Screen Click Handler
    const btnEnter = document.getElementById('btn-enter');
    const preloader = document.getElementById('preloader');
    const appContainer = document.querySelector('.app-container');

    btnEnter.addEventListener('click', () => {
        preloader.classList.add('fade-out');
        
        appContainer.style.display = 'block';
        appContainer.style.opacity = '0';
        appContainer.style.transition = 'opacity 1s ease';
        
        setTimeout(() => {
            appContainer.style.opacity = '1';
        }, 100);

        initFloatingParticles();

        // Autoplay active song
        setTimeout(() => {
            playTrack();
        }, 600);
    });

    // 2. Playback Button Controls
    const btnPlayPause = document.getElementById('btn-play-pause');
    btnPlayPause.addEventListener('click', togglePlay);

    const vinylDisc = document.getElementById('vinyl-disc');
    vinylDisc.addEventListener('click', togglePlay);

    // 3. Playlist Selector Change Handler
    const playlistSelector = document.getElementById('playlist-selector');
    if (playlistSelector) {
        playlistSelector.addEventListener('change', (e) => {
            const wasPlaying = isPlaying;
            if (isPlaying) {
                pauseTrack();
            }
            activeTrackIndex = parseInt(e.target.value);
            updateSongMetadata();
            renderLyricsTemplate();
            if (wasPlaying) {
                playTrack();
            }
        });
    }

    // 4. Envelope Opening Control
    const envelopeWrapper = document.getElementById('envelope-wrapper');
    const waxSeal = document.getElementById('wax-seal');

    envelopeWrapper.addEventListener('click', () => {
        envelopeWrapper.classList.toggle('open');
    });

    waxSeal.addEventListener('click', (e) => {
        e.stopPropagation();
        envelopeWrapper.classList.add('open');
    });

    // 5. Sunflower game
    initSunflowerGame();
    
    const flowerCenter = document.getElementById('sunflower-center');
    flowerCenter.addEventListener('click', () => {
        if (remainingPetals === 0) {
            flowerCenter.classList.remove('win');
            document.getElementById('petal-message-box').innerHTML = `<p class="msg-placeholder">Aperte em qualquer pétala...</p>`;
            initSunflowerGame();
        }
    });
});
