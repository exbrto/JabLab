// the straight line distance in pixels between points
export function distance(a,b) {
    return Math.hypot(a.x - b.x, a.y - b.y)
}

// middle point angle(b) between a and c
// tell whether an arm is straight or bent/whether a leg is straight or bent
export function angle(a, b, c) {
    const ab = Math.atan2(a.y - b.y, a.x - b.x)
    const cb = Math.atan2(c.y - b.y, c.x - b.x)
    let degrees = Math.abs((ab - cb) * 180 / Math.PI)
    if (degrees > 180) degrees = 360 - degrees
    
    return degrees

}

// converts mediapipes points to pixels and names ones I use
export function skellyDots(landmarks, width, height) {
    const toPixels = (dot) => ({
        x: dot.x * width,
        y: dot.y * height, 
        visibility: dot.visibility
    })

    return {
        nose: toPixels(landmarks[0]),
        leftShoulder: toPixels(landmarks[11]),
        rightShoulder: toPixels(landmarks[12]),
        leftElbow: toPixels(landmarks[13]),
        rightElbow: toPixels(landmarks[14]),
        leftWrist: toPixels(landmarks[15]),
        rightWrist: toPixels(landmarks[16]),
        leftHip: toPixels(landmarks[23]),
        rightHip: toPixels(landmarks[24]),
        leftKnee: toPixels(landmarks[25]),
        rightKnee: toPixels(landmarks[26]),
        leftAnkle: toPixels(landmarks[27]),
        rightAnkle: toPixels(landmarks[28])
    }
    
}

const minVisibility = 0.25  // mediapipe ignores anything below minVisibility, so it isn't just guessing
const chestLine = 0.45  // the guard line is at 45% of torso's length below shoulders

// shoulderMid is starting point for chest line, hipMid is reference for the kick height
// torsoLength makes everything scale with body size
function torso(dots) {
    const {leftShoulder, rightShoulder, leftHip, rightHip} = dots

    const shoulderMid = {x: (leftShoulder.x + rightShoulder.x) / 2, y: (leftShoulder.y + rightShoulder.y) / 2}
    const hipMid = {x: (leftHip.x + rightHip.x) / 2, y: (leftHip.y + rightHip.y) / 2}
    const torsoLength = distance(shoulderMid, hipMid)

    return {shoulderMid, hipMid, torsoLength}
}

// check to make sure that mediapipe is detecting a person and not something in the background
export function humansOnly(dots) {
    const core = [dots.leftShoulder, dots.rightShoulder, dots.leftHip, dots.rightHip]
    const averageVisibility = core.reduce((acc, val) => acc + val.visibility, 0) / core.length
    return averageVisibility > 0.6
}

// return the y-axis position of my guard line, (guard is up if smaller than returned number)
function chestLevel(dots) {
    const {shoulderMid, torsoLength} = torso(dots)
    return shoulderMid.y + torsoLength * chestLine
}

// check arm or arms if they aren't punching
export function guardCheck(dots, armsExtended) {
    // treats nothing passed in as arms not punching 
    if (!armsExtended) armsExtended = {left: false, right: false}

    const {leftWrist, rightWrist} = dots

    // if arm isn't punching check it otherwise, it's supposed to be away from your face/body
    const checkLeft = !armsExtended.left
    const checkRight = !armsExtended.right

    // returns null when it can't tell if a punch is being thrown
    // so movements other than a punch don't count as a punch
    if (checkLeft && leftWrist.visibility < minVisibility) return null
    if (checkRight && rightWrist.visibility < minVisibility) return null

    const chestLevelY = chestLevel(dots)

    // a hand passses if it is punching or if it's above the chestline
    const leftHandUp = !checkLeft || leftWrist.y < chestLevelY
    const rightHandUp = !checkRight || rightWrist.y < chestLevelY

    // a guard is up only if both hands are up
    return leftHandUp && rightHandUp

}

//
const punch = 145   // punching arm must go past 145 degrees to count as a punch
const guard = 110   // then bend back below 110 deg before counting again
const punchReturned = 10 // punch has 10 fps to get back to chestline before it counts as a slow punch
const frameGlitch = 3   // if guard is down 3 frames in a row count it, if less count it as a mistake from mediapipe

// each new video starts at 0
export function punchesTracker() {
    // everything the app needs across frames
    return {
        left: {state: 'in', returning: 0},
        right: {state: 'in', returning: 0},
        kickingState: 'down',
        punches: 0,
        kicks: 0,
        kickSettling: 0,
        returnedToGuard: 0,
        slowReturn: 0,
        guardDrops: 0,
        guardDownFrames: 0,
        guardUpFrames: 0,
        guardCheckedFrames: 0
    }
}

