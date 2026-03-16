let move_speed = 6;
let gravity = 0.5;

let bird = document.querySelector('.bird');
let bgMusic = new Audio('bg-music.mp3');
bgMusic.loop = true;

let best_score_display = document.querySelector('.best_score');
let bestScore = localStorage.getItem('bestScore') || 0;
best_score_display.innerHTML = 'Best: ' + bestScore;

let flapSound = new Audio('flap.mp3');
let gameOverSound = new Audio('game-over.mp3');

// NOTE: bird_props and background are read live each frame — never cached globally
let score_val   = document.querySelector('.score_val');
let message     = document.querySelector('.message');
let score_title = document.querySelector('.score_title');

let game_state = 'Start';
let bird_dy = 0;

function getBackground() {
    return document.querySelector('.background').getBoundingClientRect();
}

function endGame() {
    if (game_state === 'End') return; // guard against double-trigger
    game_state = 'End';
    bird.classList.add('game-over-bird');
    bgMusic.pause();
    gameOverSound.currentTime = 0;
    gameOverSound.play().catch(() => {});
    message.innerHTML = 'Press Enter To Restart';
    message.style.left = '50%';
    message.style.transform = 'translateX(-50%)';

    let currentScore = +score_val.innerHTML;
    if (currentScore > bestScore) {
        bestScore = currentScore;
        localStorage.setItem('bestScore', bestScore);
    }
    best_score_display.innerHTML = 'Best: ' + bestScore;
}

function resetGame() {
    document.querySelectorAll('.pipe_sprite').forEach((p) => p.remove());
    bird.classList.remove('game-over-bird');
    bird.style.transform = 'rotate(0deg)';

    // Reset position and force a reflow so getBoundingClientRect is fresh
    bird.style.top = '40vh';
    bird.style.left = '30vw';
    void bird.offsetHeight; // force reflow

    bird_dy = 0;
    game_state = 'Play';

    message.innerHTML = '';
    score_title.innerHTML = 'Score';
    score_val.innerHTML = '0';

    bgMusic.currentTime = 0;
    bgMusic.play().catch(() => {});

    play();
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === ' ') {
        if (e.repeat) return; // ignore held-down key repeats
        if (game_state === 'Play') {
            bird_dy = -7.6;
            flapSound.currentTime = 0;
            flapSound.play().catch(() => {});
        }
        return;
    }
    if (e.key === 'Enter' && game_state !== 'Play') {
        resetGame();
    }
});

// Touch controls — prevent default to stop scroll/zoom on mobile
document.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (game_state === 'Start' || game_state === 'End') {
        resetGame();
        return;
    }
    if (game_state === 'Play') {
        bird_dy = -7.6;
        flapSound.currentTime = 0;
        flapSound.play().catch(() => {});
    }
}, { passive: false });

function play() {
    function move() {
        if (game_state !== 'Play') return;

        let pipes = document.querySelectorAll('.pipe_sprite');
        let bird_props = bird.getBoundingClientRect();

        pipes.forEach((el) => {
            let p = el.getBoundingClientRect();

            if (p.right <= 0) {
                el.remove();
                return;
            }

            // Collision with pipe
            if (
                bird_props.left < p.right &&
                bird_props.right > p.left &&
                bird_props.top < p.bottom &&
                bird_props.bottom > p.top
            ) {
                endGame();
                return;
            }

            // Score point
            if (
                el.increase_score === '1' &&
                p.right < bird_props.left &&
                p.right + move_speed >= bird_props.left
            ) {
                score_val.innerHTML = +score_val.innerHTML + 1;
            }

            el.style.left = p.left - move_speed + 'px';
        });

        requestAnimationFrame(move);
    }
    requestAnimationFrame(move);

    function apply_gravity() {
        if (game_state !== 'Play') return;

        bird_dy += gravity;
        let bird_props = bird.getBoundingClientRect();
        let bg = getBackground();

        if (bird_props.top <= 0 || bird_props.bottom >= bg.bottom) {
            endGame();
            return;
        }

        bird.style.top = bird_props.top + bird_dy + 'px';

        // Tilt bird based on velocity
        let tilt = Math.min(bird_dy * 3, 90);
        bird.style.transform = `rotate(${tilt}deg)`;

        requestAnimationFrame(apply_gravity);
    }
    requestAnimationFrame(apply_gravity);

    let pipe_separation = 0;
    let pipe_gap = 30;

    function create_pipe() {
        if (game_state !== 'Play') return;

        if (pipe_separation > 115) {
            pipe_separation = 0;
            let pipe_posi = Math.floor(Math.random() * 43) + 8;

            let top_pipe = document.createElement('div');
            top_pipe.className = 'pipe_sprite';
            top_pipe.style.top = pipe_posi - 70 + 'vh';
            top_pipe.style.left = '100vw';
            document.body.appendChild(top_pipe);

            let bot_pipe = document.createElement('div');
            bot_pipe.className = 'pipe_sprite';
            bot_pipe.style.top = pipe_posi + pipe_gap + 'vh';
            bot_pipe.style.left = '100vw';
            bot_pipe.increase_score = '1';
            document.body.appendChild(bot_pipe);
        }

        pipe_separation++;
        requestAnimationFrame(create_pipe);
    }
    requestAnimationFrame(create_pipe);
}
