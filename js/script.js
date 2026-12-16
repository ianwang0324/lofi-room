// Navigation Scroll Spy

const navLinks = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("main section[id]");
const navigation = document.querySelector("#navigation");

function updateActiveNav() {

    let current = "home";

    // 依據導覽列高度設定判斷位置
    const offset = navigation.offsetHeight + 32;

    // 判斷目前所在區塊
    sections.forEach(section => {

        if (section.getBoundingClientRect().top <= offset) {
            current = section.id;
        }

    });

    // 滑到網頁最底部時，亮起 About
    const pageHeight = document.documentElement.scrollHeight;

    if (
        pageHeight > window.innerHeight + 5 &&
        window.scrollY + window.innerHeight >= pageHeight - 5
    ) {
        current = "about";
    }

    // 更新導覽列亮起狀態
    navLinks.forEach(link => {

        const isActive =
            link.getAttribute("href") === "#" + current;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }

    });
}

// 監聽網頁捲動
window.addEventListener("scroll", updateActiveNav, {
    passive: true
});

// 網頁載入與尺寸改變時更新
window.addEventListener("load", updateActiveNav);
window.addEventListener("resize", updateActiveNav);

updateActiveNav();


// ========================================
// ========================================
// Music Player 2.0 音樂播放與控制
// ========================================

const trackCards = document.querySelectorAll(".track-card");

let currentAudio = null;
let currentCard = null;
let playbackMode = "once";
// 取得播放器元件

const playerTitle = document.querySelector("#player-title");
const playerArtist = document.querySelector("#player-artist");
const playerToggle = document.querySelector("#player-toggle");

const progressSlider = document.querySelector("#progress-slider");
const currentTime = document.querySelector("#current-time");
const durationTime = document.querySelector("#duration-time");

const volumeSlider = document.querySelector("#volume-slider");
const volumeValue = document.querySelector("#volume-value");

const muteButton = document.querySelector("#mute-button");
const muteIcon = muteButton.querySelector("i");

let playerVolume = Number(volumeSlider.value) / 100;
let previousVolume = playerVolume || 0.7;


// ========================================
// 01. 時間格式轉換
// ========================================

