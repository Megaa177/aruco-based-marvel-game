/**
 * ============================================================================
 * LEVEL 2: TITAN — DIALOGUES, HARD MCU QUESTIONS & AETHER ROLLBACK DATA
 * ============================================================================
 */
window.LEVEL2_DATA = {
  INTRO_DIALOGUES: [
    {
      speaker: 'DOCTOR STRANGE',
      subtitle: 'MASTER OF THE MYSTIC ARTS — TIME STONE GUARDIAN',
      theme: 'strange',
      cameraTarget: 'strange',
      text: '"Oh, yeah. You\'re much more of a \'Thanos.\' I went forward in time to view 14,000,605 alternate futures... and I\'ve been waiting right here for you."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'THANOS',
      subtitle: 'THE MAD TITAN — ARRIVING ON TITAN',
      theme: 'thanos',
      cameraTarget: 'thanos',
      text: '"I take it the Maw is dead. This day extracts a heavy toll. Still, he accomplished his mission — surrender the Time Stone, wizard."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'DOCTOR STRANGE',
      subtitle: 'FLOATING ABOVE THE RUINS OF TITAN',
      theme: 'strange',
      cameraTarget: 'strange',
      text: '"You\'ll find removing a dead man\'s spell troublesome. Prove your intellect matches your strength — survive my mystic trials."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'THANOS',
      subtitle: 'THE MAD TITAN',
      theme: 'thanos',
      cameraTarget: 'thanos',
      text: '"Your parlor tricks cannot halt destiny. Begin."',
      cta: 'CONFRONT STRANGE →'
    }
  ],

  STRANGE_QUESTIONS: [
    {
      speaker: 'DOCTOR STRANGE — TRIAL 1 OF 3 (HARD)',
      badgeClass: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
      progress: 'QUESTION 1 OF 3',
      reward: 'TIME STONE TRIAL',
      prompt: '"Prove your mastery of the mystic arts, Titan. In the library of Kamar-Taj, from which forbidden ancient grimoire did Kaecilius tear the ritual pages to summon Dormammu?"',
      options: [
        'The Book of Vishanti',
        'The Book of Cagliostro',
        'The Darkhold'
      ],
      correctIndex: 1,
      onCorrectFeedback: '"Sharp memory, Titan. The Book of Cagliostro — let us see if you survive the next."',
      onWrongFeedback: '"Wrong! Strange\'s runes flare darkly (Strike +1). Onto the next trial!"'
    },
    {
      speaker: 'DOCTOR STRANGE — TRIAL 2 OF 3 (HARD)',
      badgeClass: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
      progress: 'QUESTION 2 OF 3',
      reward: 'TIME STONE TRIAL',
      prompt: '"When Bruce Banner crashed through my Sanctum roof warning of your arrival, what exact New York street address did he fall into?"',
      options: [
        '177A Bleecker Street',
        '221B Bleecker Street',
        '1407 Graymalkin Lane'
      ],
      correctIndex: 0,
      onCorrectFeedback: '"177A Bleecker Street... you know more than I expected. Prepare for my true power!"',
      onWrongFeedback: '"Wrong address! Another misstep (Strike +1) — now face my true power!"'
    }
  ],

  IKONN_INTRO: {
    speaker: 'DOCTOR STRANGE',
    subtitle: 'IMAGES OF IKONN — MULTI-ARM BIG POSE',
    theme: 'strange',
    text: '"Enough warm-ups! Witness the IMAGES OF IKONN! Twelve arms, a hundred illusions — you cannot strike what you cannot even see! Face my ultimate trial!"',
    cta: 'FACE THE BIG POSE →'
  },

  DEFEATED_NO_AETHER: {
    speaker: 'DOCTOR STRANGE',
    subtitle: 'ILLUSION OVERWHELMS THANOS',
    theme: 'strange',
    text: '"Foolish Titan! Without the power to bend reality itself, you can NEVER break the Images of Ikonn. You are defeated!"',
    cta: 'SEARCH FOR A WAY OUT →'
  },

  AETHER_ROLLBACK_INTRO: {
    speaker: 'AETHER ECHO — ROLLBACK CLUE',
    subtitle: 'REALITY STONE NEEDED TO BREAK STRANGE\'S ILLUSION',
    theme: 'aether',
    text: '"Recall the crimson trick you missed back in the void, Titan. CLUE: \'Not the ruler of Sakaar\'s arena — the hoarder of Knowhere.\' Answer now to claim the Reality Stone and shatter Strange\'s clones!"',
    cta: 'RE-ANSWER AETHER TRICK →'
  },

  AETHER_ROLLBACK_QUESTION: {
    speaker: 'AETHER ROLLBACK — CLAIM REALITY STONE',
    badgeClass: 'bg-rose-500/25 border-rose-400/60 text-rose-300',
    progress: 'ROLLBACK CLUE ACTIVE',
    reward: 'UNLOCKS: REALITY STONE',
    prompt: '"CLUE: Not the ruler of Sakaar\'s arena — the hoarder of Knowhere. After the Dark Elves fell, who did Asgard entrust the Aether to on Knowhere?"',
    options: [
      'The Grandmaster',
      'The Collector',
      'Heimdall'
    ],
    correctIndex: 1
  },

  REALITY_SHATTER_DIALOGUE: {
    speaker: 'THANOS',
    subtitle: 'REALITY STONE SHATTERS THE IMAGES OF IKONN',
    theme: 'aether',
    text: '"Reality is often disappointing... especially for your illusions, wizard. Now face me with your final question!"',
    cta: 'ANSWER FINAL BAZOOKA QUESTION →'
  },

  BAZOOKA_QUESTION: {
    speaker: 'DOCTOR STRANGE — BIG BAZOOKA QUESTION (HARD)',
    badgeClass: 'bg-amber-500/25 border-amber-400/70 text-amber-200',
    progress: 'FINAL QUESTION (3 OF 3)',
    reward: 'REWARD: TIME STONE',
    prompt: '"FINAL TRIAL! When I bind your Infinity Gauntlet in glowing crimson energy ropes on Titan, which ancient extradimensional entity\'s \'Crimson Bands\' am I invoking?"',
    options: [
      'Crimson Bands of Cyttorak',
      'Crimson Bands of Hoggoth',
      'Crimson Bands of Raggadorr'
    ],
    correctIndex: 0,
    onCorrectFeedback: '"The Crimson Bands of Cyttorak... impossible. You truly saw through every spell."',
    onWrongFeedback: '"Wrong entity! (Strike +1) — Strange channels the full fury of the mystic arts!"'
  },

  ONESHOT_INTRO: {
    speaker: 'DOCTOR STRANGE',
    subtitle: '2+ WRONG ANSWERS — ONE-SHOT ELDRITCH BLAST!',
    theme: 'strange',
    text: '"Too many mistakes, Titan! You failed my trials — now witness the full power of the Sorcerer Supreme! BREAK FREE IF YOU CAN!"',
    cta: 'BRACE FOR IMPACT! →'
  },

  QTE_SURVIVED: {
    speaker: 'THANOS',
    subtitle: 'BROKE FREE WITH THE POWER STONE!',
    theme: 'thanos',
    text: '"You thought a spell could end a Titan?! I tore right through your blast — now hand over the Time Stone!"',
    cta: 'CONFRONT STRANGE →'
  },

  VICTORY_DIALOGUES: [
    {
      speaker: 'DOCTOR STRANGE',
      subtitle: 'RELINQUISHING THE TIME STONE',
      theme: 'time',
      cameraTarget: 'strange',
      text: '"I looked into 14,000,605 futures... and there was no other way. Take it, Titan."',
      cta: 'CLAIM THE TIME STONE →',
      triggerStoneOnExit: true
    },
    {
      speaker: 'THANOS',
      subtitle: 'TIME STONE ACQUIRED — FOUR STONES SEATED',
      theme: 'thanos',
      cameraTarget: 'thanos',
      text: '"Power. Space. Reality. Time. Four down... only two remain. Destiny is nearly complete."',
      cta: 'WARP TO NEXT STAGE →'
    }
  ]
};
