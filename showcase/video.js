const video = document.querySelector("video");
const marks = [...document.querySelectorAll("[data-time]")];
for (const button of marks)
  button.onclick = () => {
    const t = Number(button.dataset.time);
    if (video.getBoundingClientRect().top < 0)
      video.scrollIntoView({ block: "center" });
    video.currentTime = t;
    video.play().catch(() => {
      document
        .querySelector("figcaption")
        .insertAdjacentHTML(
          "beforeend",
          "<br>请点播放器的播放键，或在页尾打开视频文件。",
        );
    });
  };
video.ontimeupdate = () =>
  marks.forEach((b, i) =>
    b.setAttribute(
      "aria-pressed",
      String(
        +b.dataset.time <= video.currentTime &&
          (!marks[i + 1] || video.currentTime < +marks[i + 1].dataset.time),
      ),
    ),
  );
