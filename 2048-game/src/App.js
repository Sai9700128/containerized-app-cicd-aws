import React, { useState, useEffect, useCallback } from 'react';

const Game2048 = () => {
  const [grid, setGrid] = useState([]);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [showMessage, setShowMessage] = useState(false);

  const size = 4;

  // Inline styles to ensure they work properly
  const styles = {
    container: {
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      textAlign: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      color: '#776e65',
      margin: 0,
      padding: '20px',
      boxSizing: 'border-box'
    },
    gameWrapper: {
      background: 'rgba(255, 255, 255, 0.95)',
      borderRadius: '20px',
      padding: '30px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
      backdropFilter: 'blur(10px)',
      maxWidth: '600px',
      width: '100%'
    },
    title: {
      fontSize: '3.5em',
      fontWeight: 'bold',
      color: '#776e65',
      marginBottom: '10px',
      textShadow: '2px 2px 4px rgba(0, 0, 0, 0.1)',
      margin: '0 0 10px 0'
    },
    subtitle: {
      fontSize: '1.2em',
      color: '#8f7a66',
      marginBottom: '20px'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '30px',
      gap: '20px',
      flexWrap: 'wrap'
    },
    scoreContainer: {
      background: '#bbada0',
      borderRadius: '10px',
      padding: '15px 20px',
      color: 'white',
      minWidth: '120px'
    },
    scoreLabel: {
      fontSize: '0.9em',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      marginBottom: '5px'
    },
    scoreValue: {
      fontSize: '1.8em',
      fontWeight: 'bold'
    },
    newGameBtn: {
      background: '#8f7a66',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      padding: '15px 25px',
      fontSize: '1.1em',
      fontWeight: 'bold',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    gameContainer: {
      position: 'relative',
      background: '#bbada0',
      borderRadius: '15px',
      padding: '15px',
      margin: '0 auto',
      width: '500px',
      height: '500px',
      maxWidth: '100%'
    },
    gridContainer: {
      position: 'absolute',
      zIndex: 1,
      width: '100%',
      height: '100%'
    },
    gridRow: {
      display: 'flex',
      marginBottom: '15px'
    },
    gridCell: {
      width: '107px',
      height: '107px',
      background: 'rgba(238, 228, 218, 0.35)',
      borderRadius: '10px',
      marginRight: '15px'
    },
    tileContainer: {
      position: 'absolute',
      zIndex: 2,
      width: '100%',
      height: '100%'
    },
    tile: {
      width: '107px',
      height: '107px',
      borderRadius: '10px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '2.5em',
      fontWeight: 'bold',
      position: 'absolute',
      transition: 'all 0.15s ease-in-out',
      lineHeight: '1'
    },
    gameMessage: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      borderRadius: '15px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 100
    },
    messageText: {
      fontSize: '3em',
      fontWeight: 'bold',
      marginBottom: '20px'
    },
    tryAgainBtn: {
      background: '#8f7a66',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      padding: '15px 30px',
      fontSize: '1.2em',
      fontWeight: 'bold',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    instructions: {
      marginTop: '30px',
      color: '#8f7a66',
      fontSize: '1.1em',
      lineHeight: '1.6',
      maxWidth: '500px'
    }
  };

  // Tile colors
  const getTileStyle = (value) => {
    const baseStyle = { ...styles.tile };
    
    switch (value) {
      case 2: return { ...baseStyle, background: '#eee4da', color: '#776e65' };
      case 4: return { ...baseStyle, background: '#ede0c8', color: '#776e65' };
      case 8: return { ...baseStyle, background: '#f2b179', color: '#f9f6f2' };
      case 16: return { ...baseStyle, background: '#f59563', color: '#f9f6f2' };
      case 32: return { ...baseStyle, background: '#f67c5f', color: '#f9f6f2' };
      case 64: return { ...baseStyle, background: '#f65e3b', color: '#f9f6f2' };
      case 128: return { ...baseStyle, background: '#edcf72', color: '#f9f6f2', fontSize: '2em' };
      case 256: return { ...baseStyle, background: '#edcc61', color: '#f9f6f2', fontSize: '2em' };
      case 512: return { ...baseStyle, background: '#edc850', color: '#f9f6f2', fontSize: '2em' };
      case 1024: return { ...baseStyle, background: '#edc53f', color: '#f9f6f2', fontSize: '1.8em' };
      case 2048: return { ...baseStyle, background: '#edc22e', color: '#f9f6f2', fontSize: '1.8em', boxShadow: '0 0 30px 10px rgba(243, 215, 116, 0.4)' };
      case 4096: return { ...baseStyle, background: '#3c3a32', color: '#f9f6f2', fontSize: '1.6em' };
      default: return baseStyle;
    }
  };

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

  const handleNewGame = () => {
    initializeGame();
  };

  const handleTryAgain = () => {
    initializeGame();
  };

  return (
    <div style={styles.container}>
      <div style={styles.gameWrapper}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={styles.title}>2048</h1>
          <p style={styles.subtitle}>Join the tiles, get to 2048!</p>
        </div>

        <div style={styles.header}>
          <div style={styles.scoreContainer}>
            <div style={styles.scoreLabel}>Score</div>
            <div style={styles.scoreValue}>{score}</div>
          </div>
          <div style={styles.scoreContainer}>
            <div style={styles.scoreLabel}>Best</div>
            <div style={styles.scoreValue}>{bestScore}</div>
          </div>
          <button
            onClick={handleNewGame}
            style={styles.newGameBtn}
            onMouseEnter={(e) => {
              e.target.style.background = '#9f8a76';
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#8f7a66';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            New Game
          </button>
        </div>

        <div style={styles.gameContainer}>
          {/* Grid Background */}
          <div style={styles.gridContainer}>
            {Array(4).fill(0).map((_, i) => (
              <div key={i} style={styles.gridRow}>
                {Array(4).fill(0).map((_, j) => (
                  <div 
                    key={j} 
                    style={{
                      ...styles.gridCell,
                      marginRight: j === 3 ? '0' : '15px'
                    }}
                  ></div>
                ))}
              </div>
            ))}
          </div>

          {/* Tiles */}
          <div style={styles.tileContainer}>
            {grid.map((row, i) =>
              row.map((cell, j) => {
                if (cell === 0) return null;
                return (
                  <div
                    key={`${i}-${j}-${cell}`}
                    style={{
                      ...getTileStyle(cell),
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
            <div style={{
              ...styles.gameMessage,
              background: gameWon ? 'rgba(237, 194, 46, 0.9)' : 'rgba(238, 228, 218, 0.9)',
              color: gameWon ? 'white' : '#776e65'
            }}>
              <div style={styles.messageText}>
                {gameWon ? 'You Win!' : 'Game Over!'}
              </div>
              <button
                onClick={handleTryAgain}
                style={styles.tryAgainBtn}
                onMouseEnter={(e) => {
                  e.target.style.background = '#9f8a76';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#8f7a66';
                }}
              >
                Try Again
              </button>
            </div>
          )}
        </div>

        <div style={styles.instructions}>
          <strong>How to play:</strong> Use your arrow keys to move the tiles. When two tiles with the same number touch, they merge into one! Try to reach the 2048 tile to win!<br/><br/>
          <strong>Controls:</strong> Arrow Keys (Desktop) | Swipe (Mobile)
        </div>
      </div>
    </div>
  );
};

export default Game2048;