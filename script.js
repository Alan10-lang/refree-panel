
const question = document.getElementById("question");
const videoInput = document.getElementById("videoInput");
const uploadBtn = document.getElementById("uploadBtn");
const filePreview = document.getElementById("filePreview");
const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");
const removeVideo = document.getElementById("removeVideo");

const reviewForm = document.getElementById("reviewForm");
const workspace = document.getElementById("workspace");
const resultView = document.getElementById("resultView");
const toast = document.getElementById("toast");

let selectedVideo = null;
let videoUrl = null;
let recentReviews = [];

// Toast notification
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// Format video file size
function formatBytes(bytes) {
  if (!bytes) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];

  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    3
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(index ? 1 : 0)} ${units[index]}`;
}

// Clear selected video
function clearVideo() {
  if (videoUrl) {
    URL.revokeObjectURL(videoUrl);
  }

  videoUrl = null;
  selectedVideo = null;

  videoInput.value = "";
  filePreview.hidden = true;
}

// Select video
function chooseVideo(file) {
  if (!file) return;

  if (!file.type.startsWith("video/")) {
    showToast("Please choose a valid video file.");
    return;
  }

  if (file.size > 500 * 1024 * 1024) {
    showToast("Video must be smaller than 500 MB.");
    return;
  }

  clearVideo();

  selectedVideo = file;
  videoUrl = URL.createObjectURL(file);

  fileName.textContent = file.name;
  fileSize.textContent = formatBytes(file.size);

  filePreview.hidden = false;
}

// Open file selector
uploadBtn.addEventListener("click", () => {
  videoInput.click();
});

// Handle selected file
videoInput.addEventListener("change", event => {
  chooseVideo(event.target.files[0]);
});

// Remove selected file
removeVideo.addEventListener("click", clearVideo);

// Quick prompt buttons
document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    question.value = button.dataset.prompt;
    question.focus();
  });
});

// Reset workspace
function resetWorkspace() {
  resultView.hidden = true;
  workspace.hidden = false;

  question.value = "";

  clearVideo();
}

// Navigation
document.getElementById("newReviewBtn")
  .addEventListener("click", resetWorkspace);

document.getElementById("chatNav")
  .addEventListener("click", resetWorkspace);

document.getElementById("backBtn")
  .addEventListener("click", resetWorkspace);

// Submit review
reviewForm.addEventListener("submit", event => {
  event.preventDefault();

  const prompt = question.value.trim();

  if (!prompt && !selectedVideo) {
    showToast("Add a question or choose a video to start.");
    question.focus();
    return;
  }

  const review = {
    prompt: prompt || "Video incident review",
    videoName: selectedVideo ? selectedVideo.name : "",
    createdAt: new Date().toLocaleString()
  };

  recentReviews.unshift(review);

  renderRecentReviews();

  document.getElementById("resultQuestion").textContent =
    prompt || "No text description was provided.";

  const videoWrap = document.getElementById("resultVideoWrap");
  const resultVideo = document.getElementById("resultVideo");

  if (videoUrl) {
    resultVideo.src = videoUrl;
    videoWrap.hidden = false;
  } else {
    resultVideo.removeAttribute("src");
    videoWrap.hidden = true;
  }

  workspace.hidden = true;
  resultView.hidden = false;

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

// Render recent reviews
function renderRecentReviews() {
  const list = document.getElementById("recentList");

  list.innerHTML = "";

  recentReviews.slice(0, 6).forEach(item => {
    const button = document.createElement("button");

    button.className = "recent-item";
    button.textContent = item.prompt;
    button.title = item.createdAt;

    button.addEventListener("click", () => {
      document.getElementById("resultQuestion").textContent =
        item.prompt;

      document.getElementById("resultVideoWrap").hidden = true;

      workspace.hidden = true;
      resultView.hidden = false;
    });

    list.appendChild(button);
  });

  if (!recentReviews.length) {
    const empty = document.createElement("p");

    empty.className = "empty-recent";
    empty.textContent = "Your recent reviews will show up here.";

    list.appendChild(empty);
  }
}

// Drag and drop video support
const card = document.querySelector(".review-card");

["dragenter", "dragover"].forEach(type => {
  card.addEventListener(type, event => {
    event.preventDefault();
    card.classList.add("dragging");
  });
});

["dragleave", "drop"].forEach(type => {
  card.addEventListener(type, event => {
    event.preventDefault();
    card.classList.remove("dragging");
  });
});

card.addEventListener("drop", event => {
  chooseVideo(event.dataTransfer.files[0]);
});

// Clean up temporary video URL
window.addEventListener("beforeunload", () => {
  if (videoUrl) {
    URL.revokeObjectURL(videoUrl);
  }
});
