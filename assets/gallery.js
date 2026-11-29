const menuToggle = document.getElementById("menuToggle");
    const mobileMenu = document.getElementById("mobileMenu");
    const navLinks = mobileMenu.querySelectorAll("a");
    const themeSwitch = document.getElementById("themeSwitch");
    const body = document.body;

    const savedTheme = localStorage.getItem("miraya-theme") || "a";
    body.dataset.theme = savedTheme;
    themeSwitch.textContent = savedTheme === "b" ? "Theme A" : "Theme B";
    themeSwitch.setAttribute("aria-pressed", String(savedTheme === "b"));

    function closeMenu() {
      menuToggle.setAttribute("aria-expanded", "false");
      mobileMenu.classList.remove("open");
    }

    function applyTheme(nextTheme) {
      body.dataset.theme = nextTheme;
      themeSwitch.textContent = nextTheme === "b" ? "Theme A" : "Theme B";
      themeSwitch.setAttribute("aria-pressed", String(nextTheme === "b"));
      localStorage.setItem("miraya-theme", nextTheme);
    }

    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileMenu.classList.toggle("open");
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (!mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) {
        closeMenu();
      }
    });

    themeSwitch.addEventListener("click", () => {
      const nextTheme = body.dataset.theme === "a" ? "b" : "a";
      applyTheme(nextTheme);
    });

    const galleryButtons = Array.from(document.querySelectorAll(".gallery-open"));
    const galleryViewer = document.getElementById("galleryViewer");
    const galleryImage = document.getElementById("galleryImage");
    const galleryCaption = document.getElementById("galleryCaption");
    const galleryStage = document.getElementById("galleryStage");
    const galleryClose = document.getElementById("galleryClose");
    const galleryThumbnails = document.getElementById("galleryThumbnails");
    let galleryIndex = 0;
    let galleryOpener = null;
    let touchStartX = null;
    let touchStartY = null;

    const thumbnailButtons = galleryButtons.map((button, index) => {
      const image = button.querySelector("img");
      const thumbnail = document.createElement("button");
      const thumbnailImage = document.createElement("img");
      thumbnail.type = "button";
      thumbnail.className = "gallery-thumbnail";
      thumbnail.setAttribute("aria-label", `Show ${image.alt}`);
      thumbnail.setAttribute("aria-pressed", "false");
      thumbnailImage.src = image.src;
      thumbnailImage.alt = "";
      thumbnail.appendChild(thumbnailImage);
      thumbnail.addEventListener("click", () => showGalleryImage(index));
      galleryThumbnails.appendChild(thumbnail);
      return thumbnail;
    });

    function showGalleryImage(index, direction = 0) {
      galleryIndex = (index + galleryButtons.length) % galleryButtons.length;
      const image = galleryButtons[galleryIndex].querySelector("img");
      galleryImage.src = image.src;
      galleryImage.alt = image.alt;
      galleryCaption.textContent = `${image.alt} (${galleryIndex + 1} of ${galleryButtons.length})`;
      thumbnailButtons.forEach((thumbnail, thumbnailIndex) => {
        thumbnail.setAttribute("aria-pressed", String(thumbnailIndex === galleryIndex));
      });
      const thumbnailBounds = thumbnailButtons[galleryIndex].getBoundingClientRect();
      const stripBounds = galleryThumbnails.getBoundingClientRect();
      if (thumbnailBounds.left < stripBounds.left) {
        galleryThumbnails.scrollLeft += thumbnailBounds.left - stripBounds.left;
      } else if (thumbnailBounds.right > stripBounds.right) {
        galleryThumbnails.scrollLeft += thumbnailBounds.right - stripBounds.right;
      }

      if (direction && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        galleryImage.getAnimations().forEach((animation) => animation.cancel());
        galleryImage.animate(
          [{ opacity: 0, transform: `translateX(${direction * 30}px)` }, { opacity: 1, transform: "translateX(0)" }],
          { duration: 220, easing: "ease-out" }
        );
      }
    }

    galleryButtons.forEach((button, index) => {
      button.addEventListener("click", () => {
        galleryOpener = button;
        galleryViewer.showModal();
        showGalleryImage(index);
        galleryClose.focus();
      });
    });

    galleryClose.addEventListener("click", () => galleryViewer.close());
    galleryViewer.addEventListener("close", () => {
      if (galleryOpener) galleryOpener.focus();
    });
    document.getElementById("galleryPrevious").addEventListener("click", () => showGalleryImage(galleryIndex - 1, -1));
    document.getElementById("galleryNext").addEventListener("click", () => showGalleryImage(galleryIndex + 1, 1));

    galleryViewer.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const direction = event.key === "ArrowLeft" ? -1 : 1;
        showGalleryImage(galleryIndex + direction, direction);
      }
    });

    galleryStage.addEventListener("touchstart", (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    galleryStage.addEventListener("touchend", (event) => {
      if (touchStartX === null || touchStartY === null || event.changedTouches.length !== 1) return;
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      const deltaY = event.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
        const direction = deltaX < 0 ? 1 : -1;
        showGalleryImage(galleryIndex + direction, direction);
      }
    }, { passive: true });
