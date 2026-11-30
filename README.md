# Task Flow — Interactive Task Board

A small Kanban board built with HTML, CSS, and vanilla JavaScript. Create tasks, organize them into three workflow stages, and keep them saved in your browser.

## Features

- Create tasks with a title, optional description, category, and priority.
- Move tasks between **To do**, **In progress**, and **Completed**.
- Delete tasks from the board.
- Search by task title and filter by category.
- See task counts for each column and totals for active and completed tasks.
- Save tasks in browser `localStorage`, so they remain after a refresh on the same browser.
- Responsive layout for desktop, tablet, and mobile screens.
- Priority badges use red for high, amber for medium, and green for low priority.

## Project files

- `index.html` contains the page structure, task form, and board columns.
- `styles.css` contains the visual styles and responsive layout rules.
- `script.js` contains task state, rendering, filtering, and browser storage logic.

## Run locally

No build tools or dependencies are required. Open `index.html` in a modern browser. For a local web server, you can also run:

```sh
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Data and privacy

Tasks are stored only in the browser's `localStorage` under the key `taskflow.tasks.v1`. They are not uploaded to a server. Clearing this site's browser storage will remove saved tasks.

## Publish with GitHub Pages

1. Create a GitHub repository and push these project files to its default branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the default branch and the `/ (root)` folder, then save.
5. Wait for GitHub Pages to finish publishing. The public site URL will appear in the Pages settings.

Because this is a static site with relative file links, it can be served from a GitHub Pages project URL without a build step.
