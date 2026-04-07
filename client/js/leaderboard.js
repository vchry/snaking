export function updateLeaderboard(playerName, snake, bots) {
  const list = document.getElementById("leaderboardList");
  if (!list) return;

  // 1. Gather all players (you + bots)
  let players = [{ 
    name: playerName, 
    score: Math.floor(snake.maxLength) 
  }];

  bots.forEach(b => {
    if (b.alive) {
      players.push({ 
        name: b.name, 
        score: Math.floor(b.maxLength) 
      });
    }
  });

  // 2. Sort by score (Highest first)
  players.sort((a, b) => b.score - a.score);

  // 3. Find your specific rank
  const playerRankIndex = players.findIndex(p => p.name === playerName);
  
  // 4. Clear the current UI
  list.innerHTML = "";

  // 5. Draw the Top 10
  const top10 = players.slice(0, 10);
  top10.forEach((p, i) => {
    const li = createLeaderboardItem(p, i, playerName);
    list.appendChild(li);
  });

  // 6. STICKY RANK LOGIC: 
  // If your rank is 10 or higher (meaning you aren't in the Top 10)
  if (playerRankIndex >= 10) {
    // Add a small visual divider
    const divider = document.createElement("li");
    divider.innerHTML = `<span style="width:100%; text-align:center; opacity: 0.5;">•••</span>`;
    divider.style.border = "none";
    list.appendChild(divider);

    // Add your rank at the very bottom
    const p = players[playerRankIndex];
    const li = createLeaderboardItem(p, playerRankIndex, playerName);
    
    // Add extra styling to make it look "sticky" or highlighted
    li.style.backgroundColor = "rgba(0, 255, 204, 0.15)";
    li.style.marginTop = "2px";
    list.appendChild(li);
  }
}

/**
 * Generates the List Item HTML
 */
function createLeaderboardItem(p, index, localPlayerName) {
  const li = document.createElement("li");
  
  // Alignment styling to match your screenshot
  li.style.display = "flex";
  li.style.justifyContent = "space-between";
  li.style.padding = "4px 8px";

  const isLocalPlayer = p.name === localPlayerName;
  const rankPrefix = (index === 0) ? "👑 " : `${index + 1}. `;

  li.innerHTML = `
    <span>${rankPrefix}${p.name}</span>
    <span>${p.score}</span>
  `;

  if (isLocalPlayer) {
    li.style.color = "#00ffcc";
    li.style.fontWeight = "bold";
  }

  return li;
}