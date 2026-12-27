const officeImg = document.getElementById('office-img');
const office_world = document.getElementById('office-world');
const left_panel_img = document.getElementById("left-panel-img");
const right_panel_img = document.getElementById("right-panel-img");
const left_door_img = document.getElementById("left-door-img");
const right_door_img = document.getElementById("right-door-img");
const monitorTrigger = document.getElementById("monitor-trigger");
const cameraAnimation = document.getElementById("cam-img-animation");
const officeView = document.querySelector('.office_view');
const cameraView = document.querySelector(".camera_view");
const cameraImg = document.getElementById("camera-img");
const staticImg = document.getElementById("camera-static");
const cameraStuffImg = document.getElementById("stuff-not-clickable");
const mapWrapper = document.getElementById("map-wrapper");
const camButtons = document.querySelectorAll(".hitbox-cam");

const IMG_CAM_ON = "png/hud/active_cam_button.png"
const IMG_CAM_OFF = "png/hud/cam-button.png"

cameraStuffImg.style.display = "none";
cameraAnimation.style.display = "none";
left_door_img.style.display = "none";
right_door_img.style.display = "none";
staticImg.style.display = "none";
cameraView.style.display = "none";


let camX = 0;
let camDirection = -1; // -1 = scorre verso destra (sposta immagine a sinistra), 1 = torna verso sinistra
let camPauseFrames = 0;

let frameWaiters = [];

function framewait(frame_number) {
  return new Promise(finished => {
    frameWaiters.push({ remaining: frame_number, finished: finished});
  });
}

let camera_we_are_on = "CAM-1A"

let camera_up = false
let mouseratio = 0.5; // Parte da 0.5 (centro)
let currentX = 0;
const fpsInterval = 1000 / 60;
let then = performance.now();

// --- Game variable ---

let foxy_stage = 0
let bonnie_cam = "CAM-1A"
let chica_cam = "CAM-1A"
let freddy_cam = "CAM-1A"

let left_light = false;
let right_light = false;

let left_door = false;
let right_door = false;

let night_number = 1;
let night_started = false;
let power_out = false;

let bonnie_is_at_the_door = false;
let bonnie_wants_to_lower_the_cams = false;

let chica_is_at_the_door = false;
let chica_wants_to_lower_the_cams = false;

let foxy_is_attacking = false;
let freddy_is_at_the_door = false;
let freddy_is_coming = false;
let golden_freddy_is_in_the_office = false;
const isMobile = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;

if (isMobile) {
    // --- COMANDI TELEFONO (Touch) ---
    let lastTouchX = 0;

    officeView.addEventListener('touchstart', (e) => {
        if (camera_up || power_out) return;
        lastTouchX = e.touches[0].clientX;
    }, { passive: true });

    officeView.addEventListener('touchmove', (e) => {
        if (camera_up || power_out) return;
        const touchX = e.touches[0].clientX;
        const deltaX = touchX - lastTouchX;
        lastTouchX = touchX;

        const maxScroll = GetMaxScroll();
        currentX += deltaX * 1.5;
        currentX = Math.max(-maxScroll, Math.min(0, currentX));
        office_world.style.transform = `translate3d(${currentX}px, 0, 0)`;
    }, { passive: true });

    monitorTrigger.addEventListener("touchstart", (e) => {
        e.preventDefault();
        if (power_out || camera_animation) return;
        camera_up = !camera_up;
        if (camera_up) openCamera();
        else closeCamera();
    }, { passive: false });

} else {


 window.addEventListener('mousemove', (event) => {
  mouseratio = event.clientX / window.innerWidth;
 });


 function GetMaxScroll() {
  return Math.max(0, office_world.getBoundingClientRect().width - officeView.offsetWidth);
 }



 function updatecamera(now) {
  requestAnimationFrame(updatecamera);
  
   const elapsed = now - then;
   if (elapsed < fpsInterval) return;
   then = now - (elapsed % fpsInterval);

   for (let i = frameWaiters.length - 1; i >= 0; i--) {
     frameWaiters[i].remaining--;
     if (frameWaiters[i].remaining <= 0) {
       frameWaiters[i].finished();
       frameWaiters.splice(i, 1);
     }
   }
 
   // --- SE IL MONITOR È SU: PANNING AUTOMATICO TELECAMERA ---
   if (camera_up && !camera_animation) {
     const maxCamScroll = Math.max(0, cameraImg.offsetWidth - cameraView.offsetWidth);
 
     if (camPauseFrames > 0) {
       camPauseFrames--;
      } else {
       const camSpeed = cameraImg.offsetWidth * 0.0012; // Velocità lenta stile FNaF 1
       camX += camSpeed * camDirection;

       // Arrivato al bordo destro
       if (camX <= -maxCamScroll) {
        camX = -maxCamScroll;
        camDirection = 1;
        camPauseFrames = 150; // Pausa di ~2.5 secondi a 60 FPS
      } 
      // Arrivato al bordo sinistro
      else if (camX >= 0) {
        camX = 0;
        camDirection = -1;
        camPauseFrames = 150; // Pausa di ~2.5 secondi a 60 FPS
      }
    }

    cameraImg.style.transform = `translate3d(${camX}px, 0, 0)`;
    return; // Esce così non muove l'ufficio mentre guardi le cam
  }

  // --- SE IL MONITOR È GIÙ: MOVIMENTO UFFICIO COL MOUSE ---
  const maxScroll = GetMaxScroll();
  let Speed = 0;
  const w = office_world.offsetWidth;

  if (mouseratio < 0.156) {
    Speed = w * 0.008;
  } else if (mouseratio < 0.344) {
    Speed = w * 0.004;
  } else if (mouseratio > 0.844) {
    Speed = -w * 0.008;
  } else if (mouseratio > 0.656) {
    Speed = -w * 0.004;
  }

  currentX += Speed;
  currentX = Math.max(-maxScroll, Math.min(0, currentX));

  office_world.style.transform = `translate3d(${currentX}px, 0, 0)`;
}}

