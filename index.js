let currentSong = new Audio();
let availableSongs = []; // server-fetched .mp3 files

// Format seconds to MM:SS
function formatTime(seconds) {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(Math.floor(seconds % 60)).padStart(2, '0');
  return `${minutes}:${secs}`;
}

// UI Card Data for Library Section
const librarySongs = [
  { image: "/maand.png", alt: "maand", name: "Maand Bayaan", artist: "Amaan AK", type: "song." },
  { image: "/pal pal.jpeg", alt: "Pal Pal", name: "Pal Pal", artist: "Afusic, Ali Soomro Music", type: "song." },
  { image: "/Heer.png", alt: "Heer", name: "Heer", artist: "Ali & Shjr, Haider Ali, Raza", type: "song." },
  { image: "/sanso ki mala.jpeg", alt: "sanso ki mala", name: "Sanso ki Mala Pe", artist: "Nusrat Fateh Ali Khan", type: "Quwali." },
  { image: "/regret.jpeg", alt: "regret", name: "Regret", artist: "Jevin Gill, Umair, Talha", type: "song." },
  { image: "/Smile.jpeg", alt: "Smile", name: "Smile", artist: "Umair, Talha Anjum", type: "song." },
  { image: "/kabi main kabi tum.jpeg", alt: "kabi main kabi tum", name: "Chal Diye Tum Kahan", artist: "AUR", type: "song." },
  { image: "/sajna da dil.jpeg", alt: "sajna da dil", name: "Sajna da Dil Torya", artist: "Zeshan Ali", type: "song." },
  { image: "/heartbreak kid.png", alt: "heartbreak kid", name: "Heartbreak Kid", artist: "Talha Anjum", type: "song." },
  { image: "/Fasale.jpeg", alt: "Fasale", name: "Fasale", artist: "Kaavish, Quratulain Baloch", type: "song." },
  { image: "/choo lo by the local train.jpeg", alt: "Choo LO", name: "Choo LO", artist: "The Local Train", type: "song." },
  { image: "/mushk.jpeg", alt: "mushk", name: "Mushk", artist: "Ali Zefar", type: "song." }
];

// Play a song
function playMusic(track, pause = false) {
  const icon = document.querySelector("#play-p i");
  currentSong.src = `/music/${track}`;

  if (!pause) {
    currentSong.play();
    icon.classList.replace("fa-play", "fa-pause");
  }

  document.querySelector(".songinfo").textContent = decodeURIComponent(track);
  document.querySelector(".current-time").textContent = "";

  currentSong.addEventListener("loadedmetadata", () => {
    document.querySelector(".songtime").innerHTML =
      `${formatTime(currentSong.currentTime)} / ${formatTime(currentSong.duration)}`;
  });
}

// Fetch songs from server
async function getSongs() {
  try {
    const response = await fetch("/music/");
    const text = await response.text();
    const div = document.createElement("div");
    div.innerHTML = text;
    const links = div.getElementsByTagName("a");
    const songsFound = [];

    for (let link of links) {
      if (link.href.endsWith(".mp3")) {
        songsFound.push(link.href.split("/music/")[1]);
      }
    }

    console.log("Songs found:", songsFound);
    return songsFound;
  } catch (err) {
    console.error("Error fetching songs:", err);
    return ["song1.mp3", "song2.mp3"]; // fallback for testing
  }
}

// Initialize Library and Song List
async function main() {
  availableSongs = await getSongs();
  if (!availableSongs.length) return alert("No songs found on the server.");
  playMusic(availableSongs[0], true);

  // --------------------- Library Section ---------------------
  const cardContainer = document.querySelector('.card-container');
  if (cardContainer) {
    librarySongs.forEach(song => {
      cardContainer.innerHTML += `
        <div class="card">
          <div class="play">
            <i class="fa-solid fa-play"></i>
          </div>
          <img src="${song.image}" alt="${song.alt}">
          <h2>${song.name}</h2>
          <p><span>${song.type}</span> ${song.artist}</p>
        </div>
      `;
    });

    document.querySelectorAll(".card").forEach(card => {
      card.addEventListener("click", () => {
        const trackName = card.querySelector("h2").textContent.trim().toLowerCase();

        // Find exact matching song
        const foundTrack = availableSongs.find(serverTrack => {
          const serverTrackName = decodeURIComponent(serverTrack).replace(/\.mp3$/i, "").toLowerCase();
          return serverTrackName === trackName;
        });

        if (foundTrack) {
          playMusic(foundTrack);
        } else {
          alert(`Track "${trackName}" not found in your /music/ folder.`);
        }
      });
    });
  }

  // --------------------- Song List Section ---------------------
  const songUL = document.querySelector(".songList ul");
  if (songUL) {
    songUL.innerHTML = "";
    availableSongs.forEach(song => {
      const songName = decodeURIComponent(song);
      songUL.innerHTML += `
        <li>
          <img class="image" src="/music.jpg" alt="Cover">
          <div class="info">
            <div>${songName}</div>
            <div class="art">#Spotify</div>
          </div>
          <div class="playNow">Play Now <i class="fa-solid fa-play"></i></div>
        </li>`;
    });

    document.querySelectorAll(".songList li").forEach(item => {
      item.addEventListener("click", () => {
        const track = item.querySelector(".info div").textContent.trim();
        playMusic(track);
      });
    });
  }

  // --------------------- Player Controls ---------------------
  document.getElementById("play-p").addEventListener("click", () => {
    const icon = document.querySelector("#play-p i");
    if (currentSong.paused) {
      currentSong.play();
      icon.classList.replace("fa-play", "fa-pause");
    } else {
      currentSong.pause();
      icon.classList.replace("fa-pause", "fa-play");
    }
  });

  document.getElementById("previous").addEventListener("click", () => {
    let index = availableSongs.indexOf(currentSong.src.split("/").pop());
    playMusic(index > 0 ? availableSongs[index - 1] : availableSongs[0]);
  });

  document.getElementById("next").addEventListener("click", () => {
    let index = availableSongs.indexOf(currentSong.src.split("/").pop());
    playMusic(index < availableSongs.length - 1 ? availableSongs[index + 1] : availableSongs[availableSongs.length - 1]);
  });

  currentSong.addEventListener("timeupdate", () => {
    const current = currentSong.currentTime;
    const duration = currentSong.duration;
    document.querySelector(".songtime").innerHTML = `${formatTime(current)} / ${formatTime(duration)}`;
    document.querySelector(".circle").style.left = (current / duration) * 100 + "%";
  });

  document.querySelector(".seekbar").addEventListener("click", e => {
    const barWidth = e.target.getBoundingClientRect().width;
    const offsetX = e.offsetX;
    const percent = offsetX / barWidth;
    currentSong.currentTime = currentSong.duration * percent;
    document.querySelector(".circle").style.left = percent * 100 + "%";
  });

  document.querySelector(".range input").addEventListener("input", (e) => {
    currentSong.volume = parseInt(e.target.value) / 100;
  });

  document.querySelector(".fa-bars")?.addEventListener("click", () => {
    document.querySelector(".left").style.left = "0%";
  });
  document.querySelector(".fa-xmark")?.addEventListener("click", () => {
    document.querySelector(".left").style.left = "-100%";
  });
}

main();
