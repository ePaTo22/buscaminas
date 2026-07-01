class Buscaminas {
    constructor() {
        this.difficulties = {
            easy: { rows: 9, cols: 9, mines: 10 },
            medium: { rows: 16, cols: 16, mines: 40 },
            hard: { rows: 20, cols: 20, mines: 99 }
        };
        this.currentDifficulty = null;
        this.board = [];
        this.gameOver = false;
        this.firstClick = true;
        this.flaggedCount = 0;
        this.flagMode = false;
        this.startTime = null;
        this.timer = null;
        this.seconds = 0;
        this.eventsBound = false;
        
        this.bindMainScreenEvents();
        window.addEventListener('resize', () => {
            if (this.currentDifficulty) {
                this.setOptimalCellSize(this.difficulties[this.currentDifficulty]);
            }
        });
    }

    bindMainScreenEvents() {
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentDifficulty = e.currentTarget.dataset.difficulty;
                this.showGameScreen();
                this.initGame();
            });
        });
    }

    showGameScreen() {
        document.getElementById('mainScreen').style.display = 'none';
        document.getElementById('gameScreen').style.display = 'block';
        if (!this.eventsBound) {
            this.bindGameEvents();
            this.eventsBound = true;
        }
    }

    showMainScreen() {
        document.getElementById('gameScreen').style.display = 'none';
        document.getElementById('mainScreen').style.display = 'block';
        this.stopTimer();
    }

    bindGameEvents() {
        document.getElementById('homeBtn').addEventListener('click', () => {
            this.showMainScreen();
        });

        document.getElementById('faceBtn').addEventListener('click', () => {
            this.initGame();
        });

        document.getElementById('flagBtn').addEventListener('click', () => {
            this.flagMode = !this.flagMode;
            this.updateFlagModeButton();
        });

        document.getElementById('board').addEventListener('click', (e) => {
            if (e.target.classList.contains('cell')) {
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                this.handleCellClick(row, col);
            }
        });

        document.getElementById('board').addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (e.target.classList.contains('cell')) {
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                this.handleCellClick(row, col, true);
            }
        });
    }

    initGame() {
        const config = this.difficulties[this.currentDifficulty];
        this.board = Array(config.rows).fill().map(() => 
            Array(config.cols).fill().map(() => ({
                mine: false,
                revealed: false,
                flagged: false,
                adjacentMines: 0
            }))
        );
        this.gameOver = false;
        this.firstClick = true;
        this.flaggedCount = 0;
        this.flagMode = false;
        this.seconds = 0;
        this.stopTimer();
        this.updateMineCounter();
        this.updateTimeCounter();
        this.updateFace('😊');
        this.updateStatus('Elegí una casilla para empezar.');
        this.updateFlagModeButton();
        this.renderBoard();
    }

    startTimer() {
        this.startTime = Date.now();
        this.timer = setInterval(() => {
            this.seconds = Math.floor((Date.now() - this.startTime) / 1000);
            if (this.seconds > 999) this.seconds = 999;
            this.updateTimeCounter();
        }, 1000);
    }

    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    updateMineCounter() {
        const config = this.difficulties[this.currentDifficulty];
        const count = Math.max(0, config.mines - this.flaggedCount);
        document.getElementById('mineCounter').textContent = count.toString().padStart(3, '0');
    }

    updateTimeCounter() {
        document.getElementById('timeCounter').textContent = this.seconds.toString().padStart(3, '0');
    }

    updateFace(face) {
        document.getElementById('faceBtn').textContent = face;
    }

    updateStatus(message) {
        document.getElementById('statusText').textContent = message;
    }

    updateFlagModeButton() {
        const flagButton = document.getElementById('flagBtn');
        flagButton.classList.toggle('active', this.flagMode);
        flagButton.setAttribute('aria-pressed', String(this.flagMode));
        flagButton.title = this.flagMode ? 'Modo bandera activado' : 'Modo bandera desactivado';
    }

    isInsideBoard(row, col) {
        const config = this.difficulties[this.currentDifficulty];
        return row >= 0 && row < config.rows && col >= 0 && col < config.cols;
    }

    getNeighbors(row, col) {
        const neighbors = [];
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                if (i === 0 && j === 0) continue;
                const newRow = row + i;
                const newCol = col + j;
                if (this.isInsideBoard(newRow, newCol)) {
                    neighbors.push([newRow, newCol]);
                }
            }
        }
        return neighbors;
    }

    placeMines(excludeRow, excludeCol) {
        const config = this.difficulties[this.currentDifficulty];
        const safeCells = new Set([
            `${excludeRow},${excludeCol}`,
            ...this.getNeighbors(excludeRow, excludeCol).map(([row, col]) => `${row},${col}`)
        ]);
        const availableCells = [];

        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                if (!safeCells.has(`${row},${col}`)) {
                    availableCells.push([row, col]);
                }
            }
        }

        for (let i = availableCells.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [availableCells[i], availableCells[j]] = [availableCells[j], availableCells[i]];
        }

        availableCells.slice(0, config.mines).forEach(([row, col]) => {
            this.board[row][col].mine = true;
        });

        this.calculateAdjacentMines();
    }

    calculateAdjacentMines() {
        const config = this.difficulties[this.currentDifficulty];
        
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                if (!this.board[row][col].mine) {
                    let count = 0;
                    this.getNeighbors(row, col).forEach(([newRow, newCol]) => {
                        if (this.board[newRow][newCol].mine) {
                            count++;
                        }
                    });
                    this.board[row][col].adjacentMines = count;
                }
            }
        }
    }

    renderBoard() {
        const config = this.difficulties[this.currentDifficulty];
        const boardElement = document.getElementById('board');
        boardElement.innerHTML = '';
        boardElement.style.setProperty('--cols', config.cols);
        boardElement.setAttribute('aria-label', `Tablero de ${config.rows} por ${config.cols}`);
        
        this.setOptimalCellSize(config);
        
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                const cell = document.createElement('button');
                cell.className = 'cell';
                cell.type = 'button';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                const cellData = this.board[row][col];
                cell.setAttribute('aria-label', this.getCellLabel(row, col));
                
                if (cellData.flagged) {
                    cell.classList.add('flagged');
                } else if (cellData.revealed) {
                    cell.classList.add('revealed');
                    if (cellData.mine) {
                        cell.classList.add('mine');
                        cell.textContent = '💣';
                    } else if (cellData.adjacentMines > 0) {
                        cell.textContent = cellData.adjacentMines;
                        cell.classList.add(`num-${cellData.adjacentMines}`);
                    }
                }
                
                boardElement.appendChild(cell);
            }
        }
    }

    getCellLabel(row, col) {
        const cell = this.board[row][col];
        const position = `Fila ${row + 1}, columna ${col + 1}`;
        if (cell.flagged) return `${position}: marcada con bandera`;
        if (!cell.revealed) return `${position}: oculta`;
        if (cell.mine) return `${position}: mina`;
        if (cell.adjacentMines === 0) return `${position}: casilla vacía`;
        return `${position}: ${cell.adjacentMines} minas alrededor`;
    }
    
    setOptimalCellSize(config) {
        const isMobile = window.innerWidth <= 768;
        const boardElement = document.getElementById('board');
        const screenWidth = window.innerWidth;
        const padding = isMobile ? 40 : 80;
        const availableWidth = screenWidth - padding;
        const optimalCellSize = Math.floor(availableWidth / config.cols);
        const cellSize = isMobile ? Math.max(15, Math.min(30, optimalCellSize)) : 30;
        boardElement.style.setProperty('--cell-size', `${cellSize}px`);
        boardElement.style.setProperty('--cell-font-size', `${Math.max(10, cellSize * 0.6)}px`);
    }

    handleCellClick(row, col, isRightClick = false) {
        if (this.gameOver) return;
        
        const cell = this.board[row][col];
        
        if (isRightClick || this.flagMode) {
            if (!cell.revealed) {
                cell.flagged = !cell.flagged;
                this.flaggedCount += cell.flagged ? 1 : -1;
                this.updateMineCounter();
                this.updateStatus(cell.flagged ? 'Bandera colocada.' : 'Bandera quitada.');
            }
        } else {
            if (cell.flagged) return;
            if (cell.revealed) {
                this.revealChord(row, col);
                this.renderBoard();
                return;
            }
            
            if (this.firstClick) {
                this.placeMines(row, col);
                this.firstClick = false;
                this.startTimer();
                this.updateStatus('Juego en curso.');
            }
            
            if (cell.mine) {
                this.gameOver = true;
                this.stopTimer();
                this.revealAllMines();
                this.updateFace('😵');
                this.updateStatus('Perdiste. Tocá la cara para reiniciar.');
            } else {
                this.revealCell(row, col);
                if (this.checkWin()) {
                    this.gameOver = true;
                    this.stopTimer();
                    this.updateFace('😎');
                    this.updateStatus('Ganaste. Todas las minas quedaron marcadas.');
                }
            }
        }
        
        this.renderBoard();
    }

    revealCell(row, col) {
        const config = this.difficulties[this.currentDifficulty];
        if (row < 0 || row >= config.rows || col < 0 || col >= config.cols) return;
        
        const cell = this.board[row][col];
        if (cell.revealed || cell.flagged || cell.mine) return;
        
        cell.revealed = true;
        
        if (cell.adjacentMines === 0) {
            this.getNeighbors(row, col).forEach(([newRow, newCol]) => this.revealCell(newRow, newCol));
        }
    }

    revealChord(row, col) {
        const cell = this.board[row][col];
        if (!cell.revealed || cell.adjacentMines === 0) return;

        const neighbors = this.getNeighbors(row, col);
        const flaggedNeighbors = neighbors.filter(([newRow, newCol]) => this.board[newRow][newCol].flagged).length;
        if (flaggedNeighbors !== cell.adjacentMines) return;

        for (const [newRow, newCol] of neighbors) {
            const neighbor = this.board[newRow][newCol];
            if (neighbor.flagged || neighbor.revealed) continue;

            if (neighbor.mine) {
                this.gameOver = true;
                this.stopTimer();
                this.revealAllMines();
                this.updateFace('😵');
                this.updateStatus('Perdiste. Había una bandera mal puesta.');
                return;
            }

            this.revealCell(newRow, newCol);
        }

        if (this.checkWin()) {
            this.gameOver = true;
            this.stopTimer();
            this.updateFace('😎');
            this.updateStatus('Ganaste. Todas las minas quedaron marcadas.');
        }
    }

    revealAllMines() {
        const config = this.difficulties[this.currentDifficulty];
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                if (this.board[row][col].mine) {
                    this.board[row][col].revealed = true;
                }
            }
        }
    }

    checkWin() {
        const config = this.difficulties[this.currentDifficulty];
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                const cell = this.board[row][col];
                if (!cell.mine && !cell.revealed) {
                    return false;
                }
            }
        }
        
        // Auto-flag all remaining mines when winning
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                const cell = this.board[row][col];
                if (cell.mine && !cell.flagged) {
                    cell.flagged = true;
                    this.flaggedCount++;
                }
            }
        }
        this.updateMineCounter();
        
        return true;
    }
}

new Buscaminas();
