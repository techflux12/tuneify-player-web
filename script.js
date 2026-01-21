console.log("Lets write JavaScript");

/* ---------------- DOM ---------------- */
const play = document.getElementById("play");
const previous = document.getElementById("previous");
const next = document.getElementById("next");

/* ---------------- VARIABLES ---------------- */
let currentSong = new Audio();
let songs = [];
let currFolder = "";

/* ---------------- UTILS ---------------- */
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function cleanSongName(path) {
    return decodeURIComponent(path)
        .split(/[/\\]/)
        .pop()
        .replace(".mp3", "")
        .replace(/\s*- Copy$/i, "")
        .trim();
}

/* ---------------- GET SONGS (songs.json) ---------------- */
async function getSongs(folder) {
    currFolder = folder;

    const res = await fetch(`./${folder}/songs.json`);
    const songFiles = await res.json();

    songs = songFiles.map(file => ({
        url: `./${folder}/${file}`,
        name: cleanSongName(file)
    }));

    const ul = document.querySelector(".songList ul");
    ul.innerHTML = "";

    if (songs.length === 0) {
        ul.innerHTML = `<li class="empty-library">No songs found</li>`;
        return;
    }

    songs.forEach(song => {
        ul.innerHTML += `
        <li data-song="${song.url}">
            <img class="invert" width="34" src="img/music.svg">
            <div class="info">
                <div class="song-name">${song.name}</div>
                <div>Unknown Artist</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg">
            </div>
        </li>`;
    });

    Array.from(ul.children).forEach(li => {
        li.addEventListener("click", () => {
            playMusic(li.dataset.song);
        });
    });
}

/* ---------------- PLAY MUSIC ---------------- */
function playMusic(track) {
    if (!track) return;

    currentSong.src = track;
    currentSong.play();
    play.src = "img/pause.svg";

    document.querySelector(".songinfo").innerText =
        cleanSongName(track);

    document.querySelector(".songtime").innerText = "00:00 / 00:00";
}

/* ---------------- DISPLAY ALBUMS ---------------- */
async function displayAlbums() {
    const albums = ["Bhakti", "AR Rehman", "cs", "Party", "Desi", "punjabi", "sad", "bhojpuri","ncs"];
    const cardContainer = document.querySelector(".cardContainer");

    cardContainer.innerHTML = "";

    for (let folder of albums) {
        try {
            const meta = await fetch(`./songs/${folder}/info.json`);
            const data = await meta.json();

            cardContainer.innerHTML += `
            <div data-folder="${folder}" class="card">
                <div class="play">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16">
                        <path d="M5 20V4L19 12L5 20Z" fill="#000"/>
                    </svg>
                </div>
                <img src="./songs/${folder}/cover.jpg" alt="">
                <h2>${data.title}</h2>
                <p>${data.description}</p>
            </div>`;
        } catch (err) {
            console.error("Album load error:", folder);
        }
    }

    Array.from(document.getElementsByClassName("card")).forEach(card => {
        card.addEventListener("click", async () => {
            await getSongs(`songs/${card.dataset.folder}`);

            currentSong.pause();
            currentSong.src = "";
            play.src = "img/play.svg";
            document.querySelector(".songinfo").innerText = "Select a song to play";
            document.querySelector(".songtime").innerText = "00:00 / 00:00";
        });
    });
}

/* ---------------- MAIN ---------------- */
async function main() {

    document.querySelector(".songList ul").innerHTML = `
        <li class="empty-library">Select an album to load songs</li>
    `;

    await displayAlbums();

    play.addEventListener("click", () => {
        if (!currentSong.src) {
            alert("Please select a song first");
            return;
        }

        if (currentSong.paused) {
            currentSong.play();
            play.src = "img/pause.svg";
        } else {
            currentSong.pause();
            play.src = "img/play.svg";
        }
    });

    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerText =
            `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;

        if (!isNaN(currentSong.duration)) {
            document.querySelector(".circle").style.left =
                (currentSong.currentTime / currentSong.duration) * 100 + "%";
        }
    });

    document.querySelector(".seekbar").addEventListener("click", e => {
        const percent =
            (e.offsetX / e.target.getBoundingClientRect().width) * 100;

        if (!isNaN(currentSong.duration)) {
            currentSong.currentTime =
                (currentSong.duration * percent) / 100;
            document.querySelector(".circle").style.left = percent + "%";
        }
    });

    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });

    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    /* ---------------- FIXED PREVIOUS/NEXT ---------------- */
    function getCurrentSongIndex() {
        return songs.findIndex(
            s => new URL(s.url, location.href).href === currentSong.src
        );
    }

    previous.addEventListener("click", () => {
        const index = getCurrentSongIndex();
        if (index > 0) playMusic(songs[index - 1].url);
    });

    next.addEventListener("click", () => {
        const index = getCurrentSongIndex();
        if (index < songs.length - 1) playMusic(songs[index + 1].url);
    });

    const volumeSlider = document.querySelector(".range input");
    const volumeIcon = document.querySelector(".volume img");

    volumeSlider.addEventListener("input", (e) => {
        const value = Number(e.target.value);
        currentSong.volume = value / 100;
        volumeIcon.src = value === 0 ? "img/mute.svg" : "img/volume.svg";
    });
}

main();

/* ---------------- AUTH MODAL ---------------- */
const signupBtn = document.querySelector(".signupbtn");
const loginBtn = document.querySelector(".loginbtn");
const signupModal = document.getElementById("signupModal");
const loginModal = document.getElementById("loginModal");

signupBtn.addEventListener("click", () => signupModal.style.display = "flex");
loginBtn.addEventListener("click", () => loginModal.style.display = "flex");

function closeAuth() {
    signupModal.style.display = "none";
    loginModal.style.display = "none";
}

/* ---------------- SEARCH ---------------- */
const homeBtn = document.getElementById("homeBtn");
const searchBtn = document.getElementById("searchBtn");
const searchBox = document.getElementById("searchBox");
const searchInput = document.getElementById("searchInput");

homeBtn.addEventListener("mouseenter", () => {
    searchBox.style.display = "none";
    window.location.href = "index.html";
});

searchBtn.addEventListener("mouseenter", () => {
    searchBox.style.display = "block";
    searchInput.focus();
});

searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase();
    const ul = document.querySelector(".songList ul");
    ul.innerHTML = "";

    const filteredSongs = songs.filter(song =>
        song.name.toLowerCase().includes(query)
    );

    if (filteredSongs.length === 0) {
        ul.innerHTML = `<li class="empty-library">No song found</li>`;
        return;
    }

    filteredSongs.forEach(song => {
        ul.innerHTML += `
        <li data-song="${song.url}">
            <img class="invert" width="34" src="img/music.svg">
            <div class="info">
                <div class="song-name">${song.name}</div>
                <div>Unknown Artist</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg">
            </div>
        </li>`;
    });

    Array.from(ul.children).forEach(li => {
        li.addEventListener("click", () => {
            playMusic(li.dataset.song);
        });
    });
});
