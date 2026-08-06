(() => {
  const canvas = document.getElementById('pong');
  const ctx = canvas.getContext('2d');
  const leftScoreEl = document.getElementById('leftScore');
  const rightScoreEl = document.getElementById('rightScore');
  const pauseHint = document.getElementById('pauseHint');
  const restartBtn = document.getElementById('restartBtn');

  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;

  const PADDLE_WIDTH = 12;
  const PADDLE_HEIGHT = 90;
  const PADDLE_SPEED = 6;
  const BALL_SIZE = 12;
  const WINNING_SCORE = 7;

  const state = {
    leftY: HEIGHT / 2 - PADDLE_HEIGHT / 2,
    rightY: HEIGHT / 2 - PADDLE_HEIGHT / 2,
    ballX: WIDTH / 2,
    ballY: HEIGHT / 2,
    ballSpeedX: 5,
    ballSpeedY: 3,
    leftScore: 0,
    rightScore: 0,
    paused: false,
    gameOver: false,
    winner: null,
  };

  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ') {
      e.preventDefault();
      togglePause();
    }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
  });

  restartBtn.addEventListener('click', resetGame);

  function togglePause() {
    if (state.gameOver) return;
    state.paused = !state.paused;
    pauseHint.textContent = state.paused ? 'Paused — press Space to resume' : 'Press Space to pause';
  }

  function resetBall(direction) {
    state.ballX = WIDTH / 2;
    state.ballY = HEIGHT / 2;
    state.ballSpeedX = 5 * direction;
    state.ballSpeedY = (Math.random() * 4 - 2) || 3;
  }

  function resetGame() {
    state.leftY = HEIGHT / 2 - PADDLE_HEIGHT / 2;
    state.rightY = HEIGHT / 2 - PADDLE_HEIGHT / 2;
    state.leftScore = 0;
    state.rightScore = 0;
    state.gameOver = false;
    state.winner = null;
    state.paused = false;
    pauseHint.textContent = 'Press Space to pause';
    updateScoreboard();
    resetBall(Math.random() < 0.5 ? 1 : -1);
  }

  function updateScoreboard() {
    leftScoreEl.textContent = state.leftScore;
    rightScoreEl.textContent = state.rightScore;
  }

  function update() {
    if (state.paused || state.gameOver) return;

    if (keys['w'] || keys['W']) state.leftY -= PADDLE_SPEED;
    if (keys['s'] || keys['S']) state.leftY += PADDLE_SPEED;
    if (keys['ArrowUp']) state.rightY -= PADDLE_SPEED;
    if (keys['ArrowDown']) state.rightY += PADDLE_SPEED;

    state.leftY = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, state.leftY));
    state.rightY = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, state.rightY));

    state.ballX += state.ballSpeedX;
    state.ballY += state.ballSpeedY;

    if (state.ballY <= 0 || state.ballY >= HEIGHT - BALL_SIZE) {
      state.ballSpeedY *= -1;
      state.ballY = Math.max(0, Math.min(HEIGHT - BALL_SIZE, state.ballY));
    }

    if (
      state.ballX <= PADDLE_WIDTH &&
      state.ballY + BALL_SIZE >= state.leftY &&
      state.ballY <= state.leftY + PADDLE_HEIGHT &&
      state.ballSpeedX < 0
    ) {
      state.ballX = PADDLE_WIDTH;
      state.ballSpeedX *= -1.05;
      const hitPos = (state.ballY + BALL_SIZE / 2 - (state.leftY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
      state.ballSpeedY = hitPos * 5;
    }

    if (
      state.ballX + BALL_SIZE >= WIDTH - PADDLE_WIDTH &&
      state.ballY + BALL_SIZE >= state.rightY &&
      state.ballY <= state.rightY + PADDLE_HEIGHT &&
      state.ballSpeedX > 0
    ) {
      state.ballX = WIDTH - PADDLE_WIDTH - BALL_SIZE;
      state.ballSpeedX *= -1.05;
      const hitPos = (state.ballY + BALL_SIZE / 2 - (state.rightY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
      state.ballSpeedY = hitPos * 5;
    }

    if (state.ballX < 0) {
      state.rightScore++;
      updateScoreboard();
      checkWin();
      if (!state.gameOver) resetBall(1);
    } else if (state.ballX > WIDTH) {
      state.leftScore++;
      updateScoreboard();
      checkWin();
      if (!state.gameOver) resetBall(-1);
    }
  }

  function checkWin() {
    if (state.leftScore >= WINNING_SCORE) {
      state.gameOver = true;
      state.winner = 'Player 1';
    } else if (state.rightScore >= WINNING_SCORE) {
      state.gameOver = true;
      state.winner = 'Player 2';
    }
  }

  function draw() {
    ctx.fillStyle = '#05050a';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.strokeStyle = 'rgba(125, 249, 255, 0.4)';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2, 0);
    ctx.lineTo(WIDTH / 2, HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#7df9ff';
    ctx.fillRect(0, state.leftY, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillRect(WIDTH - PADDLE_WIDTH, state.rightY, PADDLE_WIDTH, PADDLE_HEIGHT);

    ctx.fillRect(state.ballX, state.ballY, BALL_SIZE, BALL_SIZE);

    if (state.paused && !state.gameOver) {
      drawOverlay('PAUSED');
    }

    if (state.gameOver) {
      drawOverlay(`${state.winner} wins! Click Restart`);
    }
  }

  function drawOverlay(text) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#7df9ff';
    ctx.font = 'bold 32px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(text, WIDTH / 2, HEIGHT / 2);
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  resetGame();
  loop();
})();
