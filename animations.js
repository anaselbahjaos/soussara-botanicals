(function () {
  const prog = document.getElementById("bioProgress");
  if (prog) {
    window.addEventListener("scroll", () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
    });
  }
  window.bounceCartBtn = function () {
    const btn = document.getElementById("cartTriggerBtn");
    if (btn && typeof gsap !== "undefined") {
      gsap.fromTo(btn, { scale: 1.22 }, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" });
    }
  };
  if (typeof gsap !== "undefined") {
    if (typeof ScrollTrigger !== "undefined") gsap.registerPlugin(ScrollTrigger);
    if (document.querySelector(".hero-stagger")) {
      gsap.from(".hero-stagger", { y: 28, opacity: 0, duration: 0.85, stagger: 0.1, ease: "power3.out", clearProps: "transform" });
    }
    if (document.querySelector(".hero-curtain")) {
      gsap.from(".hero-curtain", { clipPath: "inset(8% 8% 8% 8% round 28px)", duration: 1.1, ease: "power3.out", clearProps: "clipPath" });
    }
    if (typeof ScrollTrigger !== "undefined") {
      if (document.querySelector(".seal-spin")) {
        gsap.to(".seal-spin", { rotation: 360, ease: "none", scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1 } });
      }
      document.querySelectorAll(".bio-reveal-group").forEach((grp) => {
        const items = grp.querySelectorAll(".bio-reveal-item");
        if (!items.length) return;
        gsap.from(items, { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: grp, start: "top 85%", once: true } });
      });
      document.querySelectorAll(".slide-in-left").forEach((el) => {
        gsap.from(el, { x: -40, opacity: 0, duration: 0.8, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
      document.querySelectorAll(".slide-in-right").forEach((el) => {
        gsap.from(el, { x: 40, opacity: 0, duration: 0.8, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
    }
  }
})();
