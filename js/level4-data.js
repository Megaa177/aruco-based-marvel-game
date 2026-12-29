/**
 * ============================================================================
 * LEVEL 4: WAKANDA (FINAL LEVEL) — VISION QTE + QUIZ + THE SNAP DATA
 * ============================================================================
 */
window.LEVEL4_DATA = {
  INTRO_DIALOGUES: [
    {
      speaker: 'VISION',
      subtitle: 'KEEPER OF THE MIND STONE — WAKANDA FOREST',
      theme: 'strange',
      cameraTarget: 'vision',
      text: '"Stop right there, Thanos. Even with five Infinity Stones, I will not surrender the Mind Stone while I still stand."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'THANOS',
      subtitle: 'THE MAD TITAN — FIVE STONES SEATED',
      theme: 'thanos',
      cameraTarget: 'thanos',
      text: '"Only one remains, machine. Stand aside — destiny will not be denied."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'VISION',
      subtitle: 'MIND STONE CHARGING',
      theme: 'strange',
      cameraTarget: 'vision',
      text: '"Then face the full power of the Mind Stone!"',
      cta: 'CONFRONT VISION →'
    }
  ],

  POST_BEAM_DIALOGUE: {
    speaker: 'VISION',
    subtitle: 'BEAM DEFLECTED — MIND STONE TRIAL',
    theme: 'strange',
    text: '"You shattered my beam... yet raw power alone cannot command the Mind Stone. Prove you truly understand the mind you seek to take!"',
    cta: 'BEGIN FINAL QUIZ →'
  },

  VISION_QUESTIONS: [
    {
      speaker: 'VISION — FINAL TRIAL 1 OF 3',
      badgeClass: 'bg-yellow-500/20 border-yellow-400/60 text-yellow-200',
      progress: 'QUESTION 1 OF 3',
      reward: 'MIND STONE TRIAL',
      prompt: '"Before I was given a Vibranium body in Avengers: Age of Ultron, which AI assistant created by Tony Stark formed the core of my consciousness?"',
      options: [
        'F.R.I.D.A.Y.',
        'J.A.R.V.I.S.',
        'E.D.I.T.H.'
      ],
      correctIndex: 1,
      onCorrectFeedback: '"Correct. J.A.R.V.I.S. was my beginning."',
      onWrongFeedback: '"Incorrect — you do not truly understand my origin. Moving on!"'
    },
    {
      speaker: 'VISION — FINAL TRIAL 2 OF 3',
      badgeClass: 'bg-yellow-500/20 border-yellow-400/60 text-yellow-200',
      progress: 'QUESTION 2 OF 3',
      reward: 'MIND STONE TRIAL',
      prompt: '"Which geneticist in Seoul operated the Regeneration Cradle that Ultron forced to weave Vibranium and synthetic tissue into my body?"',
      options: [
        'Dr. Helen Cho',
        'Dr. Abraham Erskine',
        'Dr. Erik Selvig'
      ],
      correctIndex: 0,
      onCorrectFeedback: '"Correct. Dr. Helen Cho forged my synthetic form."',
      onWrongFeedback: '"Wrong — my creation eludes you. One final question remains."'
    },
    {
      speaker: 'VISION — FINAL TRIAL 3 OF 3',
      badgeClass: 'bg-yellow-500/20 border-yellow-400/60 text-yellow-200',
      progress: 'QUESTION 3 OF 3',
      reward: 'MIND STONE TRIAL',
      prompt: '"Moments after I was born in Avengers: Age of Ultron, how did I instantly prove to the Avengers that I was worthy of their trust?"',
      options: [
        'By shutting down Ultron\'s satellites',
        'By effortlessly lifting Thor\'s hammer Mjolnir',
        'By absorbing Iron Man\'s repulsor blast'
      ],
      correctIndex: 1,
      onCorrectFeedback: '"Correct. Yet I will still never let you claim this Stone alive!"',
      onWrongFeedback: '"Wrong! And either way, I will destroy the Mind Stone before you can take it!"'
    }
  ],

  SHATTER_DIALOGUE: {
    speaker: 'THANOS',
    subtitle: 'VISION SHATTERED THE MIND STONE — TIME STONE READY',
    theme: 'time',
    text: '"I understand, my child... better than anyone. Today, I don\'t have to lose. Now is no time at all — I HAVE TIME."',
    cta: 'REWIND TIME [QTE] →'
  },

  MIND_CLAIMED_DIALOGUE: {
    speaker: 'THANOS',
    subtitle: 'ALL SIX INFINITY STONES ASSEMBLED',
    theme: 'thanos',
    text: '"Power. Space. Reality. Soul. Time. Mind. All six are mine... I am inevitable."',
    cta: 'PREPARE THE SNAP →'
  }
};
