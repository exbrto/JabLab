// downloads mediapipe
import {FilesetResolver, PoseLandmarker, DrawingUtils} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.2/vision_bundle.mjs"

import {skellyDots, humansOnly, guardCheck, punchesTracker, updatePunches, updateKicks, updateGuard, sessionScore} from './strikes.js'

// takes the file input and video from analyze.ejs
const trainingVideo = document.getElementById('trainingVideo')
const videoPlayer = document.getElementById('videoPlayer')

// canvas and the drawing over the canvas
const skelly = document.getElementById('skeleton')
const ctx = skelly.getContext('2d')

const videoDiv = document.querySelector('.videoDiv')
const status = document.getElementById('status')
const sampleVideo = document.getElementById('sampleVideo')
const clickHere = document.querySelector('.clickHere')
const saveVideoAnalyzation = document.querySelector('.analyzer').dataset.save === 'true'

const sessionNotes = document.getElementById('sessionNotes')
const savedNotes = document.getElementById('savedNotes')
const notesStatus = document.getElementById('notesStatus')
let savedSessionId = null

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
status.textContent = trainingVideo ? 'Choose your training video' : 'Try it out with a sample video'

if (trainingVideo) trainingVideo.disabled = false
sampleVideo.disabled = false

const drawingUtils = new DrawingUtils(ctx)

// run whenever the user slects a video
if (trainingVideo) {trainingVideo.addEventListener('change', () => {

    const file = trainingVideo.files[0] // only selects the first file
    if (!file) return   // if no file is selected, it doesn't run

    const videoURL = URL.createObjectURL(file) // creates a temp url, <video> needs a video to play from
    videoPlayer.src = videoURL  // video src plays from the temp url createed above

})
}

function videoSelect() {
    if (clickHere) clickHere.hidden = true
    videoPlayer.src = sampleVideo.value
}

sampleVideo.addEventListener('change', videoSelect)

videoDiv.addEventListener('click', () => {
    if (!saveVideoAnalyzation && !videoPlayer.currentSrc && !sampleVideo.disabled) {
        videoSelect()
    }
})

if (savedNotes) {
    savedNotes.addEventListener('click', async () => {
        if (!savedSessionId) return

        const response = await fetch(`/sessions/${savedSessionId}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({notes: sessionNotes.value})
        })
        notesStatus.textContent = response.ok ? 'Your notes were saved' : 'Unable to save your notes'
    })
}

const STEP = 1 / 20     // analyzes 20 fps
let analyzedFrames = []     // saved points for each frame
let frameTimestamp = 0
let replayStarted = false

function drawPose(landmarks, guardUp) {
    ctx.clearRect(0, 0, skelly.width, skelly.height)
    if (!landmarks) return

    const color = guardUp === false ? 'red' : 'lime'

    drawingUtils.drawConnectors(landmarks, PoseLandmarker.POSE_CONNECTIONS, { color, lineWidth: 4 })
    drawingUtils.drawLandmarks(landmarks, { color: 'white', radius: 4 })

}

function seekTo(time) {
    return new Promise(resolve => {
        videoPlayer.addEventListener('seeked', resolve, { once: true })
        videoPlayer.currentTime = time
    })
}

// goes through the video frame by frame and saves the dots
async function analyzeVideo() {
    analyzedFrames = []
    videoPlayer.pause()
    videoPlayer.controls = false
    sampleVideo.disabled = true

    if (sessionNotes) {
        sessionNotes.value = ''
        sessionNotes.disabled = true
        savedNotes.disabled = true
        notesStatus.textContent = ''
    }

    if (trainingVideo) trainingVideo.disabled = true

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
                    
                    guardUp = kicking ? null : guardCheck(dots, armsExtended)
                    updateGuard(punchTracker, guardUp) // counts when guard drops
                }
            }

            analyzedFrames.push({landmarks, guardUp})
            drawPose(landmarks, guardUp)

            status.textContent = `Analyzing... ${Math.round((i * STEP / duration) * 100)}%`
        }

        await seekTo(0)
        const first = analyzedFrames[0]
        drawPose(first?.landmarks || null, first?.guardUp ?? null)
        const sessionStats = sessionScore(punchTracker)
        status.textContent = `Punches: ${sessionStats.punches} | Kicks: ${sessionStats.kicks} | RingIQ: ${sessionStats.ringIQ} | Top Mistake: ${sessionStats.topMistake} | Guard drops: ${sessionStats.guardDrops} | Slow returns: ${sessionStats.slowReturn}`

        if (saveVideoAnalyzation) {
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

            if (response.ok) {
                const data = await response.json()
                savedSessionId = data.newSession._id
                sessionNotes.disabled = false
                savedNotes.disabled = false
                status.textContent += ' | Session has been saved to your history'
            } else {
                status.textContent += ' | Sorry, this session was unable to be saved'
            }
        }
        if (!replayStarted) {
            replayStarted = true
            videoPlayer.requestVideoFrameCallback(replayLoop)
        }
    } catch (error) {
        console.error('Analysis failed:', error)
        status.textContent = 'Something went wrong while analyzing. Try another video.'
    } finally {
        videoPlayer.controls = true
        sampleVideo.disabled = false
        if (trainingVideo) trainingVideo.disabled = false
    }
}

function replayLoop(_now, metadata) {
    const index = Math.round(metadata.mediaTime / STEP)
    const frame = analyzedFrames[index]
    drawPose(frame?.landmarks || null, frame?.guardUp ?? null)
    videoPlayer.requestVideoFrameCallback(replayLoop)

}

videoPlayer.addEventListener('loadedmetadata', () => {
    skelly.width = videoPlayer.videoWidth
    skelly.height = videoPlayer.videoHeight
    analyzeVideo()
})
