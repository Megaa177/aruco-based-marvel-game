/**
 * ============================================================================
 * LEVEL 2: VORMIR — DIALOGUES & THE SILENT "REALLY? TEARS?" MOMENT
 * ============================================================================
 */
window.LEVEL2_DATA = {
  YOUTUBE_VIDEO_ID: 'TXESYfjMGqc', // Alan Silvestri - Even for You
  MUSIC_START_SEC: 45,             // Start at 0:45

  INTRO_DIALOGUES: [
    {
      speaker: 'RED SKULL',
      subtitle: 'STONEKEEPER OF VORMIR',
      theme: 'aether',
      cameraTarget: 'redskull',
      text: '"Welcome, Thanos, son of A\'lars. Gamora, daughter of Thanos. You seek the Soul Stone."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'GAMORA',
      subtitle: 'DAUGHTER OF THANOS',
      theme: 'loki',
      cameraTarget: 'thanos',
      text: '"You know us?"',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'RED SKULL',
      subtitle: 'STONEKEEPER OF VORMIR',
      theme: 'aether',
      cameraTarget: 'redskull',
      text: '"It is my curse to know all who journey here. Come forward to the precipice."',
      cta: 'WALK TO THE CLIFF →'
    }
  ],

  SACRIFICE_DIALOGUES: [
    {
      speaker: 'RED SKULL',
      subtitle: 'THE PRICE OF THE SOUL STONE',
      theme: 'aether',
      cameraTarget: 'redskull',
      text: '"What you seek lies in front of you. As does what you fear. The Soul Stone holds a special place among the Infinity Stones — to ensure whoever possesses it understands its power, it demands a sacrifice."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'THANOS',
      subtitle: 'THE MAD TITAN',
      theme: 'thanos',
      cameraTarget: 'thanos',
      text: '"Of what?"',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'RED SKULL',
      subtitle: 'THE PRICE OF THE SOUL STONE',
      theme: 'aether',
      cameraTarget: 'redskull',
      text: '"In order to take the Stone, you must lose that which you love. A soul... for a soul."',
      cta: 'CONTINUE →'
    },
    {
      speaker: 'GAMORA',
      subtitle: 'DAUGHTER OF THANOS',
      theme: 'loki',
      cameraTarget: 'thanos',
      text: '"All my life, I dreamed of a day... a moment when you got what you deserved. And I was always so disappointed. But now... the universe has judged you. You asked it for a prize and it told you no."',
      cta: 'CONTINUE →'
    }
  ],

  // The single "question" on Vormir: options are completely BLANK — Thanos says nothing!
  TEARS_QUESTION: {
    speaker: 'GAMORA — AT THE PRECIPICE',
    prompt: '"Really? Tears?"',
    options: ['', '', ''],
    afterSilentChoice: '"They are not for him." — Red Skull'
  },

  SOUL_POOL_DIALOGUE: {
    speaker: 'SOUL STONE ACQUIRED',
    subtitle: 'A SOUL FOR A SOUL',
    theme: 'strange',
    text: 'The Soul Stone glows silently in Thanos\'s palm. Four paths converge — Titan awaits.',
    cta: 'WARP TO LEVEL 3: TITAN →'
  }
};
