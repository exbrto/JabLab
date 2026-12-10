export function distance(a,b) {
    return Math.hypot(a.x - b.x, a.y - b.y)
}

export function angle(a, b, c) {
    const ab = Math.atan2(a.y - b.y, a.x - b.x)
    const cb = Math.atan2(c.y - b.y, c.x - b.x)
    let degrees = Math.abs((ab - cb) * 180 / Math.PI)
    if (degrees > 180) degrees = 360 - degrees
    
    return degrees

}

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

const minVisibility = 0.25
const chestLine = 0.45 

function torso(dots) {
    const {leftShoulder, rightShoulder, leftHip, rightHip} = dots

    const shoulderMid = {x: (leftShoulder.x + rightShoulder.x) / 2, y: (leftShoulder.y + rightShoulder.y) / 2}
    const hipMid = {x: (leftHip.x + rightHip.x) / 2, y: (leftHip.y + rightHip.y) / 2}
    const torsoLength = distance(shoulderMid, hipMid)

    return {shoulderMid, hipMid, torsoLength}
}

export function humansOnly(dots) {
    const core = [dots.leftShoulder, dots.rightShoulder, dots.leftHip, dots.rightHip]
    const averageVisibility = core.reduce((acc, val) => acc + val.visibility, 0) / core.length
    return averageVisibility > 0.6
}

function chestLevel(dots) {
    const {shoulderMid, torsoLength} = torso(dots)
    return shoulderMid.y + torsoLength * chestLine
}

export function guardCheck(dots, armsExtended) {

    if (!armsExtended) armsExtended = {left: false, right: false}

    const {leftWrist, rightWrist} = dots

    const checkLeft = !armsExtended.left
    const checkRight = !armsExtended.right

    if (checkLeft && leftWrist.visibility < minVisibility) return null
    if (checkRight && rightWrist.visibility < minVisibility) return null

    const chestLevelY = chestLevel(dots)

    const leftHandUp = !checkLeft || leftWrist.y < chestLevelY
    const rightHandUp = !checkRight || rightWrist.y < chestLevelY

    return leftHandUp && rightHandUp

}

const punch = 145
const guard = 110 
const punchReturned = 10 
const frameGlitch = 3 

export function punchesTracker() {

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

export function updatePunches(tracker, dots, kicking) {
    const chestLevelY = chestLevel(dots)

    const arms = [
        {side: 'left', shoulder: dots.leftShoulder, elbow: dots.leftElbow, wrist: dots.leftWrist},
        {side: 'right', shoulder: dots.rightShoulder, elbow: dots.rightElbow, wrist: dots.rightWrist}
    ]

    for (const arm of arms) {
        if (arm.wrist.visibility < minVisibility) continue 
        
        const hand = tracker[arm.side]
        const elbowAngle = angle(arm.shoulder, arm.elbow, arm.wrist)

        const armOut = Math.abs(arm.wrist.x - arm.shoulder.x) 
        const armDown = arm.wrist.y - arm.shoulder.y   

        if (hand.state === 'in' && !kicking && elbowAngle > punch && armOut > armDown) {
            hand.state = 'out'
            tracker.punches++
        } else if (hand.state === 'out' && elbowAngle < guard) {
            hand.state = 'in'
            hand.returning = punchReturned
        }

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
 
const kickHeight = 0.6  
const kickDown = 1.0   
const straightKick = 120   
const kickSettle = 6   


export function updateKicks(tracker, dots) {
    const {hipMid, torsoLength} = torso(dots)

    const legs = [
        {hip: dots.leftHip, knee: dots.leftKnee, ankle: dots.leftAnkle},
        {hip: dots.rightHip, knee: dots.rightKnee, ankle: dots.rightAnkle}
    ]

    let legRaised = false  
    let legsDown = true  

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

    if (tracker.kickingState === 'down' && tracker.kickSettling === 0 && legRaised) {
        tracker.kickingState = 'up'
        tracker.kicks++
    } else if (tracker.kickingState === 'up' && legsDown) { 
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

export function updateGuard(tracker, guardUp) {

    if (guardUp === null) return
    tracker.guardCheckedFrames++

    if(guardUp) {
        tracker.guardUpFrames++
        tracker.guardDownFrames = 0
        return
    }

    tracker.guardDownFrames++
    if (tracker.guardDownFrames === frameGlitch) tracker.guardDrops++
}

export function sessionScore(tracker) {

    const returnGraded = tracker.returnedToGuard + tracker.slowReturn

    const returnScore = returnGraded ? tracker.returnedToGuard / returnGraded : 1

    const guardScore = tracker.guardCheckedFrames ? tracker.guardUpFrames / tracker.guardCheckedFrames : 1

    const ringIQ = Math.round((guardScore * 0.5 + returnScore * 0.5) * 100)

    const mistakes = {
        'guard dropped': tracker.guardDrops,
        'slow return to guard': tracker.slowReturn
    }

    let topMistake = 'none'
    let most = 0

    for (const [name, count] of Object.entries(mistakes)) {
        if (count > most) {
            most = count
            topMistake = name
        }
    }

    return {
        punches: tracker.punches,
        kicks: tracker.kicks,
        ringIQ,
        topMistake,
        guardDrops: tracker.guardDrops,
        slowReturn: tracker.slowReturn
    }
}