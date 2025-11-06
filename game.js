/**
 * AUIS Memory Sequence Puzzle
 * A challenging memory game where players must remember and repeat sequences
 */

class MemoryGame {
    constructor() {
        // Game state
        this.sequence = [];
        this.playerInput = [];
        this.level = 1;
        this.isComputerTurn = false;
        this.isGameActive = false;
        this.sequenceIndex = 0;
        this.intervalId = null;
        this.playerName = '';

        // Leaderboard data
        this.leaderboardData = [];

        // DOM elements
        this.startBtn = document.getElementById('startBtn');
        this.levelDisplay = document.getElementById('turn');
        this.gridCells = document.querySelectorAll('.grid-cell');
        this.cellImages = Array.from(this.gridCells).map(cell => cell.querySelector('img'));

        this.init();
    }

    /**
     * Initialize event listeners
     */
    init() {
        this.startBtn.addEventListener('click', () => this.startGame());

        this.gridCells.forEach((cell, index) => {
            cell.addEventListener('click', () => this.handleCellClick(index));
        });
    }

    /**
     * Start a new game
     */
    startGame() {
        this.getPlayerName();
        if (!this.playerName) return;

        this.resetGame();
        this.generateSequence();
        this.playSequence();
    }

    /**
     * Get player name via prompt
     */
    getPlayerName() {
        this.playerName = prompt("What is your name?");

        while (!this.playerName || this.playerName.trim() === '') {
            this.playerName = prompt("Your name cannot be empty. Please enter your name:");
        }

        this.playerName = this.playerName.trim();
    }

    /**
     * Reset game state
     */
    resetGame() {
        this.sequence = [];
        this.playerInput = [];
        this.level = 1;
        this.sequenceIndex = 0;
        this.isComputerTurn = true;
        this.isGameActive = true;
        this.updateLevelDisplay();
        this.showAllCells();
    }

    /**
     * Generate random sequence for the game
     */
    generateSequence() {
        // Generate 30 random numbers (0-8) for the entire game
        for (let i = 0; i < 30; i++) {
            this.sequence.push(Math.floor(Math.random() * 9));
        }
    }

    /**
     * Play the computer's sequence
     */
    playSequence() {
        this.isComputerTurn = true;
        this.isGameActive = false;
        this.sequenceIndex = 0;

        this.intervalId = setInterval(() => {
            if (this.sequenceIndex >= this.level) {
                clearInterval(this.intervalId);
                this.endComputerTurn();
                return;
            }

            this.showAllCells();

            setTimeout(() => {
                const cellIndex = this.sequence[this.sequenceIndex];
                this.hideCell(cellIndex);
                this.sequenceIndex++;
            }, 200);

        }, 800);
    }

    /**
     * End computer's turn and start player's turn
     */
    endComputerTurn() {
        this.showAllCells();
        this.isComputerTurn = false;
        this.isGameActive = true;
    }

    /**
     * Handle cell click by player
     */
    handleCellClick(index) {
        if (!this.isGameActive || this.isComputerTurn) return;

        this.playerInput.push(index);
        this.hideCell(index);

        setTimeout(() => this.showAllCells(), 200);

        this.checkPlayerInput();
    }

    /**
     * Check if player's input is correct
     */
    checkPlayerInput() {
        const currentIndex = this.playerInput.length - 1;
        const expectedIndex = this.sequence[currentIndex];

        // Check if the last input is correct
        if (this.playerInput[currentIndex] !== expectedIndex) {
            this.endGame(false);
            return;
        }

        // Check if player completed the level
        if (this.playerInput.length === this.level) {
            this.levelUp();
        }
    }

    /**
     * Level up and continue to next round
     */
    levelUp() {
        this.level++;
        this.playerInput = [];
        this.updateLevelDisplay();

        setTimeout(() => {
            this.playSequence();
        }, 1000);
    }

    /**
     * End the game
     */
    endGame(won) {
        this.isGameActive = false;

        if (!won) {
            this.levelDisplay.textContent = `Game Over! Final Level: ${this.level}`;
            this.addToLeaderboard(this.playerName, this.level);
        }
    }

    /**
     * Hide a specific cell
     */
    hideCell(index) {
        if (this.cellImages[index]) {
            this.cellImages[index].style.display = 'none';
        }
    }

    /**
     * Show all cells
     */
    showAllCells() {
        this.cellImages.forEach(img => {
            if (img) img.style.display = 'block';
        });
    }

    /**
     * Update level display
     */
    updateLevelDisplay() {
        this.levelDisplay.textContent = `Level: ${this.level}`;
    }

    /**
     * Add score to leaderboard
     */
    addToLeaderboard(name, score) {
        this.leaderboardData.push({ name, score });
        this.sortLeaderboard(false);
        this.renderLeaderboard();
    }

    /**
     * Sort leaderboard by score
     */
    sortLeaderboard(ascending = true) {
        this.leaderboardData.sort((a, b) => {
            return ascending ? a.score - b.score : b.score - a.score;
        });
    }

    /**
     * Render leaderboard table
     */
    renderLeaderboard() {
        const tableBody = document.querySelector('.table-data');

        let html = '';
        this.leaderboardData.forEach((entry, index) => {
            html += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${this.escapeHtml(entry.name)}</td>
                    <td>${entry.score}</td>
                </tr>
            `;
        });

        tableBody.innerHTML = html;
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Global functions for sorting (called from HTML)
let gameInstance;

function sortScoresDesc() {
    if (gameInstance) {
        gameInstance.sortLeaderboard(false);
        gameInstance.renderLeaderboard();
    }
}

function sortScoresAsc() {
    if (gameInstance) {
        gameInstance.sortLeaderboard(true);
        gameInstance.renderLeaderboard();
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    gameInstance = new MemoryGame();
});
