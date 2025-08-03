import React, { useState, useEffect, useCallback } from 'react';

const Game2048 = () => {
  const [grid, setGrid] = useState([]);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [showMessage, setShowMessage] = useState(false);

  const size = 4;

  // Initialize grid
  const initializeGrid = useCallback(() => {
    const newGrid = Array(size).fill(null).map(() => Array(size).fill(0));
    return newGrid;
  }, []);

  // Add random tile
  const addRandomTile = useCallback((currentGrid) => {
    const emptyCells = [];
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (currentGrid[i][j] === 0) {
          emptyCells.push({ x: i, y: j });
        }
      }
    }

    if (emptyCells.length > 0) {
      const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      const newGrid = currentGrid.map(row => [...row]);
      newGrid[randomCell.x][randomCell.y] = Math.random() < 0.9 ? 2 : 4;
      return newGrid;
    }
    return currentGrid;
  }, []);

  // Initialize game
  const initializeGame = useCallback(() => {
    let newGrid = initializeGrid();
    newGrid = addRandomTile(newGrid);
    newGrid = addRandomTile(newGrid);
    setGrid(newGrid);
    setScore(0);
    setGameWon(false);
    setGameOver(false);
    setShowMessage(false);
  }, [initializeGrid, addRandomTile]);

  // Load best score from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('2048-best');
    if (saved) {
      setBestScore(parseInt(saved));
    }
    initializeGame();
  }, [initializeGame]);

  // Process line for movement
  const processLine = (line, reverse = false) => {
    let newLine = reverse ? [...line].reverse() : [...line];
    
    // Remove zeros
    newLine = newLine.filter(val => val !== 0);
    
    // Merge tiles
    let newScore = 0;
    for (let i = 0; i < newLine.length - 1; i++) {
      if (newLine[i] === newLine[i + 1]) {
        newLine[i] *= 2;
        newScore += newLine[i];
        newLine[i + 1] = 0;
      }
    }
    
    // Remove zeros again after merging
    newLine = newLine.filter(val => val !== 0);
    
    // Add zeros to the end
    while (newLine.length < size) {
      newLine.push(0);
    }
    
    if (reverse) newLine = newLine.reverse();
    return { line: newLine, score: newScore };
  };

  // Check if arrays are equal
  const arraysEqual = (a, b) => {
    return a.length === b.length && a.every((val, i) => val === b[i]);
  };

  // Move tiles
  const move = useCallback((direction) => {
    if (gameWon || gameOver) return;

    let moved = false;
    let totalScoreIncrease = 0;
    const newGrid = grid.map(row => [...row]);

    if (direction === 'left' || direction === 'right') {
      for (let i = 0; i < size; i++) {
        const result = processLine(newGrid[i], direction === 'right');
        if (!arraysEqual(newGrid[i], result.line)) {
          moved = true;
          totalScoreIncrease += result.score;
        }
        newGrid[i] = result.line;
      }
    } else {
      for (let j = 0; j < size; j++) {
        const column = [];
        for (let i = 0; i < size; i++) {
          column.push(newGrid[i][j]);
        }
        const result = processLine(column, direction === 'down');
        if (!arraysEqual(column, result.line)) {
          moved = true;
          totalScoreIncrease += result.score;
        }
        for (let i = 0; i < size; i++) {
          newGrid[i][j] = result.line[i];
        }
      }
    }

    if (moved) {
      const finalGrid = addRandomTile(newGrid);
      setGrid(finalGrid);
      setScore(prev => prev + totalScoreIncrease);
      
      // Check win condition
      const hasWon = finalGrid.some(row => row.some(cell => cell === 2048));
      if (hasWon && !gameWon) {
        setGameWon(true);
        setShowMessage(true);
      }
      
      // Check game over
      const isOver = checkGameOver(finalGrid);
      if (isOver) {
        setGameOver(true);
        setShowMessage(true);
      }
    }
  }, [grid, gameWon, gameOver, addRandomTile]);

  // Check if game is over
  const checkGameOver = (currentGrid) => {
    // Check for empty cells
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (currentGrid[i][j] === 0) return false;
      }
    }
    
    // Check for possible merges
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const current = currentGrid[i][j];
        if ((i < size - 1 && currentGrid[i + 1][j] === current) ||
            (j < size - 1 && currentGrid[i][j + 1] === current)) {
          return false;
        }
      }
    }
    
    return true;
  };

  // Update best score
  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      localStorage.setItem('2048-best', score.toString());
    }
  }, [score, bestScore]);

  // Keyboard event listener
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const direction = e.key.replace('Arrow', '').toLowerCase();
        move(direction);
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [move]);

  // Touch handling for mobile
  useEffect(() => {
    let startX, startY;
    const threshold = 30;

    const handleTouchStart = (e) => {
      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
    };

    const handleTouchEnd = (e) => {
      if (!startX || !startY) return;
      
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;
      
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (Math.abs(deltaX) > threshold) {
          move(deltaX > 0 ? 'right' : 'left');
        }
      } else {
        if (Math.abs(deltaY) > threshold) {
          move(deltaY > 0 ? 'down' : 'up');
        }
      }
      
      startX = null;
      startY = null;
    };

    document.addEventListener('touchstart', handleTouchStart);
    document.addEventListener('touchend', handleTouchEnd);
    
    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [move]);

  // Get tile color class
  const getTileClass = (value) => {
    if (value === 0) return '';
    return `tile-${value}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-purple-700 flex items-center justify-center p-4">
      <div className="bg-white bg-opacity-95 rounded-3xl p-8 shadow-2xl backdrop-blur-sm">
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold text-gray-700 mb-2 drop-shadow-sm">2048</h1>
          <p className="text-xl text-gray-600">Join the tiles, get to 2048!</p>
        </div>

        <div className="flex justify-between items-center mb-8 gap-4">
          <div className="bg-amber-600 text-white rounded-lg px-6 py-4 min-w-[120px]">
            <div className="text-sm font-bold uppercase mb-1">Score</div>
            <div className="text-2xl font-bold">{score}</div>
          </div>
          <div className="bg-amber-600 text-white rounded-lg px-6 py-4 min-w-[120px]">
            <div className="text-sm font-bold uppercase mb-1">Best</div>
            <div className="text-2xl font-bold">{bestScore}</div>
          </div>
          <button
            onClick={initializeGame}
            className="bg-amber-700 hover:bg-amber-800 text-white px-6 py-4 rounded-lg font-bold text-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            New Game
          </button>
        </div>

        <div className="relative bg-amber-600 rounded-2xl p-4 w-[500px] h-[500px] mx-auto">
          {/* Grid Background */}
          <div className="absolute inset-4 grid grid-cols-4 gap-4">
            {Array(16).fill(0).map((_, i) => (
              <div key={i} className="bg-amber-700 bg-opacity-50 rounded-lg"></div>
            ))}
          </div>

          {/* Tiles */}
          <div className="absolute inset-4">
            {grid.map((row, i) =>
              row.map((cell, j) => {
                if (cell === 0) return null;
                return (
                  <div
                    key={`${i}-${j}-${cell}`}
                    className={`absolute w-[107px] h-[107px] rounded-lg flex items-center justify-center font-bold text-4xl transition-all duration-150 ${getTileClass(cell)}`}
                    style={{
                      left: j * 122 + 'px',
                      top: i * 122 + 'px',
                    }}
                  >
                    {cell}
                  </div>
                );
              })
            )}
          </div>

          {/* Game Message Overlay */}
          {showMessage && (
            <div className={`absolute inset-0 rounded-2xl flex flex-col items-center justify-center z-50 ${
              gameWon ? 'bg-yellow-400 bg-opacity-90' : 'bg-gray-200 bg-opacity-90'
            }`}>
              <div className={`text-5xl font-bold mb-6 ${gameWon ? 'text-white' : 'text-gray-700'}`}>
                {gameWon ? 'You Win!' : 'Game Over!'}
              </div>
              <button
                onClick={initializeGame}
                className="bg-amber-700 hover:bg-amber-800 text-white px-8 py-4 rounded-lg font-bold text-xl transition-all duration-300"
              >
                Try Again
              </button>
            </div>
          )}
        </div>

        <div className="text-center mt-8 text-gray-600 text-lg leading-relaxed max-w-[500px]">
          <strong>How to play:</strong> Use your arrow keys to move the tiles. When two tiles with the same number touch, they merge into one! Try to reach the 2048 tile to win!<br/><br/>
          <strong>Controls:</strong> Arrow Keys (Desktop) | Swipe (Mobile)
        </div>
      </div>

      <style jsx>{`
        .tile-2 { background: #eee4da; color: #776e65; }
        .tile-4 { background: #ede0c8; color: #776e65; }
        .tile-8 { background: #f2b179; color: #f9f6f2; }
        .tile-16 { background: #f59563; color: #f9f6f2; }
        .tile-32 { background: #f67c5f; color: #f9f6f2; }
        .tile-64 { background: #f65e3b; color: #f9f6f2; }
        .tile-128 { background: #edcf72; color: #f9f6f2; font-size: 2rem; }
        .tile-256 { background: #edcc61; color: #f9f6f2; font-size: 2rem; }
        .tile-512 { background: #edc850; color: #f9f6f2; font-size: 2rem; }
        .tile-1024 { background: #edc53f; color: #f9f6f2; font-size: 1.8rem; }
        .tile-2048 { background: #edc22e; color: #f9f6f2; font-size: 1.8rem; box-shadow: 0 0 30px 10px rgba(243, 215, 116, 0.4); }
        .tile-4096 { background: #3c3a32; color: #f9f6f2; font-size: 1.6rem; }

        @media (max-width: 640px) {
          .tile-128, .tile-256, .tile-512 { font-size: 1.5rem; }
          .tile-1024, .tile-2048 { font-size: 1.2rem; }
          .tile-4096 { font-size: 1rem; }
        }
      `}</style>
    </div>
  );
};

export default Game2048;