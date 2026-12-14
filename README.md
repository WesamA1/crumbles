# Crumbles

Electronics projects you can build in the [CRUMB Circuit Simulator](https://store.steampowered.com/app/2198800/CRUMB_Circuit_Simulator/).
A guided course in eight units, from “what is a signal?” to programming an Arduino, with each project tagged to the class it supports (EE 221, 223, 251, 355, CPE 271, 310), plus a section for our own club projects.

It is a plain static site: no build step and nothing to install. Open `index.html` to view it.

## Posting a club project

Members submit projects with the **Submit a project** button on the home page. It opens a short form on GitHub, and each submission arrives as an issue labelled `club project`. To post one:

1. Take a screenshot of your circuit in CRUMB and save it to `assets/projects/your-project.png`.
2. Open `js/club-projects.js`, copy the template at the top into the `CLUB_PROJECTS` list, and fill it in.
3. Commit and push. The project appears under **Club projects** on the home page.

## Editing the course

Lessons live in `js/projects.js`, one block per project. Schematics are drawn by each project's `draw` function using the small kit in `js/schematic.js`.

## Hosting on GitHub Pages

1. Create a repository on GitHub and push this folder to it.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.
4. After a minute the site is live at `https://<username>.github.io/<repository>/`.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Home page with the course and club projects |
| `project.html` | Template page for a single project |
| `guide.html` | CRUMB and breadboard basics |
| `js/units.js` | The units and class tags |
| `js/projects*.js` | The lessons |
| `js/club-projects.js` | Your own projects |
| `css/styles.css` | All styling |

Crumbles is a student project and is not affiliated with the makers of CRUMB.