// Avvio sicuro sia se l'immagine è già in cache sia al caricamento
function start() {
  currentX = -GetMaxScroll() / 2;
  requestAnimationFrame(updatecamera)
}

if (officeImg.complete) {
  start();
} else {
  officeImg.addEventListener("load", start, {once: true});
}


const honksound = new Audio("sounds/Honk.wav");

const freddynose = document.getElementById("freddy-nose");

freddynose.addEventListener("click", () => {
  honksound.currentTime = 0;
  honksound.play();
});


const lights_sound = new Audio("sounds/Lights.wav")
const left_light_activation = document.getElementById("left-light");
left_light_activation.addEventListener("click", () => {
    if (power_out || camera_up) return;
    left_light = !left_light
    if (left_light) right_light = false;
    updatePanel()
    lights_sound.loop = true
    lights_sound.currentTime = 0;
    lights_sound.play()
    if (!right_light && !left_light)
      lights_sound.pause()
    if (camera_up || power_out)
      lights_sound.pause()
})
const right_light_activation = document.getElementById("right-light")
right_light_activation.addEventListener("click", () => {
    if (power_out || camera_up) return;
    right_light = !right_light
    if (right_light) left_light = false;

    updatePanel()
    lights_sound.loop = true
    lights_sound.currentTime = 0;
    lights_sound.play()
    if (!right_light && !left_light)
      lights_sound.pause()
    if (camera_up)
      lights_sound.pause()
})



let left_frame = 1;
let right_frame = 1;
const door_sound = new Audio("sounds/Doors.wav");

let left_door_animation = false;
const left_door_activation = document.getElementById("left-door")
left_door_activation.addEventListener("click", async () => {
    if (power_out || left_door_animation) return;
    door_sound.currentTime = 0;
    door_sound.play()
    left_door = !left_door
    left_door_animation = true
    left_door_img.style.display = "block";
    updatePanel()

      if (left_door) {
        while (left_frame < 13) {
        left_frame++
        left_door_img.src = "png/doors/left_door_" + left_frame + ".png";
        await framewait(2)

      }
      }
      else {
        while (left_frame > 1) {
          left_frame--
          left_door_img.src = "png/doors/left_door_" + left_frame + ".png";
          await framewait(2)
        }
        left_door_img.style.display = "none";
      }
    left_door_animation = false

});

let right_door_animation = false;
const right_door_activation = document.getElementById("right-door")
right_door_activation.addEventListener("click", async () => {
    if (power_out || right_door_animation) return;
    door_sound.currentTime = 0;
    door_sound.play()
    right_door = !right_door
    right_door_animation = true
    right_door_img.style.display = "block";
    updatePanel()
  
      if (right_door) {
        while (right_frame < 14){
          right_frame++;
          right_door_img.src = "png/doors/right_door_" + right_frame + ".png"
          await framewait(2);
        }

      }

      else {
        while (right_frame > 1){
          right_frame--;
          right_door_img.src = "png/doors/right_door_" + right_frame + ".png";
          await framewait(2);
        }

        right_door_img.style.display = "none";
      }
    right_door_animation = false
});




let cam_frame = 0
let camera_animation = false
const camera_up_sound = new Audio("sounds/camera_up.wav")
const camera_down_sound = new Audio("sounds/camera_down.wav")

monitorTrigger.addEventListener("mouseenter", () => {
  if (power_out || camera_animation) return;
  camera_up = !camera_up
  if (camera_up)
    openCamera()
  else
    closeCamera()
  
});

function lights_reset() {
  left_light = false
  right_light = false
  updatePanel()
  lights_sound.pause()
}



