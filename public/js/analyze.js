// downloads mediapipe
import {FilesetResolver, PoseLandmarker, DrawingUtils} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.2/vision_bundle.mjs"

import {skellyDots, humansOnly, guardCheck, punchesTracker, updatePunches, updateKicks, updateGuard, sessionScore} from './strikes.js'

// takes the file input and video from analyze.ejs
const trainingVideo = document.getElementById('trainingVideo')
const videoPlayer = document.getElementById('videoPlayer')

// canvas and the drawing over the canvas
const skelly = document.getElementById('skeleton')
const ctx = skelly.getContext('2d')

const status = document.getElementById('status')

// loads mediapipe engine
const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.2/wasm"
)

// creates the pose detector
const poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
        delegate: "GPU"
    },
    runningMode: "VIDEO",
    numPoses: 1,
    minPoseDetectionConfidence: 0.7,    // how sure it has to be to track a person, default is 0.5
    minPosePresenceConfidence: 0.7  // how sure it has to stay that a person is still in frame
})

// message appears for the user once the model is ready
status.textContent = 'Choose your training video'
trainingVideo.disabled = false

const drawingUtils = new DrawingUtils(ctx)


// run whenever the user slects a video
trainingVideo.addEventListener('change', () => {

    const file = trainingVideo.files[0] // only selects the first file
    if (!file) return   // if no file is selected, it doesn't run

    const videoURL = URL.createObjectURL(file) // creates a temp url, <video> needs a video to play from
    videoPlayer.src = videoURL  // video src plays from the temp url createed above

})

const STEP = 1 / 20     // analyzes 20 fps
let analyzedFrames = []      // saved points for each frame
let frameTimestamp = 0       // always-increasing timestamp for MediaPipe
let replayStarted = false

// draws one frame's points (or clears the canvas if no person was found)
function drawPose(landmarks, guardUp) {
    ctx.clearRect(0, 0, skelly.width, skelly.height)
    if (!landmarks) return

    const color = guardUp === false ? 'red' : 'lime'

    drawingUtils.drawConnectors(landmarks, PoseLandmarker.POSE_CONNECTIONS, { color, lineWidth: 4 })
    drawingUtils.drawLandmarks(landmarks, { color: 'white', radius: 4 })

}

// moves the video to a time, and waits until that frame is ready
function seekTo(time) {
    return new Promise(resolve => {
        videoPlayer.addEventListener('seeked', resolve, { once: true })
        videoPlayer.currentTime = time
    })
}

// go through the video frame by frame and save the points
async function analyzeVideo() {
    analyzedFrames = []
    videoPlayer.pause()
    videoPlayer.controls = false

    try {
        const duration = videoPlayer.duration
        const punchTracker = punchesTracker()

        for (let i = 0; i * STEP < duration; i++) {
            await seekTo(i * STEP)

            frameTimestamp += Math.round(STEP * 1000)
            const results = poseLandmarker.detectForVideo(videoPlayer, frameTimestamp)

            const landmarks = results.landmarks[0] || null
            
            let guardUp = null
            if (landmarks) {
                const dots = skellyDots(landmarks, skelly.width, skelly.height)
                if (humansOnly(dots)) {
                    const kicking = updateKicks(punchTracker, dots)
                    const armsExtended = updatePunches(punchTracker, dots, kicking)
                    //
                    guardUp = kicking ? null : guardCheck(dots, armsExtended)
                    updateGuard(punchTracker, guardUp) // counts when guard drops
                }
            }

            analyzedFrames.push({landmarks, guardUp})
            drawPose(landmarks, guardUp)    //

            status.textContent = `Analyzing… ${Math.round((i * STEP / duration) * 100)}%`
        }

        await seekTo(0)
        const first = analyzedFrames[0]
        drawPose(first?.landmarks || null, first?.guardUp ?? null)  //
        const sessionStats = sessionScore(punchTracker)
        status.textContent = `Punches: ${sessionStats.punches} | Kicks: ${sessionStats.kicks} | RingIQ: ${sessionStats.ringIQ} | Top Mistake: ${sessionStats.topMistake}`

        // saves this sessions results to users history
        const response = await fetch('/sessions', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                date: new Date(),
                duration: Math.round(duration),
                punches: sessionStats.punches,
                kicks: sessionStats.kicks,
                guardDrops: sessionStats.guardDrops,
                slowReturn: sessionStats.slowReturn,
                ringIQ: sessionStats.ringIQ,
                mistakes: sessionStats.topMistake
            })
        })

        if (response.ok) status.textContent += ' | Session has been saved to your history'
        else status.textContent += ' | Sorry, this session was unable to be saved'

        if (!replayStarted) {
            replayStarted = true
            videoPlayer.requestVideoFrameCallback(replayLoop)
        }
    } catch (error) {
        // if anything fails, show the real error in the console and tell the user
        console.error('Analysis failed:', error)
        status.textContent = 'Something went wrong while analyzing. Try another video.'
    } finally {
        // always bring the controls back, even after an error
        videoPlayer.controls = true
    }
}

// during playback, draw the saved points for the frame on screen
function replayLoop(_now, metadata) {
    const index = Math.round(metadata.mediaTime / STEP)
    const frame = analyzedFrames[index]
    drawPose(frame?.landmarks || null, frame?.guardUp ?? null)
    videoPlayer.requestVideoFrameCallback(replayLoop)

}

// when a new video loads, size the canvas, then analyze it
videoPlayer.addEventListener('loadedmetadata', () => {
    skelly.width = videoPlayer.videoWidth
    skelly.height = videoPlayer.videoHeight
    analyzeVideo()
})
