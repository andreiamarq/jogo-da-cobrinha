const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");

const score = document.querySelector(".score--value");
const finalScore = document.querySelector(".final-score > span");
const menu = document.querySelector(".menu-screen");
const startScreen = document.querySelector(".start-screen");
const buttonPlay = document.querySelector(".btn-play");
const buttonStart = document.querySelector(".btn-start");

// --- 🔊 CARREGANDO OS ÁUDIOS ---
const audioEat = new Audio("./assets/audio.mp3");
const audioGameOver = new Audio("./assets/game-over-417465.mp3");

const size = 30;

const initialPosition = { x: 0, y: 0 };

let snake = [{ x: 0, y: 0 }];
let direction;
let loopId;

const incrementScore = () => {
    score.innerText = +score.innerText + 10;
};

const randomNumber = (min, max) =>
    Math.round(Math.random() * (max - min) + min);

const randomPosition = () => {
    const number = randomNumber(0, canvas.width - size);
    return Math.round(number / size) * size;
};

const randomColor = () => {
    const red = randomNumber(0, 255);
    const green = randomNumber(0, 255);
    const blue = randomNumber(0, 255);

    return `rgb(${red}, ${green}, ${blue})`;
};

const food = {
    x: randomPosition(),
    y: randomPosition(),
    color: randomColor(),
};

const drawFood = () => {
    ctx.shadowColor = food.color;
    ctx.shadowBlur = 6;
    ctx.fillStyle = food.color;
    ctx.fillRect(food.x, food.y, size, size);
    ctx.shadowBlur = 0;
};

const drawSnake = () => {
    ctx.fillStyle = "#ddd";
    
    snake.forEach((position, index) => {
        if (index == snake.length - 1) {
            ctx.fillStyle = "white";
        }
        ctx.fillRect(position.x, position.y, size, size);
    });
};

const moveSnake = () => {
    if (!direction) return;

    const head = snake[snake.length - 1];

    const directions = {
        right: { x: head.x + size, y: head.y },
        left: { x: head.x - size, y: head.y },
        down: { x: head.x, y: head.y + size },
        up: { x: head.x, y: head.y - size },
    };

    const newHead = directions[direction];
    snake.push(newHead);

    if (newHead.x === food.x && newHead.y === food.y) {
        incrementScore();
        
        // --- 🔊 TOCA O SOM DE COMER ---
        audioEat.currentTime = 0; // Reinicia o áudio se ele ainda estiver tocando
        audioEat.play();
        
        let x = randomPosition();
        let y = randomPosition();

        while (snake.some((pos) => pos.x === x && pos.y === y)) {
            x = randomPosition();
            y = randomPosition();
        }

        food.x = x;
        food.y = y;
        food.color = randomColor();
        
    } else {
        snake.shift();
    }
};

const drawGrid = () => {
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#191919";

    for (let i = size; i < canvas.width; i += size) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }
};

const checkCollision = () => {
    const head = snake[snake.length - 1];
    const canvasLimit = canvas.width - size;
    
    const hitWall =
        head.x < 0 || head.x > canvasLimit || head.y < 0 || head.y > canvasLimit;

    const hitSelf = snake.some((square, index) => {
        return index < snake.length - 1 && square.x === head.x && square.y === head.y;
    });

    if (hitWall || hitSelf) {
        gameOver();
    }
};

const gameOver = () => {
    direction = undefined;
    
    // --- 🔊 TOCA O SOM DE GAME OVER ---
    audioGameOver.play();
    
    menu.style.display = "flex";
    finalScore.innerText = score.innerText;
    canvas.style.filter = "blur(2px)";
};

const gameLoop = () => {
    clearInterval(loopId);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawGrid();
    drawFood();
    moveSnake();
    drawSnake();
    checkCollision();

    loopId = setTimeout(() => {
        gameLoop();
    }, 200);
};

// INICIAR JOGO
buttonStart.addEventListener("click", () => {
    startScreen.style.display = "none";
    snake = [{ x: 0, y: 0 }];
    score.innerText = "0";
    gameLoop();
});

// REINICIAR
buttonPlay.addEventListener("click", () => {
    score.innerText = "0";
    menu.style.display = "none";
    canvas.style.filter = "none";
    snake = [{ x: 0, y: 0 }];
    direction = undefined;
    
    food.x = randomPosition();
    food.y = randomPosition();
    food.color = randomColor();
    
    gameLoop();
});

document.addEventListener("keydown", ({ key }) => {
    if (key === "ArrowRight" && direction !== "left") direction = "right";
    if (key === "ArrowLeft" && direction !== "right") direction = "left";
    if (key === "ArrowDown" && direction !== "up") direction = "down";
    if (key === "ArrowUp" && direction !== "down") direction = "up";
});