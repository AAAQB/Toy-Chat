# Brighten 0.2 — Liquid Glass UI

Brighten helps children explore six careers through illustrated profiles, augmented reality (AR), and character chats. Children can scan a toy or choose a programmer, police officer, teacher, farmer, doctor, or astronaut on screen.

The app opens in English by default. Children can switch to Simplified Chinese or Malay, and the browser remembers their choice when local storage is available.

## Quick start

Use Node.js 22.16 or later. The included preview runs without installing frontend dependencies. From the project root, run

```sh
npm run start:preview
```

Open [Brighten](http://localhost:8787) or [meet the astronaut](http://localhost:8787/ar?mode=chat&hero=astronaut) without using a camera. You can browse profiles and open the chat interface without an API key. For live replies, [configure the chat server](#configure-live-chat).

## Explore the app

| Route | What you can do |
| --- | --- |
| `/` | Start a scan, open chat, or choose a character. |
| `/careers` | Browse all six careers. |
| `/career/:id` | Read a career profile, such as `/career/astronaut`. |
| `/ar` | Scan a toy with the camera using MindAR. |
| `/ar?mode=chat` | Choose a character without using the camera. |
| `/ar?mode=chat&hero=astronaut` | Open a chat with the astronaut directly. |

Camera scanning requires HTTPS or localhost, camera permission, and network access to load A-Frame and MindAR from their CDNs. On mobile devices, the navigation bar sits at the bottom of the screen and respects the device's safe area.

## Configure live chat

1. Copy [`.env.example`](.env.example) to `.env` in the project root.
2. Set `DEEPSEEK_API_KEY` to a new server-side key. Never reuse a key exposed in a browser build or prefix the variable with `VITE_`.
3. Set `DEEPSEEK_MODEL` to a model available to your account. The default below comes from the original project and has yet to be verified with a live account.
4. Restart the Node.js server.

```dotenv
DEEPSEEK_API_KEY=your_new_key
DEEPSEEK_ENDPOINT=https://api.deepseek.com/v1/chat/completions
DEEPSEEK_MODEL=deepseek-flash
PORT=8787
```

The browser sends messages to `/api/chat` on the same origin. The Node.js server calls DeepSeek and streams replies back as server-sent events (SSE). If the key is missing or the upstream request fails, the app displays an error.

Keep `.env` out of Git and off static hosting services. If you host the frontend as static files, route `/api/chat` to a separate backend on the same origin.

## Local development

Install dependencies and start the API server in one terminal.

```sh
npm ci
npm run dev:api
```

Start Vite in a second terminal.

```sh
npm run dev
```

Open the URL Vite prints, usually [http://localhost:5173](http://localhost:5173). Vite forwards `/api` requests to `http://127.0.0.1:8787`. If you change the API port, update the proxy settings in [`vite.config.ts`](vite.config.ts) too.

## Production build

After installing dependencies with `npm ci`, stop any preview or development server using port 8787. Then build and serve the app.

```sh
npm run build
npm start
```

`npm start` serves the Vite build from `dist/`. The quick-start command serves a separate snapshot from `preview-dist/`. That snapshot was built offline with the original JavaScript dependencies, TypeScript transpilation, and the Tailwind CSS v4 WebAssembly scanner. Use the Vite development server to see source changes as you work.

The example server limits request sizes, rate-limits requests by IP address, and supplies a server-side system prompt. Before a public launch, configure HTTPS, a reverse proxy, authentication, and usage quotas. For a service aimed at children, review parental consent, the privacy policy, content safeguards, and privacy risks.

## Liquid Glass components

The [Liquid Glass library](src/components/liquid-glass/) retains the original shaders, WebGL2 renderer, spring settings, MIT license notices, and source credits. The preview uses WebGL2 where available and lets each component handle its own fallback.

- The home page places glass controls over character artwork and distinct background shapes. Most content uses lightweight panels to limit the area rendered in real time.
- Navigation and the chat toolbar use `GlassButtonGroup`. The language selector uses `GlassTabs`, and the chat composer uses `GlassInput`.
- Career profiles use `GlassAccordion` and `GlassSlideToConfirm`.
- Character selection uses `sweepPage`. Browsers without transition support switch characters immediately.

See the Liquid Glass guides to [layout](https://liquidglass.onemorethink.dev/docs/layout) and [button groups](https://liquidglass.onemorethink.dev/docs/button-group/).

## Preview verification and limitations

The following results come from the original offline preview checks.

- **Components.** All 37 Liquid Glass files matched the original archive byte for byte. The comparison covered the supplied archive only.
- **Type checking.** TypeScript 5.8.3 passed the application checks with `DOM.Iterable` and `strictNullChecks` enabled in [`tsconfig.app.json`](tsconfig.app.json).
- **Mobile layout.** At 390 × 844 pixels, the checks covered the home page, switching to Chinese, the six career profiles in the list, the astronaut detail page, and entry into chat without a camera. The offline browser blocked WebGL2 and URL navigation, so the tests used `MemoryRouter` and embedded images. Glass refraction and motion effects remain unverified.
- **Server.** Local HTTP tests covered client-side routes, WebP assets, missing API keys (503), invalid requests (400), and private paths (404). A mock upstream service verified SSE forwarding.
- **Assets.** The six character images shrank from 16,603,669 to 738,408 bytes, a 95.6% reduction. They retain transparency and measure 960 pixels on their longest side. The MindAR target file is unchanged.

The offline environment and Windows-specific native dependencies prevented a standard Vite production build during those checks. Run `npm ci` and `npm run build` with network access to verify the build. Camera scanning on a real device and live DeepSeek replies also remain unverified.

The preview package excludes the original API key, production build, and Windows `node_modules` directory.
