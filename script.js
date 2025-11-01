const ROWS = 3;
const COLS = 3;
const SYMBOLS_COUNT = {
    '🍒': 4,
    '🍋': 4,
    '🍊': 4,
    '🍉': 3,
    '🍇': 3,
    '🍀': 2
};
const SYMBOL_VALUES = {
    '🍒': 2,
    '🍋': 3,
    '🍊': 4,
    '🍉': 5,
    '🍇': 10,
    '🍀': 20
};

const spinButton = document.getElementById('spinButton');
const resultDiv = document.getElementById('result');
const balanceDisplay = document.getElementById("balanceDisplay");
const betInput = document.getElementById("betInput");
const linesInput = document.getElementById("linesInput");
const controls = document.getElementById("controls");
const pointsDisplay = document.getElementById("pointsDisplay");

let balance = 100;
let points = 0;

const spin = () => {
    const symbols = [];
    for (const [symbol, count] of Object.entries(SYMBOLS_COUNT)) {
        for (let i = 0; i < count; i++) {
            symbols.push(symbol);
        }
    }

    const reels = [];
    for (let i = 0; i < COLS; i++) {
        reels.push([]);
        const reelSymbols = [...symbols];
        for (let j = 0; j < ROWS; j++) {
            const randomIndex = Math.floor(Math.random() * reelSymbols.length);
            reels[i].push(reelSymbols[randomIndex]);
            reelSymbols.splice(randomIndex, 1);
        }
    }
    return reels;
};

const transpose = (reels) => {
    const rows = [];
    for (let i = 0; i < ROWS; i++) {
        rows.push([]);
        for (let j = 0; j < COLS; j++) {
            rows[i].push(reels[j][i]);
        }
    }
    return rows;
};

const getWinnings = (rows, bet, lines) => {
    let winnings = 0;
    for (let row = 0; row < lines; row++) {
        const symbols = rows[row];
        let allSame = true;
        for (const symbol of symbols) {
            if (symbol !== symbols[0]) {
                allSame = false;
                break;
            }
        }
        if (allSame) {
            winnings += bet * SYMBOL_VALUES[symbols[0]];
            points += SYMBOL_VALUES[symbols[0]];
        }
    }
    return winnings;
};

const displayRows = (rows) => {
    return rows.map(row => 
        row.map(symbol => `<span class="reel">${symbol}</span>`).join(" ")
    ).join("<br>");
};

const updateBalanceUI = () => {
    balanceDisplay.textContent = balance;
};

const updatePointsUI = () => {
    pointsDisplay.textContent = points;
};

spinButton.addEventListener("click", () => {
    const bet = parseInt(betInput.value);
    const lines = parseInt(linesInput.value);

    if (isNaN(bet)) {
        winningsResult.innerHTML = `<p>Invalid bet amount!</p>`;
        return;
    }
    if (isNaN(lines) || lines < 1 || lines > 3) {
        winningsResult.innerHTML = `<p>Invalid number of lines (1-3 only)!</p>`;
        return;
    }

    if (balance < bet * lines) {
        winningsResult.innerHTML = `<p>Insufficient balance!</p>`;
        return;
    }

    balance -= bet * lines;
    const reels = spin();
    const rows = transpose(reels);

    const reel1Symbols = document.getElementById('reel1');
    const reel2Symbols = document.getElementById('reel2');
    const reel3Symbols = document.getElementById('reel3');

    reel1Symbols.innerHTML = reels[0].map(symbol => `<span>${symbol}</span>`).join('');
    reel2Symbols.innerHTML = reels[1].map(symbol => `<span>${symbol}</span>`).join('');
    reel3Symbols.innerHTML = reels[2].map(symbol => `<span>${symbol}</span>`).join('');

    const symbolHeight = 100;
    const spinDuration = 2000;

    const reel1Spin = Math.floor(Math.random() * 3) + 1;
    const reel2Spin = Math.floor(Math.random() * 3) + 1;
    const reel3Spin = Math.floor(Math.random() * 3) + 1;

    reel1Symbols.style.top = `-${(reel1Spin) * symbolHeight}px`;
    reel2Symbols.style.top = `-${(reel2Spin) * symbolHeight}px`;
    reel3Symbols.style.top = `-${(reel3Spin) * symbolHeight}px`;

    setTimeout(() => {
        const finalRows = [
            [reels[0][reel1Spin], reels[1][reel2Spin], reels[2][reel3Spin]]
        ];
        const winnings = getWinnings(finalRows, bet, lines);
        balance += winnings;

        winningsResult.innerHTML = `<p><strong>You won:</strong> $${winnings}</p>`;
        updateBalanceUI();
        updatePointsUI();

        if (balance <= 0) {
            updateLeaderboard();
            const gameOverModal = document.getElementById('gameOverModal');
            gameOverModal.style.display = 'block';
            const playAgainButton = document.getElementById('playAgainButton');
            playAgainButton.onclick = () => {
                location.reload();
            };
            spinButton.disabled = true;
            betInput.disabled = true;
            linesInput.disabled = true;
            return;
        }
        else {
            spinButton.disabled = false;
            betInput.disabled = false;
            linesInput.disabled = false;
            spinButton.innerText = 'Spin';
        }
        if (balance >= 80) {
            balanceDisplay.textContent = `${balance}`;
            controls.style.backgroundColor = "green";
        }
        else if (balance >= 50) {
            balanceDisplay.textContent = `${balance}`;
            controls.style.backgroundColor = "yellow";
            controls.style.color = "black";
        }
         else if (balance >= 10){
            balanceDisplay.textContent = `${balance}`;
            controls.style.backgroundColor = "orange";
            controls.style.color = "black";
        }
        else {
            balanceDisplay.textContent = `${balance}`;
            controls.style.backgroundColor = "red";
            controls.style.color = "white";
        }
    }, spinDuration);
});

