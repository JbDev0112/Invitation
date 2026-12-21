(() => {
  "use strict";

  const eventDate = new Date("2027-01-12T15:00:00+08:00");

  const envelopeScreen = document.getElementById("envelopeScreen");
  const envelopeButton = document.getElementById("envelopeButton");
  const invitationPage = document.getElementById("invitationPage");
  const music = document.getElementById("backgroundMusic");
  const musicToggle = document.getElementById("musicToggle");
  const musicSelect = document.getElementById("musicSelect");
  const musicStatus = document.getElementById("musicStatus");
  const musicToast = document.getElementById("musicToast");

  // Add your own or properly licensed MP3 files in assets/music.
  const musicTracks = {
    english: {
      title: "Happy Birthday · English 🎂",
      src: "assets/music/happy-birthday-vocal.mp3",
      available: true
    },
    korean: {
      title: "생일 축하합니다 · Korean 🇰🇷",
      src: "assets/music/korean-happy-birthday.mp3",
      available: false
    },
    filipino: {
      title: "Maligayang Kaarawan · Filipino 🇵🇭",
      src: "assets/music/filipino-happy-birthday.mp3",
      available: false
    }
  };

  let musicStarted = false;
  let toastTimer;

  function showToast(message) {
    if (!musicToast) return;
    musicToast.textContent = message;
    musicToast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => musicToast.classList.remove("show"), 3200);
  }

  async function playSelectedMusic() {
    if (!music || !musicSelect || !musicToggle || !musicStatus) return;

    const track = musicTracks[musicSelect.value];
    if (!track) return;

    if (!track.available) {
      musicStatus.textContent = "Add this vocal song file to assets/music";
      showToast("This language track needs its MP3 file in assets/music.");
      return;
    }

    music.src = track.src;
    music.load();

    try {
      await music.play();
      musicStarted = true;
      musicToggle.textContent = "Ⅱ";
      musicToggle.setAttribute("aria-label", "Pause music");
      musicToggle.setAttribute("aria-pressed", "true");
      musicStatus.textContent = `Playing: ${track.title}`;
    } catch (error) {
      musicStarted = false;
      musicToggle.textContent = "▶";
      musicToggle.setAttribute("aria-label", "Play music");
      musicToggle.setAttribute("aria-pressed", "false");
      musicStatus.textContent = "Check the Happy Birthday MP3 in assets/music";
      showToast("The birthday song file could not be played. Check its file name and location.");
      console.warn("Music could not start. Check the MP3 file path.", error);
    }
  }

  // Opening the envelope also provides the user gesture needed to attempt music playback.
  if (envelopeButton && envelopeScreen && invitationPage) {
    envelopeButton.addEventListener("click", async () => {
      if (envelopeButton.disabled) return;

      envelopeButton.disabled = true;
      envelopeButton.classList.add("opened");

      // Start playback directly from the tap gesture; reveal continues independently.
      playSelectedMusic();

      window.setTimeout(() => {
        envelopeScreen.classList.add("is-opening");
        invitationPage.classList.add("is-visible");
        invitationPage.setAttribute("aria-hidden", "false");
        document.body.classList.remove("is-locked");

        window.setTimeout(() => {
          envelopeScreen.hidden = true;
        }, 900);
      }, 850);
    });
  }

  if (musicToggle && music) {
    musicToggle.addEventListener("click", async () => {
      if (music.paused) {
        await playSelectedMusic();
      } else {
        music.pause();
        musicStarted = false;
        musicToggle.textContent = "▶";
        musicToggle.setAttribute("aria-label", "Play music");
        musicToggle.setAttribute("aria-pressed", "false");
        if (musicStatus) musicStatus.textContent = "Music paused";
      }
    });
  }

  if (musicSelect) {
    musicSelect.addEventListener("change", async () => {
      if (musicStarted || (music && !music.paused)) {
        await playSelectedMusic();
      } else if (musicStatus) {
        const track = musicTracks[musicSelect.value];
        musicStatus.textContent = track.available
          ? `Selected: ${track.title}`
          : "This vocal version needs its MP3 file in assets/music";
      }
    });
  }

  // Countdown
  const countdown = document.getElementById("countdown");
  const countdownNote = document.getElementById("countdownNote");

  function updateCountdown() {
    if (!countdown || !countdownNote) return;

    const remaining = eventDate.getTime() - Date.now();

    if (remaining <= 0) {
      countdown.innerHTML = `
        <div class="count-box count-complete">
          <strong>🎉</strong><span>It's party time!</span>
        </div>`;
      countdownNote.textContent = "Today we celebrate Kier Isaac!";
      return;
    }

    const totalSeconds = Math.floor(remaining / 1000);
    const values = [
      ["Days", Math.floor(totalSeconds / 86400)],
      ["Hours", Math.floor((totalSeconds % 86400) / 3600)],
      ["Minutes", Math.floor((totalSeconds % 3600) / 60)],
      ["Seconds", totalSeconds % 60]
    ];

    countdown.innerHTML = values.map(([label, value]) => `
      <div class="count-box">
        <strong>${String(value).padStart(2, "0")}</strong>
        <span>${label}</span>
      </div>`).join("");
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Smooth in-page navigation
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
})();
