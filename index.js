
const MAX_ROUNDS = 12;
let gameState = {
    active: false,
    round: 1,
    players: [] 
};

// --- INIT ---
window.onload = function() {
    const savedState = localStorage.getItem('callkeeper_state_12');
    if (savedState) {
        gameState = JSON.parse(savedState);
        if (gameState.active) {
            showGameScreen();
            renderGame();
        }
    }
};

// --- START GAME ---
function startGame(e) {
    e.preventDefault();
    
    const p1 = document.getElementById('p1-name').value;
    const p2 = document.getElementById('p2-name').value;
    const p3 = document.getElementById('p3-name').value;
    const p4 = document.getElementById('p4-name').value;

    gameState = {
        active: true,
        round: 1,
        players: [
            { name: p1, score: 0, history: [] },
            { name: p2, score: 0, history: [] },
            { name: p3, score: 0, history: [] },
            { name: p4, score: 0, history: [] }
        ]
    };

    saveState();
    showGameScreen();
    renderGame();
}

// --- UI TOGGLING ---
function showGameScreen() {
    document.getElementById('setup-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    document.getElementById('round-indicator').classList.remove('hidden');
    document.getElementById('reset-btn').classList.remove('hidden');
}

function resetGame() {
    if(confirm("Are you sure you want to delete all data and start over?")) {
        localStorage.removeItem('callkeeper_state_12');
        location.reload();
    }
}

// --- RENDERING ---
function renderGame() {
    // 1. Top Navbar Round Info
    document.getElementById('current-round-display').innerText = gameState.round > MAX_ROUNDS ? "Done" : gameState.round;

    // 2. Scoreboard Cards
    const sbContainer = document.getElementById('scoreboard');
    sbContainer.innerHTML = '';
    
    gameState.players.forEach((p) => {
        const scoreClass = p.score < 0 ? 'score-neg' : 'score-pos';
        
        sbContainer.innerHTML += `
            <div class="score-card">
                <div class="player-name-small">${p.name}</div>
                <div class="score-value ${scoreClass}">${p.score.toFixed(1)}</div>
            </div>
        `;
    });

    // 3. Input Section Labels
    document.getElementById('input-round-num').innerText = gameState.round;
    const inputRows = document.getElementById('input-rows');
    inputRows.innerHTML = '';

    if (gameState.round <= MAX_ROUNDS) {
        gameState.players.forEach((p, idx) => {
            inputRows.innerHTML += `
                <div class="input-row">
                    <label>${p.name}</label>
                    <input type="number" id="bid-${idx}" placeholder="Bid">
                    <input type="number" id="won-${idx}" placeholder="Won">
                </div>
            `;
        });
        document.getElementById('input-section').classList.remove('hidden');
        document.getElementById('game-over-msg').classList.add('hidden');
    } else {
        // Game Over State
        document.getElementById('input-section').classList.add('hidden');
        document.getElementById('game-over-msg').classList.remove('hidden');
    }

    // 4. History Table
    gameState.players.forEach((p, idx) => {
        document.getElementById(`hist-th-${idx+1}`).innerText = p.name.substring(0, 3); 
    });

    const histBody = document.getElementById('history-body');
    histBody.innerHTML = '';

    const historyLen = gameState.players[0].history.length;

    for (let r = 0; r < historyLen; r++) {
        let rowHtml = `<tr>`;
        rowHtml += `<td>${r + 1}</td>`;
        
        gameState.players.forEach(p => {
            const h = p.history[r];
            const color = h.score < 0 ? 'score-neg' : 'score-pos';
            rowHtml += `<td class="${color}">${h.score}</td>`;
        });
        
        rowHtml += `</tr>`;
        histBody.innerHTML += rowHtml; 
    }
}

// --- CORE LOGIC ---
function submitRound() {
    const bids = [];
    const wons = [];
    
    // Validation
    for(let i=0; i<4; i++) {
        const b = document.getElementById(`bid-${i}`).value;
        const w = document.getElementById(`won-${i}`).value;
        if(b === '' || w === '') {
            alert("Please fill in all fields.");
            return;
        }
        bids.push(parseFloat(b));
        wons.push(parseFloat(w));
    }

    // Calculate Scores
    gameState.players.forEach((p, idx) => {
        const bid = bids[idx];
        const won = wons[idx];
        let roundScore = 0;

        if (won < bid) {
            roundScore = -bid;
        } else {
            roundScore = bid + ((won - bid) * 0.1);
        }

        p.score += roundScore;
        p.history.push({ bid: bid, won: won, score: parseFloat(roundScore.toFixed(1)) });
    });

    gameState.round++;
    saveState();
    renderGame();
    window.scrollTo(0, 0);
}

function saveState() {
    localStorage.setItem('callkeeper_state_12', JSON.stringify(gameState));
}
