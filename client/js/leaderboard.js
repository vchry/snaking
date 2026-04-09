export function updateLeaderboard(playerName, snake, bots) {
  const list = document.getElementById("leaderboardList");
  if (!list) return;

  // 📱 Detect mobile
  const isMobile = window.innerWidth <= 768;

  // 1. Gather all players (you + bots)
  let players = [
    {
      name: playerName,
      score: Math.floor(snake.maxLength),
    },
  ];

  bots.forEach((b) => {
    if (b.alive) {
      players.push({
        name: b.name,
        score: Math.floor(b.maxLength),
      });
    }
  });

  // 2. Sort by score (Highest first)
  players.sort((a, b) => b.score - a.score);

  // 3. Find your rank
  const playerRankIndex = players.findIndex((p) => p.name === playerName);

  // 4. Clear UI
  list.innerHTML = "";

  // ===============================
  // 📱 MOBILE VIEW (Top 3 + YOU)
  // ===============================
  if (isMobile) {
    const top3 = players.slice(0, 3);

    // Render Top 3
    top3.forEach((p, i) => {
      const li = createLeaderboardItem(p, i, playerName);
      list.appendChild(li);
    });

    // If player NOT in top 3 → show sticky rank
    if (playerRankIndex >= 3) {
      // Divider
      const divider = document.createElement("li");
      divider.innerHTML = `<span style="width:100%; text-align:center; opacity:0.5;">•••</span>`;
      divider.style.border = "none";
      list.appendChild(divider);

      // Player row
      const p = players[playerRankIndex];
      const li = createLeaderboardItem(p, playerRankIndex, playerName);

      li.style.backgroundColor = "rgba(0, 255, 204, 0.15)";
      li.style.marginTop = "2px";

      list.appendChild(li);
    }

    return; // 🔥 stop here for mobile
  }

  // ===============================
  // 🖥 DESKTOP VIEW (Top 10)
  // ===============================
  const top10 = players.slice(0, 10);

  top10.forEach((p, i) => {
    const li = createLeaderboardItem(p, i, playerName);
    list.appendChild(li);
  });

  // Sticky player if not in top 10
  if (playerRankIndex >= 10) {
    const divider = document.createElement("li");
    divider.innerHTML = `<span style="width:100%; text-align:center; opacity:0.5;">•••</span>`;
    divider.style.border = "none";
    list.appendChild(divider);

    const p = players[playerRankIndex];
    const li = createLeaderboardItem(p, playerRankIndex, playerName);

    li.style.backgroundColor = "rgba(0, 255, 204, 0.15)";
    li.style.marginTop = "2px";

    list.appendChild(li);
  }
}

/**
 * Creates leaderboard row
 */
function createLeaderboardItem(p, index, localPlayerName) {
  const li = document.createElement("li");

  li.style.display = "flex";
  li.style.justifyContent = "space-between";
  li.style.padding = "4px 8px";

  const isLocalPlayer = p.name === localPlayerName;

  // 👑 Rank logic
  let rankPrefix;
  if (index === 0) {
    rankPrefix = "👑 ";
  } else {
    rankPrefix = `${index + 1}. `;
  }

  li.innerHTML = `
    <span>${rankPrefix}${p.name}</span>
    <span>${p.score}</span>
  `;

  // Highlight YOU
  if (isLocalPlayer) {
    li.style.color = "#00ffcc";
    li.style.fontWeight = "bold";
  }

  return li;
}
