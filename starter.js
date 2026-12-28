// starter.js: the workouts a new person starts with. Names and set counts only: nobody's numbers live in this code.
window.STARTER = { sessions: [], workouts: [
  { id: 'MY-PUSH', label: 'Push', family: 'My split', day: 'Push', exercises: [
    { name: 'Incline Chest Press', maxSets: 5 },
    { name: 'Incline Seated Cable Fly', maxSets: 3 },
    { name: 'Seated Flat Cable Chest Press', maxSets: 3 },
    { name: 'Lateral Raise (cable)', maxSets: 3 },
    { name: 'Seated Lateral Raise', maxSets: 2 },
    { name: 'Rope Triceps Extension', maxSets: 3 }
  ] },
  { id: 'MY-PULL', label: 'Pull', family: 'My split', day: 'Pull', exercises: [] },
  { id: 'MY-LEGS', label: 'Legs', family: 'My split', day: 'Legs', exercises: [
    { name: 'Leg Extension', maxSets: 3 }
  ] },
  { id: 'MY-CHEST-BACK', label: 'Chest & Back', family: 'My split', day: 'Chest & Back', exercises: [
    { name: 'Incline Chest Press', maxSets: 5 },
    { name: 'Lat Pulldown', maxSets: 3 },
    { name: 'Machine Chest Fly', maxSets: 3 },
    { name: 'Cable Row (wide grip)', maxSets: 3 },
    { name: 'Machine Chest Press', maxSets: 2 },
    { name: 'Single-Arm Iliac Pulldown', maxSets: 3 }
  ] },
  { id: 'MY-SHOULDERS-ARMS', label: 'Shoulders & Arms', family: 'My split', day: 'Shoulders & Arms', exercises: [
    { name: 'Seated Lateral Raise', maxSets: 4 },
    { name: 'Horse Biceps Curl', maxSets: 3 },
    { name: 'Rear Delt Fly (Ragby technique)', maxSets: 3 },
    { name: 'Single-Arm Triceps Pushdown', maxSets: 3 },
    { name: 'Single-Arm Cuff Front Delt Raise', maxSets: 3 },
    { name: 'Overhead Rope Triceps Extension', maxSets: 1, ss: 'a' },
    { name: 'Reverse Barbell Curl', maxSets: 1, ss: 'a' }
  ] }
] };
