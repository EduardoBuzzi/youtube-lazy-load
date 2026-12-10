class o {
  // WeakMap: elementos removidos da página podem ser coletados pelo GC
  static embedCache = /* @__PURE__ */ new WeakMap();
  static hasPreconnected = !1;
  element;
  videoId;
  autoplay;
  loop;
  muted;
  isLoaded = !1;
  isLoading = !1;
  playColor;
  static config;
  static domObserver;
  constructor(e) {
    if (this.element = e, this.videoId = e.dataset.videoId || "", this.autoplay = e.dataset.autoplay === "true", this.loop = e.dataset.loop === "true", this.muted = e.dataset.muted === "true", this.playColor = e.dataset.playColor, !this.videoId) {
      console.error("YouTube Lazy Load: O atributo data-video-id é obrigatório.", this.element);
      return;
    }
    this.init();
  }
  /**
   * Inicializa todas as instâncias da biblioteca no DOM.
   * @param options - Configurações opcionais para personalizar o comportamento.
   */
  static init(e = {}) {
    const t = {
      selector: ".youtube-lazy-load",
      thumbnailQuality: "maxresdefault",
      observerThreshold: 0.25,
      observerRootMargin: "50px",
      defaultParams: new URLSearchParams({
        rel: "0",
        showinfo: "0",
        modestbranding: "1",
        iv_load_policy: "3"
      })
    };
    this.config = { ...t, ...e };
    const i = () => {
      this.initElements(document), this.observeDOM();
    };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", i, { once: !0 }) : i();
  }
  /**
   * Inicializa os elementos que correspondem ao seletor dentro de `root`,
   * usando a configuração já definida em `init`. Elementos já inicializados
   * são ignorados.
   */
  static initElements(e) {
    const t = [];
    e instanceof HTMLElement && e.matches(this.config.selector) && t.push(e), t.push(...Array.from(e.querySelectorAll(this.config.selector))), t.forEach((i) => {
      this.embedCache.has(i) || this.embedCache.set(i, new o(i));
    });
  }
  init() {
    this.element.classList.add("youtube-embed"), this.createDOMStructure(), this.loadThumbnail(), this.setupAccessibility(), this.setupEventListeners(), this.setupAutoplay(), this.addIndicators();
  }
  createDOMStructure() {
    const e = document.createElement("div");
    e.className = "youtube-embed__content";
    const t = document.createElement("div");
    t.className = "youtube-embed__play", this.playColor && t.style.setProperty("--play-color", this.playColor), e.appendChild(t), this.element.innerHTML = "", this.element.appendChild(e);
  }
  loadThumbnail() {
    const e = encodeURIComponent(this.videoId), t = `https://img.youtube.com/vi/${e}/${o.config.thumbnailQuality}.jpg`, i = new Image();
    i.className = "youtube-embed__thumbnail", i.alt = `Thumbnail for YouTube video ${this.videoId}`, i.loading = "lazy";
    let s = !1;
    i.onerror = () => {
      !s && o.config.thumbnailQuality === "maxresdefault" && (s = !0, i.src = `https://img.youtube.com/vi/${e}/sddefault.jpg`);
    }, i.src = t;
    const n = this.element.querySelector(".youtube-embed__content");
    n?.insertBefore(i, n.firstChild);
  }
  setupAccessibility() {
    this.autoplay || (this.element.setAttribute("role", "button"), this.element.setAttribute("tabindex", "0"), this.element.setAttribute("aria-label", `Play YouTube video ${this.videoId}`));
  }
  removeAccessibility() {
    this.element.removeAttribute("role"), this.element.removeAttribute("tabindex"), this.element.removeAttribute("aria-label");
  }
  setupEventListeners() {
    this.autoplay || (this.element.addEventListener("click", this.loadVideo, { once: !0 }), this.element.addEventListener("keydown", this.handleKeydown), this.element.addEventListener("focus", this.preconnect, { once: !0 })), this.element.addEventListener("mouseenter", this.preconnect, { once: !0 });
  }
  handleKeydown = (e) => {
    (e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.loadVideo());
  };
  setupAutoplay() {
    if (this.autoplay)
      if ("IntersectionObserver" in window) {
        const e = new IntersectionObserver(
          (t) => {
            t.forEach((i) => {
              i.isIntersecting && (this.loadVideo(), e.unobserve(this.element));
            });
          },
          {
            threshold: o.config.observerThreshold,
            rootMargin: o.config.observerRootMargin
          }
        );
        e.observe(this.element);
      } else
        setTimeout(() => this.loadVideo(), 300);
  }
  preconnect = () => {
    if (o.hasPreconnected) return;
    o.hasPreconnected = !0, [
      "https://www.youtube-nocookie.com",
      "https://www.google.com",
      "https://googleads.g.doubleclick.net",
      "https://static.doubleclick.net"
    ].forEach((t) => {
      const i = document.createElement("link");
      i.rel = "preconnect", i.href = t, document.head.appendChild(i);
    });
  };
  loadVideo = () => {
    if (this.isLoaded || this.isLoading) return;
    this.isLoading = !0, this.element.classList.add("youtube-embed--loading"), this.element.removeEventListener("click", this.loadVideo), this.element.removeEventListener("keydown", this.handleKeydown);
    const e = this.createIframe(), t = this.element.querySelector(".youtube-embed__content");
    e.onload = () => {
      this.isLoaded = !0, this.isLoading = !1, this.element.classList.remove("youtube-embed--loading"), this.element.classList.add("youtube-embed--loaded");
      const i = t?.querySelector(".youtube-embed__thumbnail"), s = t?.querySelector(".youtube-embed__play");
      i?.remove(), s?.remove(), this.removeAccessibility();
    }, t?.appendChild(e);
  };
  createIframe() {
    const e = document.createElement("iframe"), t = new URLSearchParams(o.config.defaultParams);
    return t.set("autoplay", "1"), t.set("mute", this.muted ? "1" : "0"), this.loop && (t.set("loop", "1"), t.set("playlist", this.videoId)), e.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(this.videoId)}?${t.toString()}`, e.title = `YouTube video player - ${this.videoId}`, e.frameBorder = "0", e.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share", e.allowFullscreen = !0, e.loading = "lazy", e;
  }
  addIndicators() {
    this.autoplay && this.element.classList.add("youtube-embed--autoplay"), this.loop && this.element.classList.add("youtube-embed--loop");
  }
  static observeDOM() {
    this.domObserver || !("MutationObserver" in window) || (this.domObserver = new MutationObserver((e) => {
      for (const t of e)
        t.type === "childList" && t.addedNodes.forEach((i) => {
          i instanceof HTMLElement && this.initElements(i);
        });
    }), this.domObserver.observe(document.body, { childList: !0, subtree: !0 }));
  }
}
typeof window < "u" && (window.YouTubeLazyLoad = o, o.init());
export {
  o as YouTubeLazyLoad
};
