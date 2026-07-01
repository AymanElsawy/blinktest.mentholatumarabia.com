let step = 0;

let interval = 10;

let blinkAnimCount;
let blinkAnimImage = new Array(5);

let blinkPrevTime;
let blinkMaxTime;
let blinkCooldownUntil = 0;
let blinkEyeClosed = false;
let blinkOpenRatio = 0;
let blinkLastEyeRatio = 0;
let blinkImageOpenDarkRatio = 0;
let blinkImageLastDarkRatio = 0;
let blinkImageLastLum = null;
let blinkImageMotionBaseline = 0;

let oldLeftEye = new Array(2);
let oldRightEye = new Array(2);
let oldNose = new Array(2);

let oldPosition = new Array(71);
let oldTime;
let oldDiff = new Array(71);
let count;
let totalBlinks = 0;

let startTime;

let videoTrack = null;
let video = null;

let videoCanvas = null;
let videoCanvasCtx = null;
let clippedCanvas = null;
let clippedCanvasCtx = null;
let dummyCanvas = null;
let dummyCanvasCtx = null;

let ctracker = null;

const VIDEO_CONSTRAINTS_FOR_FRONT = {
  video: { facingMode: "user" },
};
const VIDEO_CONSTRAINTS_FOR_REAR = {
  video: { facingMode: "environment" },
};

let cameraWidth;
let cameraHeight;
let cameraAspect;

let contentBoxWidth;

let timeBarRate;

let clippedImageWidth;
let clippedImageHeight;
const HAVE_CURRENT_DATA = 2;
const BLINK_COOLDOWN_TIME = 280;

$(document).ready(function () {
  $("#step" + step + "-box").show();

  ctracker = new clm.tracker({ faceDetection: { useWebWorkers: false } });

  video = $("#camera");
  video[0].width = $(".content-box").width();
  video[0].height = $(".content-box").height();

  videoCanvas = $("#fromVideo")[0];
  videoCanvasCtx = videoCanvas.getContext("2d");
  dummyCanvas = document.createElement("canvas");
  dummyCanvasCtx = dummyCanvas.getContext("2d");

  const paddingTop = parseInt($(".content-box").css("padding-top"), 10);
  const paddingBottom = parseInt($(".content-box").css("padding-bottom"), 10);
  const paddingLeft = parseInt($(".content-box").css("padding-top"), 10);
  const paddingRight = parseInt($(".content-box").css("padding-bottom"), 10);

  contentBoxWidth = $(".content-box").width();
  videoCanvas.width = $(".content-box").width();
  videoCanvas.height = $(".content-box").height();
  syncSourceCanvasSize();

  clippedCanvas = $("#clipped")[0];
  clippedCanvasCtx = clippedCanvas.getContext("2d");

  syncClippedCanvasSize();

  blinkAnimCount = 0;
  blinkAnimImage[0] = new Image();
  blinkAnimImage[0].src = "https://blinktest.mentholatumarabia.com/images/blink/star0.png";
  blinkAnimImage[1] = new Image();
  blinkAnimImage[1].src = "https://blinktest.mentholatumarabia.com/images/blink/star1.png";
  blinkAnimImage[2] = new Image();
  blinkAnimImage[2].src = "https://blinktest.mentholatumarabia.com/images/blink/star2.png";
  blinkAnimImage[3] = new Image();
  blinkAnimImage[3].src = "https://blinktest.mentholatumarabia.com/images/blink/star3.png";
  blinkAnimImage[4] = new Image();
  blinkAnimImage[4].src = "https://blinktest.mentholatumarabia.com/images/blink/star4.png";

  timeBarRate = $(".time-bar-back").width() / 1000;

  swithScaleX();

  navigator.mediaDevices
    .getUserMedia(VIDEO_CONSTRAINTS_FOR_FRONT)
    .then(callBackLoadSuccess)
    .catch(callBackLoadError);

  video.on("playing", function () {
    adjustProportions();
    initCtracker();
    drawLoop();
  });

  $("body").on("click", ".retry-btn", function () {
    location.reload();
  });

  // $('body').on('click', '.buy-button' , function() {
  //   window.open(url_buy, '_blank');
  // });

  $("body").on("click", ".cta-btn", function () {
    window.location.href =
      "https://www.mentholatumarabia.com/en/product/roto-dray-ayd";
  });

  // click next button
  $("body").on("click", ".next-button", function () {
    if ($(this).hasClass("active")) {
      window.scrollTo(0, 0);

      $("#step" + step + "-box").hide();
      step++;

      switch (step) {
        case 1:
          adjustScreens();
          $("#step" + step + "-box").show();
          break;

        // 準備開始
        case 2:
          $("#step" + step + "-box").show();
          prepareBlinkCheck();
          break;

        // 結果表示
        case 5:
          if ($(this).hasClass("retry")) {
            step = 2;
            totalBlinks = 0;
            prepareBlinkCheck();
          } else if ($(this).hasClass("result")) {
            // Hide test screen, show results
            $("#step2-box").hide();
            $("#step-result-box").css("display", "flex");

            // Update progress bar to show blink percentage (0-10 blinks = 0-100%)
            const blinkPercentage = Math.min(totalBlinks * 10, 100); // Each blink = 10%
            const progressWidth = blinkPercentage * timeBarRate * 10;
            $("#time-bar-result").css("width", progressWidth + "px");

            // Position the counter circle at the end of the progress bar
            const circleWidth = $("#time-circle").width();
            $("#time-circle").css({
              left: progressWidth - circleWidth / 2 + "px",
              display: "flex",
            });

            // Update blink count displays
            $("#count").text(totalBlinks);
            $("#time-point").text(totalBlinks);

            // Hide all result boxes
            $(".result-box").hide();

            // Show appropriate result box based on blink count
            if (totalBlinks >= 10) {
              $("#result0-box").css("display", "flex"); // Good result
            } else if (totalBlinks >= 5) {
              $("#result1-box").css("display", "flex"); // Medium result
            } else {
              $("#result2-box").css("display", "flex"); // Poor result
            }
          }
          break;

        default:
          $("#step" + step + "-box").show();
          break;
      }
    }
  });
});

