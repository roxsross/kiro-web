// Kiro Ghost Runner - Game Logic
(function () {
    'use strict';

    // DOM Elements
    const kiro = document.getElementById('kiro');
    const gameArea = document.getElementById('game-area');
    const obstaclesContainer = document.getElementById('obstacles');
    const scoreDisplay = document.getElementById('score');
    const highScoreDisplay = document.getElementById('high-score');
    const startScreen = document.getElementById('start-screen');
    const gameOverScreen = document.getElementById('game-over-screen');
    const finalScoreDisplay = document.getElementById('final-score');

    // Game State
    let isPlaying = false;
    let isJumping = false;
    let score = 0;
    let highScore = parseInt(localStorage.getItem('kiroHighScore')) || 0;
    let gameSpeed = 2000; // ms for obstacle to cross screen
    let spawnInterval = null;
    let scoreInterval = null;
    let collisionCheck = null;

    // Initialize
    highScoreDisplay.textContent = `Best: ${highScore}`;

    // Controls
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            handleAction();
        }
    });

    gameArea.addEventListener('click', handleAction);
    gameArea.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleAction();
    });

    function handleAction() {
        if (!isPlaying) {
            startGame();
        } else {
            jump();
        }
    }

    function startGame() {
        // Reset
        isPlaying = true;
        score = 0;
        gameSpeed = 2000;
        scoreDisplay.textContent = 'Score: 0';
        obstaclesContainer.innerHTML = '';
        startScreen.style.display = 'none';
        gameOverScreen.style.display = 'none';
        gameArea.classList.remove('speed-up');

        // Start spawning obstacles
        spawnObstacle();
        spawnInterval = setInterval(spawnObstacle, getSpawnRate());

        // Start scoring
        scoreInterval = setInterval(() => {
            score++;
            scoreDisplay.textContent = `Score: ${score}`;

            // Increase speed every 50 points
            if (score % 50 === 0 && gameSpeed > 800) {
                gameSpeed -= 100;
                clearInterval(spawnInterval);
                spawnInterval = setInterval(spawnObstacle, getSpawnRate());

                // Visual feedback
                gameArea.classList.add('speed-up');
                setTimeout(() => gameArea.classList.remove('speed-up'), 500);
            }
        }, 100);

        // Start collision detection
        collisionCheck = setInterval(checkCollision, 20);
    }

    function getSpawnRate() {
        const base = gameSpeed * 0.8;
        const variation = Math.random() * 500;
        return Math.max(base + variation, 600);
    }

    function jump() {
        if (isJumping) return;
        isJumping = true;
        kiro.classList.add('jumping');

        let jumpHeight = 0;
        const jumpMax = 130;
        const jumpSpeed = 6;
        let goingUp = true;

        const jumpAnimation = setInterval(() => {
            if (goingUp) {
                jumpHeight += jumpSpeed;
                if (jumpHeight >= jumpMax) {
                    goingUp = false;
                }
            } else {
                jumpHeight -= jumpSpeed;
                if (jumpHeight <= 0) {
                    jumpHeight = 0;
                    isJumping = false;
                    kiro.classList.remove('jumping');
                    clearInterval(jumpAnimation);
                }
            }
            kiro.style.bottom = (50 + jumpHeight) + 'px';
        }, 15);
    }

    function spawnObstacle() {
        if (!isPlaying) return;

        const obstacle = document.createElement('div');
        obstacle.classList.add('obstacle');

        // Random obstacle type
        const types = ['', 'tall', 'short', 'double'];
        const randomType = types[Math.floor(Math.random() * types.length)];
        if (randomType) obstacle.classList.add(randomType);

        obstacle.style.setProperty('--speed', `${gameSpeed}ms`);
        obstacle.style.animationDuration = `${gameSpeed}ms`;

        obstaclesContainer.appendChild(obstacle);

        // Remove obstacle after it passes
        obstacle.addEventListener('animationend', () => {
            obstacle.remove();
        });

        // Cleanup after timeout (fallback)
        setTimeout(() => {
            if (obstacle.parentNode) obstacle.remove();
        }, gameSpeed + 500);
    }

    function checkCollision() {
        const kiroRect = kiro.getBoundingClientRect();
        const obstacles = document.querySelectorAll('.obstacle');

        // Shrink hitbox for fairness
        const hitbox = {
            left: kiroRect.left + 10,
            right: kiroRect.right - 10,
            top: kiroRect.top + 10,
            bottom: kiroRect.bottom - 5
        };

        obstacles.forEach((obstacle) => {
            const obsRect = obstacle.getBoundingClientRect();

            if (
                hitbox.right > obsRect.left + 5 &&
                hitbox.left < obsRect.right - 5 &&
                hitbox.bottom > obsRect.top + 5
            ) {
                gameOver();
            }
        });
    }

    function gameOver() {
        isPlaying = false;

        // Stop intervals
        clearInterval(spawnInterval);
        clearInterval(scoreInterval);
        clearInterval(collisionCheck);

        // Stop all obstacle animations
        document.querySelectorAll('.obstacle').forEach((obs) => {
            obs.style.animationPlayState = 'paused';
        });

        // Update high score
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('kiroHighScore', highScore);
            highScoreDisplay.textContent = `Best: ${highScore}`;
        }

        // Show game over screen
        finalScoreDisplay.textContent = score;
        gameOverScreen.style.display = 'flex';
    }
})();
