# 3D Portfolio (static)

Plain HTML, CSS and JavaScript with Three.js loaded from a CDN. No server, no database.

## Edit your content
Everything personal is in `js/content.js`: name, title, links, photo, projects, skills.
Put your photo (`me.jpg`) and project screenshots in the `img/` folder.
The 3D scene is `js/scene.js`; the look is `css/style.css`.

## Preview locally
Browsers block ES modules from `file://`, so don't just double-click index.html. Run:

    python -m http.server 8000

then open http://localhost:8000

## Host it (all free tiers; check current terms)
- GitHub Pages: push the folder to a repo, Settings > Pages > deploy from branch.
- Netlify or Cloudflare Pages: drag and drop the folder, or connect the repo.
- Vercel: import the repo or run `vercel` in the folder.

## Contact form
With no backend, the form opens the visitor's email app (mailto). To get messages by
email directly, create a free Formspree form and paste its URL into `formEndpoint`
in `js/content.js`.

## Notes
- Three.js and Google Fonts load from CDNs, so visitors need internet access.
- If WebGL is unavailable the page still works with a gradient background.
- `prefers-reduced-motion` is respected.
