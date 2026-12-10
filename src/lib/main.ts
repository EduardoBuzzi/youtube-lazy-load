import './style.css';

interface YouTubeEmbedOptions {
  selector?: string;
  thumbnailQuality?: 'maxresdefault' | 'sddefault' | 'hqdefault' | 'mqdefault';
  observerThreshold?: number;
  observerRootMargin?: string;
  defaultParams?: URLSearchParams;
}

export class YouTubeLazyLoad {
  // WeakMap: elementos removidos da página podem ser coletados pelo GC
  private static embedCache = new WeakMap<HTMLElement, YouTubeLazyLoad>();
  private static hasPreconnected = false;
  private element: HTMLElement;
  private videoId: string;
  private autoplay: boolean;
  private loop: boolean;
  private muted: boolean;
  private isLoaded = false;
  private isLoading = false;
  private playColor?: string;
  private static config: Required<YouTubeEmbedOptions>;
  private static domObserver?: MutationObserver;

  private constructor(element: HTMLElement) {
    this.element = element;
    this.videoId = element.dataset.videoId || '';
    this.autoplay = element.dataset.autoplay === 'true';
    this.loop = element.dataset.loop === 'true';
    this.muted = element.dataset.muted === 'true';
    this.playColor = element.dataset.playColor;

    if (!this.videoId) {
      console.error('YouTube Lazy Load: O atributo data-video-id é obrigatório.', this.element);
      return;
    }

    this.init();
  }

