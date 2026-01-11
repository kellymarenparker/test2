class Person{
    constructor(name, games, sympathy, awesome) {
        this.name = name;
        this.games = games;
        this.sympathy = sympathy;
        this.awesome = awesome;
        this.id = `${name.replaceAll(" ", "").toLowerCase()}`;

        this.score = this.calculateScore();
        this.currentRank = 0;

        this.link = null;
    }

    calculateScore() {
        let totalPoints = 0;
        this.games.forEach(game => {
            totalPoints += points(this.name, game.person2, game.quantity);
        });
        totalPoints = totalPoints + this.sympathy + this.awesome;
        return totalPoints;
    }
}

class Game{
    constructor(person1, person2, type, quantity, dates) {
        this.person1 = person1;
        this.person2 = person2;
        this.type = type;
        this.quantity = quantity;
        this.dates = dates;
    }
}

function points(name, p2, quantity){
    let currentPoints = 0
    if (quantity == 1) {
        if (name === "Ira D") {
            currentPoints = 3;
        } else {
            currentPoints = 4;
        }
    } else if (quantity == 2) {
        if (name === "Ira D") {
            currentPoints = 6;
        } else {
            currentPoints = 7;
        }
    }else {
        if (name === "Ira D") {
            currentPoints = (6 + (2*(quantity-2)));

        } else {
            currentPoints = (7 + (2*(quantity-2)));
        }
    }
    if (p2 == "Ira D"){
        currentPoints += quantity;
    }
    return currentPoints;
    }






const playerNames = [
    "Alex G", "Amy L", "Andrew H", "Brad J", "Brandon Y", "Chris B",
    "David F", "David G", "Derek J", "Eric D", "Eddie H", "Eric P",
    "Ira D", "Jana C", "Jessy R", "Jodi H", "Jon N", "John R",
    "Katherine F", "Mikey B", "Roxy N", "Scott U", "Sid S", "Steve M"
];

const playerList = playerNames.map(name => new Person(name, [], 0, 0));


const playerMap = {};
playerList.forEach(player => {
    playerMap[player.name] = player;
});


function addOrMergeGame(player, otherPlayer, type, date) {
    const existingGame = player.games.find(g =>
        g.type === type &&
        g.person2 === otherPlayer
    );

    if (existingGame) {
        existingGame.quantity += 1;
        existingGame.dates.push(date);
    } else {
        player.games.push(
            new Game(player.name, otherPlayer, type, 1, [date])
        );
    }
}

//GAMES PROCESSING
fetch("events.txt")
    .then(res => res.text())
    .then(processEvents)
    .catch(err => console.error(err));


function processEvents(text) {
    const lines = text
        .split("\n")
        .map(l => l.trim())
        .filter(l => l && !l.startsWith("#"));

    lines.forEach(line => {
        const parts = line.split(",");

        const date = parts[0];
        const type = parts[1];

        if (type === "game") {
            handleGame(date, parts[2], parts[3], parts[4]);
        }

        else if (type === "sympathy") {
            handleSympathy(parts[2]);
        }

        else if (type === "bonus") {
            handleBonus(parts[2], Number(parts[3]));
        }
    });

    finalizeScores();
}


function handleGame(date, p1Name, p2Name, gameType) {
    const p1 = playerMap[p1Name];
    const p2 = playerMap[p2Name];

    if (!p1 || !p2) {
        console.warn("Unknown player:", p1Name, p2Name);
        return;
    }

    addOrMergeGame(p1, p2.name, gameType, date);
    addOrMergeGame(p2, p1.name, gameType, date);
}


function handleSympathy(playerName) {
    const player = playerMap[playerName];
    if (!player) return;

    player.sympathy += 1;
}


function handleBonus(playerName, points) {
    const player = playerMap[playerName];
    if (!player) return;

    player.awesome += points;
}

function finalizeScores() {
    playerList.forEach(player => {
        player.score = player.calculateScore();
    });

    playerList.sort((a, b) => b.score - a.score);
    playerList.forEach((player, index) => {
        player.currentRank = index + 1;
    });

    renderRanking();
}


let selectedPlayerLink = null;


document.addEventListener("DOMContentLoaded", () => {

const ranking = document.getElementById("ranking_HTML");
const details = document.getElementById("playerDetails");

function renderRanking() {
    ranking.innerHTML = "";

    playerList.forEach(player => {
        const li = document.createElement("li");
        const link = document.createElement("a");

        link.id = player.id;
        link.href = "#";
        link.textContent = `${player.name} (${player.score} points)`;

        player.link = link;


        li.appendChild(link);
        ranking.appendChild(li);

    
        link.addEventListener("click", (e) => {
            e.preventDefault(); 

            if (selectedPlayerLink) {
                selectedPlayerLink.classList.remove("playerSelected");
            }

            playerList.forEach(p => 
                p.link.classList.remove("p2Singles", "p2Doubles")
            );


            link.classList.add("playerSelected");
            selectedPlayerLink = link;

            player.games.forEach(game => {
                const p2Player = playerList.find(p => p.name === game.person2);
                if (!p2Player) {
                    throw new Error(`Player not found: ${game.person2}`);
                }

                if (game.type === "d") {
                    p2Player.link.classList.add("p2Doubles");
                } else {
                    p2Player.link.classList.add("p2Singles");
                }
            })

            showPlayerDetails(player);

        });

    });
}


function showPlayerDetails(player) {
    details.style.display = "block";
    let gamePointsTotal = 0;
    details.innerHTML = `
        <h2>${player.name}</h2>

        <p><strong>Games:</strong></p>
        <ul>
            ${player.games.map(game => {
                const gameText = game.type === "d" 
                    ? `Doubles with <span class="playerNameDoubles">${game.person2}</span>` 
                    : `Singles against <span class="playerNameSingles">${game.person2}</span>`;

                const gamePoints = points(
                    player.name,
                    game.person2,
                    game.quantity
                );

                gamePointsTotal += gamePoints;
                return `<li>${gameText} (x${game.quantity})
                 — <em>${gamePoints} pts</em> 
                 </li>`;
            }).join("")}
            
        </ul>

        <p><strong>Points Earned From Games:</strong> ${gamePointsTotal}</p>
        <p><strong>Sympathy Points:</strong> ${player.sympathy}</p>
        <p><strong>Awesomeness Points:</strong> ${player.awesome}</p>
        <p><strong>Overall Total Points:</strong> ${gamePointsTotal + player.sympathy + player.awesome}</p>
        <p><strong>Current Rank:</strong> ${player.currentRank}</p>
    `;
}
})