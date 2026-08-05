import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate, inView, scroll, stagger } from "motion";

gsap.registerPlugin(ScrollTrigger);

let cleanups: Array<() => void> = [];

function clearEffects() {
  cleanups.splice(0).reverse().forEach((cleanup) => cleanup());
}

function initialiseCapabilities() {
  document.querySelectorAll<HTMLButtonElement>(".capability-node").forEach((node) => {
    const toggle = () => {
      const open = node.getAttribute("aria-expanded") === "true";
      document.querySelectorAll<HTMLButtonElement>(".capability-node").forEach((item) =>
        item.setAttribute("aria-expanded", "false"),
      );
      node.setAttribute("aria-expanded", String(!open));
    };

    node.addEventListener("click", toggle);
    cleanups.push(() => node.removeEventListener("click", toggle));
  });
}

function initialiseAuroraField() {
  const field = document.querySelector<HTMLElement>(".aurora-field");
  if (!field) return;

  let frame = 0;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let ripple = 0;
  let lastPointerX = window.innerWidth * 0.5;
  let lastPointerY = window.innerHeight * 0.5;

  const paint = () => {
    currentX += (targetX - currentX) * 0.055;
    currentY += (targetY - currentY) * 0.055;
    ripple *= 0.94;
    const scrollLimit = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1,
    );
    const progress = Math.min(Math.max(window.scrollY / scrollLimit, 0), 1);

    field.style.setProperty("--wave-x", currentX.toFixed(4));
    field.style.setProperty("--wave-y", currentY.toFixed(4));
    field.style.setProperty("--wave-ripple", ripple.toFixed(4));
    field.style.setProperty("--aurora-scroll", `${progress * 150 - 35}px`);
    field.style.setProperty(
      "--aurora-scroll-reverse",
      `${35 - progress * 115}px`,
    );
    frame = requestAnimationFrame(paint);
  };

  const requestPaint = () => {};

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    targetX = (event.clientX / window.innerWidth - 0.5) * 2;
    targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    const distance = Math.hypot(
      event.clientX - lastPointerX,
      event.clientY - lastPointerY,
    );
    ripple = Math.min(1, ripple + distance / 650);
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", requestPaint, { passive: true });
  window.addEventListener("resize", requestPaint, { passive: true });
  frame = requestAnimationFrame(paint);

  cleanups.push(() => {
    if (frame) cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("scroll", requestPaint);
    window.removeEventListener("resize", requestPaint);
  });
}

function initialiseLenis() {
const lenis = new Lenis({
  anchors: {
    offset: 48,
  },
  lerp: 0.09,
  smoothWheel: true,
});;
  const update = (time: number) => lenis.raf(time * 1000);
  const sync = () => ScrollTrigger.update();

  lenis.on("scroll", sync);
  gsap.ticker.add(update);
  gsap.ticker.lagSmoothing(0);
  cleanups.push(() => {
    lenis.off("scroll", sync);
    gsap.ticker.remove(update);
    lenis.destroy();
  });
}

function initialiseMotion() {
  const heroLines = document.querySelectorAll<HTMLElement>(".hero-line");
  if (heroLines.length) {
    const controls = animate(
      heroLines,
      { opacity: [0, 1], y: [40, 0] },
      { duration: 0.85, delay: stagger(0.09), ease: [0.22, 1, 0.36, 1] },
    );
    cleanups.push(() => controls.stop());
  }

  const progress = document.querySelector<HTMLElement>(".progress-bar");
  if (progress) {
    cleanups.push(scroll(animate(progress, { scaleX: [0, 1] }, { ease: "linear" })));
  }

  document.querySelectorAll<HTMLElement>(".reveal").forEach((element) => {
    element.style.opacity = "0";
    element.style.transform = "translateY(28px)";
  });

  cleanups.push(
    inView(
      ".reveal",
      (element) => {
        const controls = animate(element, { opacity: 1, y: 0 }, { duration: 0.65, ease: [0.22, 1, 0.36, 1] });
        return () => controls.stop();
      },
      { margin: "0px 0px -12% 0px", amount: 0.2 },
    ),
  );

  document.querySelectorAll<HTMLElement>(".project-card").forEach((card) => {
    const enter = () => animate(card, { y: -8, scale: 1.01 }, { duration: 0.28, ease: "easeOut" });
    const leave = () => animate(card, { y: 0, scale: 1 }, { duration: 0.32, ease: "easeOut" });
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    cleanups.push(() => {
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
    });
  });
}

