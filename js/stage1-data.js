/**
 * ============================================================================
 * THE FIRST CONQUER (STANDALONE EDITION) — DIALOGUES & 5 MCU QUESTIONS
 * ============================================================================
 */
window.STAGE1_DATA = {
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
      text: '"Impressive speech, Titan. Truly. Though if you want the Space Stone, brute force won\'t suffice. Prove you know this universe — answer four trials, and let your score decide your fate."',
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
      progress: 'QUESTION 1 OF 4 (EASY)',
      reward: '+1 SCORE',
      prompt: '"Let us start simple, Titan. Which glowing purple Infinity Stone is already resting on your gauntlet right now?"',
      options: [
        'The Power Stone',
        'The Time Stone',
        'The Soul Stone'
      ],
      correctIndex: 0,
      onCorrectFeedback: '"Even a brute knows his own jewelry. Let\'s see if you know my family."',
      onWrongFeedback: '"Seriously? It is literally glowing purple on your hand! Moving on..."'
    },
    {
      speaker: 'LOKI — GOD OF MISCHIEF',
      badgeClass: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300',
      progress: 'QUESTION 2 OF 4 (EASY)',
      reward: '+1 SCORE',
      prompt: '"Another easy one. Who is my thunder-wielding Asgardian brother who normally carries the hammer Mjolnir?"',
      options: [
        'Iron Man',
        'Thor',
        'Captain America'
      ],
      correctIndex: 1,
      onCorrectFeedback: '"Correct. Now let us move past warm-ups to real history."',
      onWrongFeedback: '"Wrong — it is Thor, God of Thunder! Brace yourself for the real trials."'
    },
    {
      speaker: 'LOKI — GOD OF MISCHIEF',
      badgeClass: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300',
      progress: 'QUESTION 3 OF 4',
      reward: '+1 SCORE',
      prompt: '"Before I hand over the Tesseract, prove you know its past. Which villain was banished across the universe after grabbing the Tesseract with his bare hands during World War II?"',
      options: [
        'Red Skull',
        'Ultron',
        'Ronan the Accuser'
      ],
      correctIndex: 0,
      onCorrectFeedback: '"Hmph... not merely a mindless brute after all. One last trial, Titan."',
      onWrongFeedback: '"Wrong — it was Red Skull! One final question remains."'
    },
    {
      speaker: 'LOKI — GOD OF MISCHIEF',
      badgeClass: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300',
      progress: 'QUESTION 4 OF 4',
      reward: '+1 SCORE',
      prompt: '"When you sent me to invade New York in 2012, I wielded a glowing blue scepter. Which Infinity Stone was actually hidden inside it?"',
      options: [
        'The Space Stone',
        'The Mind Stone',
        'The Soul Stone'
      ],
      correctIndex: 1,
      onCorrectFeedback: '"Impressive... you truly know the Stones. My trial is finished."',
      onWrongFeedback: '"Wrong — the blue scepter hid the Mind Stone! My trial is finished."'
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
      subtitle: 'THE MAD TITAN',
      theme: 'space',
      cameraTarget: 'thanos',
      text: '"No resurrections this time. Now to clear this wreck."',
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
    text: '"Wait, Titan... before you claim victory. Reality does not bow to strength alone — only to those who see past illusion. Answer my final bonus question to claim the Reality Stone and boost your score."',
    cta: 'ANSWER BONUS QUESTION →'
  },

  AETHER_QUESTION: {
    speaker: 'THE AETHER — FINAL BONUS',
    badgeClass: 'bg-rose-500/25 border-rose-400/60 text-rose-300',
    progress: 'BONUS QUESTION (5 OF 5)',
    reward: 'BONUS: REALITY STONE (+1)',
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
      subtitle: 'REALITY STONE ACQUIRED (+1 SCORE)',
      theme: 'aether',
      text: '"Sharp eyes, Titan. Illusion cannot fool you — the Reality Stone bends to your will. Open the portal and see your final verdict."',
      cta: 'FINISH QUEST →'
    },
    wrong: {
      speaker: 'THE AETHER',
      subtitle: 'ILLUSION UNBROKEN — REALITY STONE MISSED',
      theme: 'aether',
      text: '"Deceived — just as reality intended. I slip beyond your grasp. Open the portal, Titan, and see your final verdict."',
      cta: 'FINISH QUEST →'
    }
  }
};
