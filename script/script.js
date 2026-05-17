class SudokuEngine {
    isValid(board, r, c, n) {
        for (let i = 0; i < 9; i++) {
            if (board[r][i] === n || board[i][c] === n ||
                board[3 * Math.floor(r / 3) + Math.floor(i / 3)][3 * Math.floor(c / 3) + i % 3] === n) return false;
        }
        return true;
    }
    solve(board) {
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (board[r][c] === 0) {
                    let nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
                    for (let n of nums) {
                        if (this.isValid(board, r, c, n)) {
                            board[r][c] = n;
                            if (this.solve(board)) return true;
                            board[r][c] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }
    generate(emptyCells) {
        let board = Array.from({ length: 9 }, () => Array(9).fill(0));
        this.solve(board);
        let puzzle = board.map(row => [...row]);
        let count = emptyCells;
        while (count > 0) {
            let r = Math.floor(Math.random() * 9), c = Math.floor(Math.random() * 9);
            if (puzzle[r][c] !== 0) { puzzle[r][c] = 0; count--; }
        }
        return puzzle;
    }
}

const engine = new SudokuEngine();
let selectedTile = null, errors = 0, seconds = 0, timer;

function newGame() {
    const diff = document.getElementById('difficulty').value;
    const board = engine.generate(parseInt(diff));
    const grid = document.getElementById('grid');
    grid.innerHTML = '';
    errors = 0; document.getElementById('errors').innerText = `0 / 3`;
    clearInterval(timer); seconds = 0; startTimer();

    for (let boxRow = 0; boxRow < 3; boxRow++) {
        for (let boxCol = 0; boxCol < 3; boxCol++) {
            const subGrid = document.createElement('div');
            subGrid.className = 'sub-grid';
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    const r = boxRow * 3 + i;
                    const c = boxCol * 3 + j;
                    let t = document.createElement('div');
                    t.className = 'tile';
                    if (board[r][c] !== 0) {
                        t.innerText = board[r][c];
                        t.classList.add('fixed');
                    } else {
                        t.onclick = () => {
                            if (selectedTile) selectedTile.classList.remove('selected');
                            selectedTile = t; t.classList.add('selected');
                        };
                    }
                    t.dataset.r = r; t.dataset.c = c;
                    subGrid.appendChild(t);
                }
            }
            grid.appendChild(subGrid);
        }
    }
}

document.querySelectorAll('.num-btn').forEach(btn => {
    btn.onclick = () => {
        if (!selectedTile || selectedTile.classList.contains('fixed')) return;
        let val = btn.dataset.val;
        selectedTile.innerText = val;
        let r = parseInt(selectedTile.dataset.r), c = parseInt(selectedTile.dataset.c);

        if (checkMoveLegal(r, c, val)) {
            selectedTile.classList.remove('error');
            checkWin();
        } else {
            selectedTile.classList.add('error');
            errors++;
            document.getElementById('errors').innerText = `${errors} / 3`;
            if (errors >= 3) {
                setTimeout(() => {
                    alert("للأسف ارتكبت 3 أخطاء! انتهت اللعبة.");
                    newGame();
                }, 100);
            }
        }
    };
});

function checkMoveLegal(r, c, val) {
    const tiles = document.querySelectorAll('.tile');
    for (let t of tiles) {
        let tr = parseInt(t.dataset.r), tc = parseInt(t.dataset.c);
        if (t.innerText == val && !t.classList.contains('error')) {
            if (tr === r && tc !== c) return false;
            if (tc === c && tr !== r) return false;
            if (Math.floor(tr / 3) === Math.floor(r / 3) && Math.floor(tc / 3) === Math.floor(c / 3) && (tr !== r || tc !== c)) return false;
        }
    }
    return true;
}

function deleteNum() {
    if (selectedTile && !selectedTile.classList.contains('fixed')) {
        selectedTile.innerText = '';
        selectedTile.classList.remove('error');
    }
}

function checkWin() {
    const tiles = [...document.querySelectorAll('.tile')];
    if (tiles.every(t => t.innerText !== '' && !t.classList.contains('error'))) {
        clearInterval(timer); alert("عبقري! لقد حللت اللغز.");
    }
}

function startTimer() {
    timer = setInterval(() => {
        seconds++;
        let m = Math.floor(seconds / 60).toString().padStart(2, '0'), s = (seconds % 60).toString().padStart(2, '0');
        document.getElementById('timer').innerText = `${m}:${s}`;
    }, 1000);
}

newGame();