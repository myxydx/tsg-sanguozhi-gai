(function () {
  window.TSG = window.TSG || {};

  var NOTE = {
    A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51, R: 0,
  };

  // 64步四声道大河剧交响配乐（铜管/古琴主旋律 + 弦乐群铺底 + 大提琴低音 + 太鼓/军鼓）
  var TRACKS = {
    title: {
      tempo: 144,
      style: 'heroic',
      lead: [
        // A段：桃园豪情
        'E4', 'G4', 'A4', 'C5', 'B4', 'A4', 'G4', 'E4',
        'D4', 'E4', 'G4', 'A4', 'G4', 'R',  'E4', 'R',
        'A4', 'B4', 'C5', 'E5', 'D5', 'C5', 'B4', 'A4',
        'G4', 'A4', 'B4', 'D5', 'C5', 'R',  'R',  'R',
        // B段：九州争霸
        'E5', 'R',  'D5', 'C5', 'B4', 'C5', 'D5', 'R',
        'C5', 'R',  'B4', 'A4', 'G4', 'A4', 'B4', 'R',
        'A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'D5', 'C5',
        'B4', 'D5', 'E5', 'G5', 'A5', 'R',  'R',  'R',
      ],
      harmony: [
        'C4', 'R',  'E4', 'R',  'G4', 'R',  'C4', 'R',
        'B3', 'R',  'D4', 'R',  'D4', 'R',  'B3', 'R',
        'E4', 'R',  'A4', 'R',  'A4', 'R',  'F4', 'R',
        'D4', 'R',  'G4', 'R',  'E4', 'G4', 'E4', 'R',
        'C5', 'R',  'B4', 'A4', 'G4', 'R',  'B4', 'R',
        'A4', 'R',  'G4', 'F4', 'E4', 'R',  'G4', 'R',
        'E4', 'A4', 'C5', 'E5', 'D5', 'C5', 'B4', 'A4',
        'G4', 'B4', 'B4', 'D5', 'E5', 'R',  'R',  'R',
      ],
      bass: [
        'C3', 'R',  'G3', 'R',  'A3', 'R',  'E3', 'R',
        'F3', 'R',  'C3', 'R',  'G3', 'R',  'G3', 'R',
        'A3', 'R',  'E3', 'R',  'F3', 'R',  'C3', 'R',
        'G3', 'R',  'D3', 'R',  'C3', 'G3', 'C3', 'R',
        'A3', 'E3', 'A3', 'E3', 'G3', 'D3', 'G3', 'D3',
        'F3', 'C3', 'F3', 'C3', 'E3', 'B2', 'E3', 'B2',
        'F3', 'C3', 'A3', 'E3', 'G3', 'D3', 'F3', 'C3',
        'E3', 'B2', 'E3', 'G3', 'A3', 'E3', 'A3', 'R',
      ],
      drum: [
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 0, 2, 0, 3, 1,
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 2, 0, 1, 3, 2, 0,
        1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 3, 1, 2, 2, 3,
        1, 3, 2, 3, 1, 3, 2, 3, 1, 2, 1, 2, 1, 0, 2, 0,
      ],
    },

    world: {
      tempo: 138,
      style: 'march',
      lead: [
        // A段：行军大地图
        'G4', 'A4', 'C5', 'D5', 'E5', 'D5', 'C5', 'A4',
        'G4', 'E4', 'G4', 'A4', 'G4', 'R',  'E4', 'D4',
        'C4', 'E4', 'G4', 'A4', 'B4', 'A4', 'G4', 'E4',
        'D4', 'G4', 'A4', 'B4', 'C5', 'R',  'G4', 'R',
        // B段：风云九州
        'A4', 'C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5',
        'A4', 'G4', 'A4', 'C5', 'D5', 'R',  'E5', 'D5',
        'C5', 'A4', 'G4', 'E4', 'F4', 'A4', 'C5', 'A4',
        'G4', 'A4', 'B4', 'D5', 'C5', 'R',  'R',  'R',
      ],
      harmony: [
        'E4', 'R',  'G4', 'R',  'C5', 'R',  'G4', 'R',
        'E4', 'C4', 'E4', 'R',  'D4', 'R',  'B3', 'R',
        'G3', 'C4', 'E4', 'R',  'G4', 'R',  'E4', 'C4',
        'B3', 'D4', 'G4', 'R',  'E4', 'G4', 'E4', 'R',
        'E4', 'A4', 'B4', 'C5', 'E5', 'C5', 'B4', 'A4',
        'F4', 'E4', 'F4', 'A4', 'B4', 'R',  'B4', 'R',
        'A4', 'F4', 'E4', 'C4', 'D4', 'F4', 'A4', 'F4',
        'D4', 'F4', 'G4', 'B4', 'G4', 'R',  'R',  'R',
      ],
      bass: [
        'C3', 'G3', 'C3', 'G3', 'A3', 'E3', 'A3', 'E3',
        'F3', 'C3', 'F3', 'C3', 'G3', 'D3', 'G3', 'D3',
        'C3', 'G3', 'E3', 'G3', 'F3', 'C3', 'E3', 'G3',
        'G3', 'D3', 'G3', 'B3', 'C3', 'G3', 'C3', 'R',
        'A3', 'E3', 'A3', 'E3', 'C4', 'G3', 'C4', 'G3',
        'F3', 'C3', 'F3', 'C3', 'G3', 'D3', 'G3', 'B3',
        'F3', 'C3', 'E3', 'G3', 'D3', 'A3', 'F3', 'C3',
        'G3', 'D3', 'G3', 'B3', 'C3', 'G3', 'C3', 'R',
      ],
      drum: [
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 0, 2, 0, 3, 1,
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 2, 1, 3, 2, 0,
        1, 0, 3, 0, 2, 0, 3, 0, 1, 3, 2, 0, 1, 0, 3, 2,
        1, 0, 3, 0, 2, 0, 3, 0, 1, 3, 2, 2, 1, 3, 2, 0,
      ],
    },

    town: {
      tempo: 108,
      style: 'court',
      lead: [
        // A段：古琴竹林
        'C4', 'E4', 'G4', 'E4', 'A4', 'G4', 'F4', 'E4',
        'D4', 'F4', 'A4', 'G4', 'E4', 'D4', 'C4', 'R',
        'E4', 'G4', 'C5', 'B4', 'A4', 'G4', 'F4', 'E4',
        'F4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C4', 'R',
        // B段：灯火茶寮
        'G4', 'E4', 'G4', 'A4', 'C5', 'A4', 'G4', 'R',
        'A4', 'F4', 'E4', 'D4', 'E4', 'G4', 'A4', 'R',
        'G4', 'A4', 'C5', 'D5', 'E5', 'D5', 'C5', 'A4',
        'G4', 'F4', 'E4', 'D4', 'C4', 'R',  'R',  'R',
      ],
      harmony: [
        'G3', 'R',  'C4', 'R',  'C4', 'R',  'A3', 'R',
        'A3', 'R',  'D4', 'R',  'B3', 'R',  'G3', 'R',
        'C4', 'R',  'E4', 'R',  'C4', 'R',  'A3', 'R',
        'A3', 'R',  'B3', 'R',  'C4', 'G3', 'G3', 'R',
        'C4', 'R',  'E4', 'R',  'E4', 'R',  'C4', 'R',
        'C4', 'R',  'A3', 'R',  'C4', 'R',  'C4', 'R',
        'E4', 'R',  'G4', 'R',  'G4', 'R',  'E4', 'R',
        'B3', 'R',  'G3', 'R',  'E3', 'R',  'R',  'R',
      ],
      bass: [
        'C3', 'R',  'E3', 'R',  'F3', 'R',  'C3', 'R',
        'G3', 'R',  'F3', 'R',  'G3', 'R',  'C3', 'R',
        'C3', 'R',  'E3', 'R',  'F3', 'R',  'C3', 'R',
        'D3', 'R',  'G3', 'R',  'G3', 'R',  'C3', 'R',
        'C3', 'R',  'G3', 'R',  'A3', 'R',  'E3', 'R',
        'F3', 'R',  'C3', 'R',  'C3', 'R',  'G3', 'R',
        'C3', 'R',  'E3', 'R',  'F3', 'R',  'C3', 'R',
        'G3', 'R',  'G3', 'R',  'C3', 'R',  'R',  'R',
      ],
      drum: [
        0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0,
        0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0,
        0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 0,
        0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 0, 0,
      ],
    },

    dungeon: {
      tempo: 128,
      style: 'omen',
      lead: [
        // A段：地宫阴冷回响
        'A3', 'R',  'C4', 'R',  'E4', 'Eb4', 'D4', 'R',
        'C4', 'R',  'A3', 'R',  'Gs3', 'R',  'E3', 'R',
        'A3', 'B3', 'C4', 'R',  'F4', 'E4',  'D4', 'R',
        'C4', 'B3', 'A3', 'Gs3', 'A3', 'R',  'R',  'R',
        // B段：机关暗流
        'E4', 'R',  'F4', 'E4', 'D4', 'R',  'C4', 'R',
        'B3', 'C4', 'D4', 'R',  'E4', 'R',  'R',  'R',
        'A4', 'R',  'G4', 'F4', 'E4', 'R',  'D4', 'C4',
        'B3', 'R',  'Gs3', 'R', 'A3', 'R',  'R',  'R',
      ],
      harmony: [
        'E3', 'R',  'A3', 'R',  'C4', 'R',  'A3', 'R',
        'E3', 'R',  'E3', 'R',  'E3', 'R',  'B2', 'R',
        'E3', 'R',  'A3', 'R',  'D4', 'R',  'B3', 'R',
        'A3', 'R',  'E3', 'R',  'E3', 'R',  'R',  'R',
        'A3', 'R',  'A3', 'R',  'F3', 'R',  'F3', 'R',
        'E3', 'R',  'Gs3', 'R', 'B3', 'R',  'R',  'R',
        'C4', 'R',  'B3', 'R',  'A3', 'R',  'F3', 'R',
        'E3', 'R',  'E3', 'R',  'E3', 'R',  'R',  'R',
      ],
      bass: [
        'A2', 'R',  'A2', 'E3', 'A2', 'R',  'F3', 'R',
        'D3', 'R',  'D3', 'R',  'E3', 'R',  'B2', 'R',
        'A2', 'R',  'A2', 'E3', 'D3', 'R',  'D3', 'R',
        'E3', 'R',  'E3', 'B2', 'A2', 'E3', 'Gs3', 'E3',
        'A2', 'E3', 'A2', 'R',  'D3', 'A3', 'D3', 'R',
        'E3', 'B2', 'E3', 'R',  'E3', 'Gs3', 'B3', 'R',
        'F3', 'R',  'G3', 'R',  'A3', 'R',  'D3', 'R',
        'E3', 'B2', 'Gs3', 'E3', 'A2', 'E3', 'A2', 'E3',
      ],
      drum: [
        1, 0, 0, 3, 0, 0, 3, 0, 1, 0, 0, 3, 2, 0, 3, 0,
        1, 0, 0, 3, 0, 0, 3, 0, 1, 0, 3, 2, 2, 3, 1, 2,
        1, 0, 3, 0, 1, 0, 3, 0, 2, 0, 3, 0, 2, 3, 0, 0,
        1, 0, 3, 0, 1, 0, 3, 0, 2, 3, 2, 3, 1, 2, 1, 2,
      ],
    },

    battle: {
      tempo: 186,
      style: 'assault',
      lead: [
        // A段：冲锋交战
        'A4', 'A4', 'C5', 'B4', 'A4', 'G4', 'A4', 'E5',
        'D5', 'C5', 'B4', 'A4', 'G4', 'E4', 'G4', 'A4',
        'C5', 'C5', 'D5', 'E5', 'F5', 'E5', 'D5', 'C5',
        'B4', 'A4', 'G4', 'E4', 'A4', 'R',  'E5', 'R',
        // B段：破阵疾风
        'E5', 'D5', 'C5', 'D5', 'E5', 'G5', 'F5', 'E5',
        'D5', 'C5', 'B4', 'C5', 'D5', 'F5', 'E5', 'D5',
        'C5', 'B4', 'A4', 'B4', 'C5', 'E5', 'D5', 'C5',
        'B4', 'C5', 'B4', 'Gs4', 'A4', 'R', 'A5', 'R',
      ],
      harmony: [
        'E4', 'E4', 'A4', 'G4', 'E4', 'D4', 'E4', 'C5',
        'A4', 'G4', 'G4', 'E4', 'D4', 'B3', 'D4', 'E4',
        'A4', 'A4', 'B4', 'C5', 'D5', 'C5', 'B4', 'A4',
        'G4', 'E4', 'D4', 'B3', 'E4', 'R',  'C5', 'R',
        'C5', 'B4', 'A4', 'B4', 'C5', 'E5', 'D5', 'C5',
        'B4', 'A4', 'G4', 'A4', 'B4', 'D5', 'C5', 'B4',
        'A4', 'G4', 'E4', 'G4', 'A4', 'C5', 'B4', 'A4',
        'Gs4', 'A4', 'Gs4', 'E4', 'E4', 'R', 'E5', 'R',
      ],
      bass: [
        'A3', 'E3', 'A3', 'E3', 'G3', 'D3', 'G3', 'D3',
        'F3', 'C3', 'F3', 'C3', 'E3', 'B2', 'E3', 'A3',
        'A3', 'E3', 'C4', 'G3', 'D3', 'A3', 'F3', 'C3',
        'E3', 'B2', 'G3', 'D3', 'A3', 'E3', 'A3', 'R',
        'C3', 'G3', 'C3', 'G3', 'A3', 'E3', 'A3', 'E3',
        'G3', 'D3', 'G3', 'D3', 'F3', 'C3', 'F3', 'C3',
        'A3', 'E3', 'A3', 'E3', 'D3', 'A3', 'F3', 'C3',
        'E3', 'B2', 'E3', 'Gs3', 'A3', 'E3', 'A3', 'R',
      ],
      drum: [
        1, 3, 2, 3, 1, 3, 2, 3, 1, 1, 2, 3, 1, 3, 2, 2,
        1, 3, 2, 3, 1, 3, 2, 3, 1, 1, 2, 2, 1, 2, 1, 3,
        1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 1, 1, 3, 2, 3,
        1, 1, 2, 3, 1, 1, 2, 3, 1, 2, 1, 2, 1, 2, 2, 3,
      ],
    },

    boss: {
      tempo: 204,
      style: 'warlord',
      lead: [
        // A段：霸王降临
        'E4', 'F4', 'E4', 'C4', 'E4', 'A4', 'G4', 'F4',
        'E4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'A4',
        'C5', 'B4', 'A4', 'G4', 'A4', 'E5', 'D5', 'C5',
        'B4', 'C5', 'D5', 'E5', 'F5', 'E5', 'D5', 'E5',
        // B段：决战归晋
        'A5', 'G5', 'F5', 'E5', 'F5', 'E5', 'D5', 'C5',
        'D5', 'E5', 'F5', 'G5', 'A5', 'R',  'E5', 'R',
        'C5', 'D5', 'E5', 'A5', 'Gs5', 'E5', 'F5', 'D5',
        'E5', 'F5', 'E5', 'D5', 'C5', 'B4', 'A4', 'R',
      ],
      harmony: [
        'C4', 'D4', 'C4', 'A3', 'C4', 'E4', 'D4', 'C4',
        'B3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'E4',
        'A4', 'G4', 'F4', 'E4', 'E4', 'C5', 'B4', 'A4',
        'Gs4', 'A4', 'B4', 'C5', 'D5', 'C5', 'B4', 'Gs4',
        'E5', 'D5', 'C5', 'B4', 'D5', 'C5', 'B4', 'A4',
        'A4', 'B4', 'C5', 'D5', 'E5', 'R',  'B4', 'R',
        'A4', 'B4', 'C5', 'E5', 'E5', 'B4', 'D5', 'B4',
        'C5', 'D5', 'C5', 'B4', 'A4', 'Gs4', 'E4', 'R',
      ],
      bass: [
        'A3', 'A3', 'A3', 'G3', 'F3', 'F3', 'E3', 'E3',
        'D3', 'D3', 'E3', 'E3', 'F3', 'G3', 'E3', 'A3',
        'A3', 'A3', 'G3', 'G3', 'F3', 'F3', 'E3', 'E3',
        'D3', 'D3', 'G3', 'G3', 'F3', 'E3', 'E3', 'Gs3',
        'A3', 'E3', 'A3', 'G3', 'F3', 'C3', 'F3', 'E3',
        'D3', 'A3', 'D3', 'G3', 'A3', 'E3', 'E3', 'Gs3',
        'A3', 'A3', 'C4', 'A3', 'E3', 'E3', 'D3', 'D3',
        'E3', 'E3', 'Gs3', 'E3', 'A3', 'E3', 'A3', 'E3',
      ],
      drum: [
        1, 3, 2, 1, 1, 3, 2, 2, 1, 3, 2, 1, 1, 2, 2, 2,
        1, 1, 2, 3, 1, 1, 2, 3, 1, 1, 2, 1, 1, 2, 2, 2,
        1, 1, 2, 3, 1, 3, 2, 1, 1, 3, 2, 3, 1, 2, 2, 2,
        1, 1, 2, 3, 1, 1, 2, 2, 1, 2, 1, 2, 1, 2, 2, 2,
      ],
    },

    finalBoss: {
      tempo: 212,
      style: 'finale',
      lead: [
        // A段：建业压城（D小调和声小调）
        'D5', 'A4', 'D5', 'E5', 'F5', 'E5', 'D5', 'C5',
        'Bb4', 'D5', 'F5', 'E5', 'Cs5', 'A4', 'E5', 'A4',
        'F5', 'E5', 'D5', 'F5', 'G5', 'F5', 'E5', 'D5',
        'Eb5', 'D5', 'C5', 'Bb4', 'A4', 'Cs5', 'E5', 'A5',
        // B段：终战天命（高潮史诗）
        'A5', 'G5', 'F5', 'E5', 'D5', 'F5', 'A5', 'R',
        'Bb5', 'A5', 'G5', 'F5', 'E5', 'G5', 'A5', 'G5',
        'F5', 'G5', 'A5', 'D6', 'C6', 'Bb5', 'A5', 'G5',
        'F5', 'E5', 'D5', 'Cs5', 'D5', 'F5', 'A5', 'R',
      ],
      harmony: [
        'A4', 'F4', 'A4', 'A4', 'D5', 'C5', 'A4', 'G4',
        'F4', 'Bb4', 'D5', 'C5', 'A4', 'E4', 'Cs5', 'E4',
        'D5', 'C5', 'A4', 'D5', 'D5', 'Bb4', 'G4', 'Bb4',
        'Bb4', 'Bb4', 'G4', 'G4', 'E4', 'A4', 'Cs5', 'E5',
        'F5', 'E5', 'D5', 'C5', 'A4', 'D5', 'F5', 'R',
        'G5', 'F5', 'D5', 'D5', 'C5', 'E5', 'Cs5', 'E5',
        'D5', 'D5', 'F5', 'A5', 'F5', 'F5', 'E5', 'D5',
        'A4', 'Cs5', 'Bb4', 'A4', 'A4', 'D5', 'F5', 'R',
      ],
      bass: [
        'D3', 'D3', 'A3', 'D3', 'D3', 'D3', 'F3', 'E3',
        'Bb2', 'Bb2', 'F3', 'Bb2', 'A2', 'E3', 'A3', 'E3',
        'D3', 'A3', 'D3', 'D3', 'G3', 'G3', 'D3', 'G3',
        'Eb3', 'Eb3', 'G3', 'Eb3', 'A2', 'E3', 'A3', 'E3',
        'D3', 'A3', 'D3', 'C3', 'Bb2', 'F3', 'Bb2', 'A2',
        'G3', 'D3', 'G3', 'G3', 'C3', 'G3', 'A3', 'A2',
        'D3', 'A3', 'D3', 'F3', 'C3', 'Bb2', 'A2', 'G3',
        'A2', 'A3', 'Bb2', 'A2', 'D3', 'A3', 'D3', 'A2',
      ],
      drum: [
        1, 1, 2, 3, 1, 3, 2, 3, 1, 1, 2, 3, 1, 2, 2, 3,
        1, 1, 2, 3, 1, 1, 2, 3, 1, 3, 2, 1, 1, 2, 2, 2,
        1, 1, 2, 3, 1, 1, 2, 3, 1, 1, 2, 3, 1, 3, 2, 2,
        1, 1, 2, 3, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 3,
      ],
    },

    epilogue: {
      tempo: 96,
      style: 'chronicle',
      lead: [
        // A段：烽烟渐歇（五声音阶 C-D-E-G-A）
        'G4', 'A4', 'C5', 'R',  'A4', 'G4', 'E4', 'R',
        'D4', 'E4', 'G4', 'R',  'E4', 'D4', 'C4', 'R',
        'E4', 'G4', 'A4', 'C5', 'D5', 'C5', 'A4', 'R',
        'G4', 'A4', 'G4', 'E4', 'D4', 'R',  'C4', 'R',
        // B段：青史长流
        'G5', 'E5', 'D5', 'C5', 'D5', 'E5', 'G5', 'R',
        'A5', 'G5', 'E5', 'D5', 'E5', 'R',  'R',  'R',
        'G5', 'E5', 'D5', 'C5', 'A4', 'C5', 'D5', 'R',
        'E5', 'D5', 'C5', 'A4', 'C5', 'R',  'R',  'R',
      ],
      harmony: [
        'E4', 'R',  'G4', 'R',  'E4', 'R',  'C4', 'R',
        'A3', 'R',  'C4', 'R',  'G3', 'R',  'E3', 'R',
        'C4', 'R',  'E4', 'R',  'A3', 'R',  'F3', 'R',
        'E4', 'R',  'C4', 'R',  'B3', 'R',  'G3', 'R',
        'C5', 'R',  'G4', 'R',  'A4', 'R',  'C5', 'R',
        'C5', 'R',  'C5', 'R',  'B4', 'R',  'R',  'R',
        'C5', 'R',  'A4', 'R',  'E4', 'R',  'A4', 'R',
        'G4', 'R',  'E4', 'R',  'E4', 'R',  'R',  'R',
      ],
      bass: [
        'C3', 'R',  'G3', 'R',  'C3', 'R',  'G3', 'R',
        'A2', 'R',  'E3', 'R',  'G3', 'R',  'C3', 'R',
        'F3', 'R',  'C3', 'R',  'D3', 'R',  'A3', 'R',
        'C3', 'R',  'E3', 'R',  'G3', 'R',  'C3', 'R',
        'C3', 'R',  'G3', 'R',  'A3', 'R',  'E3', 'R',
        'F3', 'R',  'C3', 'R',  'E3', 'R',  'B2', 'R',
        'F3', 'R',  'C3', 'R',  'A2', 'R',  'D3', 'R',
        'G3', 'R',  'F3', 'R',  'C3', 'R',  'R',  'R',
      ],
      drum: [
        0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0,
        0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0,
        0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0,
      ],
    },

    chibi: {
      tempo: 136,
      style: 'inferno',
      lead: [
        // A段：赤壁火海（长江惊涛，E小调铜管与急涌弦乐）
        'E4', 'G4', 'B4', 'E5', 'D5', 'B4', 'A4', 'G4',
        'C5', 'B4', 'A4', 'G4', 'A4', 'B4', 'D5', 'R',
        'E5', 'D5', 'C5', 'B4', 'C5', 'A4', 'B4', 'E5',
        'Fs5', 'E5', 'D5', 'C5', 'B4', 'R', 'Eb5', 'B4',
        // B段：烈焰连营（号角高歌，战鼓翻滚）
        'E5', 'R',  'G5', 'Fs5', 'E5', 'D5', 'B4', 'D5',
        'E5', 'Fs5', 'G5', 'A5', 'G5', 'Fs5', 'E5', 'R',
        'A5', 'G5', 'Fs5', 'E5', 'D5', 'E5', 'Fs5', 'G5',
        'Fs5', 'E5', 'D5', 'B4', 'B4', 'Eb5', 'E5', 'R',
      ],
      harmony: [
        'B3', 'E4', 'G4', 'B4', 'G4', 'E4', 'D4', 'E4',
        'E4', 'G4', 'E4', 'C4', 'D4', 'Fs4', 'A4', 'Fs4',
        'G4', 'B4', 'G4', 'E4', 'E4', 'A4', 'G4', 'B4',
        'B4', 'A4', 'Fs4', 'Eb4', 'Fs4', 'Eb4', 'B3', 'Fs4',
        'G4', 'B4', 'B4', 'D5', 'B4', 'G4', 'Fs4', 'G4',
        'G4', 'A4', 'B4', 'C5', 'B4', 'A4', 'G4', 'B4',
        'C5', 'B4', 'A4', 'G4', 'Fs4', 'G4', 'A4', 'B4',
        'A4', 'G4', 'Fs4', 'Eb4', 'Fs4', 'A4', 'G4', 'R',
      ],
      bass: [
        'E3', 'B2', 'E3', 'B2', 'E3', 'B2', 'G3', 'Fs3',
        'C3', 'G3', 'C3', 'G3', 'D3', 'A3', 'D3', 'Fs3',
        'E3', 'B2', 'E3', 'G3', 'A2', 'E3', 'B2', 'E3',
        'B2', 'Fs3', 'B2', 'Fs3', 'B2', 'Eb3', 'Fs3', 'B2',
        'E3', 'B2', 'G3', 'D3', 'E3', 'B2', 'D3', 'G3',
        'C3', 'G3', 'C3', 'E3', 'D3', 'A3', 'E3', 'B2',
        'A2', 'E3', 'A2', 'E3', 'D3', 'A3', 'G3', 'D3',
        'B2', 'Fs3', 'B2', 'Eb3', 'B2', 'Fs3', 'E3', 'B2',
      ],
      drum: [
        1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 2,
        1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 3, 1, 2, 2, 2,
        1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 1, 1, 3, 2, 3,
        1, 3, 2, 3, 1, 3, 2, 3, 1, 2, 1, 2, 1, 2, 1, 3,
      ],
    },

    northExp: {
      tempo: 112,
      style: 'crusade',
      lead: [
        // A段：北伐长征（出师北望，D小调庄严古琴与长弦）
        'D4', 'R',  'F4', 'G4', 'A4', 'R',  'G4', 'F4',
        'F4', 'G4', 'A4', 'C5', 'A4', 'R',  'G4', 'R',
        'D5', 'C5', 'Bb4', 'A4', 'G4', 'F4', 'G4', 'A4',
        'F4', 'E4', 'D4', 'E4', 'A4', 'R',  'R',  'R',
        // B段：祁山烽雪（弦乐昂扬，孤军不屈）
        'A4', 'C5', 'D5', 'F5', 'E5', 'D5', 'C5', 'A4',
        'Bb4', 'A4', 'G4', 'F4', 'G4', 'A4', 'C5', 'R',
        'D5', 'E5', 'F5', 'A5', 'G5', 'F5', 'E5', 'D5',
        'C5', 'Bb4', 'A4', 'G4', 'F4', 'E4', 'D4', 'R',
      ],
      harmony: [
        'A3', 'R',  'D4', 'R',  'F4', 'R',  'D4', 'R',
        'D4', 'R',  'F4', 'R',  'E4', 'R',  'C4', 'R',
        'F4', 'R',  'D4', 'R',  'D4', 'R',  'E4', 'R',
        'D4', 'R',  'A3', 'R',  'Cs4', 'R', 'E4', 'R',
        'F4', 'R',  'A4', 'R',  'G4', 'R',  'E4', 'R',
        'D4', 'R',  'D4', 'R',  'E4', 'R',  'G4', 'R',
        'F4', 'R',  'A4', 'R',  'Bb4', 'R', 'G4', 'R',
        'E4', 'R',  'D4', 'R',  'Cs4', 'R', 'A3', 'R',
      ],
      bass: [
        'D3', 'R',  'A3', 'R',  'D3', 'R',  'A3', 'R',
        'Bb2', 'R', 'F3', 'R',  'C3', 'R',  'G3', 'R',
        'D3', 'R',  'F3', 'R',  'G3', 'R',  'D3', 'R',
        'A2', 'R',  'E3', 'R',  'A2', 'R',  'E3', 'R',
        'D3', 'R',  'A3', 'R',  'C3', 'R',  'G3', 'R',
        'Bb2', 'R', 'F3', 'R',  'C3', 'R',  'G3', 'R',
        'D3', 'R',  'A3', 'R',  'Bb2', 'R', 'G3', 'R',
        'A2', 'R',  'Bb2', 'R', 'A2', 'R',  'D3', 'R',
      ],
      drum: [
        1, 0, 3, 0, 1, 0, 3, 0, 1, 0, 3, 0, 1, 0, 2, 0,
        1, 0, 3, 0, 1, 0, 3, 0, 1, 0, 3, 0, 1, 0, 2, 0,
        1, 0, 3, 0, 1, 0, 3, 0, 1, 0, 3, 0, 1, 0, 2, 0,
        1, 0, 3, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 0, 0,
      ],
    },

    council: {
      tempo: 86,
      style: 'chamber',
      lead: [
        // A段：帐前议事（烛影定计，室内古琴与温润大提琴）
        'E4', 'R',  'A4', 'R',  'G4', 'E4', 'D4', 'R',
        'C4', 'R',  'E4', 'R',  'D4', 'R',  'R',  'R',
        'E4', 'G4', 'A4', 'R',  'B4', 'A4', 'G4', 'R',
        'E4', 'D4', 'C4', 'D4', 'E4', 'R',  'R',  'R',
        // B段：天下棋局（沉吟对策，长弦幽远）
        'A4', 'R',  'C5', 'B4', 'A4', 'G4', 'E4', 'R',
        'F4', 'R',  'A4', 'G4', 'E4', 'R',  'R',  'R',
        'A4', 'G4', 'E4', 'C4', 'D4', 'E4', 'G4', 'R',
        'E4', 'R',  'D4', 'B3', 'A3', 'R',  'R',  'R',
      ],
      harmony: [
        'C4', 'R',  'R',  'R',  'B3', 'R',  'R',  'R',
        'A3', 'R',  'R',  'R',  'B3', 'R',  'R',  'R',
        'C4', 'R',  'R',  'R',  'D4', 'R',  'R',  'R',
        'B3', 'R',  'R',  'R',  'C4', 'R',  'R',  'R',
        'E4', 'R',  'R',  'R',  'E4', 'R',  'R',  'R',
        'C4', 'R',  'R',  'R',  'B3', 'R',  'R',  'R',
        'C4', 'R',  'R',  'R',  'B3', 'R',  'R',  'R',
        'G3', 'R',  'R',  'R',  'E3', 'R',  'R',  'R',
      ],
      bass: [
        'A2', 'R',  'R',  'R',  'E3', 'R',  'R',  'R',
        'F3', 'R',  'R',  'R',  'G3', 'R',  'R',  'R',
        'A2', 'R',  'R',  'R',  'D3', 'R',  'R',  'R',
        'E3', 'R',  'R',  'R',  'A2', 'R',  'R',  'R',
        'A2', 'R',  'R',  'R',  'C3', 'R',  'R',  'R',
        'D3', 'R',  'R',  'R',  'E3', 'R',  'R',  'R',
        'F3', 'R',  'R',  'R',  'C3', 'R',  'R',  'R',
        'E3', 'R',  'R',  'R',  'A2', 'R',  'R',  'R',
      ],
      drum: [
        1, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0,
        0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0,
        1, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0,
        0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },

    weiCourt: {
      tempo: 84,
      style: 'weiCourt',
      lead: [
        // A段：魏廷暗涌（D小调冷峻弦乐与低沉余音）
        'A4', 'R',  'R',  'R',  'F4', 'R',  'E4', 'D4',
        'D4', 'R',  'R',  'R',  'G4', 'R',  'F4', 'R',
        'E4', 'R',  'F4', 'R',  'E4', 'R',  'Cs4', 'R',
        'D4', 'R',  'R',  'R',  'R',  'R',  'R',  'R',
        // B段：司马潜渊（转C小调寒意，归返D小调）
        'G4', 'R',  'R',  'Eb4', 'F4', 'R', 'D4', 'R',
        'Eb4', 'R', 'C4', 'R',  'D4', 'R',  'R',  'R',
        'F4', 'R',  'G4', 'F4', 'E4', 'R',  'R',  'R',
        'F4', 'R',  'E4', 'R',  'D4', 'R',  'R',  'R',
      ],
      harmony: [
        'F3', 'R',  'R',  'R',  'A3', 'R',  'R',  'R',
        'F3', 'R',  'R',  'R',  'Bb3', 'R', 'R',  'R',
        'A3', 'R',  'R',  'R',  'G3', 'R',  'R',  'R',
        'F3', 'R',  'R',  'R',  'A3', 'R',  'R',  'R',
        'Eb4', 'R', 'R',  'R',  'C4', 'R',  'R',  'R',
        'C4', 'R',  'R',  'R',  'B3', 'R',  'R',  'R',
        'D4', 'R',  'R',  'R',  'Cs4', 'R', 'R',  'R',
        'A3', 'R',  'R',  'R',  'F3', 'R',  'R',  'R',
      ],
      bass: [
        'D3', 'R',  'A2', 'D3', 'D3', 'R',  'A2', 'C3',
        'Bb2', 'R', 'F3', 'Bb2', 'G3', 'R', 'D3', 'R',
        'D3', 'R',  'A2', 'D3', 'Cs3', 'R', 'A2', 'E3',
        'D3', 'R',  'A2', 'R',  'D3', 'R',  'R',  'R',
        'C3', 'R',  'G3', 'C3', 'C3', 'R',  'Eb3', 'G3',
        'F3', 'R',  'C3', 'F3', 'G3', 'R',  'B2', 'D3',
        'Bb2', 'R', 'F3', 'Bb2', 'A2', 'R', 'E3', 'Cs3',
        'D3', 'R',  'A2', 'R',  'D3', 'R',  'R',  'R',
      ],
      drum: [
        1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0,
        1, 0, 0, 0, 0, 0, 3, 0, 2, 0, 0, 0, 0, 0, 0, 0,
        1, 0, 0, 0, 0, 0, 3, 0, 2, 0, 0, 0, 1, 0, 0, 0,
        0, 0, 0, 0, 2, 0, 0, 3, 1, 0, 0, 0, 0, 0, 0, 0,
      ],
    },

    wuCourt: {
      tempo: 92,
      style: 'wuCourt',
      lead: [
        // A段：江东丝竹（G宫五声音阶古筝琶音）
        'G4', 'B4', 'D5', 'E5', 'D5', 'B4', 'A4', 'G4',
        'E4', 'G4', 'A4', 'B4', 'A4', 'G4', 'E4', 'R',
        'A4', 'B4', 'D5', 'E5', 'G5', 'E5', 'D5', 'B4',
        'A4', 'G4', 'E4', 'D4', 'E4', 'G4', 'R',  'R',
        // B段：烟水清风·锦囊余韵
        'B4', 'D5', 'E5', 'G5', 'E5', 'D5', 'B4', 'A4',
        'G4', 'A4', 'B4', 'D5', 'B4', 'A4', 'G4', 'R',
        'E5', 'D5', 'B4', 'A4', 'G4', 'A4', 'B4', 'D5',
        'E5', 'D5', 'B4', 'A4', 'G4', 'R',  'R',  'R',
      ],
      harmony: [
        'B3', 'R',  'R',  'R',  'D4', 'R',  'R',  'R',
        'G3', 'R',  'R',  'R',  'B3', 'R',  'R',  'R',
        'E4', 'R',  'R',  'R',  'D4', 'R',  'R',  'R',
        'D4', 'R',  'R',  'R',  'B3', 'R',  'R',  'R',
        'G4', 'R',  'R',  'R',  'E4', 'R',  'R',  'R',
        'E4', 'R',  'R',  'R',  'D4', 'R',  'R',  'R',
        'E4', 'R',  'R',  'R',  'D4', 'R',  'R',  'R',
        'B3', 'R',  'R',  'R',  'G3', 'R',  'R',  'R',
      ],
      bass: [
        'G3', 'R',  'R',  'R',  'D3', 'R',  'R',  'R',
        'E3', 'R',  'R',  'R',  'B2', 'R',  'R',  'R',
        'C3', 'R',  'R',  'R',  'D3', 'R',  'R',  'R',
        'D3', 'R',  'R',  'R',  'G3', 'R',  'R',  'R',
        'E3', 'R',  'R',  'R',  'B2', 'R',  'R',  'R',
        'C3', 'R',  'R',  'R',  'G3', 'R',  'R',  'R',
        'A2', 'R',  'R',  'R',  'D3', 'R',  'R',  'R',
        'D3', 'R',  'R',  'R',  'G3', 'R',  'R',  'R',
      ],
      drum: [
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 0, 2, 0, 0, 0,
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 0, 2, 0, 0, 0,
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 0, 2, 0, 0, 0,
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 0, 0, 3, 0, 0, 0,
      ],
    },
  };

  var BATTLE_TRACKS = {
    battle: true,
    boss: true,
    finalBoss: true,
    chibi: true,
    northExp: true,
  };

  TSG.Audio = {
    ctx: null,
    master: null,
    reverbBus: null,
    noiseBuffer: null,
    muted: false,
    bgmMuted: false,
    bgmVolume: 1.0,
    sfxMuted: false,
    bgmName: null,
    bgmTimer: null,
    tempoScale: 1.0,
    intensity: 0,
    step: 0,
    NOTE: NOTE,
    TRACKS: TRACKS,

    unlock: function () {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          try { this.ctx.resume(); } catch (e) {}
        }
        return true;
      }
      var AC = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return false;
      try {
        this.ctx = new AC();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.setupMaster();
        this.buildNoiseBuffer();
        return true;
      } catch (e) {
        return false;
      }
    },

    setupMaster: function () {
      if (!this.ctx) return;
      this.reverbBus = null;
      try {
        var now = this.ctx.currentTime;
        var gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.92, now);
        if (this.ctx.createBiquadFilter && this.ctx.createDynamicsCompressor) {
          var comp = this.ctx.createDynamicsCompressor();
          comp.threshold.setValueAtTime(-16, now);
          comp.knee.setValueAtTime(14, now);
          comp.ratio.setValueAtTime(6, now);
          var lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(4800, now);
          lp.Q.setValueAtTime(0.7, now);
          gain.connect(comp);
          comp.connect(lp);
          lp.connect(this.ctx.destination);
        } else {
          gain.connect(this.ctx.destination);
        }
        // 音乐厅混响总线：DelayNode(0.17s) -> Lowpass(2200Hz) -> GainNode(0.22) 反馈，湿声(0.24)汇入 master
        if (this.ctx.createDelay && this.ctx.createBiquadFilter && this.ctx.createGain) {
          try {
            var reverbBus = this.ctx.createGain();
            reverbBus.gain.setValueAtTime(1.0, now);
            var delay = this.ctx.createDelay(0.5);
            delay.delayTime.setValueAtTime(0.17, now);
            var rlp = this.ctx.createBiquadFilter();
            rlp.type = 'lowpass';
            rlp.frequency.setValueAtTime(2200, now);
            rlp.Q.setValueAtTime(0.6, now);
            var fb = this.ctx.createGain();
            fb.gain.setValueAtTime(0.22, now);
            var wet = this.ctx.createGain();
            wet.gain.setValueAtTime(0.24, now);

            reverbBus.connect(delay);
            delay.connect(rlp);
            rlp.connect(fb);
            fb.connect(delay);
            rlp.connect(wet);
            wet.connect(gain);

            this.reverbBus = reverbBus;
          } catch (re) {
            this.reverbBus = null;
          }
        }
        this.master = gain;
      } catch (e) {
        this.master = this.ctx.destination;
        this.reverbBus = null;
      }
    },

    _sendReverb: function (node, amount) {
      if (!this.reverbBus || !node || !this.ctx || !this.ctx.createGain) return;
      try {
        var send = this.ctx.createGain();
        send.gain.setValueAtTime(amount == null ? 0.35 : amount, this.ctx.currentTime);
        node.connect(send);
        send.connect(this.reverbBus);
      } catch (e) {}
    },

    dest: function () {
      return this.master || (this.ctx && this.ctx.destination);
    },

    buildNoiseBuffer: function () {
      if (!this.ctx || !this.ctx.createBuffer) return;
      try {
        var len = Math.floor(this.ctx.sampleRate * 0.5);
        var buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        var data = buf.getChannelData(0);
        for (var i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      } catch (e) {}
    },

    toggleMute: function () {
      this.muted = !this.muted;
      if (this.muted) {
        this.stopBGM();
      } else if (!this.bgmMuted && this.bgmVolume > 0 && this.bgmName && TRACKS[this.bgmName]) {
        this._startBGMTimer();
      }
      return this.muted;
    },

    toggleBGM: function () {
      this.bgmMuted = !this.bgmMuted;
      if (this.bgmMuted) {
        this.stopBGM();
      } else {
        if (this.bgmVolume === 0) this.bgmVolume = 1.0;
        if (!this.muted && this.bgmName && TRACKS[this.bgmName]) {
          this._startBGMTimer();
        }
      }
      return this.bgmMuted;
    },

    setBGMVolume: function (vol) {
      var v = Number(vol);
      if (!isFinite(v)) return this.bgmVolume;
      if (v < 0) v = 0;
      if (v > 1) v = 1;
      this.bgmVolume = v;
      if (v === 0) {
        this.bgmMuted = true;
        this.stopBGM();
      } else {
        this.bgmMuted = false;
        if (!this.muted && this.bgmName && TRACKS[this.bgmName] && !this.bgmTimer) {
          this._startBGMTimer();
        }
      }
      return this.bgmVolume;
    },

    getBGMVolume: function () {
      return this.bgmVolume;
    },

    cycleBGMVolume: function () {
      var next;
      if (this.bgmVolume > 0.75) {
        next = 0.5;
      } else if (this.bgmVolume > 0.1) {
        next = 0;
      } else {
        next = 1.0;
      }
      return this.setBGMVolume(next);
    },

    toggleSFX: function () {
      this.sfxMuted = !this.sfxMuted;
      return this.sfxMuted;
    },

    setTempoScale: function (scale) {
      var s = Number(scale);
      if (!isFinite(s)) s = 1.0;
      if (s < 0.8) s = 0.8;
      if (s > 1.4) s = 1.4;
      this.tempoScale = s;
      if (this.bgmTimer && this.bgmName && TRACKS[this.bgmName]) {
        this._startBGMTimer();
      }
      return this.tempoScale;
    },

    setIntensity: function (level) {
      this.intensity = level >= 1 ? 1 : 0;
      return this.intensity;
    },

    getIntensity: function () {
      return this.intensity;
    },

    tone: function (freq, duration, type, gainVal, delay) {
      if (this.muted || !freq) return;
      if (!this.ctx && !this.unlock()) return;
      try {
        var t0 = this.ctx.currentTime + (delay || 0);
        var osc = this.ctx.createOscillator();
        var gain = this.ctx.createGain();
        var vol = gainVal || 0.045;
        osc.type = type || 'square';
        osc.frequency.setValueAtTime(freq, t0);
        // 轻微起音包络，消除爆音，听感更温润饱满
        gain.gain.setValueAtTime(0.0005, t0);
        gain.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.008, duration * 0.2));
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
        osc.connect(gain);
        gain.connect(this.dest());
        osc.start(t0);
        osc.stop(t0 + duration + 0.015);
      } catch (e) {}
    },

    sweepTone: function (fStart, fEnd, duration, type, gainVal, delay) {
      if (this.muted || !fStart || !fEnd) return;
      if (!this.ctx && !this.unlock()) return;
      try {
        var t0 = this.ctx.currentTime + (delay || 0);
        var osc = this.ctx.createOscillator();
        var gain = this.ctx.createGain();
        var vol = gainVal || 0.05;
        osc.type = type || 'sawtooth';
        osc.frequency.setValueAtTime(fStart, t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t0 + duration);
        gain.gain.setValueAtTime(0.0005, t0);
        gain.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.006, duration * 0.15));
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
        osc.connect(gain);
        gain.connect(this.dest());
        osc.start(t0);
        osc.stop(t0 + duration + 0.015);
      } catch (e) {}
    },

    noise: function (duration, gainVal, filterFreq, delay, qVal) {
      if (this.muted) return;
      if (!this.ctx && !this.unlock()) return;
      if (!this.noiseBuffer) this.buildNoiseBuffer();
      if (!this.noiseBuffer || !this.ctx.createBufferSource) return;
      try {
        var t0 = this.ctx.currentTime + (delay || 0);
        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(filterFreq || 1200, t0);
        filter.Q.setValueAtTime(qVal || 0.9, t0);
        var gain = this.ctx.createGain();
        var vol = gainVal || 0.04;
        gain.gain.setValueAtTime(0.0005, t0);
        gain.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.004, duration * 0.15));
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.dest());
        src.start(t0);
        src.stop(t0 + duration + 0.015);
      } catch (e) {}
    },

    noiseSweep: function (fStart, fEnd, duration, gainVal, delay, qVal) {
      if (this.muted) return;
      if (!this.ctx && !this.unlock()) return;
      if (!this.noiseBuffer) this.buildNoiseBuffer();
      if (!this.noiseBuffer || !this.ctx.createBufferSource) return;
      try {
        var t0 = this.ctx.currentTime + (delay || 0);
        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(Math.max(40, fStart || 600), t0);
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd || 1800), t0 + duration);
        filter.Q.setValueAtTime(qVal || 1.1, t0);
        var gain = this.ctx.createGain();
        var vol = gainVal || 0.045;
        gain.gain.setValueAtTime(0.0005, t0);
        gain.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.012, duration * 0.22));
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.dest());
        src.start(t0);
        src.stop(t0 + duration + 0.02);
      } catch (e) {}
    },

    // === 大河剧交响音色引擎 ===
    playStrings: function (freq, dur, vol, delay) {
      if (this.muted || !freq) return;
      if (!this.ctx && !this.unlock()) return;
      try {
        var d = Math.max(0.08, dur || 0.45);
        var t0 = this.ctx.currentTime + (delay || 0);
        var peak = Math.max(0.0008, vol || 0.02);
        var atk = Math.min(0.045, d * 0.35);
        var relStart = t0 + Math.max(atk + 0.01, d * 0.62);

        var oscA = this.ctx.createOscillator();
        var oscB = this.ctx.createOscillator();
        oscA.type = 'sawtooth';
        oscB.type = 'sawtooth';
        oscA.frequency.setValueAtTime(freq, t0);
        oscB.frequency.setValueAtTime(freq, t0);
        if (oscA.detune && oscA.detune.setValueAtTime) oscA.detune.setValueAtTime(4, t0);
        if (oscB.detune && oscB.detune.setValueAtTime) oscB.detune.setValueAtTime(-4, t0);

        var mix = this.ctx.createGain();
        mix.gain.setValueAtTime(0.55, t0);
        oscA.connect(mix);
        oscB.connect(mix);

        var env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0005, t0);
        env.gain.linearRampToValueAtTime(peak, t0 + atk);
        env.gain.linearRampToValueAtTime(peak * 0.88, relStart);
        env.gain.exponentialRampToValueAtTime(0.0008, t0 + d);

        if (this.ctx.createBiquadFilter) {
          var lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(1350, t0);
          lp.Q.setValueAtTime(0.7, t0);
          mix.connect(lp);
          lp.connect(env);
        } else {
          mix.connect(env);
        }

        env.connect(this.dest());
        this._sendReverb(env, 0.55);

        oscA.start(t0);
        oscB.start(t0);
        oscA.stop(t0 + d + 0.02);
        oscB.stop(t0 + d + 0.02);
      } catch (e) {}
    },

    playBrass: function (freq, dur, vol, delay) {
      if (this.muted || !freq) return;
      if (!this.ctx && !this.unlock()) return;
      try {
        var d = Math.max(0.06, dur || 0.28);
        var t0 = this.ctx.currentTime + (delay || 0);
        var peak = Math.max(0.0008, vol || 0.026);
        var atk = Math.min(0.022, d * 0.22);

        var oscSq = this.ctx.createOscillator();
        var oscSaw = this.ctx.createOscillator();
        var gSq = this.ctx.createGain();
        var gSaw = this.ctx.createGain();
        oscSq.type = 'square';
        oscSaw.type = 'sawtooth';
        oscSq.frequency.setValueAtTime(freq, t0);
        oscSaw.frequency.setValueAtTime(freq, t0);
        gSq.gain.setValueAtTime(0.42, t0);
        gSaw.gain.setValueAtTime(0.58, t0);

        var env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0005, t0);
        env.gain.linearRampToValueAtTime(peak, t0 + atk);
        env.gain.linearRampToValueAtTime(peak * 0.82, t0 + Math.max(atk + 0.005, d * 0.72));
        env.gain.exponentialRampToValueAtTime(0.0008, t0 + d);

        oscSq.connect(gSq);
        oscSaw.connect(gSaw);

        if (this.ctx.createBiquadFilter) {
          var lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(1550, t0);
          lp.frequency.linearRampToValueAtTime(2400, t0 + Math.min(0.045, d * 0.3));
          lp.frequency.linearRampToValueAtTime(2000, t0 + d);
          lp.Q.setValueAtTime(0.9, t0);
          gSq.connect(lp);
          gSaw.connect(lp);
          lp.connect(env);
        } else {
          gSq.connect(env);
          gSaw.connect(env);
        }

        // 轻微颤音感（LFO），增强大河剧号角主旋律呼吸感
        var lfo = null;
        try {
          lfo = this.ctx.createOscillator();
          var lfoGain = this.ctx.createGain();
          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(5.2, t0);
          lfoGain.gain.setValueAtTime(0.0001, t0);
          lfoGain.gain.linearRampToValueAtTime(freq * 0.0045, t0 + Math.min(0.06, d * 0.4));
          lfo.connect(lfoGain);
          lfoGain.connect(oscSq.frequency);
          lfoGain.connect(oscSaw.frequency);
          lfo.start(t0);
          lfo.stop(t0 + d + 0.02);
        } catch (le) {
          lfo = null;
        }

        env.connect(this.dest());
        this._sendReverb(env, 0.42);

        oscSq.start(t0);
        oscSaw.start(t0);
        oscSq.stop(t0 + d + 0.02);
        oscSaw.stop(t0 + d + 0.02);
      } catch (e) {}
    },

    playCello: function (freq, dur, vol, delay) {
      if (this.muted || !freq) return;
      if (!this.ctx && !this.unlock()) return;
      try {
        var d = Math.max(0.08, dur || 0.32);
        var t0 = this.ctx.currentTime + (delay || 0);
        var peak = Math.max(0.0008, vol || 0.03);
        var atk = Math.min(0.022, d * 0.25);

        var oscSaw = this.ctx.createOscillator();
        var oscTri = this.ctx.createOscillator();
        var gSaw = this.ctx.createGain();
        var gTri = this.ctx.createGain();
        oscSaw.type = 'sawtooth';
        oscTri.type = 'triangle';
        oscSaw.frequency.setValueAtTime(freq, t0);
        oscTri.frequency.setValueAtTime(freq, t0);
        gSaw.gain.setValueAtTime(0.48, t0);
        gTri.gain.setValueAtTime(0.52, t0);

        var env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0005, t0);
        env.gain.linearRampToValueAtTime(peak, t0 + atk);
        env.gain.linearRampToValueAtTime(peak * 0.85, t0 + Math.max(atk + 0.005, d * 0.68));
        env.gain.exponentialRampToValueAtTime(0.0008, t0 + d);

        oscSaw.connect(gSaw);
        oscTri.connect(gTri);

        if (this.ctx.createBiquadFilter) {
          var lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(560, t0);
          lp.Q.setValueAtTime(0.75, t0);
          gSaw.connect(lp);
          gTri.connect(lp);
          lp.connect(env);
        } else {
          gSaw.connect(env);
          gTri.connect(env);
        }

        env.connect(this.dest());
        this._sendReverb(env, 0.28);

        oscSaw.start(t0);
        oscTri.start(t0);
        oscSaw.stop(t0 + d + 0.02);
        oscTri.stop(t0 + d + 0.02);
      } catch (e) {}
    },

    playTaiko: function (vol, delay) {
      if (this.muted) return;
      if (!this.ctx && !this.unlock()) return;
      try {
        var t0 = this.ctx.currentTime + (delay || 0);
        var peak = Math.max(0.001, vol || 0.05);
        var mix = this.ctx.createGain();
        mix.gain.setValueAtTime(1.0, t0);

        // 深沉太鼓鼓腔下潜（115Hz -> 40Hz 三角波）
        var osc = this.ctx.createOscillator();
        var bodyEnv = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(115, t0);
        osc.frequency.exponentialRampToValueAtTime(40, t0 + 0.24);
        bodyEnv.gain.setValueAtTime(0.0008, t0);
        bodyEnv.gain.linearRampToValueAtTime(peak, t0 + 0.004);
        bodyEnv.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.28);
        osc.connect(bodyEnv);
        bodyEnv.connect(mix);
        osc.start(t0);
        osc.stop(t0 + 0.30);

        // 低通 320Hz 鼓皮轰鸣噪声
        if (!this.noiseBuffer) this.buildNoiseBuffer();
        if (this.noiseBuffer && this.ctx.createBufferSource) {
          var src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          var nEnv = this.ctx.createGain();
          nEnv.gain.setValueAtTime(0.0005, t0);
          nEnv.gain.linearRampToValueAtTime(peak * 0.72, t0 + 0.003);
          nEnv.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.22);
          if (this.ctx.createBiquadFilter) {
            var lp = this.ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(320, t0);
            lp.Q.setValueAtTime(0.85, t0);
            src.connect(lp);
            lp.connect(nEnv);
          } else {
            src.connect(nEnv);
          }
          nEnv.connect(mix);
          src.start(t0);
          src.stop(t0 + 0.24);
        }

        mix.connect(this.dest());
        this._sendReverb(mix, 0.38);
      } catch (e) {}
    },

    playKoto: function (freq, dur, vol, delay) {
      if (this.muted || !freq) return;
      if (!this.ctx && !this.unlock()) return;
      try {
        var d = Math.max(0.12, dur || 0.42);
        var t0 = this.ctx.currentTime + (delay || 0);
        var peak = Math.max(0.0008, vol || 0.032);
        var mix = this.ctx.createGain();
        mix.gain.setValueAtTime(1.0, t0);

        // 基音拨弦（三角波）
        var osc = this.ctx.createOscillator();
        var env = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        env.gain.setValueAtTime(0.0005, t0);
        env.gain.linearRampToValueAtTime(peak, t0 + 0.003);
        env.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
        osc.connect(env);
        env.connect(mix);

        // 清脆八度泛音短衰减
        var harm = this.ctx.createOscillator();
        var hEnv = this.ctx.createGain();
        var hDur = Math.min(0.14, d * 0.4);
        harm.type = 'triangle';
        harm.frequency.setValueAtTime(freq * 2, t0);
        hEnv.gain.setValueAtTime(0.0005, t0);
        hEnv.gain.linearRampToValueAtTime(peak * 0.42, t0 + 0.002);
        hEnv.gain.exponentialRampToValueAtTime(0.0008, t0 + hDur);
        harm.connect(hEnv);
        hEnv.connect(mix);

        if (this.ctx.createBiquadFilter) {
          var lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(3400, t0);
          lp.Q.setValueAtTime(0.8, t0);
          mix.connect(lp);
          lp.connect(this.dest());
          this._sendReverb(lp, 0.45);
        } else {
          mix.connect(this.dest());
          this._sendReverb(mix, 0.45);
        }

        osc.start(t0);
        harm.start(t0);
        osc.stop(t0 + d + 0.02);
        harm.stop(t0 + hDur + 0.02);
      } catch (e) {}
    },

    playSFX: function (name) {
      if (this.muted || this.sfxMuted) return;
      switch (name) {
        case 'step':
          this.noise(0.028, 0.014, 480, 0, 1.2);
          break;
        case 'cursor':
          this.sweepTone(760, 920, 0.038, 'square', 0.028, 0);
          break;
        case 'confirm':
          this.tone(523.25, 0.05, 'square', 0.036, 0);
          this.tone(783.99, 0.09, 'square', 0.04, 0.045);
          this.tone(1046.5, 0.07, 'triangle', 0.03, 0.045);
          break;
        case 'cancel':
          this.sweepTone(420, 210, 0.09, 'square', 0.032, 0);
          break;
        case 'enterTown':
          this.tone(392.0, 0.07, 'triangle', 0.05, 0);
          this.tone(523.25, 0.07, 'triangle', 0.05, 0.06);
          this.tone(659.25, 0.14, 'square', 0.034, 0.12);
          this.tone(783.99, 0.18, 'triangle', 0.04, 0.12);
          break;
        case 'buy':
          this.tone(987.77, 0.05, 'square', 0.038, 0);
          this.tone(1318.51, 0.12, 'square', 0.04, 0.045);
          this.tone(1975.53, 0.1, 'triangle', 0.022, 0.045);
          break;
        case 'forge':
          this.sweepTone(1420, 880, 0.08, 'square', 0.05, 0);
          this.noise(0.11, 0.06, 2600, 0, 1.4);
          this.sweepTone(1520, 940, 0.09, 'square', 0.048, 0.15);
          this.noise(0.12, 0.055, 2900, 0.15, 1.4);
          this.tone(1318.51, 0.28, 'triangle', 0.058, 0.30);
          this.tone(1567.98, 0.24, 'square', 0.024, 0.32);
          break;
        case 'treasure':
          this.tone(523.25, 0.07, 'square', 0.042, 0);
          this.tone(659.25, 0.07, 'square', 0.042, 0.07);
          this.tone(783.99, 0.07, 'square', 0.044, 0.14);
          this.tone(1046.5, 0.28, 'square', 0.05, 0.21);
          this.tone(523.25, 0.28, 'triangle', 0.04, 0.21);
          break;
        case 'achievement':
          this.tone(587.33, 0.08, 'square', 0.045, 0);
          this.tone(783.99, 0.08, 'square', 0.045, 0.08);
          this.tone(987.77, 0.08, 'square', 0.045, 0.16);
          this.tone(1174.66, 0.34, 'triangle', 0.06, 0.24);
          this.tone(1479.98, 0.3, 'square', 0.028, 0.24);
          break;
        case 'bossIntro':
          this.sweepTone(185, 92, 0.26, 'sawtooth', 0.06, 0);
          this.noise(0.32, 0.06, 360, 0.08, 0.8);
          this.sweepTone(155, 78, 0.38, 'sawtooth', 0.065, 0.24);
          this.tone(110, 0.42, 'triangle', 0.06, 0.32);
          break;
        case 'hit':
          this.sweepTone(320, 72, 0.09, 'sawtooth', 0.06, 0);
          this.noise(0.085, 0.055, 820, 0, 0.9);
          this.sweepTone(140, 58, 0.09, 'square', 0.045, 0.025);
          break;
        case 'crit':
          this.sweepTone(560, 95, 0.13, 'sawtooth', 0.072, 0);
          this.noise(0.16, 0.072, 1900, 0.015, 0.8);
          this.sweepTone(980, 620, 0.09, 'square', 0.055, 0.04);
          this.sweepTone(210, 52, 0.2, 'sawtooth', 0.075, 0.07);
          break;
        case 'fire':
          this.noise(0.28, 0.062, 620, 0, 0.7);
          this.sweepTone(180, 520, 0.16, 'sawtooth', 0.042, 0);
          this.sweepTone(520, 140, 0.22, 'sawtooth', 0.04, 0.12);
          this.noise(0.24, 0.05, 1650, 0.12, 0.9);
          break;
        case 'water':
          this.noise(0.32, 0.052, 1500, 0, 1.3);
          this.sweepTone(320, 620, 0.12, 'triangle', 0.05, 0);
          this.sweepTone(620, 290, 0.16, 'triangle', 0.05, 0.1);
          this.noise(0.2, 0.04, 2400, 0.16, 1.4);
          break;
        case 'rock':
          this.noise(0.18, 0.078, 260, 0, 0.6);
          this.sweepTone(135, 48, 0.16, 'sawtooth', 0.065, 0);
          this.noise(0.22, 0.072, 210, 0.12, 0.6);
          this.sweepTone(105, 40, 0.2, 'sawtooth', 0.065, 0.12);
          break;
        case 'mind':
          this.sweepTone(640, 880, 0.09, 'triangle', 0.05, 0);
          this.sweepTone(880, 520, 0.09, 'triangle', 0.05, 0.08);
          this.sweepTone(540, 960, 0.11, 'triangle', 0.05, 0.16);
          this.sweepTone(960, 440, 0.16, 'triangle', 0.048, 0.24);
          break;
        case 'dark':
          this.sweepTone(260, 98, 0.18, 'sawtooth', 0.06, 0);
          this.noise(0.24, 0.055, 340, 0.04, 1.0);
          this.sweepTone(195, 74, 0.28, 'sawtooth', 0.062, 0.14);
          break;
        case 'curse':
          this.sweepTone(311.13, 277.18, 0.14, 'sawtooth', 0.046, 0);
          this.sweepTone(261.63, 233.08, 0.14, 'sawtooth', 0.048, 0.11);
          this.sweepTone(220.00, 155.56, 0.24, 'sawtooth', 0.052, 0.21);
          this.tone(110.00, 0.30, 'triangle', 0.044, 0.15);
          this.noise(0.42, 0.046, 260, 0.02, 0.85);
          this.noise(0.22, 0.032, 165, 0.22, 1.0);
          break;
        case 'purify':
          this.tone(523.25, 0.10, 'triangle', 0.046, 0);
          this.tone(587.33, 0.10, 'triangle', 0.046, 0.05);
          this.tone(659.25, 0.12, 'triangle', 0.048, 0.10);
          this.tone(783.99, 0.14, 'triangle', 0.048, 0.15);
          this.tone(1046.50, 0.25, 'triangle', 0.052, 0.20);
          this.tone(1318.51, 0.18, 'square', 0.016, 0.20);
          this.tone(1567.98, 0.16, 'triangle', 0.022, 0.26);
          break;
        case 'shield':
          this.tone(392.0, 0.12, 'triangle', 0.055, 0);
          this.tone(587.33, 0.15, 'square', 0.032, 0.06);
          this.tone(783.99, 0.24, 'triangle', 0.058, 0.12);
          this.tone(1174.66, 0.2, 'triangle', 0.025, 0.16);
          break;
        case 'flee':
          this.sweepTone(620, 260, 0.16, 'square', 0.034, 0);
          this.noise(0.14, 0.03, 950, 0.04, 1.0);
          break;
        case 'magic':
          this.sweepTone(420, 880, 0.14, 'triangle', 0.055, 0);
          this.tone(659.25, 0.09, 'square', 0.038, 0.06);
          this.tone(1046.5, 0.18, 'triangle', 0.05, 0.12);
          break;
        case 'heal':
          this.tone(392.0, 0.09, 'triangle', 0.058, 0);
          this.tone(523.25, 0.09, 'triangle', 0.058, 0.06);
          this.tone(659.25, 0.11, 'triangle', 0.06, 0.12);
          this.tone(783.99, 0.2, 'triangle', 0.055, 0.18);
          this.tone(1046.5, 0.22, 'square', 0.02, 0.18);
          break;
        case 'levelUp':
          this.tone(523.25, 0.08, 'square', 0.048, 0);
          this.tone(659.25, 0.08, 'square', 0.048, 0.08);
          this.tone(783.99, 0.08, 'square', 0.05, 0.16);
          this.tone(1046.5, 0.3, 'square', 0.054, 0.24);
          this.tone(523.25, 0.3, 'triangle', 0.048, 0.24);
          break;
        case 'recruit':
          this.tone(392.0, 0.08, 'square', 0.046, 0);
          this.tone(493.88, 0.08, 'square', 0.046, 0.08);
          this.tone(587.33, 0.08, 'square', 0.048, 0.16);
          this.tone(783.99, 0.3, 'triangle', 0.06, 0.24);
          this.tone(987.77, 0.28, 'square', 0.024, 0.24);
          break;
        case 'victory':
          this.tone(523.25, 0.1, 'square', 0.048, 0);
          this.tone(523.25, 0.09, 'square', 0.048, 0.11);
          this.tone(659.25, 0.1, 'square', 0.05, 0.21);
          this.tone(783.99, 0.15, 'square', 0.052, 0.33);
          this.tone(1046.5, 0.38, 'square', 0.054, 0.49);
          this.tone(659.25, 0.38, 'triangle', 0.044, 0.49);
          this.tone(392.0, 0.38, 'triangle', 0.04, 0.49);
          break;
        case 'defeat':
          this.sweepTone(330, 293, 0.18, 'sawtooth', 0.045, 0);
          this.sweepTone(262, 233, 0.18, 'sawtooth', 0.045, 0.19);
          this.sweepTone(196, 130, 0.44, 'sawtooth', 0.05, 0.38);
          break;
        case 'chapterStart':
          // 厚重战鼓滚奏（三连递增低频鼓击 + 鼓面噪声）
          this.sweepTone(125, 48, 0.14, 'triangle', 0.062, 0);
          this.noise(0.11, 0.048, 220, 0, 0.8);
          this.sweepTone(135, 50, 0.14, 'triangle', 0.066, 0.10);
          this.noise(0.11, 0.052, 240, 0.10, 0.8);
          this.sweepTone(145, 46, 0.18, 'triangle', 0.072, 0.20);
          this.noise(0.16, 0.058, 200, 0.20, 0.7);
          // 庄严五度/八度铜管方波号角长鸣（D4 -> A4 -> D5/A4/D4/D3 齐鸣，约 0.78s）
          this.tone(293.66, 0.15, 'square', 0.042, 0.20);
          this.tone(146.83, 0.15, 'triangle', 0.048, 0.20);
          this.tone(440.00, 0.14, 'square', 0.046, 0.34);
          this.tone(293.66, 0.14, 'sawtooth', 0.028, 0.34);
          this.tone(587.33, 0.32, 'square', 0.052, 0.46);
          this.tone(440.00, 0.32, 'sawtooth', 0.032, 0.46);
          this.tone(293.66, 0.32, 'square', 0.030, 0.46);
          this.tone(146.83, 0.32, 'triangle', 0.052, 0.46);
          break;
        case 'descend':
          // 幽深石阶下行音阶（G4 -> F4 -> Eb4 -> C4 -> A3 -> E3）
          this.tone(392.00, 0.09, 'triangle', 0.050, 0);
          this.tone(349.23, 0.09, 'triangle', 0.048, 0.08);
          this.tone(311.13, 0.09, 'triangle', 0.046, 0.16);
          this.tone(261.63, 0.10, 'triangle', 0.045, 0.24);
          this.tone(220.00, 0.14, 'triangle', 0.044, 0.32);
          this.tone(164.81, 0.18, 'square', 0.018, 0.38);
          // 低频回响轰鸣与碎石噪声（约 0.58s）
          this.sweepTone(118, 42, 0.46, 'sawtooth', 0.046, 0.12);
          this.noise(0.14, 0.038, 760, 0.04, 1.1);
          this.noise(0.18, 0.042, 420, 0.18, 0.85);
          this.noise(0.26, 0.034, 210, 0.30, 0.7);
          break;
        case 'cutin':
          // 武将切入特写：重击太鼓 + 凛冽刀光破空 + 雄壮五度/八度铜管齐鸣
          this.playTaiko(0.085, 0);
          this.noise(0.14, 0.048, 2200, 0, 1.1);
          this.sweepTone(680, 1360, 0.09, 'sawtooth', 0.022, 0);
          this.playBrass(293.66, 0.42, 0.046, 0.02);
          this.playBrass(440.00, 0.40, 0.042, 0.035);
          this.playBrass(587.33, 0.46, 0.050, 0.055);
          this.playTaiko(0.052, 0.14);
          break;
        case 'shutter':
          // 经典 FC/SFC 遇敌百叶窗切入呼啸扫频
          this.sweepTone(1240, 220, 0.18, 'square', 0.038, 0);
          this.noise(0.28, 0.055, 1600, 0, 0.85);
          this.sweepTone(520, 88, 0.34, 'sawtooth', 0.048, 0.05);
          this.sweepTone(980, 190, 0.14, 'square', 0.030, 0.11);
          this.noise(0.18, 0.045, 780, 0.16, 1.0);
          this.sweepTone(740, 120, 0.16, 'sawtooth', 0.034, 0.22);
          break;
        // === M2: 差异化多层武器/法术/战术音效 ===
        case 'slashBlade':
          // 清脆钢刃金属嗡鸣 + 破风挥斩呼啸
          this.noiseSweep(2800, 620, 0.14, 0.056, 0, 1.5);
          this.sweepTone(1120, 310, 0.09, 'sawtooth', 0.042, 0.005);
          this.tone(1760.0, 0.16, 'triangle', 0.036, 0.025);
          this.tone(2637.02, 0.12, 'square', 0.016, 0.028);
          this.tone(3520.0, 0.08, 'triangle', 0.014, 0.032);
          this.noise(0.055, 0.032, 3400, 0.03, 2.2);
          break;
        case 'thrustSpear':
          // 锐利高速疾刺 + 紧凑穿刺金属断响
          this.noiseSweep(920, 3800, 0.085, 0.052, 0, 2.4);
          this.sweepTone(480, 1680, 0.065, 'sawtooth', 0.040, 0);
          this.sweepTone(1480, 420, 0.055, 'square', 0.038, 0.055);
          this.tone(2217.46, 0.09, 'triangle', 0.034, 0.058);
          this.noise(0.04, 0.048, 2900, 0.055, 1.9);
          break;
        case 'heavySmash':
          // 沉重低频闷击 + 铠甲震颤碎响
          this.playTaiko(0.095, 0);
          this.sweepTone(128, 34, 0.24, 'sawtooth', 0.078, 0);
          this.noise(0.18, 0.082, 240, 0, 0.7);
          this.noise(0.10, 0.058, 1280, 0.025, 1.2);
          this.sweepTone(360, 120, 0.09, 'square', 0.042, 0.03);
          this.noise(0.07, 0.040, 2150, 0.075, 1.8);
          this.noise(0.06, 0.030, 1650, 0.125, 2.0);
          break;
        case 'bowShot':
          // 紧绷弓弦弹鸣 + 箭矢破空尖啸 + 羽箭着靶脆响
          this.sweepTone(260, 96, 0.11, 'triangle', 0.058, 0);
          this.sweepTone(520, 192, 0.075, 'sawtooth', 0.026, 0);
          this.noise(0.045, 0.030, 1400, 0.005, 2.0);
          this.noiseSweep(2400, 1380, 0.15, 0.032, 0.03, 3.6);
          this.sweepTone(1950, 1180, 0.12, 'triangle', 0.018, 0.035);
          this.sweepTone(220, 88, 0.065, 'triangle', 0.052, 0.165);
          this.noise(0.05, 0.046, 2600, 0.165, 1.6);
          break;
        case 'fireCast':
          // 呼啸带通烈焰汹涌 + 噼啪火星爆裂
          this.noiseSweep(360, 1480, 0.22, 0.064, 0, 0.85);
          this.noiseSweep(1260, 520, 0.28, 0.054, 0.14, 0.9);
          this.sweepTone(165, 480, 0.18, 'sawtooth', 0.036, 0);
          this.sweepTone(480, 130, 0.24, 'sawtooth', 0.032, 0.14);
          this.noise(0.028, 0.042, 3400, 0.05, 3.2);
          this.noise(0.022, 0.038, 4100, 0.11, 3.5);
          this.noise(0.026, 0.040, 2900, 0.19, 3.0);
          this.noise(0.022, 0.034, 3750, 0.27, 3.4);
          break;
        case 'waterCast':
          // 扫频滤波奔涌浪涛 + 共振水泽微光
          this.noiseSweep(520, 1920, 0.20, 0.054, 0, 1.3);
          this.noiseSweep(1920, 680, 0.26, 0.048, 0.15, 1.4);
          this.sweepTone(290, 660, 0.13, 'triangle', 0.044, 0.01);
          this.sweepTone(660, 320, 0.17, 'triangle', 0.040, 0.12);
          this.playKoto(1046.50, 0.22, 0.024, 0.08);
          this.playKoto(1318.51, 0.24, 0.022, 0.15);
          this.playKoto(1567.98, 0.26, 0.020, 0.22);
          break;
        case 'rockCast':
          // 轰鸣超低频地裂坠落 + 碎石研磨撞击
          this.playTaiko(0.090, 0);
          this.sweepTone(102, 30, 0.34, 'sawtooth', 0.068, 0);
          this.noiseSweep(460, 160, 0.30, 0.072, 0, 0.7);
          this.noise(0.11, 0.062, 360, 0.09, 1.0);
          this.sweepTone(145, 58, 0.12, 'sawtooth', 0.046, 0.10);
          this.noise(0.09, 0.052, 620, 0.17, 1.2);
          this.noise(0.12, 0.048, 280, 0.24, 0.9);
          this.noise(0.08, 0.036, 780, 0.30, 1.4);
          break;
        case 'armorBreak':
          // 碎裂金属脆断 + 下行紧张钟鸣
          this.noise(0.10, 0.072, 3100, 0, 1.6);
          this.noiseSweep(2400, 480, 0.18, 0.058, 0.01, 1.2);
          this.sweepTone(1320, 340, 0.12, 'square', 0.044, 0);
          this.tone(1975.53, 0.10, 'square', 0.026, 0.015);
          this.noise(0.05, 0.040, 4200, 0.045, 2.8);
          this.tone(659.25, 0.16, 'triangle', 0.042, 0.09);
          this.tone(466.16, 0.18, 'triangle', 0.042, 0.17);
          this.tone(440.00, 0.22, 'sawtooth', 0.026, 0.25);
          this.tone(311.13, 0.30, 'triangle', 0.048, 0.26);
          break;
        case 'guardBlock':
          // 扎实青铜盾锵击 + 沉闷玄铁余振
          this.noise(0.065, 0.058, 2200, 0, 1.8);
          this.sweepTone(620, 290, 0.07, 'square', 0.046, 0);
          this.tone(293.66, 0.22, 'triangle', 0.054, 0.01);
          this.tone(446.00, 0.19, 'triangle', 0.036, 0.01);
          this.tone(688.00, 0.14, 'square', 0.020, 0.012);
          this.noise(0.11, 0.028, 760, 0.02, 2.2);
          break;
        case 'synergyTrigger':
          // 明亮上行五声铜管+古琴合鸣和弦
          this.playKoto(523.25, 0.26, 0.038, 0);
          this.playKoto(587.33, 0.26, 0.038, 0.045);
          this.playKoto(659.25, 0.28, 0.040, 0.09);
          this.playKoto(783.99, 0.30, 0.042, 0.135);
          this.playKoto(880.00, 0.34, 0.044, 0.18);
          this.playKoto(1046.50, 0.44, 0.046, 0.225);
          this.playBrass(261.63, 0.48, 0.036, 0.12);
          this.playBrass(392.00, 0.46, 0.036, 0.15);
          this.playBrass(523.25, 0.48, 0.040, 0.18);
          this.playBrass(659.25, 0.50, 0.042, 0.21);
          this.playStrings(1046.50, 0.52, 0.020, 0.22);
          break;
      }
    },

    _startBGMTimer: function () {
      this.stopBGM();
      if (this.muted || this.bgmMuted || this.bgmVolume <= 0 || !this.bgmName || !TRACKS[this.bgmName]) return;
      var track = TRACKS[this.bgmName];
      var style = track.style || 'heroic';
      var baseStepMs = (60 / track.tempo) * 500;
      var stepMs = Math.round(baseStepMs / (this.tempoScale || 1.0));
      var stepSec = stepMs / 1000;
      var self = this;
      this.bgmTimer = setInterval(function () {
        if (self.muted || self.bgmMuted || self.bgmVolume <= 0 || !self.ctx || self.ctx.state !== 'running') return;
        var bVol = self.bgmVolume;
        var len = track.lead.length;
        var idx = self.step % len;
        var lNote = NOTE[track.lead[idx]] || 0;
        var hNote = (track.harmony && NOTE[track.harmony[idx]]) || 0;
        var bNote = NOTE[track.bass[idx]] || 0;
        var dBeat = track.drum ? track.drum[idx] : 0;

        if (style === 'weiCourt') {
          // 魏廷暗涌：冷峻大提琴固定低音 + 克制长弦铺底 + 稀疏闷响深太鼓（weiCourt）
          if (lNote) {
            self.playStrings(lNote, stepSec * 3.2, 0.019 * bVol);
            if (lNote >= 260) self.playCello(lNote * 0.5, stepSec * 2.8, 0.011 * bVol);
          }
          if (hNote) self.playStrings(hNote, stepSec * 4.8, 0.015 * bVol);
          if (bNote) self.playCello(bNote, stepSec * 2.1, 0.027 * bVol);
          if (dBeat === 1) {
            self.playTaiko(0.028 * bVol);
          } else if (dBeat === 2) {
            self.playTaiko(0.018 * bVol);
          } else if (dBeat === 3) {
            self.noise(0.028, 0.004 * bVol, 720, 0, 1.8);
          }
        } else if (style === 'wuCourt') {
          // 江东丝竹：清雅五声古筝琶音 + 柔美长弦 + 轻盈木鱼/丝竹脉冲（wuCourt）
          if (lNote) self.playKoto(lNote, stepSec * 2.5, 0.030 * bVol);
          if (hNote) self.playStrings(hNote, stepSec * 3.8, 0.014 * bVol);
          if (bNote) self.playCello(bNote, stepSec * 2.4, 0.020 * bVol);
          if (dBeat === 1) {
            self.tone(587.33, 0.032, 'triangle', 0.012 * bVol);
            self.noise(0.016, 0.005 * bVol, 1850, 0, 4.2);
          } else if (dBeat === 2) {
            self.tone(880.00, 0.024, 'triangle', 0.008 * bVol);
            self.noise(0.012, 0.004 * bVol, 2400, 0, 4.6);
          } else if (dBeat === 3) {
            self.noise(0.020, 0.004 * bVol, 3100, 0, 3.0);
          }
        } else if (style === 'chamber') {
          // 室内雅乐：古琴主奏 + 长弦铺底 + 温润大提琴（council）
          if (lNote) self.playKoto(lNote, stepSec * 2.8, 0.033 * bVol);
          if (hNote) self.playStrings(hNote, stepSec * 4.4, 0.017 * bVol);
          if (bNote) self.playCello(bNote, stepSec * 3.4, 0.028 * bVol);
          if (dBeat === 1) {
            self.playTaiko(0.026 * bVol);
          } else if (dBeat === 3) {
            self.noise(0.024, 0.005 * bVol, 1650, 0, 2.5);
          }
        } else if (style === 'crusade') {
          // 北伐长征：庄严古琴 + 昂扬弦乐群 + 沉稳太鼓进行曲（northExp）
          if (lNote) {
            self.playKoto(lNote, stepSec * 2.1, 0.032 * bVol);
            self.playStrings(lNote, stepSec * 2.2, 0.013 * bVol);
          }
          if (hNote) self.playStrings(hNote, stepSec * 3.1, 0.020 * bVol);
          if (bNote) self.playCello(bNote, stepSec * 2.1, 0.030 * bVol);
          if (dBeat === 1) {
            self.playTaiko(0.050 * bVol);
          } else if (dBeat === 2) {
            self.playTaiko(0.032 * bVol);
            self.noise(0.05, 0.012 * bVol, 920, 0, 1.1);
          } else if (dBeat === 3) {
            self.noise(0.028, 0.008 * bVol, 1950, 0, 1.8);
          }
        } else if (style === 'inferno') {
          // 赤壁火海：雄壮铜管号角 + 翻涌急弦 + 滚奏太鼓（chibi）
          if (lNote) {
            self.playBrass(lNote, stepSec * 1.12, 0.028 * bVol);
            self.playStrings(lNote, stepSec * 1.4, 0.013 * bVol);
          }
          if (hNote) self.playStrings(hNote, stepSec * 1.35, 0.020 * bVol);
          if (bNote) self.playCello(bNote, stepSec * 1.15, 0.032 * bVol);
          if (dBeat === 1) {
            self.playTaiko(0.058 * bVol);
          } else if (dBeat === 2) {
            self.playTaiko(0.030 * bVol);
            self.noise(0.06, 0.022 * bVol, 1750, 0, 0.9);
          } else if (dBeat === 3) {
            self.playTaiko(0.024 * bVol);
            self.noise(0.024, 0.008 * bVol, 3800, 0, 1.3);
          }
        } else if (style === 'court' || style === 'chronicle') {
          // 雅乐古琴 + 弦乐铺底 + 大提琴（town / epilogue）
          var isEnd = style === 'chronicle';
          if (lNote) self.playKoto(lNote, stepSec * (isEnd ? 2.5 : 2.2), (isEnd ? 0.032 : 0.034) * bVol);
          if (hNote) self.playStrings(hNote, stepSec * (isEnd ? 3.4 : 3.0), (isEnd ? 0.016 : 0.015) * bVol);
          if (bNote) self.playCello(bNote, stepSec * (isEnd ? 2.6 : 2.2), 0.024 * bVol);
          if (dBeat === 3) {
            self.noise(isEnd ? 0.03 : 0.025, (isEnd ? 0.006 : 0.007) * bVol, isEnd ? 1900 : 2100, 0, isEnd ? 2.4 : 2.2);
          } else if (dBeat === 1) {
            self.playTaiko(0.032 * bVol);
          }
        } else if (style === 'omen') {
          // 阴沉弦乐 + 低音铜管 + 深沉太鼓（dungeon）
          if (lNote) {
            self.playBrass(lNote, stepSec * 1.3, 0.020 * bVol);
            if (lNote >= 180) self.playCello(lNote * 0.5, stepSec * 1.5, 0.012 * bVol);
          }
          if (hNote) self.playStrings(hNote, stepSec * 2.6, 0.017 * bVol);
          if (bNote) self.playCello(bNote, stepSec * 1.75, 0.030 * bVol);
          if (dBeat === 1) {
            self.playTaiko(0.056 * bVol);
          } else if (dBeat === 2) {
            self.playTaiko(0.034 * bVol);
            self.noise(0.07, 0.014 * bVol, 680, 0, 1.0);
          } else if (dBeat === 3) {
            self.noise(0.032, 0.007 * bVol, 1200, 0, 1.6);
          }
        } else if (style === 'assault') {
          // 疾风铜管 + 弦乐 + 急促太鼓军鼓（battle）
          if (lNote) self.playBrass(lNote, stepSec * 0.92, 0.025 * bVol);
          if (hNote) self.playStrings(hNote, stepSec * 1.35, 0.016 * bVol);
          if (bNote) self.playCello(bNote, stepSec * 1.05, 0.028 * bVol);
          if (dBeat === 1) {
            self.playTaiko(0.048 * bVol);
          } else if (dBeat === 2) {
            self.noise(0.06, 0.022 * bVol, 1850, 0, 0.9);
            self.noise(0.03, 0.010 * bVol, 3100, 0, 1.2);
          } else if (dBeat === 3) {
            self.noise(0.024, 0.009 * bVol, 4200, 0, 1.4);
          }
        } else if (style === 'warlord' || style === 'finale') {
          // 史诗霸主/终战：铜管齐鸣 + 辽阔弦乐 + 厚重大提琴 + 雷鸣太鼓（boss / finalBoss）
          var isFinal = style === 'finale';
          if (lNote) {
            self.playBrass(lNote, stepSec * (isFinal ? 1.05 : 0.98), (isFinal ? 0.030 : 0.028) * bVol);
            self.playStrings(lNote, stepSec * (isFinal ? 1.45 : 1.25), (isFinal ? 0.013 : 0.011) * bVol);
          }
          if (hNote) self.playStrings(hNote, stepSec * (isFinal ? 1.7 : 1.5), (isFinal ? 0.019 : 0.018) * bVol);
          if (bNote) self.playCello(bNote, stepSec * (isFinal ? 1.2 : 1.15), (isFinal ? 0.034 : 0.032) * bVol);
          if (dBeat === 1) {
            self.playTaiko((isFinal ? 0.060 : 0.056) * bVol);
          } else if (dBeat === 2) {
            self.playTaiko((isFinal ? 0.028 : 0.026) * bVol);
            self.noise(0.066, (isFinal ? 0.025 : 0.024) * bVol, 1780, 0, 0.85);
          } else if (dBeat === 3) {
            self.noise(0.026, (isFinal ? 0.011 : 0.010) * bVol, isFinal ? 4600 : 4400, 0, 1.3);
          }
        } else {
          // 辽阔大河主题：铜管主旋律 + 弦乐铺底 + 大提琴 + 太鼓（title / world）
          var isTitle = style === 'heroic';
          if (lNote) {
            self.playBrass(lNote, stepSec * (isTitle ? 1.15 : 1.08), (isTitle ? 0.028 : 0.024) * bVol);
            if (isTitle) self.playStrings(lNote, stepSec * 1.45, 0.011 * bVol);
          }
          if (hNote) self.playStrings(hNote, stepSec * (isTitle ? 2.1 : 1.9), (isTitle ? 0.019 : 0.018) * bVol);
          if (bNote) self.playCello(bNote, stepSec * (isTitle ? 1.6 : 1.35), (isTitle ? 0.032 : 0.030) * bVol);
          if (dBeat === 1) {
            self.playTaiko((isTitle ? 0.052 : 0.046) * bVol);
          } else if (dBeat === 2) {
            if (isTitle) self.playTaiko(0.026 * bVol);
            self.noise(0.055, (isTitle ? 0.019 : 0.017) * bVol, 1680, 0, 0.9);
          } else if (dBeat === 3) {
            self.noise(0.024, (isTitle ? 0.008 : 0.007) * bVol, 4400, 0, 1.4);
          }
        }
        // === M1: 战况高潮动态叠加层（不打断/不重置步进位置） ===
        if (self.intensity >= 1 && BATTLE_TRACKS[self.bgmName]) {
          // 强拍额外英勇铜管重音
          if (idx % 4 === 0 || dBeat === 1) {
            var accentNote = lNote || hNote || bNote;
            if (accentNote) {
              var brassFreq = accentNote >= 440 ? accentNote * 0.5 : accentNote;
              self.playBrass(brassFreq, stepSec * 1.15, 0.018 * bVol);
            }
          }
          // 倍速驱动太鼓/军鼓律动（半步切分叠加）
          if (idx % 2 === 0) {
            self.playTaiko(0.028 * bVol, stepSec * 0.5);
          } else {
            self.noise(0.030, 0.015 * bVol, 2150, stepSec * 0.5, 1.0);
            self.noise(0.018, 0.008 * bVol, 4600, stepSec * 0.5, 1.6);
          }
          // 细腻高八度弦乐辉光铺底
          var liftBase = lNote || hNote;
          if (liftBase) {
            var upperFreq = liftBase <= 784 ? liftBase * 2 : liftBase;
            self.playStrings(upperFreq, stepSec * 1.18, 0.0085 * bVol);
          }
        }
        self.step++;
      }, stepMs);
    },

    playBGM: function (name) {
      if (!BATTLE_TRACKS[name]) {
        this.intensity = 0;
      }
      if (this.bgmName === name && this.bgmTimer) return;
      this.stopBGM();
      this.bgmName = name;
      this.tempoScale = 1.0;
      this.step = 0;
      if (this.muted || this.bgmMuted || this.bgmVolume <= 0 || !TRACKS[name]) return;
      this._startBGMTimer();
    },

    stopBGM: function () {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    },
  };
})();