async function openCamera() {
  camera_down_sound.pause()
  camera_down_sound.currentTime = 0
  camera_up_sound.play()
  cam_frame = 0
  camera_animation = true
  cameraAnimation.style.display = "block";
  while (cam_frame < 11){
    cam_frame++
    cameraAnimation.src = "png/camera/flipping-animation/cam_flip_" + cam_frame + ".png";
    await framewait(2);
  }
  lights_reset()
  camera_animation = false;
  cameraAnimation.style.display = "none";
  officeView.style.display = "none";
  cameraImg.src = "png/camera/camera screen/" + camera_we_are_on + ".png";
  cameraView.style.display = "block";
  cameraStuffImg.style.display = "block";
  staticImg.style.display = "block";
  mapWrapper.style.display = "block";
  animateStaticFrames();
  animateStaticOpacity();
  updateCameraScreen();
}
async function closeCamera() {
  camera_up_sound.pause()
  camera_up_sound.currentTime = 0
  camera_down_sound.play()
  cam_frame = 12
  camera_animation = true
  cameraAnimation.style.display = "block";
  officeView.style.display = "block";
  staticImg.style.display = "none";
  cameraStuffImg.style.display = "none";
  mapWrapper.style.display = "none";
  while (cam_frame > 1){
    cam_frame--
    cameraAnimation.src = "png/camera/flipping-animation/cam_flip_" + cam_frame + ".png";
    await framewait(2)
  }
  camera_animation = false
  cameraAnimation.style.display = "none";
  cameraView.style.display = "none";
}

function updatePanel() {
    
    if (!right_light && !right_door)
        right_panel_img.src = "png/panel/right_panel_0.png"

    if (right_light && !right_door)
        right_panel_img.src = "png/panel/right_panel_1.png"

    if (!right_light && right_door)
        right_panel_img.src = "png/panel/right_panel_2.png"

    if (right_light && right_door)
        right_panel_img.src = "png/panel/right_panel_3.png"

    if (!left_light && !left_door)
        left_panel_img.src = "png/panel/left_panel_0.png"

    if (left_light && !left_door)
        left_panel_img.src = "png/panel/left_panel_1.png"

    if (!left_light && left_door)
        left_panel_img.src = "png/panel/left_panel_2.png"

    if (left_light && left_door)
        left_panel_img.src = "png/panel/left_panel_3.png"
    updateOffice()
}

function updateOffice() {
  if (left_light && !bonnie_is_at_the_door) {
    officeImg.src = "png/office/sprite-3-1.png";
  }
  if (right_light && !chica_is_at_the_door) {
    officeImg.src = "png/office/sprite-4-1.png";
  }
  if (bonnie_is_at_the_door && left_light) {
    officeImg.src = "png/office/sprite-5-1.png";
  }
  if (chica_is_at_the_door && right_light) {
    officeImg.src = "png/office/sprite-6-1.png";
  }
  if (!left_light && !right_light && !power_out) {
    officeImg.src = "png/office/sprite-1-1.png";
  }
  if (power_out) {
    officeImg.src = "png/office/sprite-10-1.png";
  }
}


let static_frame = 1;


async function animateStaticFrames() {
  while (camera_up && !camera_animation && !power_out) {
    static_frame++;
    if (static_frame > 8) static_frame = 1;
    staticImg.src = "png/camera/static/static_" + static_frame + ".png";
    await framewait(1)
  }
}
async function animateStaticOpacity() {
  while (camera_up && !camera_animation && !power_out) {
    const clickteamAlpha = 150 + Math.floor(Math.random() * 51);
    staticImg.style.opacity = (1 - clickteamAlpha / 255).toFixed(2);
    await framewait(5);
  }
}
const change_cam_sound = new Audio("sounds/cam_change.wav")
camButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const selectedCam = btn.dataset.cam
    if (camera_we_are_on === selectedCam) return;
    camera_we_are_on = selectedCam;
    updateCameraScreen();
    change_cam_sound.play()

    camButtons.forEach(b => b.src = IMG_CAM_OFF);
    btn.src = IMG_CAM_ON
  });
});

function updateCameraScreen() {
  if (camera_we_are_on === "CAM-1C") {
    cameraImg.src = "png/camera/camera screen/CAM-1C-" + foxy_stage + ".png";
    return;
  }
  if (camera_we_are_on === "CAM-1A") {
    let imageName = "CAM-1A";
    if (bonnie_cam === "CAM-1A") imageName += "-bonnie";
    if (chica_cam === "CAM-1A")  imageName += "-chica";
    if (freddy_cam === "CAM-1A") imageName += "-freddy";

    // 10% (1/10) che solo Freddy ti fissi quando è rimasto da solo
    if (imageName === "CAM-1A-freddy" && Math.random() < 0.1) {
      imageName = "CAM-1A-freddy-stare";
    }
    if (imageName === "CAM-1A-bonnie-chica-freddy" && Math.floor(Math.random() * 20000) === 0) {
      imageName = "CAM-1A-bonnie-chica-freddy-stare";
    }
    cameraImg.src = "png/camera/camera screen/" + imageName + ".png";
    return;
  }
  let imageName = camera_we_are_on;
  if (bonnie_cam === camera_we_are_on) imageName += "-bonnie";
  else if (chica_cam === camera_we_are_on) imageName += "-chica";
  else if (freddy_cam === camera_we_are_on) imageName += "-freddy";

  cameraImg.src = "png/camera/camera screen/" + imageName + ".png"
}
async function AI_Movement() {

}