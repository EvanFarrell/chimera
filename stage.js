import { drawScenery } from "./scenery.js";
import { createCast } from "./cast.js";

const songs = { rocky: "The Rocky Road to Dublin", "dublin-dawn": "Dublin Dawn" };
const scenes = { wire: "X-Ray Session", pub: "The Singing Stag", hills: "Emerald Cliffs" };
const $ = (id) => document.getElementById(id);
const audio = document.querySelector("audio");
const params = new URLSearchParams(location.search);
for (const [id, choices] of Object.entries({ song: songs, scene: scenes })) {
  for (const [key, name] of Object.entries(choices)) $(id).add(new Option(name, key));
  if (Object.hasOwn(choices, params.get(id))) $(id).value = params.get(id);
}
function syncURL() {
  const url = new URL(location.href);
  for (const id of ["song", "scene"]) url.searchParams.set(id, $(id).value);
  history.replaceState(null, "", url);
}
const stamp = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
let score,
  cast,
  revision = 0;
function error(e) {
  $("notice").textContent = e.message || "Unable to load the performance. Reload to retry.";
  console.error(e);
}
async function load(autoplay = false) {
  const current = ++revision;
  audio.pause();
  $("cues").replaceChildren();
  score = null;
  $("play").disabled = $("seek").disabled = true;
  $("seek").value = 0;
  $("total").textContent = "–:––";
  $("notice").textContent = "";
  const base = "/stage/" + $("song").value;
  audio.src = base + ".m4a";
  const playback = autoplay ? start() : null;
  const response = await fetch(base + ".json");
  if (!response.ok) throw new Error("Could not load this score.");
  const data = await response.json();
  if (current !== revision) return;
  score = data;
  $("play").disabled = $("seek").disabled = false;
  score.lines.forEach((line, i) => {
    if (!/^(Chorus|Refrain)/.test(line.section) || line.section === score.lines[i - 1]?.section) return;
    const marker = document.createElement("button");
    marker.title = line.section;
    marker.setAttribute("aria-label", "Jump to " + line.section);
    marker.style.left = (100 * line.start) / score.duration + "%";
    marker.onclick = () => {
      audio.currentTime = line.start + 0.005;
    };
    $("cues").append(marker);
  });
  $("seek").max = score.duration;
  $("total").textContent = stamp(score.duration);
  document.title = score.title + " · Chimera";
  await playback;
}
async function start() {
  try {
    await audio.play();
  } catch (e) {
    if (e.name !== "AbortError" && e.name !== "NotAllowedError") error(e);
  }
}
function toggle() {
  if (audio.paused) start();
  else audio.pause();
}
function playIcon() {
  $("play").setAttribute("aria-label", audio.paused ? "Play" : "Pause");
  $("play")
    .querySelector("path")
    .setAttribute("d", audio.paused ? "M6 3 21 12 6 21Z" : "M5 4h5v16H5zm9 0h5v16h-5z");
}
audio.onpause = audio.onplay = playIcon;
audio.onerror = () => error(new Error("Audio unavailable. Try another song or reload."));
$("play").onclick = toggle;
$("seek").oninput = () => {
  audio.currentTime = Number($("seek").value);
};
$("song").onchange = () => {
  syncURL();
  load(!audio.paused).catch(error);
};
$("scene").onchange = syncURL;
for (const [id, step] of [
  ["prev", -1],
  ["next", 1],
]) {
  $(id).onclick = () => {
    const select = $("song");
    select.selectedIndex = (select.selectedIndex + step + select.length) % select.length;
    select.onchange();
  };
}
function switchState(id, fn) {
  $(id).onclick = () => {
    const active = $(id).getAttribute("aria-pressed") !== "true";
    $(id).setAttribute("aria-pressed", String(active));
    fn(active);
  };
}
switchState("cc", (active) => ($("caption").hidden = !active));
switchState("repeat", (active) => (audio.loop = active));
$("expand").onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen();
  else document.body.classList.toggle("wide");
};
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") document.body.classList.remove("wide");
  if (event.code === "Space" && event.target === document.body && score) {
    event.preventDefault();
    toggle();
  }
});
for (const button of document.querySelectorAll("button")) button.onpointerenter = () => (button.title = button.ariaLabel);
let last = -Infinity,
  previous;
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 1000 / 32) return;
  last = now;
  const time = Math.min(audio.currentTime, score?.duration ?? 0);
  const playing = !audio.paused && audio.readyState >= 2;
  const signature = [
    time,
    playing,
    $("scene").value,
    innerWidth,
    innerHeight,
    devicePixelRatio,
    !!cast,
    !!score,
    $("cast").dataset.faces,
    document.fullscreenElement !== null,
    document.body.className,
  ].join("/");
  if (!playing && signature === previous) return;
  previous = signature;
  const line = score?.lines.find((l) => l.start <= time && l.end > time);
  const text = (time > 0 || playing) && !audio.ended ? line?.text || "" : "";
  if ($("caption").textContent !== text) $("caption").textContent = text;
  $("elapsed").textContent = stamp(time);
  $("seek").value = time;
  $("seek").style.setProperty("--progress", (100 * time) / (score?.duration || 1) + "%");
  const state = {
    time,
    beat: (time * (score?.bpm || 100)) / 60,
    playing,
    scene: $("scene").value,
    levels: score && playing ? score.levels.map((a) => a[Math.floor(time * 30)] || 0) : [0, 0, 0],
  };
  $("stage").classList.toggle("wire", state.scene === "wire");
  drawScenery($("backdrop"), state);
  cast?.(state);
}
load().catch(error);
createCast($("cast"))
  .then((fn) => (cast = fn))
  .catch(error);
requestAnimationFrame(frame);
