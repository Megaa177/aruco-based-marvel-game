/**
 * ============================================================================
 * THE FIRST CONQUER — APPROVED DIALOGUES & MCU QUESTIONS
 * ============================================================================
 */
window.STAGE1_DATA = {
  YOUTUBE_VIDEO_ID: 'a10dXUS3ch0', // Alan Silvestri - Infinity War

  INTRO_DIALOGUES: [
    {
      speaker: 'THANOS',
      subtitle: 'THE MAD TITAN — POWER STONE EQUIPPED',
      theme: 'thanos',
      cameraTarget: 'thanos',
      text: '"I know what it\'s like to lose. To feel so desperately that you\'re right, yet to fail nonetheless. Dread it. Run from it. Destiny arrives all the same — and now, it\'s here."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'LOKI',
      subtitle: 'GOD OF MISCHIEF — HOLDER OF THE TESSERACT',
      theme: 'loki',
      cameraTarget: 'loki',
      text: '"Impressive speech, Titan. Truly. Though if you want the Space Stone, brute force won\'t suffice. Prove you actually know the history of the power you crave — answer two trials, or leave empty-handed."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'THANOS',
      subtitle: 'THE MAD TITAN',
      theme: 'thanos',
      cameraTarget: 'thanos',
      text: '"Amuse yourself while you still breathe, Asgardian. Speak your riddles."',
      cta: 'CONFRONT LOKI →'
    }
  ],

  LOKI_QUESTIONS: [
    {
      speaker: 'LOKI — GOD OF MISCHIEF',
      badgeClass: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300',
      progress: 'QUESTION 1 OF 2',
      reward: 'REWARD: SPACE STONE',
      prompt: '"Before I hand over the Tesseract, prove you know its past. Which villain was banished across the universe after grabbing the Tesseract with his bare hands during World War II?"',
      options: [
        'Red Skull',
        'Ultron',
        'Ronan the Accuser'
      ],
      correctIndex: 0,
      onCorrectFeedback: '"Hmph... not merely a mindless brute after all. One more, Titan."',
      onWrongFeedback: '"Wrong. The God of Mischief does not yield to amateurs. Try again from the beginning."'
    },
    {
      speaker: 'LOKI — GOD OF MISCHIEF',
      badgeClass: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300',
      progress: 'QUESTION 2 OF 2',
      reward: 'REWARD: SPACE STONE',
      prompt: '"When you sent me to invade New York in 2012, I wielded a glowing blue scepter. Which Infinity Stone was actually hidden inside it?"',
      options: [
        'The Space Stone',
        'The Mind Stone',
        'The Soul Stone'
      ],
      correctIndex: 1,
      onCorrectFeedback: 'Both trials conquered! Loki staggers back, dropping the Tesseract...',
      onWrongFeedback: '"Wrong. The God of Mischief does not yield to amateurs. Try again from the beginning."'
    }
  ],

  DEFEAT_DIALOGUES: [
    {
      speaker: 'LOKI',
      subtitle: 'FINAL BREATH',
      theme: 'loki',
      cameraTarget: 'loki',
      text: '"You... will never be... a god."',
      cta: 'CLAIM THE SPACE STONE →',
      triggerKillOnExit: true
    },
    {
      speaker: 'THANOS',
      subtitle: 'SPACE STONE ACQUIRED',
      theme: 'space',
      cameraTarget: 'thanos',
      text: '"No resurrections this time. Two down."',
      cta: 'READY THE POWER STONE →'
    }
  ],

  BURN_DIALOGUE: {
    speaker: 'THANOS',
    subtitle: 'UNLEASHING THE POWER STONE',
    theme: 'thanos',
    text: '"Let this wreck turn to ash. The cosmos awaits."',
    cta: 'INTO THE VOID →'
  },

  AETHER_INTRO: {
    speaker: 'THE AETHER',
    subtitle: 'CRIMSON LIGHT IN THE VOID',
    theme: 'aether',
    text: '"Wait, Titan... before you tear space open. Reality does not bow to strength alone — only to those who see past illusion. Answer my trick, and the crimson tide is yours. Fail, and move on blind."',
    cta: 'ANSWER BONUS QUESTION →'
  },

  AETHER_QUESTION: {
    speaker: 'THE AETHER — EDGE OF THE VOID',
    badgeClass: 'bg-rose-500/25 border-rose-400/60 text-rose-300',
    progress: 'BONUS TRICK QUESTION',
    reward: 'BONUS: REALITY STONE',
    prompt: '"A trick of reality, Titan. After the Dark Elves were defeated, Asgard refused to keep me in Odin\'s vault beside the Tesseract. Instead, who did they entrust me to on Knowhere?"',
    options: [
      'The Grandmaster',
      'The Collector',
      'Heimdall'
    ],
    correctIndex: 1
  },

  AETHER_OUTCOME: {
    correct: {
      speaker: 'THE AETHER',
      subtitle: 'REALITY STONE ACQUIRED (BONUS)',
      theme: 'aether',
      text: '"Sharp eyes, Titan. Illusion cannot fool you — the Reality Stone bends to your will. Now warp forward... Vormir awaits."',
      cta: 'WARP TO STAGE 2 →'
    },
    wrong: {
      speaker: 'THE AETHER',
      subtitle: 'ILLUSION UNBROKEN — REALITY STONE MISSED',
      theme: 'aether',
      text: '"Deceived — just as reality intended. I slip beyond your grasp for now. Go on to Vormir... you will learn soon enough what it costs to face what waits ahead without me."',
      cta: 'WARP TO STAGE 2 →'
    }
  }
};
