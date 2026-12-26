# saas-launch-video

An open-source agent skill that turns any SaaS or product URL into a **fast-paced, 14.8-second, 1920x1080, 60 fps studio-quality launch video** built for X/Twitter.

### What Makes It Different
- **Multi-Page Exploration**: Automatically crawls key internal routes (e.g., `/browse`, `/pricing`, `/compare`, product detail pages) so your launch video shows the *entire* product, not just the landing page.
- **Light & Dark Mode**: Generate your video in crisp Apple-style Light Mode (`--mode=light`) or Linear-style Dark Mode (`--mode=dark`), with matching browser captures and studio lighting.
- **Fast-Paced 3D Choreography**: 12 snappy beats (0.4s–1.6s each) with 3D perspective camera entries, snap-zooms into live browser interactions, whip-pan route transitions, and a 3D cascading page stack.
- **Zero AI Slop**: No fake bento cards, no neon aurora blurs, and no mock UI clones—only your real website, real typography, and real interactions.

## Install

```bash
npx skills add parimalmakes/saas-launch-video
```

## Quickstart

```bash
cp -R skills/saas-launch-video/film my-launch && cd my-launch
npm install
npm run brand -- https://your-saas.com --mode=dark
npm run render
npm run sheet
```

Output: `out/launch.mp4` and `out/sheet.png`.

## Licence

MIT License. See [LICENSE](LICENSE).