function formatTime(seconds) {

    if (!Number.isFinite(seconds)) {
        return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, "0")}`;

}


// ========================================
// 02. 播放進度控制
// ========================================

function updateProgress() {

    const duration = currentAudio?.duration;

    if (!currentAudio ||
        !Number.isFinite(duration) ||
        duration <= 0) {

        progressSlider.disabled = true;
        progressSlider.value = 0;
        progressSlider.max = 1;

        currentTime.textContent = "0:00";
        durationTime.textContent = "0:00";

        progressSlider.style.setProperty("--fill", "0%");

        return;
    }

    progressSlider.disabled = false;

    progressSlider.max = duration;
    progressSlider.value = currentAudio.currentTime;

    currentTime.textContent =
        formatTime(currentAudio.currentTime);

    durationTime.textContent =
        formatTime(duration);

    const percent =
        currentAudio.currentTime / duration * 100;

    progressSlider.style.setProperty(
        "--fill",
        `${percent}%`
    );

}


// 拖曳進度條

progressSlider.addEventListener("input", () => {

    if (!currentAudio ||
        !Number.isFinite(currentAudio.duration)) {
        return;
    }

    currentAudio.currentTime =
        Number(progressSlider.value);

    updateProgress();

});


// ========================================
// 03. 音量控制
// ========================================

function updateVolume() {

    const percent = Math.round(playerVolume * 100);

    if (currentAudio) {
        currentAudio.volume = playerVolume;
    }

    volumeSlider.value = percent;
    volumeValue.textContent = `${percent}%`;

    volumeSlider.style.setProperty(
        "--fill",
        `${percent}%`
    );

    muteIcon.classList.remove(
        "fa-volume-high",
        "fa-volume-low",
        "fa-volume-xmark"
    );

    if (percent === 0) {
        muteIcon.classList.add("fa-volume-xmark");
    } else if (percent < 50) {
        muteIcon.classList.add("fa-volume-low");
    } else {
        muteIcon.classList.add("fa-volume-high");
    }

    muteButton.classList.toggle("muted", percent === 0);

    muteButton.setAttribute(
        "aria-label",
        percent === 0 ? "Unmute" : "Mute"
    );

}


// 拖曳音量條

volumeSlider.addEventListener("input", () => {

    playerVolume = Number(volumeSlider.value) / 100;

    if (playerVolume > 0) {
        previousVolume = playerVolume;
    }

    updateVolume();

});


// 靜音與恢復音量

muteButton.addEventListener("click", () => {

    if (playerVolume > 0) {

        previousVolume = playerVolume;
        playerVolume = 0;

    } else {

        playerVolume = previousVolume;

    }

    updateVolume();

});


// ========================================
// 04. 播放器畫面同步
// ========================================

function updatePlayerUI() {

    const isPlaying =
        currentAudio !== null &&
        !currentAudio.paused &&
        !currentAudio.ended;

    // 更新音樂卡片

    trackCards.forEach(card => {

        const button = card.querySelector(".play-button");
        const icon = button.querySelector("i");

        const active =
            card === currentCard && isPlaying;

        card.classList.toggle("playing", active);

        icon.classList.toggle("fa-play", !active);
        icon.classList.toggle("fa-pause", active);

        button.setAttribute(
            "aria-label",
            (active ? "Pause " : "Play ") +
            card.querySelector("h3").textContent
        );

    });

    // 更新歌曲名稱及作者

    if (currentCard) {

        playerTitle.textContent =
            currentCard.querySelector("h3").textContent;

        playerArtist.textContent =
            currentCard.querySelector(".artist").textContent;

    }

    // 更新共用播放按鈕

    playerToggle.disabled = !currentAudio;

    const icon = playerToggle.querySelector("i");

    icon.classList.toggle("fa-play", !isPlaying);
    icon.classList.toggle("fa-pause", isPlaying);

    playerToggle.setAttribute(
        "aria-label",
        isPlaying ? "Pause" : "Play"
    );

    updateProgress();

}


// ========================================
// 05. 音樂播放與歌曲切換
// ========================================

async function togglePlayback(card) {

    if (!card) {
        return;
    }

    // 切換歌曲

    if (currentCard !== card) {

        if (currentAudio) {
            currentAudio.pause();
        }

        const track = card.dataset.track;

        currentAudio = new Audio(`audio/${track}.mp3`);
        currentCard = card;

        currentAudio.volume = playerVolume;
        currentAudio.loop = playbackMode === "repeat-one";
        const audio = currentAudio;

        // 監聽播放狀態

        ["play", "pause", "ended",
            "loadedmetadata", "durationchange"].forEach(event => {

                audio.addEventListener(event, () => {

                    if (audio === currentAudio) {
                        updatePlayerUI();
                    }

                });

            });

        // 即時更新播放進度

        audio.addEventListener("timeupdate", () => {

            if (audio === currentAudio) {
                updateProgress();
            }

        });
        // 歌曲結束後的播放控制

        audio.addEventListener("ended", () => {

            if (audio === currentAudio) {
                playNextTrack();
            }

        });

    }

    const audio = currentAudio;

    // 播放或暫停

    if (audio.paused || audio.ended) {

        if (audio.ended) {
            audio.currentTime = 0;
        }

        try {

            await audio.play();

            // GA4 - Music Play Tracking
            if (audio === currentAudio && !audio.paused) {

                window.dataLayer = window.dataLayer || [];

                window.dataLayer.push({
                    event: "music_play",
                    track_id: card.dataset.track,
                    track_name: card.querySelector("h3").textContent.trim()
                });

            }

        } catch (error) {

            if (audio === currentAudio &&
                error.name !== "AbortError") {

                console.error(error);
                alert("Unable to play this audio file.");

            }

        }

    } else {

        audio.pause();

    }

    updatePlayerUI();

}


// 音樂卡片播放按鈕

trackCards.forEach(card => {

    const button = card.querySelector(".play-button");

    button.addEventListener("click", () => {

        togglePlayback(card);

    });

});


// 共用播放器播放按鈕

playerToggle.addEventListener("click", () => {

    togglePlayback(currentCard);

});


// 初始化播放器

updateVolume();
updatePlayerUI();
// ========================================
// Mood Filter 情境音樂篩選
// ========================================

const moodCards = document.querySelectorAll(".mood-card");
const resetMood = document.querySelector("#reset-mood");
const filterStatus = document.querySelector("#filter-status");

let selectedMood = "all";

// 音樂篩選函式
function filterTracks(mood) {

    selectedMood = mood;
    let visibleCount = 0;

    // 更新情境卡片的選取狀態
    moodCards.forEach(card => {

        const isActive = card.dataset.mood === mood;

        card.classList.toggle("active", isActive);
        card.setAttribute("aria-pressed", isActive);

    });

    // 篩選音樂卡片
    trackCards.forEach(card => {

        const moods = card.dataset.mood.split(" ");

        const isVisible =
            mood === "all" || moods.includes(mood);

        card.parentElement.classList.toggle(
            "d-none",
            !isVisible
        );

        if (isVisible) {
            visibleCount++;
        }

    });

    // 更新篩選結果文字
    if (mood === "all") {

        filterStatus.textContent =
            "Handpicked for your next quiet moment.";

    } else {

        const moodName =
            mood.charAt(0).toUpperCase() + mood.slice(1);

        filterStatus.textContent =
            `${moodName} · ${visibleCount} tracks`;

    }

    // 控制 Show All 按鈕
    resetMood.hidden = mood === "all";

    updatePlayerUI();

}

// 點擊情境卡片
moodCards.forEach(card => {

    card.addEventListener("click", () => {

        const mood = card.dataset.mood;

        // 再次點擊相同情境時取消篩選
        filterTracks(
            selectedMood === mood ? "all" : mood
        );

        // 自動滑動至 Featured Tracks
        document.querySelector("#music").scrollIntoView({
            block: "start"
        });

    });

});

// Show All 按鈕
resetMood.addEventListener("click", () => {

    filterTracks("all");

});

// 預設顯示所有音樂
filterTracks("all");

// ========================================
// Playback Mode Control 播放模式控制
// ========================================

const playbackModeButton =
    document.querySelector("#playback-mode-button");

const modeOptions =
    document.querySelectorAll(".playback-menu [data-mode]");

// 播放模式名稱

const modeNames = {
    "once": "Play Once",
    "autoplay": "Autoplay",
    "repeat-one": "Repeat One",
    "repeat-all": "Repeat All"
};

// 更新播放模式與畫面

function updatePlaybackMode() {

    // 更新目前歌曲的循環設定

    if (currentAudio) {
        currentAudio.loop =
            playbackMode === "repeat-one";
    }

    // 更新選單的選取狀態

    modeOptions.forEach(option => {

        const isActive =
            option.dataset.mode === playbackMode;

        option.classList.toggle("active", isActive);

        option.setAttribute(
            "aria-pressed",
            isActive
        );

    });

    // 更新清單按鈕外觀

    playbackModeButton.classList.toggle(
        "active",
        playbackMode !== "once"
    );

    // 更新滑鼠提示

    playbackModeButton.title =
        modeNames[playbackMode];

    playbackModeButton.setAttribute(
        "aria-label",
        "Playback mode: " + modeNames[playbackMode]
    );

}

// 點擊播放模式選項

modeOptions.forEach(option => {

    option.addEventListener("click", () => {

        playbackMode = option.dataset.mode;

        updatePlaybackMode();

    });

});

// 尋找下一首歌曲

function playNextTrack() {

    // 單次播放與單曲循環

    if (playbackMode === "once" ||
        playbackMode === "repeat-one") {
        return;
    }

    // 取得目前 Mood 下可見的歌曲

    const visibleTracks =
        Array.from(trackCards).filter(card =>
            !card.parentElement.classList.contains("d-none")
        );

    if (visibleTracks.length === 0) {
        return;
    }

    // 找出目前歌曲的位置

    const currentIndex =
        visibleTracks.indexOf(currentCard);

    let nextIndex = currentIndex + 1;

    // 判斷是否已經到達清單結尾

    if (nextIndex >= visibleTracks.length) {

        if (playbackMode === "repeat-all") {
            nextIndex = 0;
        } else {
            return;
        }

    }

    // 播放下一首歌曲

    const nextCard = visibleTracks[nextIndex];

    if (nextCard) {
        togglePlayback(nextCard);
    }

}

// 初始化播放模式

updatePlaybackMode();
