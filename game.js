window.addEventListener("load", function() {

    const GAME_WIDTH = 640;
    const GAME_HEIGHT = 360;

    let gameLive = false;
    let level = 1;
    let life = 5;

    const getRandomColor = () => "#" + ((1<<24)*Math.random()|0).toString(16);
    let playerColor = getRandomColor();

    // Player
    let player = { x: 50, y: 180, radius: 20, speedX: 2, isMoving: false };
    // Enemies
    let enemies = [
        { x: 100, y: 100, radius: 20, speedY: 2 },
        { x: 200, y: 50, radius: 20, speedY: 2 },
        { x: 330, y: 100, radius: 20, speedY: 3 },
        { x: 450, y: 100, radius: 20, speedY: -3 }
    ];
    // Goal
    let goal = { x: 580, y: 180, radius: 25 };

    const canvas = document.getElementById("mycanvas");
    const ctx = canvas.getContext("2d");

    // Sounds
    const winSound = new Audio("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg");
    const loseSound = new Audio("https://actions.google.com/sounds/v1/cartoon/cartoon_boing.ogg");
    const moveSound = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");

    // Start game
    document.getElementById("startBtn").onclick = () => {
        gameLive = true;
        document.getElementById("menu").style.display = "none";
        canvas.style.display = "block";
        step();
    };

    // Restart game
    document.getElementById("restartBtn").onclick = () => {
        level = 1;
        life = 5;
        player.speedX = 2;
        playerColor = getRandomColor();
        resetPositions();
        gameLive = true;
        document.getElementById("restart").style.display = "none";
        canvas.style.display = "block";
        step();
    };

    // Move player events
    canvas.addEventListener('mousedown', () => { player.isMoving = true; moveSound.play(); });
    canvas.addEventListener('mouseup', () => player.isMoving = false);
    canvas.addEventListener('touchstart', () => { player.isMoving = true; moveSound.play(); });
    canvas.addEventListener('touchend', () => player.isMoving = false);

    function resetPositions() {
        player.x = 50; player.y = 180; player.isMoving = false;
        enemies = [
            { x: 100, y: 100, radius: 20, speedY: 2 },
            { x: 200, y: 50, radius: 20, speedY: 2 },
            { x: 330, y: 100, radius: 20, speedY: 3 },
            { x: 450, y: 100, radius: 20, speedY: -3 }
        ];
        goal.x = 580; goal.y = 180;
    }

    function checkCircleCollision(c1, c2) {
        const dx = c1.x - c2.x;
        const dy = c1.y - c2.y;
        const distance = Math.sqrt(dx*dx + dy*dy);
        return distance < c1.radius + c2.radius;
    }

    function update() {
        // Player wins
        if(checkCircleCollision(player, goal)) {
            winSound.play();
            alert('Level Cleared!');
            level++;
            life++;
            player.speedX += 1;
            player.x = 50;
            player.y = 180;
            player.isMoving = false;
            enemies.forEach(e => { e.speedY += (e.speedY > 0 ? 1 : -1); });
            playerColor = getRandomColor();
        }

        // Update player
        if(player.isMoving) player.x += player.speedX;

        // Update enemies
        enemies.forEach(e => {
            e.y += e.speedY;
            if(e.y <= e.radius) e.speedY *= -1;
            if(e.y >= GAME_HEIGHT - e.radius) e.speedY *= -1;

            if(checkCircleCollision(player, e)) {
                loseSound.play();
                life--;
                player.x = 50; player.y = 180; player.isMoving = false;
                playerColor = getRandomColor();

                if(life < 0) {
                    alert('Game Over!');
                    gameLive = false;
                    canvas.style.display = "none";
                    document.getElementById("restart").style.display = "block";
                }
            }
        });
    }

    function draw() {
        ctx.clearRect(0,0,GAME_WIDTH,GAME_HEIGHT);
        ctx.font = "16px Verdana";
        ctx.fillStyle = "#000";
        ctx.fillText(`Level: ${level}`, 10, 20);
        ctx.fillText(`Life: ${life}`, 10, 40);
        ctx.fillText(`Speed: ${player.speedX}`, 10, 60);

        // Player
        let grad = ctx.createRadialGradient(player.x, player.y, 5, player.x, player.y, player.radius);
        grad.addColorStop(0, "#fff");
        grad.addColorStop(1, playerColor);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.radius, 0, Math.PI*2);
        ctx.fill();

        // Enemies
        enemies.forEach(e => {
            ctx.fillStyle = "#FF7846";
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.radius, 0, Math.PI*2);
            ctx.fill();
        });

        // Goal
        ctx.fillStyle = "#00FF78";
        ctx.beginPath();
        ctx.arc(goal.x, goal.y, goal.radius, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = "#000";
        ctx.fillText("GOAL", goal.x - 15, goal.y + 5);
    }

    function step() {
        if(!gameLive) return;
        update();
        draw();
        requestAnimationFrame(step);
    }

});
