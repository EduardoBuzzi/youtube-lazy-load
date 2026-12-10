interface YouTubeEmbedOptions {
    selector?: string;
    thumbnailQuality?: 'maxresdefault' | 'sddefault' | 'hqdefault' | 'mqdefault';
    observerThreshold?: number;
    observerRootMargin?: string;
    defaultParams?: URLSearchParams;
}
export declare class YouTubeLazyLoad {
    private static embedCache;
    private static hasPreconnected;
    private element;
    private videoId;
    private autoplay;
    private loop;
    private muted;
    private isLoaded;
    private isLoading;
    private playColor?;
    private static config;
    private static domObserver?;
    private constructor();
    /**
     * Inicializa todas as instâncias da biblioteca no DOM.
     * @param options - Configurações opcionais para personalizar o comportamento.
     */
    static init(options?: YouTubeEmbedOptions): void;
    /**
     * Inicializa os elementos que correspondem ao seletor dentro de `root`,
     * usando a configuração já definida em `init`. Elementos já inicializados
     * são ignorados.
     */
    private static initElements;
    private init;
    private createDOMStructure;
    private loadThumbnail;
    private setupAccessibility;
    private removeAccessibility;
    private setupEventListeners;
    private handleKeydown;
    private setupAutoplay;
    private preconnect;
    private loadVideo;
    private createIframe;
    private addIndicators;
    private static observeDOM;
}
export {};