  /**
   * Inicializa todas as instâncias da biblioteca no DOM.
   * @param options - Configurações opcionais para personalizar o comportamento.
   */
  public static init(options: YouTubeEmbedOptions = {}): void {
    const defaultConfig: Required<YouTubeEmbedOptions> = {
      selector: '.youtube-lazy-load',
      thumbnailQuality: 'maxresdefault',
      observerThreshold: 0.25,
      observerRootMargin: '50px',
      defaultParams: new URLSearchParams({
        rel: '0',
        showinfo: '0',
        modestbranding: '1',
        iv_load_policy: '3',
      }),
    };

    this.config = { ...defaultConfig, ...options };

    const start = () => {
      this.initElements(document);

      // Observa por novos elementos adicionados dinamicamente
      this.observeDOM();
    };

    // Se chamado antes do fim do parse (ex.: no <head>), document.body ainda não existe
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
      start();
    }
  }

  /**
   * Inicializa os elementos que correspondem ao seletor dentro de `root`,
   * usando a configuração já definida em `init`. Elementos já inicializados
   * são ignorados.
   */
  private static initElements(root: ParentNode): void {
    const embeds: HTMLElement[] = [];
    if (root instanceof HTMLElement && root.matches(this.config.selector)) {
      embeds.push(root);
    }
    embeds.push(...Array.from(root.querySelectorAll<HTMLElement>(this.config.selector)));

    embeds.forEach(embed => {
      if (!this.embedCache.has(embed)) {
        this.embedCache.set(embed, new YouTubeLazyLoad(embed));
      }
    });
  }

  private init(): void {
    this.element.classList.add('youtube-embed');
    this.createDOMStructure();
    this.loadThumbnail();
    this.setupAccessibility();
    this.setupEventListeners();
    this.setupAutoplay();
    this.addIndicators();
  }

  private createDOMStructure(): void {
    const content = document.createElement('div');
    content.className = 'youtube-embed__content';

    const playButton = document.createElement('div');
    playButton.className = 'youtube-embed__play';
    if(this.playColor) playButton.style.setProperty('--play-color', this.playColor);

    content.appendChild(playButton);
    this.element.innerHTML = ''
    this.element.appendChild(content);
  }

  private loadThumbnail(): void {
    const videoId = encodeURIComponent(this.videoId);
    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/${YouTubeLazyLoad.config.thumbnailQuality}.jpg`;
    const img = new Image();

    img.className = 'youtube-embed__thumbnail';
    img.alt = `Thumbnail for YouTube video ${this.videoId}`;
    img.loading = 'lazy';

    // Tenta o fallback uma única vez, para não entrar em loop se ele também falhar
    let triedFallback = false;
    img.onerror = () => {
      if (!triedFallback && YouTubeLazyLoad.config.thumbnailQuality === 'maxresdefault') {
        triedFallback = true;
        img.src = `https://img.youtube.com/vi/${videoId}/sddefault.jpg`;
      }
    };
    
    img.src = thumbnailUrl;
    const content = this.element.querySelector('.youtube-embed__content');
    content?.insertBefore(img, content.firstChild);
  }

  private setupAccessibility(): void {
    if (this.autoplay) return;

    this.element.setAttribute('role', 'button');
    this.element.setAttribute('tabindex', '0');
    this.element.setAttribute('aria-label', `Play YouTube video ${this.videoId}`);
  }

  private removeAccessibility(): void {
    this.element.removeAttribute('role');
    this.element.removeAttribute('tabindex');
    this.element.removeAttribute('aria-label');
  }

  private setupEventListeners(): void {
    if (!this.autoplay) {
      this.element.addEventListener('click', this.loadVideo, { once: true });
      this.element.addEventListener('keydown', this.handleKeydown);
      this.element.addEventListener('focus', this.preconnect, { once: true });
    }
    this.element.addEventListener('mouseenter', this.preconnect, { once: true });
  }

  private handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault(); // evita a rolagem da página com Espaço
      this.loadVideo();
    }
  };

  private setupAutoplay(): void {
    if (!this.autoplay) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              this.loadVideo();
              observer.unobserve(this.element);
            }
          });
        },
        {
          threshold: YouTubeLazyLoad.config.observerThreshold,
          rootMargin: YouTubeLazyLoad.config.observerRootMargin,
        }
      );
      observer.observe(this.element);
    } else {
      // Fallback para navegadores antigos
      setTimeout(() => this.loadVideo(), 300);
    }
  }

  private preconnect = (): void => {
    // Um único conjunto de preconnects por página, não um por vídeo
    if (YouTubeLazyLoad.hasPreconnected) return;
    YouTubeLazyLoad.hasPreconnected = true;

    const urls = [
      'https://www.youtube-nocookie.com',
      'https://www.google.com',
      'https://googleads.g.doubleclick.net',
      'https://static.doubleclick.net',
    ];
    urls.forEach(url => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = url;
      document.head.appendChild(link);
    });
  };

  private loadVideo = (): void => {
    if (this.isLoaded || this.isLoading) return;

    this.isLoading = true;
    this.element.classList.add('youtube-embed--loading');
    this.element.removeEventListener('click', this.loadVideo);
    this.element.removeEventListener('keydown', this.handleKeydown);

    const iframe = this.createIframe();
    const content = this.element.querySelector('.youtube-embed__content');

    iframe.onload = () => {
      this.isLoaded = true;
      this.isLoading = false;
      this.element.classList.remove('youtube-embed--loading');
      this.element.classList.add('youtube-embed--loaded');

      const thumbnail = content?.querySelector('.youtube-embed__thumbnail');
      const playButton = content?.querySelector('.youtube-embed__play') as HTMLElement;

      thumbnail?.remove();
      playButton?.remove();
      // O iframe passa a ser o elemento interativo
      this.removeAccessibility();
    };

    content?.appendChild(iframe);
  };

  private createIframe(): HTMLIFrameElement {
    const iframe = document.createElement('iframe');
    const params = new URLSearchParams(YouTubeLazyLoad.config.defaultParams);

    params.set('autoplay', '1');
    params.set('mute', this.muted ? '1' : '0');
    if (this.loop) {
      params.set('loop', '1');
      params.set('playlist', this.videoId);
    }

    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(this.videoId)}?${params.toString()}`;
    iframe.title = `YouTube video player - ${this.videoId}`;
    iframe.frameBorder = '0';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.loading = 'lazy';

    return iframe;
  }

  private addIndicators(): void {
    if (this.autoplay) this.element.classList.add('youtube-embed--autoplay');
    if (this.loop) this.element.classList.add('youtube-embed--loop');
  }

  private static observeDOM(): void {
    // Um único observer, mesmo que init seja chamado mais de uma vez
    if (this.domObserver || !('MutationObserver' in window)) return;

    this.domObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach(node => {
            if (node instanceof HTMLElement) {
              // Reutiliza a configuração atual em vez de chamar init() sem argumentos
              this.initElements(node);
            }
          });
        }
      }
    });

    this.domObserver.observe(document.body, { childList: true, subtree: true });
  }
}

if (typeof window !== 'undefined') {
  (window as any).YouTubeLazyLoad = YouTubeLazyLoad;
  // init() espera o DOMContentLoaded se necessário; se o script carregar depois
  // (async, injetado por tag manager), inicializa na hora
  YouTubeLazyLoad.init();
}
