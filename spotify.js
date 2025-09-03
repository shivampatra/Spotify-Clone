 // Global variables
 let currentAudio = null;
 let isPlaying = false;
 let currentButton = null;
 let currentTimeInterval = null;
 let progressIndicator = document.getElementById("progress-indicator");
 let currentTheme = "dark";
 
 // DOM elements
 const searchLink = document.getElementById("search-link");
 const searchBar = document.getElementById("search-bar");
 const homeContent = document.getElementById("home-content");
 const searchContent = document.getElementById("search-content");
 const profileContent = document.getElementById("profile-content");
 const profileBtn = document.getElementById("profile-btn");
 const createPlaylistBtn = document.getElementById("create-playlist");
 const createPlaylistButton = document.getElementById("create-playlist-btn");
 const playlistModal = document.getElementById("playlist-modal");
 const cancelPlaylistBtn = document.getElementById("cancel-playlist");
 const savePlaylistBtn = document.getElementById("save-playlist");
 const navBack = document.getElementById("nav-back");
 const navForward = document.getElementById("nav-forward");
 const queueBtn = document.getElementById("queue-btn");
 const queueSidebar = document.getElementById("queue-sidebar");
 const closeQueueBtn = document.getElementById("close-queue");
 const volumeControl = document.getElementById("volume-control");
 const volumeIcon = document.getElementById("volume-icon");
 const playPauseBtn = document.getElementById("play-pause-btn");
 const prevBtn = document.getElementById("prev-btn");
 const nextBtn = document.getElementById("next-btn");
 const fullscreenBtn = document.getElementById("fullscreen-btn");
 const currentSongImg = document.getElementById("current-song-img");
 const currentSongTitle = document.getElementById("current-song-title");
 const currentSongArtist = document.getElementById("current-song-artist");
 const currentTime = document.getElementById("current-time");
 const totalTime = document.getElementById("total-time");
 const songProgress = document.getElementById("song-progress");
 const audioVisualizer = document.getElementById("audio-visualizer");
 
 // Navigation history
 let navHistory = ["home"];
 let currentNavIndex = 0;
 
 // Songs data
 const songs = [
     { id: "myAudio", title: "Shape of You", artist: "Ed Sheeran", img: "assets/card1img.jpeg", duration: "3:53" },
     { id: "myAudio1", title: "Blinding Lights", artist: "The Weeknd", img: "assets/card2img.jpeg", duration: "3:20" },
     { id: "myAudio2", title: "Levitating", artist: "Dua Lipa", img: "assets/card3img.jpeg", duration: "3:23" },
     { id: "myAudio3", title: "Stay", artist: "The Kid LAROI, Justin Bieber", img: "assets/card4img.jpeg", duration: "2:21" },
     { id: "myAudio4", title: "Tere Hawaale", artist: "Arijit Singh", img: "assets/card3img.jpeg", duration: "5:03" },
     { id: "myAudio5", title: "Shiv Tandav", artist: "Shankar Mahadevan", img: "assets/card2img.jpeg", duration: "4:14" },
     { id: "myAudio6", title: "Mera Bhola", artist: "Vipin Vishwakarma", img: "assets/card3img.jpeg", duration: "3:42" },
     { id: "myAudio7", title: "Devon Ke Dev", artist: "Divya Kumar", img: "assets/card4img.jpeg", duration: "4:56" },
     { id: "myAudio8", title: "Jai Shiv Shankar", artist: "Moni Hooda", img: "assets/card3img.jpeg", duration: "3:38" },
     { id: "myAudio9", title: "Relaxing Lofi", artist: "PR Lofi", img: "assets/card5img.jpeg", duration: "5:12" }
 ];
 
 // Audio Context for Visualizer
 let audioContext = null;
 let analyser = null;
 let source = null;
 
 // Initialize page
 function init() {
     updateNavButtons();
     setupEventListeners();
     
     // Set default song info
     currentSongTitle.textContent = "Select a song";
     currentSongArtist.textContent = "to start playing";
 }
 
 // Setup event listeners
 function setupEventListeners() {
     // Navigation listeners
     searchLink.addEventListener("click", function(e) {
         e.preventDefault();
         navigateTo("search");
     });
     
     profileBtn.addEventListener("click", function() {
         navigateTo("profile");
     });
     
     // Playlist modal listeners
     createPlaylistBtn.addEventListener("click", openPlaylistModal);
     createPlaylistButton.addEventListener("click", openPlaylistModal);
     cancelPlaylistBtn.addEventListener("click", closePlaylistModal);
     savePlaylistBtn.addEventListener("click", savePlaylist);
     document.querySelector(".close-modal").addEventListener("click", closePlaylistModal);
     
     // Nav history buttons
     navBack.addEventListener("click", navigateBack);
     navForward.addEventListener("click", navigateForward);
     
     // Queue sidebar listeners
     queueBtn.addEventListener("click", toggleQueueSidebar);
     closeQueueBtn.addEventListener("click", toggleQueueSidebar);
     
     // Volume control
     volumeControl.addEventListener("input", updateVolume);
     volumeIcon.addEventListener("click", toggleMute);
     
     // Player controls
     playPauseBtn.addEventListener("click", togglePlayPause);
     prevBtn.addEventListener("click", playPrevious);
     nextBtn.addEventListener("click", playNext);
     fullscreenBtn.addEventListener("click", toggleFullscreen);
     
     // Progress bar
     songProgress.addEventListener("input", seekAudio);
     
     // Window event listeners
     window.addEventListener("click", function(e) {
         if (e.target === playlistModal) {
             closePlaylistModal();
         }
     });
 }
 
 // Toggle audio function
 function toggleAudio(button, audioId) {
     const audio = document.getElementById(audioId);
     const icon = button.querySelector("i");
     
     // Find song info
     const song = songs.find(song => song.id === audioId);
     
     // If we're already playing this song, toggle play/pause
     if (currentAudio === audio) {
         if (isPlaying) {
             pauseAudio();
         } else {
             playAudio();
         }
         return;
     }
     
     // Reset previous button if any
     if (currentButton) {
         currentButton.querySelector("i").className = "fa-solid fa-play play_icon";
     }
     
     // Stop current audio if playing
     if (currentAudio && isPlaying) {
         currentAudio.pause();
         clearInterval(currentTimeInterval);
     }
     
     // Set new current audio and button
     currentAudio = audio;
     currentButton = button;
     
     // Update player info
     currentSongImg.src = song.img;
     currentSongTitle.textContent = song.title;
     currentSongArtist.textContent = song.artist;
     totalTime.textContent = song.duration;
     
     // Play new audio
     playAudio();
     
     // Setup audio context and visualizer
     setupAudioVisualizer();
 }
 
 // Play audio
 function playAudio() {
     if (currentAudio) {
         currentAudio.play();
         isPlaying = true;
         
         // Update button icon
         if (currentButton) {
             currentButton.querySelector("i").className = "fa-solid fa-pause pause_icon";
         }
         
         // Update play/pause button
         playPauseBtn.src = "assets/player_icon3.png";
         
         // Track current time
         currentTimeInterval = setInterval(updateCurrentTime, 1000);
     }
 }
 
 // Pause audio
 function pauseAudio() {
     if (currentAudio) {
         currentAudio.pause();
         isPlaying = false;
         
         // Update button icon
         if (currentButton) {
             currentButton.querySelector("i").className = "fa-solid fa-play play_icon";
         }
         
         // Update play/pause button
         playPauseBtn.src = "assets/player_icon3.png";
         
         // Clear interval
         clearInterval(currentTimeInterval);
     }
 }
 
 // Toggle play/pause
 function togglePlayPause() {
     if (currentAudio) {
         if (isPlaying) {
             pauseAudio();
         } else {
             playAudio();
         }
     }
 }
 
 // Update current time
 function updateCurrentTime() {
     if (currentAudio) {
         const minutes = Math.floor(currentAudio.currentTime / 60);
         const seconds = Math.floor(currentAudio.currentTime % 60);
         
         currentTime.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
         
         // Update progress bar
         const progress = (currentAudio.currentTime / currentAudio.duration) * 100;
         songProgress.value = progress;
         
         // Update progress indicator
         if (progressIndicator) {
             progressIndicator.style.width = `${progress}%`;
         }
         
         // Move to next song if this one ends
         if (currentAudio.ended) {
             playNext();
         }
     }
 }
 
 // Seek audio
 function seekAudio() {
     if (currentAudio) {
         const seekTime = (songProgress.value / 100) * currentAudio.duration;
         currentAudio.currentTime = seekTime;
     }
 }
 
 // Play previous song
 function playPrevious() {
     if (currentAudio) {
         const currentIndex = songs.findIndex(song => song.id === currentAudio.id);
         const prevIndex = (currentIndex - 1 + songs.length) % songs.length;
         const prevSong = songs[prevIndex];
         
         // Find the button for this song (simplified approach)
         const buttons = document.querySelectorAll(".play");
         for (let button of buttons) {
             if (button.getAttribute("onclick").includes(prevSong.id)) {
                 toggleAudio(button, prevSong.id);
                 break;
             }
         }
     }
 }
 
 // Play next song
 function playNext() {
     if (currentAudio) {
         const currentIndex = songs.findIndex(song => song.id === currentAudio.id);
         const nextIndex = (currentIndex + 1) % songs.length;
         const nextSong = songs[nextIndex];
         
         // Find the button for this song (simplified approach)
         const buttons = document.querySelectorAll(".play");
         for (let button of buttons) {
             if (button.getAttribute("onclick").includes(nextSong.id)) {
                 toggleAudio(button, nextSong.id);
                 break;
             }
         }
     }
 }
 
 // Update volume
 function updateVolume() {
     if (currentAudio) {
         currentAudio.volume = volumeControl.value / 100;
         
         // Update volume icon
         updateVolumeIcon();
     }
 }
 
 // Update volume icon based on volume level
 function updateVolumeIcon() {
     const volume = volumeControl.value;
     
     if (volume === "0") {
         volumeIcon.className = "fa-solid fa-volume-xmark";
     } else if (volume < 50) {
         volumeIcon.className = "fa-solid fa-volume-low";
     } else {
         volumeIcon.className = "fa-solid fa-volume-high";
     }
 }
 
 // Toggle mute
 function toggleMute() {
     if (currentAudio) {
         if (currentAudio.volume > 0) {
             // Store current volume
             currentAudio.dataset.prevVolume = volumeControl.value;
             
             // Set to mute
             currentAudio.volume = 0;
             volumeControl.value = 0;
             volumeIcon.className = "fa-solid fa-volume-xmark";
         } else {
             // Restore previous volume
             const prevVolume = currentAudio.dataset.prevVolume || 70;
             volumeControl.value = prevVolume;
             currentAudio.volume = prevVolume / 100;
             
             // Update icon
             updateVolumeIcon();
         }
     }
 }
 
 // Setup audio visualizer
 function setupAudioVisualizer() {
     if (!audioContext) {
         audioContext = new (window.AudioContext || window.webkitAudioContext)();
         analyser = audioContext.createAnalyser();
         analyser.fftSize = 256;
     }
     
     // Connect audio element to audio context
     if (currentAudio && !source) {
         source = audioContext.createMediaElementSource(currentAudio);
         source.connect(analyser);
         analyser.connect(audioContext.destination);
         
         // Draw visualizer
         drawVisualizer();
     }
 }
 
 // Draw visualizer
 function drawVisualizer() {
     audioVisualizer.classList.remove("hidden");
     const ctx = audioVisualizer.getContext("2d");
     const bufferLength = analyser.frequencyBinCount;
     const dataArray = new Uint8Array(bufferLength);
     
     function draw() {
         requestAnimationFrame(draw);
         
         analyser.getByteFrequencyData(dataArray);
         
         ctx.clearRect(0, 0, audioVisualizer.width, audioVisualizer.height);
         
         const barWidth = (audioVisualizer.width / bufferLength) * 2.5;
         let barHeight;
         let x = 0;
         
         for (let i = 0; i < bufferLength; i++) {
             barHeight = dataArray[i] / 2;
             
             // Use Spotify green
             ctx.fillStyle = '#1db954';
             ctx.fillRect(x, audioVisualizer.height - barHeight, barWidth, barHeight);
             
             x += barWidth + 1;
         }
     }
     
     draw();
 }
 
 // Navigation functions
 function navigateTo(page) {
     // Hide all content sections
     homeContent.classList.add("hidden");
     searchContent.classList.add("hidden");
     profileContent.classList.add("hidden");
     
     // Show appropriate content
     switch(page) {
         case "home":
             homeContent.classList.remove("hidden");
             searchBar.classList.add("hidden");
             break;
         case "search":
             searchContent.classList.remove("hidden");
             searchBar.classList.remove("hidden");
             break;
         case "profile":
             profileContent.classList.remove("hidden");
             searchBar.classList.add("hidden");
             break;
     }
     
     // Update navigation history
     if (page !== navHistory[currentNavIndex]) {
         // If we're not at the end of the history, truncate it
         navHistory = navHistory.slice(0, currentNavIndex + 1);
         navHistory.push(page);
         currentNavIndex = navHistory.length - 1;
     }
     
     // Update nav buttons
     updateNavButtons();
 }
 
 function navigateBack() {
     if (currentNavIndex > 0) {
         currentNavIndex--;
         navigateTo(navHistory[currentNavIndex]);
     }
 }
 
 function navigateForward() {
     if (currentNavIndex < navHistory.length - 1) {
         currentNavIndex++;
         navigateTo(navHistory[currentNavIndex]);
     }
 }
 
 function updateNavButtons() {
     // Back button
     if (currentNavIndex > 0) {
         navBack.style.opacity = "1";
         navBack.style.cursor = "pointer";
     } else {
         navBack.style.opacity = "0.5";
         navBack.style.cursor = "default";
     }
     
     // Forward button
     if (currentNavIndex < navHistory.length - 1) {
         navForward.classList.remove("hide");
         navForward.style.opacity = "1";
         navForward.style.cursor = "pointer";
     } else {
         navForward.style.opacity = "0.5";
         navForward.style.cursor = "default";
     }
 }
 
 // Playlist modal functions
 function openPlaylistModal() {
     playlistModal.classList.remove("hidden");
 }
 
 function closePlaylistModal() {
     playlistModal.classList.add("hidden");
 }
 
 function savePlaylist() {
     const name = document.getElementById("playlist-name").value;
     const description = document.getElementById("playlist-description").value;
     
     if (name.trim() === "") {
         alert("Please enter a playlist name");
         return;
     }
     
     // Create playlist element
     const playlistElement = document.createElement("div");
     playlistElement.className = "playlist-item";
     playlistElement.innerHTML = `
         <img src="/api/placeholder/50/50" alt="Playlist">
         <div class="playlist-details">
             <p class="playlist-name">${name}</p>
             <p class="playlist-type">Playlist • ${description || "No description"}</p>
         </div>
     `;
     
     // Add to user playlists
     document.getElementById("user-playlists").appendChild(playlistElement);
     
     // Close modal and clear form
     closePlaylistModal();
     document.getElementById("playlist-name").value = "";
     document.getElementById("playlist-description").value = "";
 }
 
 // Queue sidebar functions
 function toggleQueueSidebar() {
     queueSidebar.classList.toggle("hidden");
 }
 
 // Fullscreen function
 function toggleFullscreen() {
     if (!document.fullscreenElement) {
         document.documentElement.requestFullscreen();
     } else {
         if (document.exitFullscreen) {
             document.exitFullscreen();
         }
     }
 }
 
 // Theme toggle
 function toggleTheme() {
     const body = document.body;
     
     if (currentTheme === "dark") {
         body.classList.add("light-theme");
         currentTheme = "light";
     } else {
         body.classList.remove("light-theme");
         currentTheme = "dark";
     }
 }
 
 // Initialize when document is loaded
 document.addEventListener("DOMContentLoaded", init);