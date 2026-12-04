const setup = document.querySelector("#setup");
const game = document.querySelector("#game");
const result = document.querySelector("#result");
const secretInput = document.querySelector("#secret");
const guessInput = document.querySelector("#guess");
const hint = document.querySelector("#hint");

const maxGuesses = 20;
let playerSecret;
let computerSecret;
let playerGuesses;
let computerGuesses;
let computerWinTurn;
let computerLow;
let computerHigh;
let playerScore = Number(sessionStorage.getItem("playerScore")) || 0;
let computerScore = Number(sessionStorage.getItem("computerScore")) || 0;

function randomNumber() {
  return Math.floor(Math.random() * 101);
}

function getComputerGuess() {
  if (computerGuesses === computerWinTurn - 1) {
    return playerSecret;
  }

  const guessesToLeave = computerWinTurn - computerGuesses - 2;
  const possibleGuesses = [];

  for (let guess = computerLow; guess <= computerHigh; guess++) {
    if (guess === playerSecret) continue;

    const nextLow = guess < playerSecret ? guess + 1 : computerLow;
    const nextHigh = guess > playerSecret ? guess - 1 : computerHigh;

    if (nextHigh - nextLow >= guessesToLeave) {
      possibleGuesses.push(guess);
    }
  }

  const middle = (computerLow + computerHigh) / 2;
  possibleGuesses.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));

  const nearbyGuesses = possibleGuesses.slice(0, 3);
  return nearbyGuesses[Math.floor(Math.random() * nearbyGuesses.length)];
}

function updateScores() {
  document.querySelector("#player-score").textContent = playerScore;
  document.querySelector("#computer-score").textContent = computerScore;
  sessionStorage.setItem("playerScore", playerScore);
  sessionStorage.setItem("computerScore", computerScore);
}

function updateCounts() {
  document.querySelector("#player-count").textContent = `${playerGuesses} / ${maxGuesses}`;
  document.querySelector("#computer-count").textContent = `${computerGuesses} / ${maxGuesses}`;
}

function endGame(message, winner) {
  if (winner === "you") playerScore++;
  if (winner === "computer") computerScore++;
  updateScores();
  game.hidden = true;
  result.hidden = false;
  document.querySelector("#result-text").textContent = message;
  document.querySelector("#answer").textContent = `Computer number: ${computerSecret}`;
}

updateScores();

document.querySelector("#start-form").addEventListener("submit", (event) => {
  event.preventDefault();

  playerSecret = Number(secretInput.value);
  computerSecret = randomNumber();
  playerGuesses = 0;
  computerGuesses = 0;
  computerLow = 0;
  computerHigh = 100;
  computerWinTurn = Math.floor(Math.random() * 8) + 8;

  updateCounts();
  hint.textContent = "";
  setup.hidden = true;
  result.hidden = true;
  game.hidden = false;
  guessInput.value = "";
  guessInput.focus();
});

document.querySelector("#guess-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const guess = Number(guessInput.value);
  playerGuesses++;
  const playerFound = guess === computerSecret;
  let playerHint;
  if (playerFound) playerHint = "Correct";
  else if (guess < computerSecret) playerHint = "Higher";
  else playerHint = "Lower";

  const computerGuess = getComputerGuess();
  computerGuesses++;
  const computerFound = computerGuess === playerSecret;
  let computerHint;
  if (computerFound) computerHint = "found it";
  else if (computerGuess < playerSecret) {
    computerHint = "higher";
    computerLow = computerGuess + 1;
  } else {
    computerHint = "lower";
    computerHigh = computerGuess - 1;
  }

  updateCounts();
  hint.textContent = `You: ${playerHint} | Computer: ${computerGuess} (${computerHint})`;
  guessInput.value = "";

  if (playerFound && computerFound) endGame("Tie");
  else if (playerFound) endGame("You win", "you");
  else if (computerFound) endGame("Computer wins", "computer");
  else if (playerGuesses === maxGuesses) endGame("No winner");
  else guessInput.focus();
});

document.querySelector("#again").addEventListener("click", () => {
  result.hidden = true;
  setup.hidden = false;
  secretInput.value = "";
  secretInput.focus();
});