// Initialize balance display
updateBalanceUI();

const settingsButton = document.getElementById('settingsButton');
const settingsModal = document.getElementById('settingsModal');
const closeButton = document.getElementsByClassName('close-button')[0];

settingsButton.onclick = function() {
    settingsModal.style.display = 'block';
}

closeButton.onclick = function() {
    settingsModal.style.display = 'none';
}

window.onclick = function(event) {
    if (event.target == settingsModal) {
        settingsModal.style.display = 'none';
    }
}

const darkModeToggle = document.getElementById('darkModeToggle');
darkModeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark-mode');
});

const leaderboardButton = document.getElementById('leaderboardButton');
const leaderboardModal = document.getElementById('leaderboardModal');
const closeLeaderboardButton = leaderboardModal.getElementsByClassName('close-button')[0];
const leaderboardList = document.getElementById('leaderboardList');

let leaderboard = [];

function updateLeaderboard() {
    leaderboard.push(points);
    leaderboard.sort((a, b) => b - a);
    leaderboard = leaderboard.slice(0, 10);
    leaderboardList.innerHTML = leaderboard.map(score => `<li>${score}</li>`).join('');
}

leaderboardButton.onclick = function() {
    leaderboardModal.style.display = 'block';
}

closeLeaderboardButton.onclick = function() {
    leaderboardModal.style.display = 'none';
}

const bounceTablesButton = document.getElementById('bounceTablesButton');
const bounceTablesModal = document.getElementById('bounceTablesModal');
const closeBounceTablesButton = bounceTablesModal.getElementsByClassName('close-button')[0];
const startBounceTablesButton = document.getElementById('startBounceTablesButton');
const bounceTablesCanvas = document.getElementById('bounceTablesCanvas');
const bounceTablesScore = document.getElementById('bounceTablesScore');
const ctx = bounceTablesCanvas.getContext('2d');

let ball = {
    x: bounceTablesCanvas.width / 2,
    y: bounceTablesCanvas.height / 2,
    radius: 10,
    dx: 2,
    dy: -2
};

let paddle = {
    x: bounceTablesCanvas.width / 2 - 50,
    y: bounceTablesCanvas.height - 20,
    width: 100,
    height: 10,
    dx: 0
};

let score = 0;
let gameStarted = false;

function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#0095DD';
    ctx.fill();
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.fillStyle = '#0095DD';
    ctx.fill();
    ctx.closePath();
}

function draw() {
    ctx.clearRect(0, 0, bounceTablesCanvas.width, bounceTablesCanvas.height);
    drawBall();
    drawPaddle();

    if (ball.x + ball.dx > bounceTablesCanvas.width - ball.radius || ball.x + ball.dx < ball.radius) {
        ball.dx = -ball.dx;
    }

    if (ball.y + ball.dy < ball.radius) {
        ball.dy = -ball.dy;
    } else if (ball.y + ball.dy > bounceTablesCanvas.height - ball.radius) {
        if (ball.x > paddle.x && ball.x < paddle.x + paddle.width) {
            ball.dy = -ball.dy;
            score++;
            bounceTablesScore.textContent = score;
        } else {
            gameStarted = false;
            ball.x = bounceTablesCanvas.width / 2;
            ball.y = bounceTablesCanvas.height / 2;
            ball.dx = 2;
            ball.dy = -2;
            paddle.x = bounceTablesCanvas.width / 2 - 50;
            score = 0;
            bounceTablesScore.textContent = score;
        }
    }

    paddle.x += paddle.dx;

    if (paddle.x < 0) {
        paddle.x = 0;
    } else if (paddle.x + paddle.width > bounceTablesCanvas.width) {
        paddle.x = bounceTablesCanvas.width - paddle.width;
    }

    ball.x += ball.dx;
    ball.y += ball.dy;

    if (gameStarted) {
        requestAnimationFrame(draw);
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
        paddle.dx = -5;
    } else if (e.key === 'ArrowRight') {
        paddle.dx = 5;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        paddle.dx = 0;
    }
});

bounceTablesButton.onclick = function() {
    bounceTablesModal.style.display = 'block';
}

closeBounceTablesButton.onclick = function() {
    bounceTablesModal.style.display = 'none';
    gameStarted = false;
}

startBounceTablesButton.onclick = function() {
    if (!gameStarted) {
        gameStarted = true;
        draw();
    }
}