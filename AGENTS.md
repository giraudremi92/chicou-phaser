# Chicou (Phaser 4)

Jeu web Phaser 4 + Vite. Démo publiée : https://giraudremi92.github.io/chicou-phaser/ (déployée via `.github/`).

- Code du jeu : `src/main.js`. Assets (images) à la racine et dans `public/`.
- Skills Phaser 4 officiels (phaserjs/phaser, MIT) : `.agents/skills/<sujet>/SKILL.md` (scenes, sprites-and-images, physics-arcade, input-keyboard-mouse-touch, scale-and-responsive, tweens…). Lire `.agents/skills/README.md` puis le skill concerné AVANT d'écrire du code Phaser.
- Build : `/opt/Timon/resources/node/node node_modules/vite/bin/vite.js build` (à lancer après chaque changement, doit passer). Le `node` système est en v18 et Vite 8 exige Node 22 : ne pas utiliser `npm run build` tel quel. Si `node_modules` manque : `PATH=/opt/Timon/resources/node:$PATH npm install --include=dev` (pas de NODE_ENV=production).
- Vérification visuelle (Chrome headless + Playwright, après le build) : `/opt/Timon/resources/node/node scripts/screenshot.mjs /tmp/shots/chicou.png 4000` — sert `dist/` sur un port éphémère, capture, affiche les erreurs console (exit 2 s'il y en a) et quitte. Ouvrir ensuite le PNG pour regarder le résultat (le modèle accepte les images).
- Ne JAMAIS lancer `npm run dev` / `vite` / `npm run preview` : serveur sans fin qui bloque la mission.
- Jeu en paysage, pensé mobile (tactile) : garder le message d'orientation de `index.html`.
- Commits locaux, pas de push sans demande.
