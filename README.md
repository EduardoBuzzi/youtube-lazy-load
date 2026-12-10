# YouTube Lazy Load

A lightweight, high-performance, dependency-free TypeScript library to lazy-load YouTube videos. It replaces heavy YouTube iframes with a lightweight thumbnail, loading the video player only when the user clicks or when the video enters the viewport, dramatically improving your page's Core Web Vitals and load time.

## Contents

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [API & Configuration](#api--configuration)
- [License](#license)

## Installation

### Via CDN (jsDelivr)

The easiest way is to load the files from jsDelivr. Always pin a fixed version (`@1.0.0`) so your page doesn't change when new versions are released:

```html
<!-- 1. Add the stylesheet to your <head> -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/EduardoBuzzi/youtube-lazy-load@1.0.0/dist/youtube-lazy-load.css">

<!-- 2. Add the script before your closing </body> tag -->
<script src="https://cdn.jsdelivr.net/gh/EduardoBuzzi/youtube-lazy-load@1.0.0/dist/youtube-lazy-load.umd.js"></script>

<!-- The library will initialize automatically when loaded this way. -->
```

### Self-hosted

You can also download the files located in the `dist` folder (or generate them with `npm run build`). You will need `youtube-lazy-load.umd.js` and `youtube-lazy-load.css`:

```html
<link rel="stylesheet" href="/path/to/dist/youtube-lazy-load.css">
<script src="/path/to/dist/youtube-lazy-load.umd.js"></script>
```

Alternatively, you can copy the contents of the JS file and place them inside a `<script>` tag in your HTML. The library will be available in the global window context as `YouTubeLazyLoad`.

## Usage

To embed a video, add a `<div>` element with the class `youtube-lazy-load` and a `data-video-id` attribute containing the ID of the YouTube video.

### Basic Example

This will render a video thumbnail that, when clicked, loads the YouTube player.

```html
<div class="youtube-lazy-load" data-video-id="M7lc1UVf-VE"></div>
```

## Options

You can control the player's behavior by adding `data-*` attributes to the `<div>` element.

| Attribute | Type | Default | Description |
| --- | --- | --- | --- |
| `data-video-id` | String | (Required) | The unique ID of the YouTube video. |
| `data-autoplay` | Boolean | `false` | If `true`, the video will play automatically when it becomes visible. |
| `data-loop` | Boolean | `false` | If `true`, the video will loop continuously. |
| `data-muted` | Boolean | `false` | If `true`, the video will start without sound. This is required for autoplay to work in most browsers. |
| `data-play-color` | String | (Optional) | Specify the color of the play button on hover. The format is any valid CSS color value, such as `#ff0000` or `rgb(255, 0, 0)`. |

Boolean attributes are only enabled with the exact value `"true"`; any other value (or omitting the attribute) means `false`.

- **`data-video-id`**: the ID from the video URL, e.g. `M7lc1UVf-VE` in `https://www.youtube.com/watch?v=M7lc1UVf-VE`. Without it, the element is skipped and an error is logged to the console.
- **`data-autoplay`**: instead of waiting for a click, the player is loaded as soon as the element enters the viewport.
- **`data-loop`**: the video restarts when it ends.
- **`data-muted`**: the player starts muted. Browsers usually block autoplay with sound, so combine it with `data-autoplay="true"`.
- **`data-play-color`**: sets the `--play-color` CSS variable, used as the play button color on hover (default: red).

Elements added to the page after load (e.g. by a framework or AJAX) are detected and initialized automatically with the same configuration passed to `init`. Each element is initialized only once.

### Example: Autoplay & Loop

This video will start playing automatically on mute as soon as it enters the viewport and will loop when it finishes.

```html
<div
  class="youtube-lazy-load"
  data-video-id="M7lc1UVf-VE"
  data-autoplay="true"
  data-loop="true"
  data-muted="true"
  data-play-color="#ff0000">
</div>
```

## API & Configuration

For more advanced use cases, you can initialize the library manually and pass a configuration object. This is useful if you want to use a different CSS selector or change the default thumbnail quality.

```js
// This is only necessary if you want to override default options.
// The library initializes automatically when included via <script> tag.
document.addEventListener('DOMContentLoaded', () => {
  window.YouTubeLazyLoad.init({
    // Use a custom selector for your video elements
    selector: '.my-youtube-video',

    // Change the default thumbnail quality
    thumbnailQuality: 'hqdefault', // 'maxresdefault', 'sddefault', 'hqdefault'
  });
});

```

## License

This project is open-source software licensed under the [MIT license](LICENSE).
