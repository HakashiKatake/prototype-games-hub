# Prototype Games Hub

Welcome to the **Prototype Games Hub**, a unified platform showcasing a collection of experimental and satisfying browser-based games. This hub provides a "Crazy Games" or "Poki" style interface to browse and play various prototypes.

## 🎮 The Games

The hub currently features the following prototypes:

1.  **Idle Vacuum Arcade**: A satisfying idle game where you vacuum messes, sell trash, and upgrade gear.
2.  **Jelly Squeeze**: A shape-shifting runner where you squish and stretch to avoid obstacles.
3.  **Shadow Fixer**: A Zen puzzle game where you rotate abstract objects to cast meaningful shadows.
4.  **The Traffic Eraser**: A reverse traffic control game where you delete cars to prevent chaos.
5.  **CEO Simulator: The Yes/No Guy**: A satirical management sim where you swipe to make high-stakes corporate decisions.

Live link : https://hakashikatake.github.io/prototype-games-hub/

## 🚀 Getting Started

To run the hub locally:

1.  **Prerequisites**:
    *   Node.js installed.
    *   Python 3 (optional, for simple serving).

2.  **Build All Games**:
    Running the hub requires building each game's static assets first.
    ```bash
    # Example for one game
    cd idle-vacuum-arcade
    npm install
    npm run build
    ```
    *Note: The hub expects each game to be built into its own `dist` folder.*

3.  **Run the Hub**:
    Serve the root directory using any static file server.
    ```bash
    # Using Python 3
    python3 -m http.server 8080
    
    # Or using npx serve
    npx serve .
    ```

4.  **Play**:
    Open your browser to `http://localhost:8080`.

## 🛠️ Project Structure

*   **/ (Root)**: Contains the Hub's `index.html`, `styles.css`, and `script.js`.
*   **games.json**: The registry file that configures which games appear in the hub.
*   **[Game-Directories]**: Each game lives in its own subdirectory (`idle-vacuum-arcade`, `jelly-squeeze`, etc.) and is a standalone Vite project.

## 🤝 Adding a New Game

1.  Place the game folder in the root directory.
2.  Configure its `vite.config.ts` to use `base: './'` for relative path deployment.
3.  Build the game (`npm run build`).
4.  Add the game's metadata (name, description, path to index.html) to `games.json`.