function callBackLoadSuccess(stream) {
  $("#start-button").addClass("active");

  videoTrack = stream.getVideoTracks()[0];
  if (isiPhone()) {
    cameraWidth = parseInt(videoTrack.getSettings().height);
    cameraHeight = parseInt(videoTrack.getSettings().width);
  } else {
    cameraWidth = parseInt(videoTrack.getSettings().width);
    cameraHeight = parseInt(videoTrack.getSettings().height);
  }
  cameraAspect = cameraHeight / cameraWidth;

  // Force canvas to a valid width — .content-box is hidden on load so jQuery returns 0
  videoCanvas.width = $(".content-box").width() || $(".content-window").width() || window.innerWidth || 800;

  // カメラ映像の比率にあわせて描画サイズを調整(横基準)
  videoCanvas.height = videoCanvas.width * cameraAspect;
  syncSourceCanvasSize();

  video[0].srcObject = stream;

  // autoplayが聞かない場合があるのでここで再生
  document.querySelector("video").play();
}

function callBackLoadError(err) {
  alert(err);
}

function swithScaleX() {
  videoCanvas.style.transform = `scaleX(${-1})`;
  clippedCanvas.style.transform = `scaleX(${-1})`;
}

function drawLoop() {
  requestAnimationFrame(drawLoop);

  if (video[0].readyState < HAVE_CURRENT_DATA) {
    return;
  }

  syncSourceCanvasSize();
  dummyCanvasCtx.drawImage(
    video[0],
    0,
    0,
    dummyCanvas.width,
    dummyCanvas.height
  );

  videoCanvasCtx.clearRect(0, 0, videoCanvas.width, videoCanvas.height);
  videoCanvasCtx.drawImage(
    dummyCanvas,
    0,
    0,
    videoCanvas.width,
    videoCanvas.height
  );

  let positions = ctracker.getCurrentPosition();

  if (positions) {
    var leftEye = positions[27];
    var rightEye = positions[32];
    var nose = positions[37];

    var dxLE = leftEye[0] - oldLeftEye[0];
    var dyLE = leftEye[1] - oldLeftEye[1];
    var dLE = Math.sqrt(dxLE * dxLE + dyLE * dyLE);

    var dxRE = rightEye[0] - oldRightEye[0];
    var dyRE = rightEye[1] - oldRightEye[1];
    var dRE = Math.sqrt(dxRE * dxRE + dyRE * dyRE);

    var dxN = nose[0] - oldNose[0];
    var dyN = nose[1] - oldNose[1];
    var dN = Math.sqrt(dxN * dxN + dyN * dyN);

    oldPosition = positions;

    oldLeftEye[0] = leftEye[0];
    oldLeftEye[1] = leftEye[1];
    oldRightEye[0] = rightEye[0];
    oldRightEye[1] = rightEye[1];
    oldNose[0] = nose[0];
    oldNose[1] = nose[1];

    clipReadyEyes(positions);

    drawCLMOverlay(positions);

    var nose2 = positions[33];
    var nose3 = positions[62];
    var rad = Math.atan2(nose2[1] - nose3[1], nose2[0] - nose3[0]);
    var deg = Math.abs(rad * (180 / Math.PI));
  } else {
    drawFallbackEyeCrop();
  }

  switch (step) {
    // 準備中
    case 2:
      if (positions) {
        updateOpenEyeBaseline(getEyeOpenRatio(positions));
      }
      updateImageBlinkBaseline();

      let readyDate = new Date();
      let readyTime = readyDate.getTime();
      let readyCount = 3000 - (readyTime - startTime);

      let viewTime = Math.ceil(readyCount / 1000);
      if (viewTime > 0) {
        $("#ready-num-text").text(viewTime);
      } else {
        $("#ready-text-box").hide();
        startTime = readyDate.getTime();
        blinkPrevTime = readyDate.getTime();
        step++;
      }
      break;

    // 判定中
    case 3:
      let blinkDate = new Date();
      let blinkTime = blinkDate.getTime();
      let blinkCount = blinkTime - startTime;
      blinkCount = blinkCount / 10;

      if (positions) {
        checkBlink(positions, blinkTime);
      } else {
        checkImageBlink(blinkTime);
      }

      // Update progress bar based on elapsed time (0-10 seconds)
      $("#time-bar-front").css("width", blinkCount * timeBarRate + "px");

      // Show next buttons after 10 seconds
      if (blinkCount >= 1000) {
        $("#step3-next-buttons").show();
        step++;
      }
      break;
  }

  drawBlinkOverlay();
}

