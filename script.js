document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('games-grid');
    const overlay = document.getElementById('game-overlay');
    const closeBtn = document.getElementById('close-game');
    const iframe = document.getElementById('game-iframe');
    const gameTitleFn = document.getElementById('current-game-title');
    const gameInstructions = document.getElementById('game-instructions');

    // Fetch games metadata
    fetch('games.json')
        .then(response => response.json())
        .then(games => {
            renderGames(games);
        })
        .catch(err => {
            console.error('Failed to load games:', err);
            grid.innerHTML = '<p class="error">Failed to load games library.</p>';
        });

    function renderGames(games) {
        games.forEach(game => {
            const card = document.createElement('div');
            card.className = 'game-card';

            // Create a colorful placeholder derived from the name hash or just random colors
            // For now, we use a generic icon
            const hue = Math.floor(Math.random() * 360);

            card.innerHTML = `
                <div class="card-thumbnail" style="background: linear-gradient(135deg, hsl(${hue}, 60%, 20%), hsl(${hue}, 60%, 10%));">
                    <span style="font-size: 3rem;">🎮</span>
                </div>
                <div class="card-content">
                    <div class="game-title">${game.name}</div>
                    <div class="game-desc">${game.description}</div>
                </div>
            `;

            card.addEventListener('click', () => openGame(game));
            grid.appendChild(card);
        });
    }

    function openGame(game) {
        gameTitleFn.textContent = game.name;
        gameInstructions.textContent = game.instructions;
        iframe.src = game.path;

        overlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    function closeGame() {
        overlay.classList.remove('active');
        iframe.src = ''; // Stop game execution
        document.body.style.overflow = '';
    }

    closeBtn.addEventListener('click', closeGame);

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            closeGame();
        }
    });
});
