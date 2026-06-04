let currentSong = new Audio();
let songs = []; // Global songs array

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  const paddedMins = String(mins).padStart(2, '0');
  const paddedSecs = String(secs).padStart(2, '0');

  return `${paddedMins}:${paddedSecs}`;
}

async function getSongs() {
  try {
    let response = await fetch("/music/");
    if (!response.ok) throw new Error("Failed to fetch songs");

    let textResponse = await response.text();
    let div = document.createElement("div");
    div.innerHTML = textResponse;
    let links = div.getElementsByTagName("a");

    let songs = [];
    for (let index = 0; index < links.length; index++) 
      {
      const element = links[index];
      if (element.href.endsWith(".mp3")) 
      {
        songs.push(element.href.split("/music/")[1]);
      }
    }
    return songs;
  } 
  catch (error) 
  {
    console.error("Error loading songs:", error);
    return [];
  }
}

const playMusic = async (track, pause = false) => {
  const icon = document.querySelector("#play-p i");
  currentSong.src = "/music/" + track;

  document.querySelector(".songinfo").innerHTML = decodeURI(track.split("/").pop());
  document.querySelector(".current-time").innerHTML = "00:00";

  if (!pause) {
    try {
      const playPromise = currentSong.play();

      if (playPromise !== undefined) {
        await playPromise.catch(error => {
          icon.classList.remove("fa-pause");
          icon.classList.add("fa-play");
          console.log("Playback requires user interaction on mobile");
        });
      }

      icon.classList.remove("fa-play");
      icon.classList.add("fa-pause");
    } catch (error) {
      console.error("Error playing song:", error);
    }
  }
};

function togglePlayPause() {
  let playBtn = document.getElementById("play-p");

  if (currentSong.paused) {
    currentSong.play().then(() => {
      playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    }).catch(error => {
      console.log("Playback requires user interaction:", error);
    });
  } else {
    currentSong.pause();
    playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
  }
}

function updateTime() {
  if (!isNaN(currentSong.duration)) {
    document.querySelector(".songtime").innerHTML = `${formatTime(currentSong.currentTime)}/${formatTime(currentSong.duration)}`;
    document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
  }
}

function handleSeek(e) {
  let clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
  let rect = e.target.getBoundingClientRect();
  let percent = ((clientX - rect.left) / rect.width) * 100;

  percent = Math.max(0, Math.min(100, percent));
  document.querySelector(".circle").style.left = percent + "%";
  currentSong.currentTime = (currentSong.duration * percent) / 100;
}

function openMenu() {
  document.querySelector(".left").classList.add("active");
}

function closeMenu() {
  document.querySelector(".left").classList.remove("active");
}

async function main() {
  songs = await getSongs();

  if (songs.length === 0) {
    console.warn("No songs found");
    return;
  }

  playMusic(songs[0], true);

  let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];

  for (const song of songs) {
    const songName = decodeURIComponent(song.split("/").pop());
    songUL.innerHTML += `
      <li>
        <img class="image" src="/music.jpg" alt="Song Cover">
        <div class="info">
          <div>${songName}</div>
          <div class="art">#Spotify</div>
        </div>
        <div class="playNow">
          play Now
          <i class="fa-solid fa-play"></i>
        </div>
      </li>`;
  }

  let songList = document.querySelector(".songList");
  let listItems = songList.getElementsByTagName("li");

  Array.from(listItems).forEach((item, index) => {
    item.addEventListener("click", () => {
      playMusic(songs[index]);
    });

    item.addEventListener("touchstart", (e) => {
      e.preventDefault();
      playMusic(songs[index]);
    }, { passive: false });
  });

  let playBtn = document.getElementById("play-p");

  playBtn.addEventListener("click", togglePlayPause);
  playBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    togglePlayPause();
  }, { passive: false });

  currentSong.addEventListener("timeupdate", updateTime);

  document.querySelector(".seekbar").addEventListener("click", handleSeek);
  document.querySelector(".seekbar").addEventListener("touchstart", (e) => {
    e.preventDefault();
    handleSeek(e);
  }, { passive: false });

  document.querySelector(".fa-bars").addEventListener("click", openMenu);
  document.querySelector(".fa-bars").addEventListener("touchstart", (e) => {
    e.preventDefault();
    openMenu();
  }, { passive: false });

  document.querySelector(".fa-xmark").addEventListener("click", closeMenu);
  document.querySelector(".fa-xmark").addEventListener("touchstart", (e) => {
    e.preventDefault();
    closeMenu();
  }, { passive: false });
}

main();