function adjustScreens() {
  // 表示領域の大きさ調整
  $("#fromVideo").css("width", "100%");
  $("#fromVideo").css("height", videoCanvas.height + "px");
  $(".content-prepare-box").css("min-height", videoCanvas.height + "px");

  // 表示領域の位置調整
  const left = (contentBoxWidth - videoCanvas.width) / 2;
  $("#fromVideo").css("left", left + "px");

  $(".image-face-frame").css({
    height: videoCanvas.height + "px",
    left: "0",
    width: "100%",
  });
}

function adjustProportions() {
  video[0].width = videoCanvas.width;
  video[0].height = videoCanvas.height;
}

function initCtracker() {
  // CLM reads video[0].width/height to build its face detection canvas —
  // make sure it matches videoCanvas so positions map to the same coordinate space.
  video[0].width = videoCanvas.width;
  video[0].height = videoCanvas.height;
  ctracker.init();
  ctracker.start(video[0]);
}

function syncSourceCanvasSize() {
  if (dummyCanvas.width !== videoCanvas.width) {
    dummyCanvas.width = videoCanvas.width;
  }

  if (dummyCanvas.height !== videoCanvas.height) {
    dummyCanvas.height = videoCanvas.height;
  }
}

function syncClippedCanvasSize() {
  const cssWidth = parseInt($("#clipped").css("width"), 10);
  const cssHeight = parseInt($("#clipped").css("height"), 10);
  const areaWidth = $(".clipped-image-area").width();
  const areaHeight = $(".clipped-image-area").height();

  clippedImageWidth = cssWidth || areaWidth || clippedCanvas.width;
  clippedImageHeight = cssHeight || areaHeight || clippedCanvas.height;

  if (clippedCanvas.width !== clippedImageWidth) {
    clippedCanvas.width = clippedImageWidth;
  }

  if (clippedCanvas.height !== clippedImageHeight) {
    clippedCanvas.height = clippedImageHeight;
  }
}

