const EXERCISE_LIBRARY = [
    { name: 'Barbell Bench Press', primary: 'Chest', secondary: 'Triceps' },
    { name: 'Incline Dumbbell Press', primary: 'Chest', secondary: 'Shoulders' },
    { name: 'Machine Chest Press', primary: 'Chest', secondary: 'Triceps' },
    { name: 'Cable Fly', primary: 'Chest', secondary: 'Shoulders' },
    { name: 'Overhead Press', primary: 'Shoulders', secondary: 'Triceps' },
    { name: 'Lateral Raise', primary: 'Shoulders', secondary: 'Traps' },
    { name: 'Rear Delt Fly', primary: 'Shoulders', secondary: 'Upper Back' },
    { name: 'Tricep Pushdown', primary: 'Triceps', secondary: 'Forearms' },
    { name: 'Overhead Tricep Extension', primary: 'Triceps', secondary: 'Shoulders' },
    { name: 'Skull Crusher', primary: 'Triceps', secondary: 'Forearms' },
    { name: 'Pull-Up', primary: 'Back', secondary: 'Biceps' },
    { name: 'Lat Pulldown', primary: 'Back', secondary: 'Biceps' },
    { name: 'Chest Supported Row', primary: 'Back', secondary: 'Biceps' },
    { name: 'Seated Cable Row', primary: 'Back', secondary: 'Biceps' },
    { name: 'Single-Arm Dumbbell Row', primary: 'Back', secondary: 'Biceps' },
    { name: 'Face Pull', primary: 'Upper Back', secondary: 'Shoulders' },
    { name: 'Barbell Curl', primary: 'Biceps', secondary: 'Forearms' },
    { name: 'Incline Dumbbell Curl', primary: 'Biceps', secondary: 'Forearms' },
    { name: 'Hammer Curl', primary: 'Biceps', secondary: 'Forearms' },
    { name: 'Back Squat', primary: 'Quads', secondary: 'Glutes' },
    { name: 'Deadlift', primary: 'Back', secondary: 'Hamstrings' },
    { name: 'Front Squat', primary: 'Quads', secondary: 'Core' },
    { name: 'Leg Press', primary: 'Quads', secondary: 'Glutes' },
    { name: 'Walking Lunge', primary: 'Quads', secondary: 'Glutes' },
    { name: 'Romanian Deadlift', primary: 'Hamstrings', secondary: 'Glutes' },
    { name: 'Leg Curl', primary: 'Hamstrings', secondary: 'Calves' },
    { name: 'Hip Thrust', primary: 'Glutes', secondary: 'Hamstrings' },
    { name: 'Standing Calf Raise', primary: 'Calves', secondary: 'Hamstrings' },
    { name: 'Seated Calf Raise', primary: 'Calves', secondary: 'Quads' },
    { name: 'Cable Crunch', primary: 'Core', secondary: 'Hip Flexors' },
    { name: 'Ab Wheel', primary: 'Core', secondary: 'Shoulders' },
    { name: 'Flat DB Press', primary: 'Chest', secondary: 'Triceps' },
    { name: 'Incline DB Press', primary: 'Chest', secondary: 'Shoulders' },
    { name: 'DB Shoulder Press', primary: 'Shoulders', secondary: 'Triceps' },
    { name: 'Lat Pulldown (wide)', primary: 'Back', secondary: 'Biceps' },
    { name: 'Lat Pulldown (underhand)', primary: 'Back', secondary: 'Biceps' },
    { name: 'Cable Row (wide grip)', primary: 'Back', secondary: 'Biceps' },
    { name: 'EZ-Bar Curl', primary: 'Biceps', secondary: 'Forearms' },
    { name: 'Calf Raise', primary: 'Calves', secondary: 'Hamstrings' },
    { name: 'Cable Chest Fly', primary: 'Chest', secondary: 'Shoulders' },
    { name: 'Arnold Press', primary: 'Shoulders', secondary: 'Triceps' },
    { name: 'Lateral Raise (cable)', primary: 'Shoulders', secondary: 'Traps' },
    { name: 'Chest Dips', primary: 'Chest', secondary: 'Triceps' },
    { name: 'Hack Squat', primary: 'Quads', secondary: 'Glutes' },
    { name: 'Plank', primary: 'Core', secondary: 'Shoulders' },
    { name: 'Leg Extension', primary: 'Quads', secondary: 'Hip Flexors' },
    { name: 'DB Single-Arm Row', primary: 'Back', secondary: 'Biceps' },
    { name: 'Overhead Tricep Ext.', primary: 'Triceps', secondary: 'Shoulders' },
    { name: 'Seated / Lying Leg Curl', primary: 'Hamstrings', secondary: 'Calves' },
    { name: 'Hack Squat / Smith Squat', primary: 'Quads', secondary: 'Glutes' },
    { name: 'Ab Wheel / Crunches', primary: 'Core', secondary: 'Shoulders' },
    { name: 'Face Pulls', primary: 'Upper Back', secondary: 'Shoulders' },
    { name: 'Incline DB Curl', primary: 'Biceps', secondary: 'Forearms' }
];

