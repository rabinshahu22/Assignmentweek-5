import { useState, useEffect, useCallback } from "react";
import GameBoard from "./components/GameBoard";
import Keyboard from "./components/Keyboard";
import "./App.css";

const ANSWER_LIST = [
  "APPLE", "BRAVE", "CHAIR", "DREAM", "EARTH",
  "FLAME", "GRAPE", "HOUSE", "JUICE", "KNIFE",
  "LEMON", "MOUSE", "NIGHT", "OCEAN", "PIANO",
  "QUEEN", "ROBOT", "SMILE", "TIGER", "WATER"
];

const VALID_WORDS = new Set([
  ...ANSWER_LIST,
  "ABOUT", "ABOVE", "ACTOR", "AFTER", "AGAIN",
  "ALERT", "ALIVE", "ANGEL", "BEACH", "BEGIN",
  "BLACK", "BLOOD", "BRAIN", "BREAD", "BREAK",
  "BRICK", "BUILD", "CLOUD", "CLEAN", "CLEAR",
  "CLOCK", "CLOSE", "COLOR", "COUNT", "COURT",
  "COVER", "CRAZY", "DANCE", "DEATH", "DRINK",
  "DRIVE", "EARLY", "ENJOY", "FAITH", "FIELD",
  "FIGHT", "FINAL", "FIRST", "FRESH", "FRUIT",
  "GIANT", "GLASS", "GREAT", "GREEN", "GROUP",
  "GUESS", "HAPPY", "HEART", "HORSE", "HOTEL",
  "HUMAN", "IMAGE", "JUDGE", "LAUGH", "LEARN",
  "LIGHT", "MAGIC", "MONEY", "MUSIC", "PLANT",
  "POWER", "QUICK", "QUIET", "RADIO", "RIVER",
  "ROUND", "SHARE", "SLEEP", "SMALL", "SMART",
  "SNAKE", "SOUND", "SPACE", "SPORT", "START",
  "STONE", "STORY", "STUDY", "SUGAR", "TABLE",
  "TEACH", "THINK", "THREE", "TODAY", "TOUCH",
  "TRAIN", "TRUST", "WORLD", "WRITE", "YOUNG"
]);

function getRandomWord() {
  return ANSWER_LIST[
    Math.floor(Math.random() * ANSWER_LIST.length)
  ];
}

// Check the guessed letters
function evaluateGuess(guess, solution) {
  const result = Array(5).fill("absent");
  const remaining = solution.split("");

  // First check correct positions
  for (let i = 0; i < 5; i++) {
    if (guess[i] === solution[i]) {
      result[i] = "correct";
      remaining[i] = null;
    }
  }

  // Then check letters in different positions
  for (let i = 0; i < 5; i++) {
    if (result[i] === "correct") continue;

    const position = remaining.indexOf(guess[i]);

    if (position !== -1) {
      result[i] = "present";
      remaining[position] = null;
    }
  }

  return result;
}

// Update keyboard colors
function getKeyboardStatuses(guesses, results) {
  const statuses = {};

  const priority = {
    absent: 1,
    present: 2,
    correct: 3
  };

  guesses.forEach((guess, index) => {
    guess.split("").forEach((letter, letterIndex) => {
      const newStatus = results[index][letterIndex];
      const oldStatus = statuses[letter];

      if (!oldStatus || priority[newStatus] > priority[oldStatus]) {
        statuses[letter] = newStatus;
      }
    });
  });

  return statuses;
}

function App() {
  const [solutionWord, setSolutionWord] = useState(getRandomWord);
  const [currentGuess, setCurrentGuess] = useState("");
  const [pastGuesses, setPastGuesses] = useState([]);
  const [results, setResults] = useState([]);
  const [gameStatus, setGameStatus] = useState("IN_PROGRESS");
  const [message, setMessage] = useState("");

  const keyStatuses = getKeyboardStatuses(pastGuesses, results);

  const handleKeyPress = useCallback((key) => {
    if (gameStatus !== "IN_PROGRESS") return;

    if (key === "BACKSPACE") {
      setCurrentGuess((prev) => prev.slice(0, -1));
      setMessage("");
      return;
    }

    if (key === "ENTER") {
      if (currentGuess.length !== 5) {
        setMessage("Enter a 5-letter word!");
        return;
      }

      if (!VALID_WORDS.has(currentGuess)) {
        setMessage("Not a valid word!");
        return;
      }

      const evaluated = evaluateGuess(currentGuess, solutionWord);

      const newGuesses = [...pastGuesses, currentGuess];

      setPastGuesses(newGuesses);
      setResults([...results, evaluated]);
      setCurrentGuess("");
      setMessage("");

      if (currentGuess === solutionWord) {
        setGameStatus("WON");
        setMessage("Congratulations! You won!");
      } else if (newGuesses.length === 6) {
        setGameStatus("LOST");
        setMessage(`Game Over! The word was ${solutionWord}.`);
      }

      return;
    }

    if (/^[A-Z]$/.test(key) && currentGuess.length < 5) {
      setCurrentGuess((prev) => prev + key);
      setMessage("");
    }
  }, [gameStatus, currentGuess, solutionWord, pastGuesses, results]);

  // Physical keyboard support
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.ctrlKey || event.altKey || event.metaKey) return;

      if (event.key === "Backspace") {
        event.preventDefault();
        handleKeyPress("BACKSPACE");
      } else if (event.key === "Enter") {
        event.preventDefault();
        handleKeyPress("ENTER");
      } else if (/^[a-zA-Z]$/.test(event.key)) {
        handleKeyPress(event.key.toUpperCase());
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyPress]);

  // Start a new game
  function restartGame() {
    setSolutionWord(getRandomWord());
    setCurrentGuess("");
    setPastGuesses([]);
    setResults([]);
    setGameStatus("IN_PROGRESS");
    setMessage("");
  }

  return (
    <div className="app-container">

      <header className="header">
        <h2>WORDLE</h2>

        <button className="restart-button" onClick={restartGame}>
          ↻ New Game
        </button>
      </header>

      <main className="game-container">

        <h1>Wordle Game</h1>

        <p className="subtitle">
          Guess the hidden five-letter word in six attempts.
        </p>

        <div className="instructions">
          <span className="green-label">Green = Correct</span>
          <span className="yellow-label">Yellow = Present</span>
          <span className="gray-label">Gray = Absent</span>
        </div>

        <GameBoard
          guesses={pastGuesses}
          currentGuess={currentGuess}
          results={results}
        />

        <div className="message">
          {message || "Enter your guess"}
        </div>

        <Keyboard
          onKeyPress={handleKeyPress}
          keyStatuses={keyStatuses}
        />

        <p className="attempt-counter">
          Attempts: {pastGuesses.length} / 6
        </p>

      </main>

      {gameStatus !== "IN_PROGRESS" && (
        <div className="modal-overlay">
          <div className="modal">

            <h2>
              {gameStatus === "WON" ? "🎉 You Won!" : "Game Over!"}
            </h2>

            <p>
              {gameStatus === "WON"
                ? "Congratulations! You guessed correctly."
                : "You have used all six attempts."}
            </p>

            <h3>Correct Word: {solutionWord}</h3>

            <button onClick={restartGame} className="play-again-button">
              Play Again
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;