function clipReadyEyes(pos) {
  let left = pos[27];
  let right = pos[32];

  syncClippedCanvasSize();

  let distance = Math.abs(right[0] - left[0]);
  if (!distance || distance < 1) {
    drawFallbackEyeCrop();
    return;
  }

  let marginLeft = distance / 2;
  let rate = clippedImageHeight / clippedImageWidth;
  let marginTop = (distance * 2 * rate) / 2;
  let eyesLeft = Math.min(left[0], right[0]);
  let eyesCenterY = (left[1] + right[1]) / 2;

  const x = eyesLeft - marginLeft;
  const y = eyesCenterY - marginTop;
  const w = distance * 2;
  const h = marginTop * 2;

  drawVideoCropToClippedCanvas(x, y, w, h);
}

function drawCLMOverlay(positions) {
  videoCanvasCtx.save();
  videoCanvasCtx.fillStyle = "rgba(50, 255, 80, 0.9)";
  videoCanvasCtx.strokeStyle = "rgb(0, 220, 40)";
  videoCanvasCtx.lineWidth = 1.5;
  for (let i = 0; i < positions.length; i++) {
    videoCanvasCtx.beginPath();
    videoCanvasCtx.arc(positions[i][0], positions[i][1], 3, 0, 2 * Math.PI);
    videoCanvasCtx.fill();
    videoCanvasCtx.stroke();
  }
  videoCanvasCtx.restore();
}

function drawBlinkOverlay() {
  if (blinkAnimCount <= 0) {
    return;
  }

  const frameIndex = Math.floor((10 - blinkAnimCount) / 2);
  const img = blinkAnimImage[frameIndex];
  const h = clippedImageHeight || clippedCanvas.height || 90;
  const w = clippedImageWidth || clippedCanvas.width || 300;
  const size = h;
  const x = (w - size) / 2;

  if (img && img.complete && img.naturalWidth > 0) {
    clippedCanvasCtx.drawImage(img, x, 0, size, size);
  }

  blinkAnimCount--;
}

function drawFallbackEyeCrop() {
  syncClippedCanvasSize();

  const cropWidth = videoCanvas.width * 0.6;
  const cropHeight = cropWidth * (clippedImageHeight / clippedImageWidth);
  const x = (videoCanvas.width - cropWidth) / 2;
  const y = videoCanvas.height * 0.32;

  drawVideoCropToClippedCanvas(x, y, cropWidth, cropHeight);
}

function drawVideoCropToClippedCanvas(x, y, width, height) {
  const sourceLeft = Math.max(0, x);
  const sourceTop = Math.max(0, y);
  const sourceRight = Math.min(dummyCanvas.width, x + width);
  const sourceBottom = Math.min(dummyCanvas.height, y + height);
  const sourceWidth = sourceRight - sourceLeft;
  const sourceHeight = sourceBottom - sourceTop;

  clippedCanvasCtx.clearRect(0, 0, clippedImageWidth, clippedImageHeight);

  if (sourceWidth <= 0 || sourceHeight <= 0) {
    return;
  }

  clippedCanvasCtx.drawImage(
    dummyCanvas,
    sourceLeft,
    sourceTop,
    sourceWidth,
    sourceHeight,
    0,
    0,
    clippedImageWidth,
    clippedImageHeight
  );
}

