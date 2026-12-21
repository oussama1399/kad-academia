  const dialog = document.querySelector("dialog");
  const player = dialog.querySelector(".player");
  for (const trigger of document.querySelectorAll("[data-video]")) {
    trigger.addEventListener("click", (event) => {
      const catalogLink = trigger.matches("a");
      const card = trigger.closest("article");
      const link = catalogLink ? trigger : card.querySelector("a");
      if (location.protocol === "file:") {
        if (!catalogLink) window.location.assign(link.href);
        return;
      }
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const id = trigger.dataset.video;
      const title = catalogLink ? trigger.querySelector(".video-title").textContent : card.querySelector("h3").textContent;
      const frame = document.createElement("iframe");
      frame.title = title;
      frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      dialog.querySelector("h2").textContent = title;
      dialog.querySelector("a").href = link.href;
      player.replaceChildren(frame);
      dialog.showModal();
    });
  }
  dialog.addEventListener("close", () => player.replaceChildren());