function initialiseScrollStory() {

  const context = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>(".process-step").forEach((step) => {
      gsap.from(step, {
        opacity: 0.25,
        x: 48,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: step,
          start: "top 82%",
          end: "top 48%",
          scrub: 0.6,
        },
      });
    });

    gsap.from(".capability-lines path", {
      strokeDashoffset: 160,
      scrollTrigger: { trigger: ".capability-stage", start: "top 80%", end: "center 55%", scrub: true },
    });
  });

  cleanups.push(() => context.revert());
}

async function initialiseThreeHero() {
  const canvas = document.querySelector<HTMLCanvasElement>(".hero-canvas");
  const container = document.querySelector<HTMLElement>(".hero-visual");
  const fallback = document.querySelector<HTMLElement>(".hero-canvas-fallback");
  if (!canvas || !container) return;

  try {
    const THREE = await import("three");
    if (!canvas.isConnected) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 6;

    const group = new THREE.Group();
    const geometry = new THREE.IcosahedronGeometry(1.85, 2);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x9e5975,
      emissive: 0x34131f,
      roughness: 0.24,
      metalness: 0.05,
      transmission: 0.18,
      transparent: true,
      opacity: 0.94,
      wireframe: true,
    });
    group.add(new THREE.Mesh(geometry, material));
    group.add(new THREE.Mesh(
      new THREE.TorusGeometry(2.22, 0.035, 12, 120),
      new THREE.MeshBasicMaterial({ color: 0xf5974d, transparent: true, opacity: 0.85 }),
    ));
    scene.add(group);
    scene.add(new THREE.HemisphereLight(0x7ed5de, 0xe7d06c, 4));

    const pointer = new THREE.Vector2();
    const onPointerMove = (event: PointerEvent) => {
      const bounds = container.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.7;
      pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.7;
    };
    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    container.addEventListener("pointermove", onPointerMove);
    resize();

    let frame = 0;
    const render = () => {
      group.rotation.x += (pointer.y - group.rotation.x) * 0.035;
      group.rotation.y += (pointer.x - group.rotation.y) * 0.035;
      group.rotation.z += 0.0018;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();

    cleanups.push(() => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      geometry.dispose();
      material.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) object.material.forEach((item) => item.dispose());
          else object.material.dispose();
        }
      });
      renderer.dispose();
    });
  } catch {
    canvas.hidden = true;
    if (fallback) fallback.style.display = "block";
  }
}

async function initialiseLottiePlaceholder() {
  const wrapper = document.querySelector<HTMLElement>(".process-lottie");
  const canvas = wrapper?.querySelector<HTMLCanvasElement>("canvas");
  const src = wrapper?.dataset.lottieSrc?.trim();
  if (!wrapper || !canvas || !src) return;

  const observer = new IntersectionObserver(async ([entry]) => {
    if (!entry?.isIntersecting) return;
    observer.disconnect();
    const { DotLottie } = await import("@lottiefiles/dotlottie-web");
    if (!canvas.isConnected) return;
    const animation = new DotLottie({ canvas, src, autoplay: true, loop: true });
    wrapper.classList.add("is-loaded");
    cleanups.push(() => animation.destroy());
  }, { rootMargin: "200px" });
  observer.observe(wrapper);
  cleanups.push(() => observer.disconnect());
}

function initialisePage() {
  clearEffects();
  initialiseCapabilities();

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  initialiseLenis();
  initialiseAuroraField();
  initialiseMotion();
  initialiseScrollStory();
  void initialiseThreeHero();
  void initialiseLottiePlaceholder();
}

document.addEventListener("astro:page-load", initialisePage);
document.addEventListener("astro:before-swap", clearEffects);