const PROGRAMS = [
    {
        id: 'ANT-A', label: 'Anterior/Posterior • Anterior A', family: 'Anterior/Posterior', day: 'Anterior A',
        exercises: [
            { name: 'Incline DB Press', sets: 4, reps: '8-10', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'Flat DB Press', sets: 3, reps: '8-10', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Cable Chest Fly', sets: 3, reps: '12-15', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'DB Shoulder Press', sets: 3, reps: '8-10', primary: 'Shoulders', secondary: 'Triceps' },
            { name: 'Lateral Raise', sets: 3, reps: '12-15', primary: 'Shoulders', secondary: 'Traps' },
            { name: 'Tricep Pushdown', sets: 3, reps: '10-12', primary: 'Triceps', secondary: 'Forearms' },
            { name: 'Leg Extension', sets: 3, reps: '12-15', primary: 'Quads', secondary: 'Hip Flexors' },
            { name: 'Plank', sets: 3, reps: '30-60s', primary: 'Core', secondary: 'Shoulders' }
        ]
    },
    {
        id: 'POST-A', label: 'Anterior/Posterior • Posterior A', family: 'Anterior/Posterior', day: 'Posterior A',
        exercises: [
            { name: 'Lat Pulldown (wide)', sets: 4, reps: '8-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Seated Cable Row', sets: 3, reps: '8-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'DB Single-Arm Row', sets: 3, reps: '8-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Face Pulls', sets: 3, reps: '12-15', primary: 'Upper Back', secondary: 'Shoulders' },
            { name: 'EZ-Bar Curl', sets: 3, reps: '10-12', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Hammer Curl', sets: 2, reps: '12-15', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Romanian Deadlift', sets: 3, reps: '8-10', primary: 'Hamstrings', secondary: 'Glutes' },
            { name: 'Calf Raise', sets: 4, reps: '12-15', primary: 'Calves', secondary: 'Hamstrings' }
        ]
    },
    {
        id: 'ANT-B', label: 'Anterior/Posterior • Anterior B', family: 'Anterior/Posterior', day: 'Anterior B',
        exercises: [
            { name: 'DB Shoulder Press', sets: 4, reps: '8-10', primary: 'Shoulders', secondary: 'Triceps' },
            { name: 'Arnold Press', sets: 3, reps: '10-12', primary: 'Shoulders', secondary: 'Triceps' },
            { name: 'Lateral Raise (cable)', sets: 3, reps: '12-15', primary: 'Shoulders', secondary: 'Traps' },
            { name: 'Incline DB Press', sets: 3, reps: '8-10', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'Chest Dips', sets: 3, reps: '8-12', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Overhead Tricep Ext.', sets: 3, reps: '10-12', primary: 'Triceps', secondary: 'Shoulders' },
            { name: 'Hack Squat / Smith Squat', sets: 3, reps: '10-15', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Ab Wheel / Crunches', sets: 3, reps: '10-15', primary: 'Core', secondary: 'Shoulders' }
        ]
    },
    {
        id: 'POST-B', label: 'Anterior/Posterior • Posterior B', family: 'Anterior/Posterior', day: 'Posterior B',
        exercises: [
            { name: 'Lat Pulldown (underhand)', sets: 4, reps: '8-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Cable Row (wide grip)', sets: 3, reps: '8-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Incline DB Curl', sets: 3, reps: '10-12', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'EZ-Bar Curl', sets: 3, reps: '10-12', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Face Pulls', sets: 3, reps: '12-15', primary: 'Upper Back', secondary: 'Shoulders' },
            { name: 'Seated / Lying Leg Curl', sets: 4, reps: '10-12', primary: 'Hamstrings', secondary: 'Calves' },
            { name: 'Romanian Deadlift', sets: 3, reps: '8-10', primary: 'Hamstrings', secondary: 'Glutes' },
            { name: 'Calf Raise', sets: 3, reps: '12-15', primary: 'Calves', secondary: 'Hamstrings' }
        ]
    },
    {
        id: 'PUSH-PULL-PUSH', label: 'Push / Pull • Push', family: 'Push/Pull', day: 'Push',
        exercises: [
            { name: 'Barbell Bench Press', sets: 4, reps: '6-8', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Incline Dumbbell Press', sets: 3, reps: '8-10', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'Overhead Press', sets: 3, reps: '6-8', primary: 'Shoulders', secondary: 'Triceps' },
            { name: 'Lateral Raise', sets: 3, reps: '12-15', primary: 'Shoulders', secondary: 'Traps' },
            { name: 'Cable Fly', sets: 3, reps: '12-15', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'Tricep Pushdown', sets: 3, reps: '10-12', primary: 'Triceps', secondary: 'Forearms' }
        ]
    },
    {
        id: 'PUSH-PULL-PULL', label: 'Push / Pull • Pull', family: 'Push/Pull', day: 'Pull',
        exercises: [
            { name: 'Pull-Up', sets: 4, reps: '6-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Lat Pulldown', sets: 3, reps: '8-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Chest Supported Row', sets: 3, reps: '8-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Single-Arm Dumbbell Row', sets: 3, reps: '10-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Face Pull', sets: 3, reps: '12-15', primary: 'Upper Back', secondary: 'Shoulders' },
            { name: 'Barbell Curl', sets: 3, reps: '8-12', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Hammer Curl', sets: 2, reps: '12-15', primary: 'Biceps', secondary: 'Forearms' }
        ]
    },
    {
        id: 'BRO-CHEST', label: 'Bro Split • Chest', family: 'Bro Split', day: 'Chest',
        exercises: [
            { name: 'Barbell Bench Press', sets: 4, reps: '5-8', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Incline Dumbbell Press', sets: 4, reps: '8-10', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'Machine Chest Press', sets: 3, reps: '10-12', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Cable Fly', sets: 3, reps: '12-15', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'Chest Dips', sets: 3, reps: '8-12', primary: 'Chest', secondary: 'Triceps' }
        ]
    },
    {
        id: 'BRO-BACK', label: 'Bro Split • Back', family: 'Bro Split', day: 'Back',
        exercises: [
            { name: 'Deadlift', sets: 3, reps: '4-6', primary: 'Back', secondary: 'Hamstrings' },
            { name: 'Pull-Up', sets: 4, reps: '6-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Lat Pulldown', sets: 3, reps: '8-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Chest Supported Row', sets: 4, reps: '8-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Face Pull', sets: 3, reps: '12-15', primary: 'Upper Back', secondary: 'Shoulders' }
        ]
    },
    {
        id: 'BRO-SHOULDERS', label: 'Bro Split • Shoulders', family: 'Bro Split', day: 'Shoulders',
        exercises: [
            { name: 'Overhead Press', sets: 4, reps: '6-8', primary: 'Shoulders', secondary: 'Triceps' },
            { name: 'Arnold Press', sets: 3, reps: '8-10', primary: 'Shoulders', secondary: 'Triceps' },
            { name: 'Lateral Raise', sets: 4, reps: '12-15', primary: 'Shoulders', secondary: 'Traps' },
            { name: 'Rear Delt Fly', sets: 4, reps: '12-15', primary: 'Shoulders', secondary: 'Upper Back' },
            { name: 'Face Pull', sets: 3, reps: '12-15', primary: 'Upper Back', secondary: 'Shoulders' }
        ]
    },
    {
        id: 'BRO-ARMS', label: 'Bro Split • Arms', family: 'Bro Split', day: 'Arms',
        exercises: [
            { name: 'Barbell Curl', sets: 4, reps: '8-12', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Incline Dumbbell Curl', sets: 3, reps: '10-12', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Hammer Curl', sets: 3, reps: '12-15', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Skull Crusher', sets: 4, reps: '8-12', primary: 'Triceps', secondary: 'Forearms' },
            { name: 'Tricep Pushdown', sets: 3, reps: '10-12', primary: 'Triceps', secondary: 'Forearms' },
            { name: 'Overhead Tricep Extension', sets: 3, reps: '10-12', primary: 'Triceps', secondary: 'Shoulders' }
        ]
    },
    {
        id: 'BRO-LEGS', label: 'Bro Split • Legs', family: 'Bro Split', day: 'Legs',
        exercises: [
            { name: 'Back Squat', sets: 4, reps: '5-8', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Leg Press', sets: 4, reps: '10-12', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Romanian Deadlift', sets: 4, reps: '8-10', primary: 'Hamstrings', secondary: 'Glutes' },
            { name: 'Leg Extension', sets: 3, reps: '12-15', primary: 'Quads', secondary: 'Hip Flexors' },
            { name: 'Leg Curl', sets: 3, reps: '12-15', primary: 'Hamstrings', secondary: 'Calves' },
            { name: 'Standing Calf Raise', sets: 4, reps: '12-15', primary: 'Calves', secondary: 'Hamstrings' }
        ]
    },
    {
        id: 'PPL-PUSH', label: 'PPL • Push', family: 'PPL', day: 'Push',
        exercises: [
            { name: 'Barbell Bench Press', sets: 4, reps: '6-8', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Incline Dumbbell Press', sets: 3, reps: '8-10', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'Machine Chest Press', sets: 3, reps: '10-12', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Overhead Press', sets: 3, reps: '6-8', primary: 'Shoulders', secondary: 'Triceps' },
            { name: 'Lateral Raise', sets: 3, reps: '12-15', primary: 'Shoulders', secondary: 'Traps' },
            { name: 'Tricep Pushdown', sets: 3, reps: '10-12', primary: 'Triceps', secondary: 'Forearms' }
        ]
    },
    {
        id: 'PPL-PULL', label: 'PPL • Pull', family: 'PPL', day: 'Pull',
        exercises: [
            { name: 'Pull-Up', sets: 4, reps: '6-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Lat Pulldown', sets: 3, reps: '8-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Chest Supported Row', sets: 3, reps: '8-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Face Pull', sets: 3, reps: '12-15', primary: 'Upper Back', secondary: 'Shoulders' },
            { name: 'Barbell Curl', sets: 3, reps: '8-12', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Hammer Curl', sets: 2, reps: '12-15', primary: 'Biceps', secondary: 'Forearms' }
        ]
    },
    {
        id: 'PPL-LEGS', label: 'PPL • Legs', family: 'PPL', day: 'Legs',
        exercises: [
            { name: 'Back Squat', sets: 4, reps: '5-8', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Leg Press', sets: 3, reps: '10-12', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Walking Lunge', sets: 3, reps: '10-12', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Romanian Deadlift', sets: 3, reps: '8-10', primary: 'Hamstrings', secondary: 'Glutes' },
            { name: 'Leg Curl', sets: 3, reps: '12-15', primary: 'Hamstrings', secondary: 'Calves' },
            { name: 'Standing Calf Raise', sets: 4, reps: '12-15', primary: 'Calves', secondary: 'Hamstrings' }
        ]
    },
    {
        id: 'UL-UPPER-A', label: 'Upper/Lower • Upper A', family: 'Upper/Lower', day: 'Upper A',
        exercises: [
            { name: 'Barbell Bench Press', sets: 4, reps: '6-8', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Pull-Up', sets: 4, reps: '6-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Overhead Press', sets: 3, reps: '6-8', primary: 'Shoulders', secondary: 'Triceps' },
            { name: 'Seated Cable Row', sets: 3, reps: '8-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Lateral Raise', sets: 3, reps: '12-15', primary: 'Shoulders', secondary: 'Traps' },
            { name: 'Tricep Pushdown', sets: 3, reps: '10-12', primary: 'Triceps', secondary: 'Forearms' }
        ]
    },
    {
        id: 'UL-LOWER-A', label: 'Upper/Lower • Lower A', family: 'Upper/Lower', day: 'Lower A',
        exercises: [
            { name: 'Back Squat', sets: 4, reps: '5-8', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Romanian Deadlift', sets: 3, reps: '8-10', primary: 'Hamstrings', secondary: 'Glutes' },
            { name: 'Leg Press', sets: 3, reps: '10-12', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Leg Curl', sets: 3, reps: '10-12', primary: 'Hamstrings', secondary: 'Calves' },
            { name: 'Standing Calf Raise', sets: 4, reps: '12-15', primary: 'Calves', secondary: 'Hamstrings' },
            { name: 'Cable Crunch', sets: 3, reps: '12-15', primary: 'Core', secondary: 'Hip Flexors' }
        ]
    },
    {
        id: 'UL-UPPER-B', label: 'Upper/Lower • Upper B', family: 'Upper/Lower', day: 'Upper B',
        exercises: [
            { name: 'Incline Dumbbell Press', sets: 4, reps: '8-10', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'Lat Pulldown', sets: 4, reps: '8-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Machine Chest Press', sets: 3, reps: '10-12', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Single-Arm Dumbbell Row', sets: 3, reps: '8-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Rear Delt Fly', sets: 3, reps: '12-15', primary: 'Shoulders', secondary: 'Upper Back' },
            { name: 'Barbell Curl', sets: 3, reps: '10-12', primary: 'Biceps', secondary: 'Forearms' }
        ]
    },
    {
        id: 'UL-LOWER-B', label: 'Upper/Lower • Lower B', family: 'Upper/Lower', day: 'Lower B',
        exercises: [
            { name: 'Front Squat', sets: 4, reps: '5-8', primary: 'Quads', secondary: 'Core' },
            { name: 'Hip Thrust', sets: 4, reps: '8-12', primary: 'Glutes', secondary: 'Hamstrings' },
            { name: 'Walking Lunge', sets: 3, reps: '10-12', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Leg Curl', sets: 3, reps: '10-12', primary: 'Hamstrings', secondary: 'Calves' },
            { name: 'Seated Calf Raise', sets: 4, reps: '12-15', primary: 'Calves', secondary: 'Quads' },
            { name: 'Ab Wheel', sets: 3, reps: '10-15', primary: 'Core', secondary: 'Shoulders' }
        ]
    },
    {
        id: 'PRO-CHEST', label: 'Pro Split • Chest', family: 'Pro Split', day: 'Chest',
        exercises: [
            { name: 'Barbell Bench Press', sets: 4, reps: '5-8', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Incline Dumbbell Press', sets: 4, reps: '8-10', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'Machine Chest Press', sets: 3, reps: '10-12', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Cable Fly', sets: 3, reps: '12-15', primary: 'Chest', secondary: 'Shoulders' },
            { name: 'Tricep Pushdown', sets: 3, reps: '10-12', primary: 'Triceps', secondary: 'Forearms' }
        ]
    },
    {
        id: 'PRO-BACK', label: 'Pro Split • Back', family: 'Pro Split', day: 'Back',
        exercises: [
            { name: 'Pull-Up', sets: 4, reps: '6-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Lat Pulldown', sets: 4, reps: '8-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Chest Supported Row', sets: 4, reps: '8-10', primary: 'Back', secondary: 'Biceps' },
            { name: 'Single-Arm Dumbbell Row', sets: 3, reps: '10-12', primary: 'Back', secondary: 'Biceps' },
            { name: 'Face Pull', sets: 3, reps: '12-15', primary: 'Upper Back', secondary: 'Shoulders' }
        ]
    },
    {
        id: 'PRO-SHOULDERS', label: 'Pro Split • Shoulders', family: 'Pro Split', day: 'Shoulders',
        exercises: [
            { name: 'Overhead Press', sets: 4, reps: '6-8', primary: 'Shoulders', secondary: 'Triceps' },
            { name: 'Lateral Raise', sets: 4, reps: '12-15', primary: 'Shoulders', secondary: 'Traps' },
            { name: 'Rear Delt Fly', sets: 4, reps: '12-15', primary: 'Shoulders', secondary: 'Upper Back' },
            { name: 'Machine Chest Press', sets: 3, reps: '10-12', primary: 'Chest', secondary: 'Triceps' },
            { name: 'Overhead Tricep Extension', sets: 3, reps: '10-12', primary: 'Triceps', secondary: 'Shoulders' }
        ]
    },
    {
        id: 'PRO-ARMS', label: 'Pro Split • Arms', family: 'Pro Split', day: 'Arms',
        exercises: [
            { name: 'Barbell Curl', sets: 4, reps: '8-12', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Incline Dumbbell Curl', sets: 3, reps: '10-12', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Hammer Curl', sets: 3, reps: '12-15', primary: 'Biceps', secondary: 'Forearms' },
            { name: 'Skull Crusher', sets: 4, reps: '8-12', primary: 'Triceps', secondary: 'Forearms' },
            { name: 'Tricep Pushdown', sets: 3, reps: '10-12', primary: 'Triceps', secondary: 'Forearms' }
        ]
    },
    {
        id: 'PRO-LEGS', label: 'Pro Split • Legs', family: 'Pro Split', day: 'Legs',
        exercises: [
            { name: 'Back Squat', sets: 4, reps: '5-8', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Leg Press', sets: 4, reps: '10-12', primary: 'Quads', secondary: 'Glutes' },
            { name: 'Romanian Deadlift', sets: 4, reps: '8-10', primary: 'Hamstrings', secondary: 'Glutes' },
            { name: 'Leg Curl', sets: 3, reps: '12-15', primary: 'Hamstrings', secondary: 'Calves' },
            { name: 'Standing Calf Raise', sets: 4, reps: '12-15', primary: 'Calves', secondary: 'Hamstrings' }
        ]
    }
];


// ---------------------------------------------------------------------------
// core.js: data only. No screens in here, so the athlete app and a coach view
// can both load it. Storage keys keep their old kinetic_* names on purpose:
// renaming the app must never touch anyone's history.
// ---------------------------------------------------------------------------
const BRAND = { name: 'AXIS', line: 'Beat your last set' };

// More exercises. `aka` holds other ways people write the name, so search finds them.
const MY_EXERCISES = [
  { name: 'Incline Chest Press', primary: 'Chest', secondary: 'Shoulders', aka: ['incline chest press'] },
  { name: 'Lat Pulldown', primary: 'Back', secondary: 'Biceps', aka: ['lat pull down'] },
  { name: 'Machine Chest Fly', primary: 'Chest', secondary: 'Shoulders', aka: ['flys', 'fly', 'flies'] },
  { name: 'Cable Row (wide grip)', primary: 'Back', secondary: 'Biceps', aka: ['s7b ardy was3', 'sa7b ardy wase3'] },
  { name: 'Machine Chest Press', primary: 'Chest', secondary: 'Triceps', aka: ['chest press machine'] },
  { name: 'Single-Arm Iliac Pulldown', primary: 'Back', secondary: 'Biceps', aka: ['single illic pull down', 'iliac pulldown'] },
  { name: 'Seated Lateral Raise', primary: 'Shoulders', secondary: 'Traps', aka: ['lateral raises seated', 'seated lateral raises'] },
  { name: 'Horse Biceps Curl', primary: 'Biceps', secondary: 'Forearms', aka: ['horse biecepes'] },
  { name: 'Rear Delt Fly (Ragby technique)', primary: 'Shoulders', secondary: 'Upper Back', aka: ["ktf khaldy ragby's technique", 'ktf khalfy'] },
  { name: 'Single-Arm Triceps Pushdown', primary: 'Triceps', secondary: 'Forearms', aka: ['single hand push down tricipes'] },
  { name: 'Single-Arm Cuff Front Delt Raise', primary: 'Shoulders', secondary: 'Chest', aka: ['single caft interior delt raises'] },
  { name: 'Overhead Rope Triceps Extension', primary: 'Triceps', secondary: 'Shoulders', aka: ['tricepes exteantiosn rope overhead on desk'] },
  { name: 'Reverse Barbell Curl', primary: 'Forearms', secondary: 'Biceps', aka: ['barbel revers curl', 'barbell reverse curl'] },
  { name: 'Leg Extension', primary: 'Quads', secondary: 'Hip Flexors', aka: ['leg extensions'] },
  { name: 'Incline Seated Cable Fly', primary: 'Chest', secondary: 'Shoulders', aka: ['incline seated cable fly'] },
  { name: 'Seated Flat Cable Chest Press', primary: 'Chest', secondary: 'Triceps', aka: ['seated flat cable chest press'] },
  { name: 'Lateral Raise (cable)', primary: 'Shoulders', secondary: 'Traps', aka: ['cable lateral raises'] },
  { name: 'Rope Triceps Extension', primary: 'Triceps', secondary: 'Forearms', aka: ['rope tricepses extension'] }
];

// A set is { w, r } plus only what it needs:
//   slow: true            slow reps
//   side: 'one' | 'both'  one arm or leg at a time, or back to both
//   sec: n                a hold, in seconds, instead of reps
//   drops: [step, ...]    what followed without rest; each step is { w, r, side?, sec? }
// r: null means the number was never written down.

// --- small helpers ----------------------------------------------------------
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = t => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
const parseYmd = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3], 12) : new Date(NaN); };
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const kg = n => String(Math.round(num(n) * 100) / 100);
const clone = o => JSON.parse(JSON.stringify(o));
const norm = s => String(s || '').toLowerCase().replace(/[‘’`´]/g, "'").replace(/[^a-z0-9\u0600-\u06ff' ]+/g, ' ').replace(/\s+/g, ' ').replace(/ '/g, "'").trim();

const ALL_EXERCISES = (() => {
  const out = [...MY_EXERCISES], seen = new Set(out.map(e => e.name.toLowerCase()));
  EXERCISE_LIBRARY.forEach(e => { if (!seen.has(e.name.toLowerCase())) { seen.add(e.name.toLowerCase()); out.push(e); } });
  return out;
})();
const BY_NAME = Object.fromEntries(ALL_EXERCISES.map(e => [e.name.toLowerCase(), e]));
const ALIAS = {};
ALL_EXERCISES.forEach(e => { ALIAS[norm(e.name)] = e.name; (e.aka || []).forEach(a => { ALIAS[norm(a)] = e.name; }); });
const metaOf = name => BY_NAME[String(name || '').toLowerCase()] || null;
const muscleOf = ex => ex.primary || (metaOf(ex.name) || {}).primary || 'Other';

// --- sets -------------------------------------------------------------------
const stepsOf = s => [s, ...(Array.isArray(s.drops) ? s.drops : [])];
const isDone = s => !!s && (num(s.r) > 0 || num(s.sec) > 0);
const doneSets = ex => (ex.sets || []).filter(isDone);
const setVolume = s => stepsOf(s).reduce((t, x) => t + num(x.w) * num(x.r), 0);
const exVolume = ex => doneSets(ex).reduce((t, s) => t + setVolume(s), 0);
const e1rm = s => (num(s.w) > 0 && num(s.r) > 0 && !s.sec) ? (num(s.r) === 1 ? num(s.w) : num(s.w) * (1 + num(s.r) / 30)) : 0;
// A set entered by its side keeps the bar it was on (b); w is always the total. See sides.js.
const sideKg = x => Math.round(Math.max(0, num(x.w) - num(x.b)) / 2 * 100) / 100, wAsk = x => x.b != null ? sideKg(x) : num(x.w),
  bySide = x => x.b != null && !x.tt && sideKg(x) > 0;                 // shown by its side: not the empty bar, and not a weight that was given as a whole (tt)
// How sets are compared, everywhere: by the volume of the whole set, weight × reps with its drops counted. Weight alone never decides.
// With no weight there is no volume, so reps are compared; a hold goes by its seconds, times the weight held if there is one. A set with a weight beats one without.
const total1 = (s, f) => stepsOf(s).reduce((t, x) => t + num(f(x)), 0);
const scoreOf = s => { const v = setVolume(s); if (v > 0) return { k: 4, v }; const r = total1(s, x => x.r); if (r > 0) return { k: 3, v: r }; const l = total1(s, x => num(x.w) * num(x.sec)); return l > 0 ? { k: 2, v: l } : { k: 1, v: total1(s, x => x.sec) }; };
const cmpSet = (a, b) => { const x = scoreOf(a), y = scoreOf(b), d = x.k - y.k || x.v - y.v; return Math.abs(d) > .004 ? d : total1(a, q => q.sec) - total1(b, q => q.sec); };
const better = (a, b) => cmpSet(a, b) > 0;
const topSet = sets => sets.reduce((b, s) => !b || better(s, b) || (!better(b, s) && num(s.w) > num(b.w)) ? s : b, null);
const stepText = x => {
  const side = x.side === 'one' ? ' one side' : x.side === 'both' ? ' both' : '';
  if (num(x.sec) > 0) return `${kg(x.w)} kg${bySide(x) ? ` (${kg(sideKg(x))} a side)` : ''}, ${num(x.sec)} s hold${side}`;
  const w = num(x.w) > 0 || x.b != null ? `${kg(x.w)} kg${bySide(x) ? ` (${kg(sideKg(x))} a side)` : ''}` : 'Body';
  return (x.r == null || x.r === '' ? w : `${w} × ${num(x.r)}`) + side + (x.slow ? ' slow' : '');
};
const setText = s => stepsOf(s).map(stepText).join(', then ');

// --- storage ----------------------------------------------------------------
// The coach version is its own page (coach.html) with its own storage, so a coach's data and a person's own data
// never share a key, even on one phone. MAIN and COACHURL are where the other page is; empty when there is only one.
const HTML = document.documentElement.dataset, COACH = HTML.app === 'coach', MAIN = HTML.main || '', COACHURL = HTML.coach || '';
const NS = k => COACH ? 'coach:' + k : k;
const Store = {
  mem: {},
  get(key, fallback) {
    try { const raw = localStorage.getItem(NS(key)); if (raw == null) return key in this.mem ? this.mem[key] : fallback; const v = JSON.parse(raw); return v == null ? fallback : v; }
    catch (e) { return key in this.mem ? this.mem[key] : fallback; }
  },
  set(key, v) { this.mem[key] = v; this.changed(key); try { localStorage.setItem(NS(key), JSON.stringify(v)); return true; } catch (e) { return false; } },
  text(key) { try { return localStorage.getItem(NS(key)); } catch (e) { return null; } },
  setText(key, v) { this.changed(key); try { localStorage.setItem(NS(key), v); return true; } catch (e) { return false; } },
  changed() {},                 // vault.js listens here and keeps a second copy
  del(key) { delete this.mem[key]; this.changed(key); try { localStorage.removeItem(NS(key)); } catch (e) {} }
};

function normalizeSession(s) {
  const n = Object.assign({}, s || {});
  if (!/^\d{4}-\d\d-\d\d/.test(n.date || '')) n.date = ymd(n.startMs ? new Date(num(n.startMs)) : new Date());
  n.startMs = num(n.startMs) || parseYmd(n.date).getTime();
  n.id = n.id || 's' + n.startMs + '-' + String(n.type || 'x').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  n.totalVolume = num(n.totalVolume); n.totalSets = num(n.totalSets);
  n.exercises = (Array.isArray(n.exercises) ? n.exercises : []).filter(Boolean).map(ex => Object.assign({}, ex, {
    name: ex.name || 'Exercise',
    maxSets: num(ex.maxSets) || (ex.sets || []).length || 1,
    sets: (Array.isArray(ex.sets) ? ex.sets : []).filter(Boolean).map(x => Object.assign({}, x, { w: num(x.w), r: num(x.r), rpe: x.rpe ? num(x.rpe) : null }))
  }));
  return n;
}

const Data = {
  // Who this phone belongs to. Every day record carries it, so one coach can follow many people.
  profile: { id: '', name: '', role: 'athlete', coach: null, starter: true },
  starter() { return this.profile.starter && window.STARTER ? window.STARTER : { workouts: [], sessions: [] }; },
  loadProfile() {
    let p = Store.get('kinetic_axis_profile', null);
    if (!p || !p.id) { p = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), name: '', role: COACH ? 'coach' : 'athlete', coach: null, starter: !COACH && !/^#(new|in=i)/.test(location.hash) }; Store.set('kinetic_axis_profile', p); }
    this.profile = p;
  },
  saveProfile() { return Store.set('kinetic_axis_profile', this.profile); },
  sessions: [], customs: [], prs: {}, supps: {}, settings: {},
  load() {
    this.loadProfile();
    let s = Store.get('kinetic_sessions', null);
    if (!Array.isArray(s)) s = clone(this.starter().sessions);
    this.sessions = s.filter(x => x && typeof x === 'object').map(normalizeSession);
    // Two sessions could share a start time in the old app; ids must not.
    const seen = {}; this.sessions.forEach(x => { while (seen[x.id]) x.id += 'b'; seen[x.id] = 1; });
    const c = Store.get('kinetic_custom_templates', []); this.customs = Array.isArray(c) ? c.filter(t => t && t.id && Array.isArray(t.exercises)) : [];
    const p = Store.get('kinetic_pr_records', {}); this.prs = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const u = Store.get('kinetic_supps', {}); this.supps = u && typeof u === 'object' && !Array.isArray(u) ? u : {};
    this.settings = Object.assign({ rest: 90, sound: true }, Store.get('kinetic_axis_settings', {}));
    this.hydratePRs(); this.saveSessions();
  },
  saveSessions() { return Store.set('kinetic_sessions', this.sessions); },
  saveCustoms() { return Store.set('kinetic_custom_templates', this.customs); },
  saveSettings() { return Store.set('kinetic_axis_settings', this.settings); },
  saveSupps() { return Store.set('kinetic_supps', this.supps); },
  // Same shape as the old app and the same rule, the best volume in one set, so its records carry on. Drops count in their set.
  hydratePRs() {
    this.sessions.forEach(s => s.exercises.forEach(ex => (ex.sets || []).forEach(x => {
      const v = Math.round(setVolume(x) * 100) / 100; if (v <= 0) return;
      const prev = this.prs[ex.name];
      if (!prev || v > num(prev.volume)) this.prs[ex.name] = { exercise: ex.name, volume: v, weight: num(x.w), reps: num(x.r), date: s.date, ...(x.drops && x.drops.length ? { drops: clone(x.drops) } : {}) };
    })));
    Store.set('kinetic_pr_records', this.prs);
  },
  byDate(desc) { const k = desc ? -1 : 1; return [...this.sessions].sort((a, b) => k * (a.date < b.date ? -1 : a.date > b.date ? 1 : a.startMs - b.startMs)); },
  // The person's own order wins (settings.order holds ids; a changed copy keeps the place of the one it came from).
  workouts() {
    const st = this.starter().workouts, over = new Set(this.customs.map(t => t.from).filter(Boolean)), gone = new Set(this.settings.gone || []), own = this.settings.order || [], base = [...st.map(t => t.id), ...this.customs.filter(t => !t.from).map(t => t.id)];
    const at = t => { const k = t.from || t.id, i = own.indexOf(k); return i >= 0 ? i : 1000 + base.indexOf(k); };
    return st.filter(t => !over.has(t.id) && !gone.has(t.id)).concat(this.customs).sort((a, b) => at(a) - at(b));
  },
  workout(id) { return this.customs.find(t => t.id === id) || this.starter().workouts.find(t => t.id === id) || PROGRAMS.find(t => t.id === id) || null; },
  labelOf(s) { return s.typeLabel || (this.workout(s.type) || {}).label || s.type || 'Workout'; },
  // The last time an exercise was done: a logged session first, else the numbers from the notes.
  // Notes carry the day they were written (asOf), so an older logged session never hides newer notes.
  last(name, tpl, beforeId) {
    const own = tpl && tpl.exercises.find(e => e.name === name && e.base && e.base.length), notes = own ? { sets: own.base, date: null } : null;
    // The same exercise can sit in two workouts with different numbers, so the same workout is asked first.
    const same = s => tpl && (s.type === tpl.id || (tpl.from && s.type === tpl.from)), list = this.byDate(true), at = beforeId ? list.findIndex(s => s.id === beforeId) : -1;
    const past = beforeId ? (at < 0 ? [] : list.slice(at + 1)) : list, find = f => { for (const s of past) { if (!f(s)) continue; const hit = s.exercises.find(e => e.name === name && doneSets(e).length); if (hit) return { sets: doneSets(hit), date: s.date }; } return null; };
    const mine = find(same); if (mine && !(notes && tpl.asOf && mine.date < tpl.asOf)) return mine;
    if (notes && tpl.asOf) return notes;
    const any = find(() => true); if (any) return any;
    if (notes) return notes;
    for (const t of [...this.customs, ...this.starter().workouts]) { const e = t.exercises.find(x => x.name === name && x.base && x.base.length); if (e) return { sets: e.base, date: null }; }
    return null;
  },
  // --- changing an exercise ---------------------------------------------------------------
  // A person's own editable copy of a workout. The original stays as it was.
  ownCopy(id) {
    const mine = this.customs.find(t => t.id === id); if (mine) return mine;
    const t = this.workout(id); if (!t) return null; const w = clone(t); let k = this.customs.length; while (this.customs.some(c => c.id === 'CUSTOM-' + Date.now() + '-' + k)) k++;
    w.id = 'CUSTOM-' + Date.now() + '-' + k; if (this.starter().workouts.includes(t)) w.from = t.id; w.label = w.from ? w.day : 'Custom • ' + w.day; w.family = 'Custom'; this.customs.push(w); return w;
  },
  // Swap from now on: a different exercise takes the place in the workout. History of both stays apart. Returns the workout's id.
  swapInWorkout(id, from, ex) {
    const w = this.ownCopy(id); if (!w) return id; const i = w.exercises.findIndex(e => e.name === from), old = w.exercises[i];
    if (i >= 0) { const e = { name: ex.name, primary: ex.primary, secondary: ex.secondary, sets: num(old.sets) || (old.base || []).length || num(old.maxSets) || 3, reps: old.reps || '8-12' }; e.maxSets = e.sets; if (old.ss) e.ss = old.ss; w.exercises[i] = e; }
    this.saveCustoms(); return w.id;
  },
  // Which muscle an exercise trains, said by the person. It changes every place the exercise appears.
  setMuscle(name, m) { const put = e => { if (e.name === name) { e.primary = m; e.secondary = 'General'; } }; this.customs.forEach(t => t.exercises.forEach(put)); this.sessions.forEach(s => s.exercises.forEach(put)); this.settings.muscles = Object.assign({}, this.settings.muscles, { [name]: m }); this.saveCustoms(); this.saveSessions(); this.saveSettings(); },
  muscle(name) { const l = this.settings.muscles || {}; if (l[name]) return l[name]; const m = metaOf(name); if (m) return m.primary; for (const w of this.customs.concat(this.starter().workouts, this.sessions)) { const e = w.exercises.find(x => x.name === name && x.primary && x.primary !== 'Other'); if (e) return e.primary; } return 'Other'; },
  // Exercises added while training stay in the workout, at the place they had in it today. Returns the workout's id and how many were new.
  keepAdded(d) {
    const add = d.exercises.filter(e => e.add && e.keep !== false && doneSets(e).length); if (!add.length) return { id: d.type, n: 0 };
    const w = this.ownCopy(d.type); if (!w) return { id: d.type, n: 0 }; let n = 0; const at = e => w.exercises.findIndex(x => x.name === e.name || (e.was && x.name === e.was));
    const place = e => { const i = d.exercises.indexOf(e); for (let k = i - 1; k >= 0; k--) { let j = at(d.exercises[k]); if (j < 0) continue; const g = w.exercises[j].ss; while (g && j < w.exercises.length - 1 && w.exercises[j + 1].ss === g) j++; return j + 1; } for (let k = i + 1; k < d.exercises.length; k++) { const j = at(d.exercises[k]); if (j >= 0) return j; } return w.exercises.length; };
    add.forEach(e => { if (w.exercises.some(x => x.name === e.name)) return; const k = doneSets(e).length; w.exercises.splice(place(e), 0, { name: e.name, primary: e.primary, secondary: e.secondary, sets: k, maxSets: k, reps: e.reps || '8-12' }); e.new1 = 1; n++; });
    this.saveCustoms(); return { id: w.id, n, names: add.filter(e => e.new1).map(e => { delete e.new1; return e.name; }) };
  },
  nameNow(n) { const m = this.settings.names || {}; let k = 0; while (n && m[n] && k++ < 20) n = m[n]; return n; },
  knows(name) { const n = norm(name), hit = x => norm(x) === n; return !!this.sessions.some(s => s.exercises.some(e => hit(e.name))) || this.customs.concat(this.starter().workouts).some(t => t.exercises.some(e => hit(e.name))) || (ALIAS[norm(name)] && !(this.settings.names || {})[ALIAS[norm(name)]]); },
  // Rename: the same exercise under a new name, everywhere it was ever used. Returns {old workout id: new id}.
  rename(from, to) {
    const ids = {}, meta = metaOf(from) || {}, put = e => { if (e.name !== from) return; e.primary = e.primary || meta.primary; e.secondary = e.secondary || meta.secondary; e.name = to; };
    this.workouts().filter(t => t.exercises.some(e => e.name === from)).forEach(t => { ids[t.id] = this.ownCopy(t.id).id; });
    this.customs.forEach(t => t.exercises.forEach(put)); this.sessions.forEach(s => s.exercises.forEach(put));
    if (this.prs[from]) { this.prs[to] = Object.assign({}, this.prs[from], { exercise: to }); delete this.prs[from]; Store.set('kinetic_pr_records', this.prs); }
    this.settings.names = Object.assign({}, this.settings.names, { [from]: to }); delete this.settings.names[to]; ['lg', 'own', 'two'].forEach(k => { const m = this.settings[k]; if (m && m[from]) { m[to] = m[to] || m[from]; delete m[from]; } });
    if (typeof Share !== 'undefined') { Share.notes.forEach(n => { if (n.exercise === from) n.exercise = to; }); Share.saveNotes(); }
    this.saveCustoms(); this.saveSessions(); this.saveSettings(); return ids;
  },
  best(name, exceptId) {
    const sets = [];
    this.sessions.forEach(s => { if (s.id !== exceptId) s.exercises.forEach(e => { if (e.name === name) sets.push(...doneSets(e)); }); });
    this.starter().workouts.concat(this.customs).forEach(t => t.exercises.forEach(e => { if (e.name === name) sets.push(...(e.base || []).filter(isDone)); }));
    const p = this.prs[name]; if (p && !exceptId) sets.push(Object.assign({ w: num(p.weight), r: num(p.reps) }, p.drops ? { drops: p.drops } : {}));
    return topSet(sets.filter(x => !x.sec && num(x.r) > 0)) || topSet(sets);
  },
  // The heaviest weight ever moved for a rep. Shown beside the best set; it never decides which set was better.
  heaviest(name) {
    let m = 0; const see = l => (l || []).forEach(s => stepsOf(s).forEach(x => { if (!x.sec && num(x.r) > 0 && num(x.w) > m) m = num(x.w); }));
    this.sessions.forEach(s => s.exercises.forEach(e => { if (e.name === name) see(e.sets); })); this.starter().workouts.concat(this.customs).forEach(t => t.exercises.forEach(e => { if (e.name === name) see(e.base); }));
    return Math.max(m, num((this.prs[name] || {}).weight));
  },
  streak() {
    const dates = new Set(this.sessions.map(s => s.date)), t = new Date(), y = new Date(); y.setDate(y.getDate() - 1);
    if (!dates.has(ymd(t)) && !dates.has(ymd(y))) return 0;
    const c = dates.has(ymd(t)) ? t : y; let n = 0;
    while (dates.has(ymd(c))) { n++; c.setDate(c.getDate() - 1); }
    return n;
  },
  finish(draft) {
    const s = normalizeSession(Object.assign({}, draft));
    ['active', 'step', 'rest', 'pad', 'editing', 'lastLogAt', 'logged', 'savedAt', 'pre', 'post'].forEach(k => delete s[k]);
    s.exercises.forEach(ex => { delete ex.add; delete ex.keep; delete ex.was; ex.sets.forEach(x => { delete x.open; }); });   // a set left half done keeps the parts that were done
    let sets = 0, vol = 0, rpe = 0, n = 0;
    s.exercises.forEach(ex => doneSets(ex).forEach(x => { sets++; vol += setVolume(x); if (x.rpe) { rpe += num(x.rpe); n++; } }));
    s.totalSets = sets; s.totalVolume = Math.round(vol * 100) / 100; s.avgRPE = n ? Math.round(rpe / n * 100) / 100 : null; s.v = 2;
    const i = this.sessions.findIndex(x => x.id === s.id), old = i >= 0 ? this.sessions[i] : null, pb = Object.assign({}, old && old.pb); if (old && old.added && !s.added) s.added = old.added;
    s.exercises.forEach(ex => { if (!(ex.name in pb)) pb[ex.name] = this.prs[ex.name] ? Object.assign({}, this.prs[ex.name]) : null; }); s.pb = pb;      // the records as they were before this workout, in case it is deleted
    if (i >= 0) this.sessions[i] = s; else this.sessions.push(s);
    this.hydratePRs(); const ok = this.saveSessions(); Sync.push();
    return { session: s, saved: ok };
  },
  // Only the records this workout set are worked out again: older ones from an imported backup have no workout behind them and would be lost.
  // Exercises it added to the saved workout go too, unless they were done some other day. Returns the way back.
  remove(id) {
    const s = this.sessions.find(x => x.id === id); if (!s) return () => {}; const prs = clone(this.prs), tpls = clone(this.customs); this.sessions = this.sessions.filter(x => x.id !== id);
    s.exercises.forEach(ex => { const p = this.prs[ex.name]; if (!p || p.date !== s.date || !(ex.sets || []).some(x => [setVolume(x), num(x.w) * num(x.r)].some(v => Math.abs(v - num(p.volume)) < .01))) return; delete this.prs[ex.name]; const b = (s.pb || {})[ex.name]; if (b) this.prs[ex.name] = Object.assign({}, b); });
    const w = (s.added || []).length ? this.customs.find(t => t.id === s.type) : null; if (w) { w.exercises = w.exercises.filter(e => !s.added.includes(e.name) || this.sessions.some(x => x.exercises.some(q => q.name === e.name && doneSets(q).length))); this.saveCustoms(); }
    this.hydratePRs(); this.saveSessions(); Sync.push();
    return () => { this.sessions.push(s); this.prs = prs; if (w) { this.customs = tpls; this.saveCustoms(); } this.hydratePRs(); this.saveSessions(); Sync.push(); };
  },
  backup() { return { sessions: this.sessions, supps: this.supps, customTemplates: this.customs, prRecords: this.prs }; },
  // Workouts from a backup, beside what is here. One that is here already is left out, by its id or by what was done that day.
  // Workouts, settings, starting numbers and the day's other notes stay as they are. Changes nothing until go() is called; that gives the way back.
  addFrom(o) {
    const sig = s => s.date.slice(0, 10) + '|' + s.exercises.filter(e => doneSets(e).length).map(e => norm(e.name) + ':' + doneSets(e).map(x => stepsOf(x).map(q => `${num(q.o != null ? q.o : q.w)}x${num(q.r)}x${num(q.sec)}`).join('+')).join(',')).sort().join('|');
    const ids = new Map(this.sessions.map(s => [s.id, s.date.slice(0, 10)])), have = new Set(this.sessions.map(sig)), out = []; let same = 0, bad = 0; const today = ymd(new Date());
    (Array.isArray(o && o.sessions) ? o.sessions : []).forEach(q => {
      if (!q || typeof q !== 'object' || !/^\d{4}-\d\d-\d\d/.test(q.date || '') && !num(q.startMs)) return void bad++; let s; try { s = normalizeSession(clone(q)); } catch (e) { return void bad++; }
      s.exercises.forEach(e => { e.name = this.nameNow(String(e.name)); }); if (isNaN(parseYmd(s.date)) || s.date.slice(0, 10) > today || !s.exercises.some(e => doneSets(e).length)) return void bad++;
      const k = sig(s); if (have.has(k) || ids.get(s.id) === s.date.slice(0, 10)) return void same++; while (ids.has(s.id)) s.id += 'b';
      if (!s.typeLabel) { const t = (Array.isArray(o.customTemplates) ? o.customTemplates : []).find(x => x && x.id === s.type); if (t && t.label && !this.workout(s.type)) s.typeLabel = String(t.label); }
      delete s.added; delete s.pb; have.add(k); ids.set(s.id, s.date.slice(0, 10)); out.push(s);
    });
    out.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.startMs - b.startMs);
    return { n: out.length, same, bad, from: out.length ? out[0].date : null, to: out.length ? out[out.length - 1].date : null, go: () => {
      const prs = clone(this.prs), mine = new Set(out.map(s => s.id)); out.forEach(s => { let v = 0; s.exercises.forEach(e => { if (typeof Two !== 'undefined') Two.read(e.name, e.sets); v += exVolume(e); }); s.totalVolume = Math.round(v * 100) / 100; s.totalSets = s.exercises.reduce((n, e) => n + doneSets(e).length, 0); });
      this.sessions.push(...out); const ok = this.saveSessions(); if (!ok) { this.sessions = this.sessions.filter(s => !mine.has(s.id)); this.saveSessions(); return null; } this.hydratePRs(); Sync.push();
      return () => { this.sessions = this.sessions.filter(s => !mine.has(s.id)); this.prs = prs; this.hydratePRs(); this.saveSessions(); Sync.push(); };
    } };
  },
  restore(o) {
    if (!o || !Array.isArray(o.sessions)) return false;
    Store.set('kinetic_sessions', o.sessions); Store.set('kinetic_supps', o.supps || {}); Store.set('kinetic_custom_templates', o.customTemplates || []); Store.set('kinetic_pr_records', o.prRecords || {});
    this.load(); return true;
  },
  // One day, everything in it, in a shape someone else's screen can read.
  // schema 'axis.day/1': see docs/day-record.md. Nothing leaves the phone from here.
  // gapSec is what the clock saw between two logged sets; restSec is that less the set itself, an estimate (none for the first set of an exercise).
  setRecord(x, i) {
    return { rpe: x.rpe || null, gapSec: x.restMs ? Math.round(x.restMs / 1000) : null, restSec: i ? restOf(x) : null, at: x.at || null, ...(x.rd ? { round: num(x.rd) } : {}), ...(x.tt ? { whole: true } : {}),
      steps: stepsOf(x).map(q => Object.assign(q.b != null ? { barKg: num(q.b) } : {}, { kg: num(q.w), reps: q.sec ? null : (q.r == null ? null : num(q.r)), holdSec: num(q.sec) || null, side: q.side || null, slow: !!q.slow })) };
  },
  day(date) {
    const u = this.supps[date], bw = this.byDate().filter(s => s.date === date && num(s.bw) > 0).map(s => num(s.bw)).pop();
    return {
      schema: 'axis.day/1', date, person: { id: this.profile.id, name: this.profile.name }, coachId: this.profile.coach ? this.profile.coach.id : null,
      bodyweightKg: bw || (u && num(u.bw)) || null,
      waterGlasses: u ? num(u.water) : null,
      supplements: u ? { creatine: !!u.c, multivitamin: !!u.m, omega3: !!u.o, vitaminD: !!u.d || Store.text('kinetic_vitD_last') === date } : null,
      otherSupplements: u && u.x ? (this.settings.supps || []).filter(x => u.x[x.k]).map(x => x.n) : [],
      proteinG: (u && num(u.p)) || null, sleepHours: (u && num(u.sl)) || null, goals: { waterGlasses: num((this.settings.goals || {}).water) || 8, proteinG: num((this.settings.goals || {}).protein) || null },
      cardio: u && Array.isArray(u.cd) ? u.cd.map(x => ({ type: x.t, minutes: num(x.m), km: num(x.k) || null })) : [],
      measurementsCm: u && u.ms && Object.keys(u.ms).length ? Object.assign({}, u.ms) : null,
      workouts: this.byDate().filter(s => s.date === date).map(s => ({
        id: s.id, name: this.labelOf(s), startedAt: new Date(s.startMs).toISOString(), minutes: num(s.duration) || null, volumeKg: s.totalVolume,
        exercises: s.exercises.filter(e => doneSets(e).length).map(e => ({
          name: e.name, muscle: muscleOf(e), superset: e.ss || null, notes: e.notes || '',
          sets: doneSets(e).map((x, i) => this.setRecord(x, i))
        }))
      })),
      coachNotes: typeof Share === 'undefined' ? [] : Share.notes.filter(n => n.date === date)
    };
  }
};

// --- real rest: the time between two logged sets, less the time the set itself takes ---------------------
// An estimate: 3 seconds a rep, 6 when slow, both sides when done one side at a time, a hold by its own seconds,
// 5 to get into place and 5 for every change of weight. The raw gap stays in restMs, so this can change without losing anything.
// gp is how many parts were in when the gap was measured (a drop set can be logged part by part).
const setSecs = s => stepsOf(s).slice(0, num(s.gp) || 99).reduce((t, x, i) => t + (num(x.sec) || num(x.r) * (x.slow ? 6 : 3)) * (x.side === 'one' ? 2 : 1) + 5, 0);
const restOf = s => { const g = num(s && s.restMs) / 1000; if (!g || g > 900) return null; const r = Math.round((g - setSecs(s)) / 5) * 5; return r >= 15 ? r : null; };   // logged close together, or filled in late: no rest rather than a wrong one
const restsOf = sets => (sets || []).map((x, i) => i ? restOf(x) : null).filter(Boolean);        // before the first set you were changing exercise, not resting
const mid = l => { const a = l.slice().sort((x, y) => x - y), n = a.length; return n ? n % 2 ? a[(n - 1) / 2] : Math.round((a[n / 2 - 1] + a[n / 2]) / 2) : null; };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

// --- Google Sheet sync: same webhook, same message as before ------------------
const Sync = {
  status: '',
  url() { const u = Store.text('kinetic_webhook_url') || ''; return u.startsWith('https://script.google.com') ? u : ''; },
  push() {
    const u = this.url(); if (!u) return;
    this.status = 'Sending…';
    fetch(u, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'backup', data: Data.backup() }) })
      .then(() => { this.status = 'Sent ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); })
      .catch(() => { this.status = 'No connection. Your workout is safe on this phone.'; });
  },
  pull() { return fetch(this.url()).then(r => r.json()); }
};

// --- reads sets the way people write them -------------------------------------
// "6 reps 60 kg then 6 reps 40 kg", "8 reps 15 kg slow", "10 x 7.5 then 2.5 kg 10 secs hold"
// Arabic digits and words, and "kilos", read the same as the English ones.
const AR = [[/[٠-٩]/g, d => d.charCodeAt(0) - 1632], [/٫/g, '.'], [/،/g, ', '], [/و?بعدين|\u062bم/g, ' then '], [/بطي[ئء]|براحة/g, ' slow '], [/(?:عد(?:ات|ة|ه|ّات)|تكرار(?:ات)?)/g, ' reps '], [/كيلو(?:جرام)?|كجم|كج/g, ' kg '], [/ثاني(?:ة|ه)|ثواني/g, ' secs '], [/ايد واحدة|إيد واحدة|ناحية واحدة|فردي/g, ' one side '], [/نفس(?: الأرقام| الارقام)?|زي المرة اللي فاتت/g, ' same '], [/\bkilo(?:s|grams?)?\b/gi, ' kg ']];
const latin = t => AR.reduce((x, [a, b]) => x.replace(a, b), String(t || ''));
// raw keeps what was not written (noW, noR) and what could be read two ways (amb), for the writing box.
function parseStep(txt, raw) {
  raw = raw === true;
  let t = ' ' + latin(txt).toLowerCase().replace(/,/g, '.') + ' '; const o = {};
  if (/\bslow\b/.test(t)) o.slow = true;
  if (/\b(single|one (side|arm|leg|hand))\b/.test(t)) o.side = 'one'; else if (/\b(double|doubel|both)\b/.test(t)) o.side = 'both';
  let m;
  if ((m = /(\d+)\s*(?:seconds?|secs?|s)\b/.exec(t))) { o.sec = +m[1]; t = t.replace(m[0], ' '); }
  if ((m = /(\d+(?:\.\d+)?)\s*(?:kgs?|k|كيلو)(?=\s|$)/.exec(t))) { o.w = +m[1]; t = t.replace(m[0], ' '); }
  if ((m = /(\d+)\s*(?:reps?|عدات|عدة)/.exec(t))) { o.r = +m[1]; t = t.replace(m[0], ' ').replace(/\d+\s*reps?/g, ' '); }
  if ((m = /(\d+\.\d+)\s*[x×*]\s*(\d+)(?![\d.])/.exec(t)) && o.w == null && o.r == null) { o.w = +m[1]; o.r = +m[2]; t = t.replace(m[0], ' '); }
  if ((m = /(\d+)\s*[x×*]\s*(\d+(?:\.\d+)?)?/.exec(t))) { if (o.w != null && m[2] && o.r == null) o.r = +m[2]; else { if (raw && m[2] && o.r == null && o.w == null) o.amb = true; if (o.r == null) o.r = +m[1]; if (o.w == null && m[2]) o.w = +m[2]; } t = t.replace(m[0], ' '); }
  const rest = (t.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  if (o.w == null && rest.length) o.w = rest.shift();
  if (o.r == null && !o.sec && rest.length) o.r = Math.round(rest.shift());
  if (o.w == null && o.r == null && o.sec == null) return null;
  if (raw) { if (o.w == null) o.noW = true; if (o.r == null && !o.sec) o.noR = true; }
  if (o.sec) o.r = 0; else if (o.r == null) o.r = null;
  o.w = o.w || 0;
  return o;
}
function parseSet(line) {
  const parts = line.replace(/^\s*\d+\s*[.)]\s+/, '').split(/\bthen\b|→|>|\+|;/i).map(parseStep).filter(Boolean);
  if (!parts.length) return null;
  const s = parts.shift(); if (parts.length) s.drops = parts; return s;
}
// The writing box: one line is one set. `refs` is what each coming set is measured against (the same set last time).
// It fills what was left out from there, and says so, so the person sees it before it is logged.
//   "12 reps 50 kg"   "6x60 then 6x40"   "50 12 slow"   "3x12 50 kg"   "same"
function readSets(text, refs, flip) {
  const out = [], far = (w, r, q) => Math.abs(Math.log((w + 1) / (num(q.w) + 1))) + Math.abs(Math.log((r + 1) / (num(q.r) + 1)));
  latin(text).split(/\n+/).forEach(raw => {
    let l = raw.replace(/^\s*\d+\s*[.)]\s+/, '').replace(/^\s*[-•]\s*/, '').trim(), times = 1, m; if (!l) return;
    const ref = refs(out.length), rs = ref ? stepsOf(ref) : [];
    if ((m = /(\d+)\s*sets?\b\s*(?:of|x|×)?/i.exec(l))) { times = +m[1]; l = l.replace(m[0], ' '); }
    else if ((m = /^(\d)\s*[x×*]\s*(\d+)\s*(?:reps?)?(?=\D+\d+(?:\.\d+)?\s*k)/i.exec(l)) && !/then/i.test(l)) { times = +m[1]; l = l.replace(m[0], m[2] + ' reps '); }
    let set;
    if (!/\d/.test(l)) {                       // only words: the same set, done that way
      if (!ref || !/\b(slow|same|single|one (?:side|arm|leg|hand)|both)\b/i.test(l)) return;
      const c = o => { const q = { w: num(o.w), r: o.r == null ? null : o.r }; if (o.sec) q.sec = o.sec; if (o.side) q.side = o.side; if (o.slow) q.slow = true; return q; };
      set = c(ref); if (rs.length > 1) set.drops = rs.slice(1).map(c);
      if (/slow/i.test(l)) set.slow = true; if (/single|one /i.test(l)) set.side = 'one'; if (/both/i.test(l)) set.side = 'both'; set.fill = 1;
    } else {
      let parts = l.split(/\bthen\b|\bdrop(?:ped)?(?: to)?\b|→|>|\+|;/i);
      if (parts.length < 2) { const c = l.split(/,\s+|\s\/\s/); if (c.length > 1 && c.every(x => { const q = parseStep(x, true); return q && !q.noW && !q.noR; })) parts = c; }
      const st = parts.map(x => parseStep(x, true)).filter(Boolean); if (!st.length) return;
      let fill = 0, amb = false;
      st.forEach((o, k) => {
        const q = rs[k] || (k ? st[k - 1] : rs[0] || null);
        if (o.amb) { amb = true; const a = o.r, b = o.w; let sw = b === Math.round(b) && (q && num(q.r) ? far(a, b, q) + .05 < far(b, a, q) : a > 30 && b <= 30); if (flip && b === Math.round(b)) sw = !sw; if (sw) { o.r = b; o.w = a; } }
        if (o.noW && q && num(q.w)) { o.w = num(q.w); fill = 1; }
        if (o.noR && q && num(q.r)) { o.r = num(q.r); fill = 1; }
        delete o.amb; delete o.noW; delete o.noR; o.w = Math.min(999, o.w); if (o.r) o.r = Math.min(999, o.r);
      });
      set = st.shift(); if (st.length) set.drops = st; set.fill = fill; set.amb = amb;
    }
    for (let i = 0; i < Math.min(10, Math.max(1, times)); i++) out.push(clone(set));
  });
  return out.slice(0, 12);
}
function parseNotes(text) {
  const groups = []; let g = null, heads = [], cur = null, blanks = 0;
  const open = label => { g = { label: label || '', exercises: [] }; groups.push(g); cur = null; };
  const resolve = n => Data.nameNow(ALIAS[norm(n)]) || n.replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());
  const flush = () => {
    if (!heads.length) return;
    if (heads.length > 1) { open(heads[0]); heads = heads.slice(-1); } else if (!g || (blanks > 2 && g.exercises.length)) open('');
    const h = heads.pop(); heads = [];
    const parts = /super\s*set/i.test(h) ? h.replace(/super\s*set/i, '').split(/\s+with\s+|\s*[+&]\s*/i).filter(x => x.trim()) : [h];
    const ss = parts.length > 1 ? 's' + g.exercises.length : null;
    cur = parts.map(n => { const e = { name: resolve(n), base: [] }; if (ss) e.ss = ss; g.exercises.push(e); return e; });
  };
  let gap = 0;
  String(text || '').replace(/\r/g, '').split('\n').forEach(raw => {
    const line = raw.replace(/\u00a0/g, ' ').trim();
    if (!line) { gap++; return; }
    if (/^\d+\s*[.)]\s*$/.test(line)) return;
    const body = line.replace(/^\d+\s*[.)]\s+/, ''), isSet = /^\d/.test(body) && /\d/.test(body);
    if (isSet) {
      flush(); if (!cur) return;
      const s = parseSet(body); if (!s) return;
      if (cur.length > 1 && s.drops && s.drops.length === cur.length - 1) { const st = stepsOf(s); cur.forEach((e, i) => { const x = clone(st[i]); delete x.drops; e.base.push(x); }); }
      else cur[0].base.push(s);
    } else { if (!heads.length) blanks = gap; heads.push(body.replace(/\s*:\s*$/, '')); }
    gap = 0;
  });
  flush();
  return groups.map(x => ({ label: x.label, exercises: x.exercises.filter(e => e.base.length) })).filter(x => x.exercises.length);
}
