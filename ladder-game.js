// Game State
const players = [
    { name: '민영', avatar: '👩' },
    { name: '현진', avatar: '👨' },
    { name: '가인', avatar: '👧' },
    { name: '세은', avatar: '👩‍🦰' }
];

let currentGame = {
    mapping: [],
    results: [],
    timestamp: null
};

// Start Game
function startGame() {
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('ladderScreen').style.display = 'block';
    
    generateLadder();
    currentGame.timestamp = new Date();
}

// Generate Ladder
function generateLadder() {
    const canvas = document.getElementById('ladderCanvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    const width = canvas.width;
    const height = canvas.height;
    const numPlayers = 4;
    const spacing = width / (numPlayers + 1);
    const numLevels = 8;
    const levelHeight = height / (numLevels + 1);
    
    // Generate random mapping
    currentGame.mapping = generateRandomMapping();
    
    // Generate random horizontal lines
    const horizontalLines = [];
    for (let level = 1; level <= numLevels; level++) {
        const numLines = Math.floor(Math.random() * 2) + 1;
        for (let i = 0; i < numLines; i++) {
            const start = Math.floor(Math.random() * (numPlayers - 1));
            horizontalLines.push({
                level: level,
                start: start,
                end: start + 1
            });
        }
    }
    
    // Draw vertical lines
    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 3;
    
    for (let i = 0; i < numPlayers; i++) {
        const x = spacing * (i + 1);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }
    
    // Draw horizontal lines
    ctx.strokeStyle = '#764ba2';
    horizontalLines.forEach(line => {
        const y = levelHeight * line.level;
        const x1 = spacing * (line.start + 1);
        const x2 = spacing * (line.end + 1);
        
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
    });
    
    // Generate results (1 fail, 3 survived)
    const results = ['Survived', 'Survived', 'Survived', '꽝'];
    currentGame.results = shuffleArray(results);
}

// Generate random mapping
function generateRandomMapping() {
    const indices = [0, 1, 2, 3];
    return shuffleArray(indices);
}

// Shuffle array
function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

// Reveal Results
function revealResults() {
    const resultBoxes = document.querySelectorAll('.result-box');
    
    resultBoxes.forEach((box, index) => {
        setTimeout(() => {
            const content = box.querySelector('.result-content');
            const result = currentGame.results[index];
            
            content.textContent = result;
            content.classList.remove('hidden');
            
            if (result === '꽝') {
                content.classList.add('fail');
            } else {
                content.classList.add('survived');
            }
        }, index * 300);
    });
    
    setTimeout(() => {
        showFinalResults();
    }, 1500);
}

// Show Final Results
function showFinalResults() {
    document.getElementById('ladderScreen').style.display = 'none';
    document.getElementById('resultScreen').style.display = 'block';
    
    const finalResults = document.getElementById('finalResults');
    finalResults.innerHTML = '';
    
    players.forEach((player, index) => {
        const resultIndex = currentGame.mapping[index];
        const result = currentGame.results[resultIndex];
        const isFail = result === '꽝';
        
        const resultItem = document.createElement('div');
        resultItem.className = `result-item ${isFail ? 'fail' : 'survived'}`;
        resultItem.innerHTML = `
            <div class="result-player">
                <span class="player-avatar-small">${player.avatar}</span>
                <span>${player.name}</span>
            </div>
            <div class="result-status ${isFail ? 'fail' : 'survived'}">
                ${result}
            </div>
        `;
        finalResults.appendChild(resultItem);
    });
    
    // Save to history
    saveToHistory();
}

// Save to History
function saveToHistory() {
    const history = JSON.parse(localStorage.getItem('ladderGameHistory') || '[]');
    
    const gameRecord = {
        timestamp: currentGame.timestamp,
        results: players.map((player, index) => {
            const resultIndex = currentGame.mapping[index];
            return {
                name: player.name,
                avatar: player.avatar,
                result: currentGame.results[resultIndex]
            };
        })
    };
    
    history.unshift(gameRecord);
    
    // Keep only last 20 games
    if (history.length > 20) {
        history.pop();
    }
    
    localStorage.setItem('ladderGameHistory', JSON.stringify(history));
}

// Show History
function showHistory() {
    const modal = document.getElementById('historyModal');
    const historyList = document.getElementById('historyList');
    
    const history = JSON.parse(localStorage.getItem('ladderGameHistory') || '[]');
    
    if (history.length === 0) {
        historyList.innerHTML = '<div class="empty-history">아직 게임 기록이 없습니다</div>';
    } else {
        historyList.innerHTML = history.map((game, index) => {
            const date = new Date(game.timestamp);
            const dateStr = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
            
            return `
                <div class="history-item">
                    <div class="history-header">
                        <span>게임 #${history.length - index}</span>
                        <span>${dateStr}</span>
                    </div>
                    <div class="history-results">
                        ${game.results.map(r => `
                            <div class="history-result-row">
                                <span>${r.avatar} ${r.name}</span>
                                <span style="color: ${r.result === '꽝' ? '#ff6b6b' : '#51cf66'}; font-weight: 600;">
                                    ${r.result}
                                </span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }
    
    modal.style.display = 'flex';
}

// Close History
function closeHistory() {
    document.getElementById('historyModal').style.display = 'none';
}

// Clear History
function clearHistory() {
    if (confirm('모든 게임 기록을 삭제하시겠습니까?')) {
        localStorage.removeItem('ladderGameHistory');
        closeHistory();
        alert('기록이 삭제되었습니다.');
    }
}

// Share Result
function shareResult() {
    const results = players.map((player, index) => {
        const resultIndex = currentGame.mapping[index];
        const result = currentGame.results[resultIndex];
        return `${player.avatar} ${player.name}: ${result}`;
    }).join('\n');
    
    const shareText = `🎯 사다리 게임 결과\n\n${results}\n\n게임 시간: ${new Date(currentGame.timestamp).toLocaleString()}`;
    
    if (navigator.share) {
        navigator.share({
            title: '사다리 게임 결과',
            text: shareText
        }).catch(() => {
            copyToClipboard(shareText);
        });
    } else {
        copyToClipboard(shareText);
    }
}

// Copy to Clipboard
function copyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    
    try {
        document.execCommand('copy');
        alert('결과가 클립보드에 복사되었습니다!');
    } catch (err) {
        alert('복사에 실패했습니다.');
    }
    
    document.body.removeChild(textarea);
}

// Reset Game
function resetGame() {
    document.getElementById('resultScreen').style.display = 'none';
    document.getElementById('ladderScreen').style.display = 'none';
    document.getElementById('startScreen').style.display = 'block';
    
    // Reset result boxes
    document.querySelectorAll('.result-content').forEach(content => {
        content.textContent = '?';
        content.className = 'result-content hidden';
    });
    
    currentGame = {
        mapping: [],
        results: [],
        timestamp: null
    };
}

// Close modal on outside click
window.onclick = function(event) {
    const modal = document.getElementById('historyModal');
    if (event.target === modal) {
        closeHistory();
    }
}
