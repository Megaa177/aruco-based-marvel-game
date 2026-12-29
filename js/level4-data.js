/**
 * ============================================================================
 * LEVEL 4: WAKANDA (FINAL LEVEL) — WANDA + VISION DUAL-BEAM, SOUL WORLD & DOOM END
 * ============================================================================
 */
window.LEVEL4_DATA = {
  // Full Vormir OST ("Even for You") from 0:00 during gameplay & Soul World
  GAMEPLAY_OST_ID: 'TXESYfjMGqc',
  GAMEPLAY_OST_START: 0,
  // Pre-End Black Screen Monologue Audio (Thanos "Bro speaks in quotes" short)
  PRE_END_VIDEO_ID: 'DoLkId7424E',
  PRE_END_DURATION_SEC: 42.6,
  // Post-credits End Screen OST ("The End Of The World" — Avengers: Doomsday)
  END_SCREEN_OST_ID: '_e2zsZGYQ_g',

  // Exact timestamp-synced dialogue cues for DoLkId7424E
  PRE_END_CUES: [
    { t: 0.0,  speaker: 'THANOS', text: '"This universe is finite, its resources finite."' },
    { t: 3.1,  speaker: 'THANOS', text: '"If life is left unchecked, life will cease to exist."' },
    { t: 6.9,  speaker: 'THANOS', text: '"It needs correcting."' },
    { t: 8.3,  speaker: 'GAMORA', text: '"You don\'t know that."' },
    { t: 10.7, speaker: 'THANOS', text: '"I\'m the only one who knows that."' },
    { t: 13.5, speaker: 'THANOS', text: '"At least, I\'m the only one with the will to act on it."' },
    { t: 17.8, speaker: 'THANOS', text: '"Titan was like most planets."' },
    { t: 20.1, speaker: 'THANOS', text: '"Too many mouths, and not enough to go around."' },
    { t: 23.0, speaker: 'THANOS', text: '"And when we faced extinction, I offered a solution."' },
    { t: 26.2, speaker: 'THANOS', text: '"They called me a madman."' },
    { t: 28.8, speaker: 'THANOS', text: '"And what I predicted came to pass."' },
    { t: 33.1, speaker: 'THANOS', text: '"With all six stones, I could simply snap my fingers..."' },
    { t: 37.3, speaker: 'THANOS', text: '"...and they would all cease to exist."' },
    { t: 39.2, speaker: 'THANOS', text: '"And I call that... mercy."' }
  ],

  INTRO_DIALOGUES: [
    {
      speaker: 'VISION',
      subtitle: 'WAKANDA FOREST CLEARING — MIND STONE EXPOSED',
      theme: 'vision',
      cameraTarget: 'vision',
      text: '"Wanda... it\'s time. You have to destroy the Stone now. He\'s coming from the ridge."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'WANDA MAXIMOFF',
      subtitle: 'SCARLET WITCH — STANDING BETWEEN THANOS & VISION',
      theme: 'wanda',
      cameraTarget: 'wanda',
      text: '"Stay back, Thanos! I can hold you off AND shatter the Mind Stone at the same time — you won\'t take one more step!"',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'THANOS',
      subtitle: 'THE MAD TITAN — FIVE STONES SEATED',
      theme: 'thanos',
      cameraTarget: 'thanos',
      text: '"Step aside, child. Only one Stone remains — and nothing in this universe can stop me from walking through you."',
      cta: 'MARCH LEFT ON WANDA →'
    }
  ],

  WANDA_QUESTIONS: [
    {
      speaker: 'WANDA MAXIMOFF — TRIAL 1 OF 3',
      badgeClass: 'bg-rose-500/25 border-rose-400/70 text-rose-200',
      progress: 'QUESTION 1 OF 3',
      reward: 'HOLDING BACK THANOS',
      prompt: '"You know nothing about what we\'ve endured! Before Vision was born in Avengers: Age of Ultron, which AI created by Tony Stark formed the core of his mind?"',
      options: [
        'F.R.I.D.A.Y.',
        'J.A.R.V.I.S.',
        'E.D.I.T.H.'
      ],
      correctIndex: 1,
      onCorrectFeedback: '"Aagh—! You pushed through! My blast on Vision barely flickered..."',
      onWrongFeedback: '"WRONG! Feel that — I\'m pouring everything into shattering Vision\'s Stone!"'
    },
    {
      speaker: 'WANDA MAXIMOFF — TRIAL 2 OF 3',
      badgeClass: 'bg-rose-500/25 border-rose-400/70 text-rose-200',
      progress: 'QUESTION 2 OF 3',
      reward: 'VISION\'S STONE CRACKING',
      prompt: '"Which Sokovian twin brother did I lose during the Battle of Sokovia — the reason I will NEVER let you take Vision from me?!"',
      options: [
        'Pietro Maximoff (Quicksilver)',
        'Bucky Barnes (Winter Soldier)',
        'Sam Wilson (Falcon)'
      ],
      correctIndex: 0,
      onCorrectFeedback: '"No... don\'t speak his name! My beam is slipping—!"',
      onWrongFeedback: '"WRONG! You don\'t even know what you destroy — Vision\'s Stone is cracking fast!"'
    },
    {
      speaker: 'WANDA MAXIMOFF — FINAL TRIAL 3 OF 3',
      badgeClass: 'bg-rose-500/25 border-rose-400/70 text-rose-200',
      progress: 'QUESTION 3 OF 3',
      reward: 'MIND STONE CRITICAL',
      prompt: '"Which geneticist in Seoul built the Regeneration Cradle that wove Vibranium and the Mind Stone into Vision\'s body?"',
      options: [
        'Dr. Erik Selvig',
        'Dr. Helen Cho',
        'Dr. Arnim Zola'
      ],
      correctIndex: 1,
      onCorrectFeedback: '"Enough! Even if you reach me, I won\'t let you have it!"',
      onWrongFeedback: '"WRONG! That\'s it — I\'m ending the Mind Stone RIGHT NOW!"'
    }
  ],

  WANDA_SHATTER_DIALOGUE: {
    speaker: 'WANDA MAXIMOFF',
    subtitle: 'KNOCKED BACK BY THE MIND STONE EXPLOSION',
    theme: 'wanda',
    text: '"You could never."',
    cta: 'CONTINUE →'
  },

  THANOS_TIME_DIALOGUE: {
    speaker: 'THANOS',
    subtitle: 'TIME STONE IGNITED — TURNING BACK TIME',
    theme: 'time',
    text: '"I understand, my child. Better than anyone. Today, I lost more than you can know. But now is no time to mourn. Now... is no time at all."',
    cta: 'REVERSE TIME [QTE] →'
  },

  MIND_CLAIMED_DIALOGUE: {
    speaker: 'THANOS',
    subtitle: 'ALL SIX INFINITY STONES SEATED',
    theme: 'thanos',
    text: '"Power. Space. Reality. Soul. Time. Mind. All six are mine... I am inevitable."',
    cta: 'PREPARE THE SNAP →'
  },

  // Post-Snap Orange Soul World Dialogue (Thanos crying with Young Gamora)
  SOUL_WORLD_DIALOGUES: [
    {
      speaker: 'YOUNG GAMORA',
      subtitle: 'SOUL WORLD — BEYOND THE SNAP',
      theme: 'soul',
      text: '"Did you do it?"',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'THANOS',
      subtitle: 'THE MAD TITAN — IN TEARS',
      theme: 'thanos',
      text: '"Yes."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'YOUNG GAMORA',
      subtitle: 'SOUL WORLD',
      theme: 'soul',
      text: '"What did it cost?"',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'THANOS',
      subtitle: 'I AM INEVITABLE',
      theme: 'thanos',
      text: '"Everything."',
      cta: 'CONTINUE →'
    }
  ]
};
