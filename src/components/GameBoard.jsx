import Row from "./Row";

function GameBoard({ guesses, currentGuess, results }) {
  return (
    <div className="game-board">
      {Array.from({ length: 6 }, (_, index) => (
        <Row
          key={index}
          guess={
            guesses[index] ||
            (index === guesses.length ? currentGuess : "")
          }
          result={results[index] || []}
        />
      ))}
    </div>
  );
}

export default GameBoard;