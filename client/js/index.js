document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("usernameInput");

  const adjectives = [
    "Dark",
    "Shadow",
    "Silent",
    "Toxic",
    "Fierce",
    "Savage",
    "Rapid",
    "Ghost",
    "Wild",
    "Deadly",
  ];

  const nouns = [
    "Hunter",
    "Ninja",
    "Slayer",
    "Viper",
    "Phantom",
    "Warrior",
    "Predator",
    "Beast",
    "King",
    "Reaper",
  ];

  function generateName() {
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    // 30% chance to add number
    if (Math.random() < 0.3) {
      const num = Math.floor(Math.random() * 10);
      return `${adj}${noun}${num}`;
    }
    return adj + noun;
  }

  // 🔥 ALWAYS SET NAME ON LOAD
  let savedName = localStorage.getItem("username");

  if (!savedName || savedName.trim() === "") {
    savedName = generateName();
    localStorage.setItem("username", savedName);
  }

  input.value = savedName;

  // ✏️ Allow editing
  input.addEventListener("input", () => {
    localStorage.setItem("username", input.value.trim());
  });

  // ▶ Play button
  window.play = function () {
    let name = input.value.trim();

    if (!name) {
      name = generateName();
      localStorage.setItem("username", name);
    }

    window.location.href = "game.html";
  };
});
