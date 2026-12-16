# Brighten

Brighten helps children aged 6 to 12 explore different jobs. They can ask an astronaut how to train for a space mission or a farmer how the seasons affect the harvest.

Scan a Brighten figure to see the character in augmented reality, or choose one on screen. The six characters are a programmer, a police officer, a teacher, a farmer, a doctor, and an astronaut. Each has an illustrated profile and a set of questions to start a conversation.

The app opens in English and also supports Simplified Chinese and Malay.

## Run the preview

Use Node.js 22.16 or later. From the project root, start the preview server.

```sh
npm run start:preview
```

Open [Brighten](http://localhost:8787) and select **Careers** to browse the profiles. Select **Chat with a hero** to pick a character without using the camera. You can also [open the astronaut's chat](http://localhost:8787/ar?mode=chat&hero=astronaut) directly.

The preview runs from [`preview-dist/`](preview-dist/) without installing dependencies. Profiles and character greetings work without an API key. To get replies, [set up chat](#set-up-chat).

## Scan a figure

Select **Start Scanning**, allow camera access, and point the camera at a Brighten figure. The scanner loads A-Frame and MindAR over the network. Use `localhost` on your computer or an HTTPS address on your phone.

The order of the images in [`targets.mind`](public/assets/targets.mind) must match the `targetIndex` values in [`careers.ts`](src/data/careers.ts).

## Set up chat

Copy [`.env.example`](.env.example) to `.env` in the project root. Set `DEEPSEEK_API_KEY` and choose a `DEEPSEEK_MODEL` available to your account. Restart the server after changing either value.

The browser posts the conversation to `/api/chat`. The [Node.js server](server/index.mjs) forwards the messages to DeepSeek and streams the reply back to the browser. Keep the key on the server. Leave `.env` out of Git and never prefix the key with `VITE_`.

## Local development

To work on the React app, stop the preview and start the API server in one terminal.

```sh
npm ci
npm run dev:api
```

Start Vite in a second terminal.

```sh
npm run dev
```

Open the address Vite prints, usually [http://localhost:5173](http://localhost:5173). Vite forwards `/api` requests to `127.0.0.1:8787`. If you change `PORT` in `.env`, update the proxy targets in [`vite.config.ts`](vite.config.ts).

## Production build

Run `npm ci` if you skipped the development setup. Stop any server using port 8787 before starting the production build.

```sh
npm run build
npm start
```

`npm start` serves the new build from `dist/` and handles `/api/chat` on the same port. If you host the static files separately, route `/api/chat` to the Node.js server.

## Credits

[AAAQB](https://github.com/AAAQB) and [YuxiLuoGood](https://github.com/YuxiLuoGood) developed Brighten. The interface uses [Liquid Glass](https://github.com/bilalgursen/liquid-glass). The [component source files](src/components/liquid-glass/) include the license and attribution notices.
