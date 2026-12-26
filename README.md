# saas-launch-video

An open-source AI agent skill that turns any SaaS or product URL into a **fast-paced, 14.8-second, 1920x1080, 60 fps studio-quality launch video** built for X/Twitter, Product Hunt, and GitHub.

## Preview

Generated directly from **[MacIndex](https://macindex.app)** in both **Dark Mode** and **Light Mode**:

| Dark Mode (`--mode=dark`) | Light Mode (`--mode=light`) |
| --- | --- |
| ![MacIndex Dark Mode Preview](examples/macindex-launch.gif) | ![MacIndex Light Mode Preview](examples/macindex-launch-light.gif) |
| [Watch Full 60fps 1080p MP4](examples/macindex-launch.mp4) | [Watch Full 60fps 1080p MP4](examples/macindex-launch-light.mp4) |

## What Makes It Different

- **Multi-Page Exploration**: Automatically crawls key internal routes (e.g. `/browse`, `/pricing`, `/compare`, `/newest`) so your launch video shows the *entire* product, not just the hero section.
- **Light & Dark Mode**: Generate your video in crisp Apple-style Light Mode (`--mode=light`) or Linear-style Dark Mode (`--mode=dark`), with matching browser captures and studio lighting.
- **Fast-Paced 3D Choreography**: 12 snappy beats (0.4s–1.6s each) with 3D perspective camera entries, snap-zooms into live browser interactions, whip-pan route transitions, and a 3D cascading page stack.
- **Zero AI Slop**: No fake bento cards, no neon aurora blurs, and no mock UI clones—only your real website, real typography, and real interactions.

## Install

```bash
npx skills add parimalmakes/saas-launch-video
```

Or copy `skills/saas-launch-video` into your agent's skills directory (for example `~/.agents/skills` or `~/.claude/skills`).

## Example Prompts

Once installed, use prompts like these in your AI coding agent:

**Install & generate a Dark Mode launch video:**
> Install `https://github.com/parimalmakes/saas-launch-video` and generate a fast-paced launch video for `https://macindex.app/` in dark mode.

**Generate a Light Mode launch video:**
> Use `saas-launch-video` to create a light mode launch video for `https://your-saas.com`.

**Customize specific pages or add music:**
> Use `saas-launch-video` for `https://your-saas.com`, include `/pricing` and `/features` in the tour, and add `public/brand/track.mp3` as background audio.

## Manual Quickstart (No Agent Needed)

Requires **Node 22.18+** and **ffmpeg**.

```bash
cp -R skills/saas-launch-video/film my-launch && cd my-launch
npm install
npm run brand -- https://your-saas.com --mode=dark
# optional: refine src/brand.json
npm run render
npm run sheet
```

Output: `out/launch.mp4` (1920x1080, 60 fps) and `out/sheet.png` (12-scene contact sheet).

## Licence

MIT License. See [LICENSE](LICENSE).
