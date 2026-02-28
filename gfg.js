// Background scrolling speed
let move_speed = 6;
  
// Gravity constant value
let gravity = 0.5;
  
// Getting reference to the bird element
let bird = document.querySelector('.bird');

let bgMusic = new Audio('bg-music.mp3');
bgMusic.loop = true;
let best_score_display = document.querySelector('.best_score');
let bestScore = localStorage.getItem('bestScore') || 0;
best_score_display.innerHTML = 'Best: ' + bestScore;
let flapSound = new Audio('flap.mp3');
let gameOverSound = new Audio('game-over.mp3');
// Getting bird element properties
let bird_props = bird.getBoundingClientRect();
let background =
    document.querySelector('.background')
            .getBoundingClientRect();
  
// Getting reference to the score element
let score_val =
    document.querySelector('.score_val');
let message =
    document.querySelector('.message');
let score_title =
    document.querySelector('.score_title');
  
// Setting initial game state to start
let game_state = 'Start';
// reusable reset/start helper
function resetGame() {
    document.querySelectorAll('.pipe_sprite')
              .forEach((p) => p.remove());
    bgMusic.currentTime = 0;
    bgMusic.play().catch(() => {});
    bird.style.top = '40vh';
    game_state = 'Play';
    message.innerHTML = '';
    score_title.innerHTML = 'Score : ';
    score_val.innerHTML = '0';
    play();
}

//eventListener for touch start (mobile)
document.addEventListener('touchstart', () => {
    if (game_state === 'Start' || game_state === 'End') {
        resetGame();
        return;
    }

    if (game_state === 'Play') {
        bird_dy = -7.6;
        flapSound.currentTime = 0;
        flapSound.play().catch(() => {});
    }
});
 document.addEventListener('keydown', (e) => {
      if (e.key == 'ArrowUp' || e.key == ' ') {
        bird_dy = -7.6;
         flapSound.currentTime = 0;
        flapSound.play().catch(() => {});;
      }
    });
// Add an eventlistener for key presses
document.addEventListener('keydown', (e) => {
  // flap on arrow up or space
  if (e.key == 'ArrowUp' || e.key == ' ') {
    bird_dy = -7.6;
    flapSound.currentTime = 0;
    flapSound.play().catch(() => {});
    return;
  }

  // restart on enter
  if (e.key == 'Enter' && game_state != 'Play') {
    resetGame();
  }
});

let bird_dy = 0;
function play() {
  bird.classList.remove('game-over-bird');
  bird.style.transform = 'rotate(0deg)';
  bird_dy = 0;
  function move() {
    
    // Detect if game has ended
    if (game_state != 'Play') return;
    
    // Getting reference to all the pipe elements
    let pipe_sprite = document.querySelectorAll('.pipe_sprite');
    pipe_sprite.forEach((element) => {
      
      let pipe_sprite_props = element.getBoundingClientRect();
      bird_props = bird.getBoundingClientRect();
      
      // Delete the pipes if they have moved out
      // of the screen hence saving memory
      if (pipe_sprite_props.right <= 0) {
        element.remove();
      } else {
        // Collision detection with bird and pipes
        if (
          bird_props.left < pipe_sprite_props.left +
          pipe_sprite_props.width &&
          bird_props.left +
          bird_props.width > pipe_sprite_props.left &&
          bird_props.top < pipe_sprite_props.top +
          pipe_sprite_props.height &&
          bird_props.top +
          bird_props.height > pipe_sprite_props.top
        ) {
          
          // Change game state and end the game
          // if collision occurs
          game_state = 'End';
          bird.classList.add('game-over-bird');
          bgMusic.pause();
          gameOverSound.play().catch(() => {});
          message.innerHTML = 'Press Enter To Restart';
          message.style.left = '28vw';
          let currentScore = +score_val.innerHTML;

          if (currentScore > bestScore) {
              bestScore = currentScore;
              localStorage.setItem('bestScore', bestScore);
          }

          best_score_display.innerHTML = 'Best: ' + bestScore;
          return;
        } else {
          // Increase the score if player
          // has the successfully dodged the 
          if (
            pipe_sprite_props.right < bird_props.left &&
            pipe_sprite_props.right + 
            move_speed >= bird_props.left &&
            element.increase_score == '1'
          ) {
            score_val.innerHTML = +score_val.innerHTML + 1;
          }
          element.style.left = 
            pipe_sprite_props.left - move_speed + 'px';
        }
      }
    });

    requestAnimationFrame(move);
  }
  requestAnimationFrame(move);

  
  function apply_gravity() {
    if (game_state != 'Play') return;
    bird_dy = bird_dy + gravity;

    // Collision detection with bird and
    // window top and bottom

    if (bird_props.top <= 0 ||
        bird_props.bottom >= background.bottom) {
      game_state = 'End';
      bgMusic.pause();
      gameOverSound.play().catch(() => {});;
      message.innerHTML = 'Press Enter To Restart';
      message.style.left = '28vw';
      let currentScore = +score_val.innerHTML;

      if (currentScore > bestScore) {
          bestScore = currentScore;
          localStorage.setItem('bestScore', bestScore);
      }

      best_score_display.innerHTML = 'Best: ' + bestScore;
      return;
    }
    bird.style.top = bird_props.top + bird_dy + 'px';
    bird_props = bird.getBoundingClientRect();
    requestAnimationFrame(apply_gravity);
  }
  requestAnimationFrame(apply_gravity);

  let pipe_seperation = 90;
  
  // Constant value for the gap between two pipes
  let pipe_gap = 30;
  function create_pipe() {
    if (game_state != 'Play') return;
    
    // Create another set of pipes
    // if distance between two pipe has exceeded
    // a predefined value
    if (pipe_seperation > 115) {
      pipe_seperation = 0
      
      // Calculate random position of pipes on y axis
      let pipe_posi = Math.floor(Math.random() * 43) + 8;
      let pipe_sprite_inv = document.createElement('div');
      pipe_sprite_inv.className = 'pipe_sprite';
      pipe_sprite_inv.style.top = pipe_posi - 70 + 'vh';
      pipe_sprite_inv.style.left = '100vw';
      
      // Append the created pipe element in DOM
      document.body.appendChild(pipe_sprite_inv);
      let pipe_sprite = document.createElement('div');
      pipe_sprite.className = 'pipe_sprite';
      pipe_sprite.style.top = pipe_posi + pipe_gap + 'vh';
      pipe_sprite.style.left = '100vw';
      pipe_sprite.increase_score = '1';
      
      // Append the created pipe element in DOM
      document.body.appendChild(pipe_sprite);
    }
    pipe_seperation++;
    requestAnimationFrame(create_pipe);
  }
  requestAnimationFrame(create_pipe);
}