function prepareBlinkCheck() {
  syncClippedCanvasSize();

  blinkAnimCount = 0;
  blinkMaxTime = 0;
  blinkCooldownUntil = 0;
  blinkEyeClosed = false;
  blinkOpenRatio = 0;
  blinkLastEyeRatio = 0;
  blinkImageOpenDarkRatio = 0;
  blinkImageLastDarkRatio = 0;
  blinkImageLastLum = null;
  blinkImageMotionBaseline = 0;
  totalBlinks = 0;

  let date = new Date();
  startTime = date.getTime();

  $("#step3-next-buttons").hide();
  $("#time-circle").hide();
  $("#ready-text-box").show();
  $("#ready-num-text").text("3");
  $("#time-bar-front").css("width", "0px");
}

function checkBlink(pos, blinkTime) {
  resetBlinkGate(blinkTime);

  const eyeRatio = getEyeOpenRatio(pos);

  if (!eyeRatio) {
    return;
  }

  updateOpenEyeBaseline(eyeRatio);

  const closeThreshold = Math.max(0.16, blinkOpenRatio * 0.68);
  const openThreshold = Math.max(0.2, blinkOpenRatio * 0.82);
  const isClosed = eyeRatio < closeThreshold;
  const isQuickDrop =
    blinkLastEyeRatio &&
    eyeRatio < blinkLastEyeRatio * 0.72 &&
    eyeRatio < blinkOpenRatio * 0.85;
  const isOpenAgain = eyeRatio > openThreshold;

  if (
    !blinkEyeClosed &&
    (isClosed || isQuickDrop) &&
    blinkTime > blinkCooldownUntil
  ) {
    registerBlink(blinkTime);
  } else if (blinkEyeClosed && isOpenAgain) {
    blinkEyeClosed = false;
  }

  blinkLastEyeRatio = eyeRatio;
}

function updateImageBlinkBaseline() {
  const stats = getBlinkImageStats();

  if (!stats) {
    return;
  }

  if (!blinkImageOpenDarkRatio) {
    blinkImageOpenDarkRatio = stats.darkRatio;
  } else {
    blinkImageOpenDarkRatio =
      blinkImageOpenDarkRatio * 0.9 + stats.darkRatio * 0.1;
  }

  if (!blinkImageMotionBaseline) {
    blinkImageMotionBaseline = stats.motion;
  } else {
    blinkImageMotionBaseline =
      blinkImageMotionBaseline * 0.9 + stats.motion * 0.1;
  }

  blinkImageLastDarkRatio = stats.darkRatio;
}

function checkImageBlink(blinkTime) {
  resetBlinkGate(blinkTime);

  const stats = getBlinkImageStats();

  if (!stats) {
    return;
  }

  if (!blinkImageOpenDarkRatio) {
    updateImageBlinkBaseline();
    return;
  }

  const darkDrop =
    stats.darkRatio < blinkImageOpenDarkRatio * 0.55 &&
    blinkImageLastDarkRatio < blinkImageOpenDarkRatio * 1.15;

  if (
    !blinkEyeClosed &&
    darkDrop &&
    blinkTime > blinkCooldownUntil
  ) {
    registerBlink(blinkTime);
  } else if (
    blinkEyeClosed &&
    blinkTime > blinkCooldownUntil &&
    stats.darkRatio > blinkImageOpenDarkRatio * 0.78
  ) {
    blinkEyeClosed = false;
  }

  if (!blinkEyeClosed) {
    blinkImageOpenDarkRatio =
      blinkImageOpenDarkRatio * 0.98 + stats.darkRatio * 0.02;
    blinkImageMotionBaseline =
      blinkImageMotionBaseline * 0.98 + stats.motion * 0.02;
  }

  blinkImageLastDarkRatio = stats.darkRatio;
}