// counts punches and grades whether each hand returns to the guard in time
export function updatePunches(tracker, dots, kicking) {
    const chestLevelY = chestLevel(dots)

    const arms = [
        {side: 'left', shoulder: dots.leftShoulder, elbow: dots.leftElbow, wrist: dots.leftWrist},
        {side: 'right', shoulder: dots.rightShoulder, elbow: dots.rightElbow, wrist: dots.rightWrist}
    ]

    for (const arm of arms) {
        if (arm.wrist.visibility < minVisibility) continue  // if wrist is barely visible then skip
        
        const hand = tracker[arm.side]
        const elbowAngle = angle(arm.shoulder, arm.elbow, arm.wrist)

        const armOut = Math.abs(arm.wrist.x - arm.shoulder.x)   // how far the wrist is from the shoulder
        const armDown = arm.wrist.y - arm.shoulder.y     // how far the wrist is below the shoulder

        // if all four are true, then a punch will count. the arm was in guard
        // while a kick is happening, arm swinging won't be counted as a punch
        // arm is straight, and its straight along the y-axis not x-axis
        if (hand.state === 'in' && !kicking && elbowAngle > punch && armOut > armDown) {
            hand.state = 'out'
            tracker.punches++
        } else if (hand.state === 'out' && elbowAngle < guard) {
            hand.state = 'in'
            hand.returning = punchReturned
        }

        // checks if wrist is back above chest line each frame
        // also checks if punch was slow to return or mid punch
        if (hand.returning > 0) {
            if (arm.wrist.y < chestLevelY) {
                tracker.returnedToGuard++
                hand.returning = 0
            } else {
                hand.returning--
                if (hand.returning === 0) tracker.slowReturn++
            }
        }
    }

    return {left: tracker.left.state === 'out', right: tracker.right.state === 'out'}

}

// 
const kickHeight = 0.6  // kick counts when the ankle comes within 60% torsos length below the hip
const kickDown = 1.0    // kick ends when both ankles drop below the length of the torso
const straightKick = 120    // knee angle over 120 deg to count as a kick
const kickSettle = 6    // wait 6 frames after counting a kick before counting again, so kicks don't count twice

 
// counts kicks and returns true while a kick is happening
export function updateKicks(tracker, dots) {
    const {hipMid, torsoLength} = torso(dots)

    const legs = [
        {hip: dots.leftHip, knee: dots.leftKnee, ankle: dots.leftAnkle},
        {hip: dots.rightHip, knee: dots.rightKnee, ankle: dots.rightAnkle}
    ]

    let legRaised = false   // starts false and becomes true if either leg is high enough and straight
    let legsDown = true     // starts true and becomes false if either ankle is still up

    for (const leg of legs) {
        if (leg.ankle.visibility < minVisibility) continue  //

        const kneeAngle = angle(leg.hip, leg.knee, leg.ankle)

        // how far the ankle is below the hip
        const ankleDrop = (leg.ankle.y - hipMid.y) / torsoLength

        if (ankleDrop < kickHeight && kneeAngle > straightKick) {
            legRaised = true
        }
        if (ankleDrop < kickDown) legsDown = false

    }

    // leg down then raised counts as a kick
    if (tracker.kickingState === 'down' && tracker.kickSettling === 0 && legRaised) {
        tracker.kickingState = 'up'
        tracker.kicks++
    } else if (tracker.kickingState === 'up' && legsDown) { // after kick comes down, start 6 frame waiting period
        tracker.kickingState = 'down'
        tracker.kickSettling = kickSettle
        return true
    }
 
    if (tracker.kickingState === 'up') return true

    if (tracker.kickSettling > 0) {
        tracker.kickSettling--
        return true
    }

    return false
}

// tracks the frames with guard-up and counts the frames with the guard dropped
export function updateGuard(tracker, guardUp) {
    // frame without reliable data aren't counted
    if (guardUp === null) return
    tracker.guardCheckedFrames++

    if(guardUp) {
        tracker.guardUpFrames++
        tracker.guardDownFrames = 0
        return
    }

    // guard drop counts when it counts to 3 (guardDownFrames is equal to frameGlitch)
    tracker.guardDownFrames++
    if (tracker.guardDownFrames === frameGlitch) tracker.guardDrops++
}

// gets final results for video of training session
export function sessionScore(tracker) {
    // how many punches got graded for coming back
    const returnGraded = tracker.returnedToGuard + tracker.slowReturn
    // percentage of punches that returnf to guard
    const returnScore = returnGraded ? tracker.returnedToGuard / returnGraded : 1
    // fraction of checked frames where the guard was up
    const guardScore = tracker.guardCheckedFrames ? tracker.guardUpFrames / tracker.guardCheckedFrames : 1

    // average og guard and return scores, as a 0-100 score
    const ringIQ = Math.round((guardScore * 0.5 + returnScore * 0.5) * 100)

    // each mistake and how many times it happened
    const mistakes = {
        'guard dropped': tracker.guardDrops,
        'slow return to guard': tracker.slowReturn
    }

    // starts with no mistakes made
    let topMistake = 'none'
    let most = 0

    // finds the mistakes that happened the most, on a tie the first one wins
    for (const [name, count] of Object.entries(mistakes)) {
        if (count > most) {
            most = count
            topMistake = name
        }
    }

    // final session results
    return {
        punches: tracker.punches,
        kicks: tracker.kicks,
        ringIQ,
        topMistake,
        guardDrops: tracker.guardDrops,
        slowReturn: tracker.slowReturn
    }
}