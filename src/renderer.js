const video = document.querySelector('#video');
const dropzone = document.querySelector('#dropzone');
const fileInput = document.querySelector('#file');
const start = document.querySelector('#start');
const end = document.querySelector('#end');
const startValue = document.querySelector('#startValue');
const endValue = document.querySelector('#endValue');
const timecode = document.querySelector('#timecode');
const selection = document.querySelector('#selection');
let sourcePath = null;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00.0';
  const minutes = Math.floor(seconds / 60);
  const remainder = (seconds % 60).toFixed(1).padStart(4, '0');
  return `${minutes}:${remainder}`;
}

function loadFile(file) {
  if (!file) return;
  video.src = URL.createObjectURL(file);
  video.hidden = false;
  dropzone.hidden = true;
}

document.querySelector('#choose').addEventListener('click', async () => {
  const path = await window.clipclip.openVideo();
  if (path) {
    sourcePath = path;
    video.src = `file://${path}`;
    video.hidden = false;
    dropzone.hidden = true;
  }
});

fileInput.addEventListener('change', () => loadFile(fileInput.files[0]));
dropzone.addEventListener('dragover', event => { event.preventDefault(); dropzone.classList.add('dragging'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragging'));
dropzone.addEventListener('drop', event => {
  event.preventDefault();
  dropzone.classList.remove('dragging');
  loadFile(event.dataTransfer.files[0]);
});

video.addEventListener('loadedmetadata', () => {
  start.max = end.max = video.duration;
  end.value = video.duration;
  endValue.textContent = formatTime(video.duration);
  updateSelection();
});

function updateSelection() {
  const duration = video.duration || 0;
  startValue.textContent = formatTime(Number(start.value));
  endValue.textContent = formatTime(Number(end.value));
  if (duration) {
    selection.style.left = `${Number(start.value) / duration * 100}%`;
    selection.style.right = `${100 - Number(end.value) / duration * 100}%`;
  }
}
start.addEventListener('input', () => { if (+start.value > +end.value) end.value = start.value; updateSelection(); });
end.addEventListener('input', () => { if (+end.value < +start.value) start.value = end.value; updateSelection(); });
video.addEventListener('timeupdate', () => {
  timecode.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
});

document.querySelector('#play').addEventListener('click', () => video.paused ? video.play() : video.pause());
document.querySelector('#export').addEventListener('click', async () => {
  if (!sourcePath) {
    alert('Choose a video using the Choose video button before exporting.');
    return;
  }
  const path = await window.clipclip.saveExport({
    source: sourcePath,
    start: Number(start.value),
    end: Number(end.value)
  });
  if (path) alert(`Exported clip:\n${path}`);
});