function getBlinkImageStats() {
  syncClippedCanvasSize();

  if (!clippedImageWidth || !clippedImageHeight) {
    return null;
  }

  const sampleX = Math.round(clippedImageWidth * 0.12);
  const sampleY = Math.round(clippedImageHeight * 0.18);
  const sampleWidth = Math.round(clippedImageWidth * 0.76);
  const sampleHeight = Math.round(clippedImageHeight * 0.64);
  const imageData = clippedCanvasCtx.getImageData(
    sampleX,
    sampleY,
    sampleWidth,
    sampleHeight
  ).data;
  const luminanceValues = [];
  let darkPixels = 0;
  let motionTotal = 0;
  let samples = 0;

  for (let index = 0; index < imageData.length; index += 16) {
    const luminance =
      imageData[index] * 0.299 +
      imageData[index + 1] * 0.587 +
      imageData[index + 2] * 0.114;
    luminanceValues.push(luminance);

    if (luminance < 95) {
      darkPixels++;
    }

    if (blinkImageLastLum && blinkImageLastLum[samples] !== undefined) {
      motionTotal += Math.abs(luminance - blinkImageLastLum[samples]);
    }

    samples++;
  }

  const motion = blinkImageLastLum ? motionTotal / samples : 0;
  blinkImageLastLum = luminanceValues;

  return {
    darkRatio: darkPixels / samples,
    motion,
  };
}

function registerBlink(blinkTime) {
  blinkEyeClosed = true;
  blinkCooldownUntil = blinkTime + BLINK_COOLDOWN_TIME;
  blinkAnimCount = 10;
  setMaxTime(blinkTime);
  totalBlinks++;
}

function resetBlinkGate(blinkTime) {
  if (blinkEyeClosed && blinkTime > blinkCooldownUntil + 120) {
    blinkEyeClosed = false;
  }
}

function updateOpenEyeBaseline(eyeRatio) {
  if (!blinkOpenRatio) {
    blinkOpenRatio = eyeRatio;
    return;
  }

  if (eyeRatio > blinkOpenRatio * 0.85) {
    blinkOpenRatio = blinkOpenRatio * 0.9 + eyeRatio * 0.1;
  }
}

function getEyeOpenRatio(pos) {
  const leftRatio = getSingleEyeOpenRatio(pos[23], pos[24], pos[25], pos[26]);
  const rightRatio = getSingleEyeOpenRatio(pos[28], pos[29], pos[30], pos[31]);

  if (!leftRatio && !rightRatio) {
    return 0;
  }

  if (!leftRatio) {
    return rightRatio;
  }

  if (!rightRatio) {
    return leftRatio;
  }

  return (leftRatio + rightRatio) / 2;
}

function getSingleEyeOpenRatio(outer, top, inner, bottom) {
  if (!outer || !top || !inner || !bottom) {
    return 0;
  }

  const eyeWidth = getDistance(outer, inner);
  const eyeHeight = getDistance(top, bottom);

  if (!eyeWidth) {
    return 0;
  }

  return eyeHeight / eyeWidth;
}

function getDistance(pointA, pointB) {
  const dx = pointA[0] - pointB[0];
  const dy = pointA[1] - pointB[1];

  return Math.sqrt(dx * dx + dy * dy);
}

function setMaxTime(blinkTime) {
  // ガマンできた時間を取得
  let patienceTime = blinkTime - blinkPrevTime;

  // 前回よりガマンした時間が長ければ更新
  if (patienceTime > blinkMaxTime) {
    blinkMaxTime = patienceTime;
  }
  // まばたき時間を更新
  blinkPrevTime = blinkTime;
}

function isiPhone() {
  const ua = navigator.userAgent;
  if (ua.indexOf("iPhone") > 0) {
    return true;
  }
}
