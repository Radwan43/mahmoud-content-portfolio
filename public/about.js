const collage = document.querySelector("[data-about-collage]");

if (collage) {
  let raf = 0;

  const updatePointer = (event) => {
    if (raf) {
      cancelAnimationFrame(raf);
    }

    raf = requestAnimationFrame(() => {
      const rect = collage.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5).toFixed(3);
      const y = ((event.clientY - rect.top) / rect.height - 0.5).toFixed(3);

      collage.style.setProperty("--pointer-x", x);
      collage.style.setProperty("--pointer-y", y);
    });
  };

  collage.addEventListener("pointermove", updatePointer);
  collage.addEventListener("pointerleave", () => {
    collage.style.setProperty("--pointer-x", "0");
    collage.style.setProperty("--pointer-y", "0");
  });
}
