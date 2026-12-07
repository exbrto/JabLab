const routines = [
    {   // boxing drills monday and thurday
        name: 'Basic Combinations',
        type: 'drills',
        trainingType: 'boxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jab', 'Jab', 'Cross'],
            ['Jab', 'Cross', 'Lead Hook'],
            ['Cross', 'Lead Hook', 'Rear Uppercut'],
            ['Lead Hook', 'Rear Uppercut', 'Lead Hook to the Body'],
            ['Cross', 'Lead Hook to the Body', 'Rear Uppercut', 'Lead Hook'],
            ['Jab to the Body', 'Lead Hook', 'Cross to the Body', 'Lead Hook']
        ]
    },
    {
        name: 'Advanced Combinations',
        type: 'drills',
        trainingType: 'boxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jab', 'Slip', 'Lead Hook'],
            ['Jab', 'Cross', 'Slip', 'Cross'],
            ['Jab', 'Cross', 'Step-back', 'Cross'],
            ['Jab', 'Cross', 'Roll-Right', 'Cross'],
            ['Cross', 'Lead Hook', 'Roll-Left','Lead Hook'],
            ['Freestyle, 4 punch combos']
        ]
    },
    {
        name: 'Counter Punching',
        type: 'drills',
        trainingType: 'boxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Slip the Jab', 'Cross'],
            ['Roll under the Hook', 'Lead Hook'],
            ['Catch the Cross', 'Jab', 'Cross'],
            ['Pull Back', 'Cross'],
            ['Freestyle, counter first']
        ]
    },
    {
        name: 'Body Work',
        type: 'drills',
        trainingType: 'boxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jab to the Body', 'Cross to the Head'],
            ['Lead Hook to the Body', 'Lead Hook to the Head'],
            ['Level Change', 'Jab', 'Cross to the Body'],
            ['Rear Uppercut to the Body', 'Lead Hook'],
            ['Freestyle, mix body and head']
        ]
    },
    {   // footwork drills tuesday and friday
        name: 'Angles and Pivots',
        type: 'footwork',
        trainingType: 'boxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jab', 'Pivot off the Lead Foot'],
            ['Jab', 'Cross', 'Step Out to the Angle'],
            ['Pivot', 'Jab', 'Cross from the New Angle'],
            ['Circle the Bag, Both Directions']
        ]
    },
    {
        name: 'In and Out',
        type: 'footwork',
        trainingType: 'boxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Step In with the Jab', 'Step Back Out'],
            ['Double Jab Moving Forward'],
            ['Jab', 'Cross', 'Step Back out of Range'],
            ['Shuffle In and Out, Feet Never Cross']
        ]
    },
    {
        name: 'Ring Movement',
        type: 'footwork',
        trainingType: 'boxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jump Rope for Rhythm'],
            ['Shadowbox Moving Clockwise'],
            ['Shadowbox Moving Counterclockwise'],
            ['Cut Off the Ring', 'Jab']
        ]
    },
    {   // muay thai drills monday and thursday
        name: 'Basic Combinations',
        type: 'drills',
        trainingType: 'kickboxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jab', 'Rear Low Kick'],
            ['Jab', 'Cross', 'Switch Kick to the Body'],
            ['Jab', 'Cross', 'Lead Hook', 'Rear Low Kick'],
            ['Cross', 'Lead Hook', 'Cross', 'Switch Kick to the Body'],
            ['Lead Hook', 'Cross', 'Lead Hook to the Body', 'Rear Low Kick'],
            ['Jab', 'Cross', 'Switch Kick to the Body', 'Cross', 'Lead Hook', 'Rear Low Kick'],
        ]
    },
    {
        name: 'Teep Combinations',
        type: 'drills',
        trainingType: 'kickboxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Lead Teep', 'Cross', 'Switch Kick to the Body'],
            ['Jab', 'Rear Teep', 'Cross', 'Lead Hook'],
            ['Lead Teep', 'Cross', 'Lead Hook to the Body', 'Rear Low Kick'],
            ['Jab', 'Rear Teep', 'Lead Hook', 'Rear Body Kick'],
            ['Switch Teep', 'Lead Hook', 'Rear Uppercut', 'Lead Hook to the Body', 'Rear Low Kick'],
            ['Freestyle, finish every combination with a teep'],
        ]
    },
    {
        name: 'Clinch and Knees',
        type: 'drills',
        trainingType: 'kickboxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Clinch', 'Alternating Knees'],
            ['Pull Down', 'Rear Knee'],
            ['Jab', 'Cross', 'Rear Knee'],
            ['Break the Clinch', 'Teep Out']
        ]
    },
    {
        name: 'Check and Counter',
        type: 'drills',
        trainingType: 'kickboxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Check', 'Rear Kick'],
            ['Catch the Teep', 'Rear Low Kick'],
            ['Block the Head Kick', 'Jab', 'Cross'],
            ['Check', 'Switch Kick']
        ]
    },
    {   // kickboxing footwork tuesday and thursday
        name: 'Muay Thai Rhythm',
        type: 'footwork',
        trainingType: 'kickboxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Bounce in Stance, Light on the Lead Leg'],
            ['Step Forward', 'Teep', 'Step Back'],
            ['Shuffle', 'Switch Stance', 'Switch Kick'],
            ['Circle and Check While Moving']
        ]
    },
    {
        name: 'Angles off the Kick',
        type: 'footwork',
        trainingType: 'kickboxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Rear Kick', 'Land and Pivot Out'],
            ['Teep', 'Step to the Outside Angle'],
            ['Lead Kick', 'Step Off to the Side'],
            ['Fake the Kick', 'Jab', 'Cross']
        ]
    },
    {
        name: 'Distance Control',
        type: 'footwork',
        trainingType: 'kickboxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Teep to Keep Range'],
            ['Step In', 'Jab', 'Cross', 'Step Out'],
            ['Long Guard', 'Push', 'Step Back'],
            ['Cut the Angle', 'Rear Kick']
        ]
    },
    {   // conditionting wednesday
        name: 'Heavy Bag Sprints',
        type: 'conditioning',
        trainingType: 'both',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jab, Cross, Lead Hook'],
            ['10 Burpees'],
            ['Nonstop Straight Punches'],
            ['10 Burpees'],
            ['Nonstop Straight Punches'],
            ['Everything You Have Left']
        ]
    },
    {
        name: 'Punch Combinations',
        type: 'conditioning',
        trainingType: 'both',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jab', 'Jab', 'Cross'],
            ['Jab', 'Cross', 'Lead Hook'],
            ['Cross', 'Lead Hook', 'Cross'],
            ['Lead Hook', 'Cross', 'Lead Hook to the Body'],
            ['Cross', 'Lead Hook', 'Rear Uppercut'],
            ['Freestyle combinations at least 3 punches']
        ]
    },
    {
        name: '3 Punch Combinations',
        type: 'conditioning',
        trainingType: 'both',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jab, Cross, Lead Hook for speed'],
            ['Freestyle 3 punch combination for speed'],
            ['Cross, Lead Hook, Cross for power'],
            ['Freestyle 3 punch combination for power'],
            ['Lead Hook, Cross, Lead Hook for speed'],
            ['Freestyle 3 punch combination for speed']
        ]
    },
    {
        name: 'Boxing and Legs',
        type: 'conditioning',
        trainingType: 'both',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jump Rope or Jumping Jacks'],
            ['Jab/Cross for speed'],
            ['Push-ups'],
            ['Alternating Hooks for power'],
            ['Squats'],
            ['Freestyle on the bag']
        ]
    },
    {
        name: 'Kick Burnout',
        type: 'conditioning',
        trainingType: 'kickboxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Alternating Low Kicks'],
            ['Alternating Body Kicks'],
            ['Alternating High Kicks'],
            ['Alternating Lead Teeps'],
            ['Alternating Switch Teeps'],
            ['Alternating Switch Kicks']
        ]
    },
    {
        name: 'Punch Kick Combinations',
        type: 'conditioning',
        trainingType: 'kickboxing',
        roundLength: 30,
        rest: 30,
        rounds: [
            ['Jab, Cross, Lead Hook, Rear Low Kick'],
            ['Cross, Lead Hook, Cross, Switch Kick'],
            ['Switch Teep, Cross, Lead Hook, Rear Uppercut'],
            ['Cross, Lead Hook, Rear Teep'],
            ['Cross, Lead Uppercut, Low Kick'],
            ['Lead Hook, Cross to the body, Switch Kick']
        ]
    }
]

export default routines

export const weeklyRoutines = [
    {day: 'Monday', type: 'drills', slot: 0},
    {day: 'Tuesday', type: 'footwork', slot: 0},
    {day: 'Wednesday', type: 'conditioning', slot: 0},
    {day: 'Thursday', type: 'drills', slot: 1},
    {day: 'Friday', type: 'footwork', slot: 1},
    {day: 'Saturday', type: 'rest'},
    {day: 'Sunday', type: 'rest'}
]