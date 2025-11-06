/**
 * AUIS Memory Sequence Puzzle
 * A beautiful memory game with stunning visuals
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
        this.score = 0;

        // Leaderboard data (persisted in localStorage)
        this.leaderboardData = this.loadLeaderboard();

        // DOM elements
        this.startBtn = document.getElementById('startBtn');
        this.levelDisplay = document.getElementById('turn');
        this.levelValue = document.getElementById('levelValue');
        this.scoreValue = document.getElementById('scoreValue');
        this.gridCells = document.querySelectorAll('.grid-cell');
        this.modal = document.getElementById('leaderboardModal');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.closeModalBtn = document.getElementById('closeModalBtn');
        this.finalLevelSpan = document.getElementById('finalLevel');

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

        this.playAgainBtn.addEventListener('click', () => {
            this.closeModal();
            setTimeout(() => this.startGame(), 300);
        });

        this.closeModalBtn.addEventListener('click', () => this.closeModal());

        // Close modal when clicking outside
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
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
        this.playerName = prompt("🎮 Enter your name to start:");

        while (!this.playerName || this.playerName.trim() === '') {
            this.playerName = prompt("⚠️ Name cannot be empty. Please enter your name:");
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
        this.score = 0;
        this.sequenceIndex = 0;
        this.isComputerTurn = true;
        this.isGameActive = true;
        this.updateDisplay();
        this.showAllCells();
    }

    /**
     * Generate random sequence for the game
     */
    generateSequence() {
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
        this.levelDisplay.textContent = '👀 Watch carefully...';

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
        this.levelDisplay.textContent = '✨ Your turn!';
    }

    /**
     * Handle cell click by player
     */
    handleCellClick(index) {
        if (!this.isGameActive || this.isComputerTurn) return;

        this.playerInput.push(index);
        this.hideCell(index);

        // Add click animation
        this.gridCells[index].style.transform = 'scale(0.9)';
        setTimeout(() => {
            this.gridCells[index].style.transform = '';
        }, 100);

        setTimeout(() => this.showAllCells(), 200);

        this.checkPlayerInput();
    }

    /**
     * Check if player's input is correct
     */
    checkPlayerInput() {
        const currentIndex = this.playerInput.length - 1;
        const expectedIndex = this.sequence[currentIndex];

        if (this.playerInput[currentIndex] !== expectedIndex) {
            this.endGame(false);
            return;
        }

        if (this.playerInput.length === this.level) {
            this.levelUp();
        }
    }

    /**
     * Level up and continue to next round
     */
    levelUp() {
        this.level++;
        this.score += 10;
        this.playerInput = [];
        this.updateDisplay();
        this.levelDisplay.textContent = '🎉 Level Up!';

        setTimeout(() => {
            this.playSequence();
        }, 1000);
    }

    /**
     * End the game
     */
    endGame(won) {
        this.isGameActive = false;
        this.score = (this.level - 1) * 10;

        if (!won) {
            this.levelDisplay.textContent = '❌ Wrong! Game Over';
            this.addToLeaderboard(this.playerName, this.level);

            setTimeout(() => {
                this.showModal();
            }, 1000);
        }
    }

    /**
     * Hide a specific cell
     */
    hideCell(index) {
        if (this.gridCells[index]) {
            this.gridCells[index].classList.add('hidden');
        }
    }

    /**
     * Show all cells
     */
    showAllCells() {
        this.gridCells.forEach(cell => {
            cell.classList.remove('hidden');
        });
    }

    /**
     * Update display elements
     */
    updateDisplay() {
        this.levelValue.textContent = this.level;
        this.scoreValue.textContent = this.score;
        this.levelDisplay.textContent = `Level ${this.level}`;
    }

    /**
     * Show modal popup
     */
    showModal() {
        this.finalLevelSpan.textContent = this.level;
        this.renderLeaderboard();
        this.modal.classList.add('active');
    }

    /**
     * Close modal popup
     */
    closeModal() {
        this.modal.classList.remove('active');
    }

    /**
     * Add score to leaderboard
     */
    addToLeaderboard(name, score) {
        this.leaderboardData.push({ name, score });
        this.sortLeaderboard(false);

        // Keep only top 10
        if (this.leaderboardData.length > 10) {
            this.leaderboardData = this.leaderboardData.slice(0, 10);
        }

        this.saveLeaderboard();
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

        if (this.leaderboardData.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="3" style="padding: 2rem;">No scores yet. Be the first!</td></tr>';
            return;
        }

        let html = '';
        this.leaderboardData.forEach((entry, index) => {
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '';
            html += `
                <tr>
                    <td>${medal || index + 1}</td>
                    <td>${this.escapeHtml(entry.name)}</td>
                    <td>${entry.score}</td>
                </tr>
            `;
        });

        tableBody.innerHTML = html;
    }

    /**
     * Load leaderboard from localStorage
     */
    loadLeaderboard() {
        try {
            const data = localStorage.getItem('auisMemoryLeaderboard');
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    }

    /**
     * Save leaderboard to localStorage
     */
    saveLeaderboard() {
        try {
            localStorage.setItem('auisMemoryLeaderboard', JSON.stringify(this.leaderboardData));
        } catch (e) {
            console.error('Could not save leaderboard:', e);
        }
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
