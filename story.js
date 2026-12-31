// Office Ka Pahela Din (Indian IT Company) — Cartoon Kahani story.js
(() => {
  const spread = (A) => (A.tall ? 175 : 275);
  const topY = (A) => (A.tall ? -470 : -325);
  const botY = (A) => (A.tall ? 310 : 295);
  const bubY = (A) => (A.tall ? -360 : -270);

  // Full-screen flash (camera flash / horror alert)
  function screenFlash(A, col, a) {
    if (a <= 0.01) return;
    A.S(() => {
      A.c.globalAlpha = a;
      A.c.fillStyle = col;
      A.c.fillRect(-1600, -1600, 3200, 3200);
    });
  }

  // Cartoon heart for HR onboarding scene
  function heartIcon(A, x, y, s = 1, col = '#ff4f80') {
    A.S(() => {
      A.c.translate(x, y);
      A.c.scale(s, s);
      A.P(
        [0, 26],
        [-34, 4, -36, -18],
        [-22, -34, 0, -14],
        [22, -34, 36, -18],
        [34, 4, 0, 26]
      );
      A.fill(col);
      A.ink(5);
    });
  }

  // Custom Prop: Disastrous Day-1 ID Card
  function idCard(A, o = {}) {
    A.S(() => {
      A.c.translate(o.x || 0, o.y || 0);
      A.c.rotate(o.rot || 0);
      const s = o.s || 1;
      A.c.scale(s, s);
      // Lanyard strap
      A.P([-28, -210], [-8, -142]); A.ink(10, '#ff4f6b');
      A.P([28, -210], [8, -142]); A.ink(10, '#ff4f6b');
      A.box(-20, -152, 40, 24, '#8b93b8', 5, 5);
      // Card body
      A.box(-110, -134, 220, 286, '#fff8f0', 18, 9);
      A.box(-102, -126, 204, 52, '#3f5bd6', 12, 0);
      A.word('IT PARK ID', 0, -92, { size: 25, color: '#ffe14d', o: 5, italic: false });
      // Photo frame
      A.box(-70, -60, 140, 128, '#cfe8ff', 10, 6);
      // Mini blinking goofy face
      A.E(0, 12, 44, 46); A.fill('#f0b88a'); A.ink(6);
      // Hair tuft
      A.P([-36, -18], [-22, -48, 4, -34], [24, -46, 36, -18]); A.fill('#2a1a1a'); A.ink(5);
      // One half-closed eye, one weird blink
      A.P([-24, 6], [-12, 16, -2, 6]); A.ink(6);
      A.E(15, 6, 10, 12); A.fill('#fff'); A.ink(4);
      A.E(18, 8, 5, 6); A.fill('#1c1140');
      // Open crooked mouth
      A.E(2, 34, 15, 11); A.fill('#8a1836'); A.ink(5);
      // Name + Wanted stamp
      A.word('RAJU', 0, 104, { size: 30, color: '#1c1140', o: 0, italic: false });
      A.word('FRESHER', 0, 134, { size: 20, color: '#6b648a', o: 0, italic: false });
      // Red crooked stamp
      A.S(() => {
        A.c.translate(10, 64);
        A.c.rotate(-0.22);
        A.box(-86, -22, 172, 44, 'rgba(255,60,70,0.12)', 6, 0);
        A.R(-86, -22, 172, 44, 6); A.ink(6, '#e22a3f');
        A.word('NO RETAKE', 0, 9, { size: 24, color: '#e22a3f', o: 0, italic: false });
      });
    });
  }

  // Custom Prop: Spacecraft Coffee Machine
  function coffeeMachine(A, t, brewing = false) {
    A.S(() => {
      const vib = brewing ? A.sin(t * 60) * 4 : 0;
      A.c.translate(vib, 0);
      A.box(-56, -238, 112, 238, '#3a3560', 14, 8);
      A.box(-46, -224, 92, 92, '#231d33', 8, 5);
      // Glowing buttons matrix (3x4)
      const cols = ['#ff4f6b', '#4fe07c', '#ffd34d', '#58c7ff'];
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 4; k++) {
          const idx = r * 4 + k;
          const on = A.sin(t * 5 + idx * 1.4) > 0.2;
          A.E(-30 + k * 20, -206 + r * 26, 7);
          A.fill(on ? cols[(idx + (brewing ? 2 : 0)) % 4] : '#4a436e');
          A.ink(3);
        }
      }
      // Dispenser recess
      A.box(-38, -118, 76, 86, '#1c1530', 8, 5);
      A.box(-14, -118, 28, 18, '#8b93b8', 3, 4);
      if (brewing) {
        // Pouring dark liquid + crazy steam
        A.box(-6, -100, 12, 52, '#2b1810', 2, 0);
        for (let i = 0; i < 4; i++) {
          const u = ((t * 1.8 + i / 4) % 1);
          A.E(-24 + i * 16 + A.sin(u * 10 + i) * 14, -248 - u * 110, 14 + u * 22);
          A.fill(`rgba(255,255,255,${(1 - u) * 0.65})`);
        }
      }
      A.prop('cup', { x: 0, y: -38, s: 0.72, color: '#ffffff' });
      A.box(-56, -24, 112, 24, '#5e568c', 6, 7);
    });
  }

  // Custom Prop: Exact-Time Wall Clock
  function wallClock(A, hr, mn, label, ringCol = '#ff5a5f', s = 1.05) {
    A.S(() => {
      A.c.scale(s, s);
      A.vol(() => A.E(0, 0, 58), '#fff6e2', [-42, -42, 42, 42], { d: 8 });
      A.E(0, 0, 58); A.ink(11, ringCol);
      A.E(0, 0, 64); A.ink(5);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * A.PI * 2;
        A.P([A.sin(a) * 43, -A.cos(a) * 43], [A.sin(a) * 50, -A.cos(a) * 50]);
        A.ink(i % 3 === 0 ? 5 : 3, '#3a2430');
      }
      const ha = ((hr % 12) + mn / 60) / 12 * A.PI * 2;
      const ma = (mn / 60) * A.PI * 2;
      A.P([0, 0], [A.sin(ha) * 28, -A.cos(ha) * 28]); A.ink(8, '#1c1140');
      A.P([0, 0], [A.sin(ma) * 42, -A.cos(ma) * 42]); A.ink(6, '#ff5a5f');
      A.E(0, 0, 6); A.fill('#ff5a5f');
      if (label) A.word(label, 0, 92, { size: 28, color: ringCol, o: 6, italic: false });
    });
  }

  return {
    cast: {
      Raju: {
        skin: '#f0b88a',
        hair: '#2a1a1a',
        style: 'tuft',
        top: '#4e8df5',
        tie: '#ff4f6b',
        pants: '#272b58',
        shoes: '#3a2430',
        wear: 'suit',
        size: 1.0,
        seed: 1,
      },
      Priya: {
        skin: '#ffd0a6',
        hair: '#3a1f2b',
        style: 'long',
        top: '#e85d99',
        trim: '#ffd34d',
        pants: '#fff6e2',
        shoes: '#c9713d',
        wear: 'kameez',
        scarf: '#ffd34d',
        lash: 1,
        bangles: 1,
        size: 1.02,
        seed: 2,
      },
      Vikram: {
        skin: '#e8ac7c',
        hair: '#2b1a2e',
        style: 'tuft',
        top: '#43386b',
        pants: '#252642',
        shoes: '#303452',
        wear: 'hoodie',
        glasses: '#1c1140',
        beard: '#2b1a2e',
        size: 1.05,
        seed: 5,
      },
      SharmaJi: {
        skin: '#e8ac7c',
        hair: '#d5d2e6',
        style: 'grey',
        top: '#38467a',
        tie: '#ffd34d',
        pants: '#272b58',
        shoes: '#3a2430',
        wear: 'suit',
        glasses: '#2b2140',
        beard: '#8e88a6',
        size: 1.1,
        seed: 3,
      },
      Guard: {
        skin: '#dc9c6c',
        hair: '#2a1a1a',
        style: 'cap',
        top: '#356c9c',
        pants: '#2b3857',
        shoes: '#2b2140',
        wear: 'shirt',
        beard: '#2a1a1a',
        size: 1.08,
        seed: 8,
      },
    },

    scenes: [
      // SCENE 0: Grand Entry & ID Card Flash
      {
        place: 'office',
        dur: 6.5,
        cam: (t, p, A) => ({
          x: 0,
          y: -250,
          z: 1 + 0.04 * A.ease(p),
          shake: t >= 4.2 && t < 4.55 ? 16 : 0,
        }),
        sfx: [
          [0.15, 'whoosh'],
          [0.4, 'pop'],
          [4.2, 'hit', 1.2],
          [4.35, 'sting'],
          [5.0, 'boing'],
        ],
        draw: (t, p, A) => {
          const sp = spread(A);
          const sc = A.tall ? 0.85 : 0.94;
          const rx = A.lerp(-sp * 1.15, -sp * 0.86, A.ease(A.seg(t, 0, 1.8)));
          const rPose = t < 1.8 ? 'walk' : t < 4.2 ? 'hips' : t < 4.8 ? 'panic' : 'think';
          const rMood = t < 3.4 ? 'happy' : t < 4.2 ? 'smug' : 'shock';
          const gPose = t < 3.4 ? 'stand' : t < 4.5 ? 'point' : 'cross';
          const gMood = t < 3.4 ? 'normal' : t < 4.8 ? 'smug' : 'sleepy';
          A.char('Raju', { x: rx, y: 0, s: sc, pose: rPose, mood: rMood, sweat: t > 4.6 ? 1 : 0 });
          A.char('Guard', { x: sp * 0.86, y: 0, s: sc, flip: 1, pose: gPose, mood: gMood });
          if (t > 1.8 && t < 3.4) A.fx.glint(rx + 60, -390, A.seg(t, 1.9, 3.0));
          if (t > 4.2 && t < 4.9) A.fx.burst(rx + 20, -290, A.seg(t, 4.2, 4.85), 0.7);
        },
        over: (t, p, A) => {
          const sp = spread(A);
          if (t < 1.8) {
            A.word('DAY 1 IN IT!', 0, topY(A), {
              size: 86,
              color: '#ffe14d',
              s: A.back(A.clamp(t * 4)),
            });
          } else if (t < 3.4) {
            A.say('Aaj apun\ncorporate star!', -sp * 0.45, bubY(A), {
              size: 40,
              to: [-sp * 0.86, -135],
            });
          } else if (t < 4.7) {
            A.say('Photo lo!', sp * 0.48, bubY(A), {
              size: 44,
              to: [sp * 0.86, -135],
              color: '#ffe14d',
            });
          } else {
            A.say('Blink ho gaya\nsir!', -sp * 0.45, bubY(A), {
              size: 40,
              to: [-sp * 0.86, -135],
              color: '#ffd6e2',
            });
          }
          if (t >= 4.2 && t < 4.6) screenFlash(A, '#ffffff', 1 - A.seg(t, 4.2, 4.6));
        },
      },

      // SCENE 1: ID Card Disaster Reveal
      {
        place: 'void',
        cut: 'flash',
        dur: 6.0,
        bg: () => ({ colors: ['#ff5a5f', '#7a3dff'] }),
        cam: (t, p, A) => ({
          x: 0,
          y: -250,
          z: 1 + 0.05 * A.ease(p),
          shake: t < 0.35 ? 14 : 0,
        }),
        sfx: [
          [0.05, 'slam'],
          [0.4, 'sting'],
          [2.0, 'boing'],
          [3.8, 'skid'],
          [4.8, 'laugh'],
        ],
        draw: (t, p, A) => {
          const rx = A.tall ? -185 : -295;
          const cx = A.tall ? 165 : 220;
          const rPose = t < 1.9 ? 'think' : t < 3.9 ? 'panic' : 'cross';
          const rMood = t < 1.9 ? 'shock' : t < 3.9 ? 'scared' : 'sad';
          A.char('Raju', {
            x: rx,
            y: 0,
            s: A.tall ? 0.82 : 0.96,
            pose: rPose,
            mood: rMood,
            sweat: t > 1.8 ? 1 : 0,
          });
          idCard(A, {
            x: cx,
            y: -235,
            s: A.tall ? 1.0 : 1.32,
            rot: 0.06 + A.sin(t * 2.5) * 0.04,
          });
          if (t < 0.8) A.fx.speed('#ffe14d', 0.45 * (1 - t / 0.8));
        },
        over: (t, p, A) => {
          const rx = A.tall ? -185 : -295;
          if (t < 1.9) {
            A.word('NEXT 3 SAAL...', 0, topY(A), {
              size: 74,
              color: '#ffe14d',
              s: A.back(A.clamp(t * 4)),
            });
          } else if (t < 3.9) {
            A.say('Sir, ek aur\ntake le lo!', rx + 50, bubY(A), {
              size: 40,
              to: [rx, -135],
            });
          } else {
            A.word('POLICY: NO RETAKE!', 0, botY(A), {
              size: 62,
              color: '#ffdf2e',
              s: A.back(A.clamp((t - 3.9) * 5)),
            });
          }
        },
      },

      // SCENE 2: HR Onboarding — "We Are Family"
      {
        place: 'office',
        dur: 9.0,
        bg: (t) => ({ night: t >= 5.0 && t < 7.8 ? 0.42 : 0 }),
        cam: (t, p, A) => ({
          x: 0,
          y: -250,
          z: 1 + 0.04 * A.ease(p),
          shake: t >= 5.0 && t < 5.35 ? 18 : 0,
        }),
        sfx: [
          [0.2, 'ding'],
          [1.5, 'pop'],
          [3.0, 'pop'],
          [5.0, 'slam', 1.2],
          [5.1, 'sting'],
          [6.4, 'heart'],
          [7.4, 'boing'],
        ],
        draw: (t, p, A) => {
          const sp = spread(A);
          const sc = A.tall ? 0.85 : 0.94;
          const pPose = t < 2.8 ? 'cheer' : t < 5.0 ? 'hold' : 'point';
          const pMood = t < 5.0 ? 'happy' : 'smug';
          const rPose = t < 2.8 ? 'cheer' : t < 5.0 ? 'reach' : t < 7.2 ? 'panic' : 'think';
          const rMood = t < 5.0 ? 'happy' : t < 7.2 ? 'shock' : 'scared';
          if (t < 5.0) {
            for (let i = 0; i < 4; i++) {
              const u = (t * 0.7 + i * 0.25) % 1;
              heartIcon(A, -sp * 0.8 + (i % 2 ? -95 : 95), -240 - u * 210, 0.55 + u * 0.25);
            }
          } else if (t < 5.9) {
            A.fx.speed('#ff4f6b', 0.42);
          }
          A.char('Priya', {
            x: -sp * 0.9,
            y: 0,
            s: sc,
            pose: pPose,
            mood: pMood,
            item: t >= 2.8 && t < 5.0 ? 'laptop' : null,
            itemAt: { s: 0.72 },
          });
          A.char('Raju', {
            x: sp * 0.9,
            y: 0,
            s: sc,
            flip: 1,
            pose: rPose,
            mood: rMood,
            sweat: t >= 5.0 ? 1 : 0,
          });
        },
        over: (t, p, A) => {
          const sp = spread(A);
          if (t < 1.5) {
            A.word('HR ONBOARDING', 0, topY(A), { size: 70, color: '#ff8fb0' });
          } else if (t < 3.6) {
            A.say('Hum sab ek\nFAMILY hain!', -sp * 0.45, bubY(A), {
              size: 42,
              to: [-sp * 0.9, -135],
              color: '#fff6f9',
            });
          } else if (t < 5.0) {
            A.say('Work-life balance\ntop priority!', -sp * 0.45, bubY(A), {
              size: 38,
              to: [-sp * 0.9, -135],
            });
          } else {
            A.say("Bas Saturday ko\n'family release'!", -sp * 0.4, bubY(A), {
              size: 40,
              to: [-sp * 0.9, -135],
              color: '#ffd6e2',
            });
          }
          if (t >= 5.9) {
            A.word('T&C APPLY!', 0, botY(A), {
              size: 72,
              color: '#ff5a5f',
              s: A.back(A.clamp((t - 5.9) * 5)),
            });
          }
          if (t >= 5.0 && t < 5.3) screenFlash(A, '#ff3355', 0.45 * (1 - A.seg(t, 5.0, 5.3)));
        },
      },

      // SCENE 3: IT Setup Ka Chakravyuh
      {
        place: 'office',
        dur: 9.0,
        cam: (t, p, A) => ({
          x: 0,
          y: -250,
          z: 1 + 0.04 * A.ease(p),
          shake: t < 0.3 ? 10 : 0,
        }),
        sfx: [
          [0.15, 'hit'],
          [0.4, 'sting'],
          [2.5, 'tick'],
          [4.7, 'boing'],
          [5.2, 'zip'],
          [6.9, 'slide'],
          [8.0, 'phew'],
        ],
        draw: (t, p, A) => {
          const sp = spread(A);
          const sc = A.tall ? 0.85 : 0.94;
          const rPose = t < 2.4 ? 'point' : t < 4.6 ? 'think' : t < 6.8 ? 'panic' : 'think';
          const rMood = t < 2.4 ? 'shock' : t < 4.6 ? 'normal' : 'dizzy';
          const vPose = t < 2.4 ? 'stand' : t < 4.6 ? 'point' : t < 6.8 ? 'cross' : 'hold';
          const vMood = t < 6.8 ? 'sleepy' : 'smug';
          A.char('Raju', {
            x: -sp * 0.9,
            y: 0,
            s: sc,
            pose: rPose,
            mood: rMood,
            sweat: t < 6.8 ? 1 : 0,
          });
          A.char('Vikram', {
            x: sp * 0.9,
            y: 0,
            s: sc,
            flip: 1,
            pose: vPose,
            mood: vMood,
            item: 'cup',
            itemAt: { color: '#ffdf2e', s: 0.78 },
          });
          if (t >= 4.6) A.fx.stars(-sp * 0.9, -430 * sc, t, 82);
        },
        over: (t, p, A) => {
          const sp = spread(A);
          if (t < 2.4) {
            A.say('Wi-Fi aur email\nkab chalu hoga?', -sp * 0.42, bubY(A), {
              size: 40,
              to: [-sp * 0.9, -135],
            });
            A.word('BITLOCKER ERROR!', 0, botY(A), { size: 58, color: '#ff5a5f' });
          } else if (t < 4.6) {
            A.say('Wi-Fi ke liye\nticket daalo.', sp * 0.42, bubY(A), {
              size: 40,
              to: [sp * 0.9, -135],
              color: '#e8e4ff',
            });
          } else if (t < 6.8) {
            A.say('Ticket ke liye\nWi-Fi chahiye!', sp * 0.42, bubY(A), {
              size: 40,
              to: [sp * 0.9, -135],
              color: '#ffe14d',
            });
          } else {
            A.say('L2 manager Goa\nchhutti pe hain.', sp * 0.42, bubY(A), {
              size: 40,
              to: [sp * 0.9, -135],
              color: '#ffd6e2',
            });
            A.word('INFINITE LOOP!', 0, botY(A), {
              size: 66,
              color: '#ffe14d',
              s: A.back(A.clamp((t - 6.8) * 5)),
            });
          }
        },
      },

      // SCENE 4: Coffee Machine & Corporate Jargon
      {
        place: 'office',
        dur: 8.5,
        cam: (t, p, A) => ({
          x: 0,
          y: -250,
          z: 1 + 0.04 * A.ease(p),
          shake: t >= 5.7 && t < 6.7 ? 12 : 0,
        }),
        sfx: [
          [0.2, 'pop'],
          [2.5, 'ding'],
          [4.2, 'tick'],
          [5.7, 'riser'],
          [6.6, 'crunch'],
          [6.9, 'slam'],
          [7.4, 'boing'],
        ],
        draw: (t, p, A) => {
          const sp = spread(A);
          const sc = A.tall ? 0.82 : 0.92;
          coffeeMachine(A, t, t >= 5.7 && t < 6.8);
          const rPose = t < 2.5 ? 'reach' : t < 5.7 ? 'think' : 'panic';
          const rMood = t < 2.5 ? 'happy' : t < 5.7 ? 'dizzy' : 'rage';
          const sPose = t < 2.5 ? 'hips' : t < 5.7 ? 'point' : 'cross';
          const sMood = t < 2.5 ? 'smug' : t < 5.7 ? 'happy' : 'smug';
          A.char('Raju', {
            x: -sp * 1.02,
            y: 0,
            s: sc,
            pose: rPose,
            mood: rMood,
            item: t >= 6.8 ? 'cup' : null,
            itemAt: { color: '#2b2440', s: 0.78 },
          });
          A.char('SharmaJi', {
            x: sp * 1.02,
            y: 0,
            s: sc,
            flip: 1,
            pose: sPose,
            mood: sMood,
          });
          if (t >= 6.6 && t < 7.3) A.fx.burst(0, -140, A.seg(t, 6.6, 7.25), 0.75, ['#fff', '#9a6b4c', '#2b1810']);
        },
        over: (t, p, A) => {
          const sp = spread(A);
          if (t < 2.5) {
            A.say('Adrak chai ka\nbutton kaunsa?', -sp * 0.45, bubY(A), {
              size: 40,
              to: [-sp * 1.02, -135],
            });
          } else if (t < 5.7) {
            A.say("Let's circle back\npost synergy!", sp * 0.42, bubY(A), {
              size: 40,
              to: [sp * 1.02, -135],
              color: '#fff3c4',
            });
            A.word('(MUJHE BHI NAHI PATA)', 0, botY(A), {
              size: 50,
              color: '#ffe14d',
              s: A.back(A.clamp((t - 2.7) * 5)),
            });
          } else if (t >= 6.8) {
            A.say('Ye coffee hai ya\nENGINE OIL?!', -sp * 0.42, bubY(A), {
              size: 40,
              to: [-sp * 1.02, -135],
              color: '#ffd6e2',
            });
          }
        },
      },

      // SCENE 5: The 5:58 PM Teams Trap
      {
        place: 'office',
        dur: 8.0,
        bg: (t) => ({ night: t >= 2.8 ? 0.52 : 0 }),
        cam: (t, p, A) => ({
          x: 0,
          y: -250,
          z: 1 + 0.04 * A.ease(p),
          shake: t >= 2.8 && t < 3.2 ? 15 : 0,
        }),
        sfx: [
          [0.2, 'tick'],
          [0.7, 'tick'],
          [1.2, 'tick'],
          [2.8, 'ding', 1.3],
          [2.9, 'heart'],
          [3.2, 'riser'],
          [5.0, 'slam'],
          [5.6, 'sting'],
        ],
        draw: (t, p, A) => {
          const sp = spread(A);
          const sc = A.tall ? 0.85 : 0.94;
          A.S(() => {
            A.c.translate(0, -180);
            wallClock(A, 5, 58, '5:58 PM', t >= 2.8 ? '#ff4f6b' : '#4fe07c', 0.9);
          });
          const rx =
            t < 2.8
              ? A.lerp(-sp * 1.02, -sp * 0.82, A.ease(A.seg(t, 0, 2.7)))
              : -sp * 0.86;
          const rPose = t < 2.8 ? 'sneak' : t < 5.0 ? 'panic' : 'stand';
          const rMood = t < 2.8 ? 'happy' : t < 5.0 ? 'shock' : 'scared';
          A.char('Raju', {
            x: rx,
            y: 0,
            s: sc,
            pose: rPose,
            mood: rMood,
            item: 'bag',
            itemAt: { color: '#ff8a3d', s: 0.78 },
            sweat: t >= 2.8 ? 1 : 0,
          });
          if (t >= 3.0) {
            const sx = A.lerp(sp * 1.25, sp * 0.86, A.out(A.seg(t, 3.0, 3.6)));
            A.char('SharmaJi', {
              x: sx,
              y: 0,
              s: sc,
              flip: 1,
              pose: t < 5.0 ? 'point' : 'hips',
              mood: t < 5.0 ? 'smug' : 'happy',
              item: 'phone',
              itemAt: { color: '#ff4f6b', s: 0.72 },
            });
          }
          if (t >= 2.8 && t < 3.4) A.fx.speed('#ff4f6b', 0.35);
        },
        over: (t, p, A) => {
          const sp = spread(A);
          if (t < 2.7) {
            A.word('5:58 PM: ESCAPE!', 0, topY(A), { size: 70, color: '#4fe07c' });
          } else if (t < 4.9) {
            A.word('SHARMA JI IS TYPING...', 0, topY(A), {
              size: 56,
              color: '#ff5a5f',
              s: 1 + 0.04 * A.sin(t * 16),
            });
          } else {
            A.say('Hi Raju,\ngot 2 mins?', sp * 0.45, bubY(A), {
              size: 42,
              to: [sp * 0.86, -135],
              color: '#ffe14d',
            });
            A.word('DANGER AHEAD!', 0, botY(A), {
              size: 66,
              color: '#ff4f6b',
              s: A.back(A.clamp((t - 5.2) * 5)),
            });
          }
          if (t >= 2.8 && t < 3.1) screenFlash(A, '#ff2a4d', 0.4 * (1 - A.seg(t, 2.8, 3.1)));
        },
      },

      // SCENE 6: 9:47 PM Zombie Smash-Cut
      {
        place: 'office',
        cut: 'flash',
        dur: 8.0,
        bg: () => ({ night: 0.78 }),
        cam: (t, p, A) => ({
          x: 0,
          y: -250,
          z: 1 + 0.05 * A.ease(p),
          shake: t < 0.3 ? 14 : 0,
        }),
        sfx: [
          [0.05, 'slam', 1.2],
          [0.4, 'phew'],
          [2.0, 'pop'],
          [2.5, 'ding'],
          [5.1, 'laugh'],
          [6.2, 'sting'],
          [6.9, 'boing'],
        ],
        draw: (t, p, A) => {
          const sp = spread(A);
          const sc = A.tall ? 0.85 : 0.94;
          A.S(() => {
            A.c.translate(0, -180);
            wallClock(A, 9, 47, '9:47 PM', '#ff5a5f', 0.92);
          });
          // Empty late-night coffee cups at Raju's feet
          A.prop('cup', { x: -sp * 0.28, y: 12, s: 0.62, color: '#fff' });
          A.prop('cup', { x: -sp * 0.08, y: 16, s: 0.56, color: '#ffe14d' });
          const rPose = t < 2.4 ? 'stand' : t < 5.0 ? 'cross' : 'cheer';
          const rMood = t < 5.0 ? 'dizzy' : 'sleepy';
          const pPose = t < 2.4 ? 'cheer' : t < 5.0 ? 'hold' : 'cheer';
          A.char('Raju', {
            x: -sp * 0.88,
            y: 0,
            s: sc,
            pose: rPose,
            mood: rMood,
            sweat: t < 5.0 ? 1 : 0,
          });
          const py = t < 1.2 ? A.lerp(180, 0, A.out(A.seg(t, 0.3, 1.2))) : 0;
          A.char('Priya', {
            x: sp * 0.88,
            y: py,
            s: sc,
            flip: 1,
            pose: pPose,
            mood: 'happy',
            item: 'crown',
            itemAt: { s: 0.72 },
          });
          if (t < 5.0) A.fx.stars(-sp * 0.88, -430 * sc, t, 82);
        },
        over: (t, p, A) => {
          const sp = spread(A);
          if (t < 2.3) {
            A.word('9:47 PM', 0, topY(A), {
              size: 86,
              color: '#ff5a5f',
              s: A.back(A.clamp(t * 4)),
            });
          } else if (t < 5.0) {
            A.say('Happy Day 1!\nKaisa laga culture?', sp * 0.42, bubY(A), {
              size: 40,
              to: [sp * 0.88, -135],
              color: '#fff6f9',
            });
          } else {
            A.say('Bilkul... family...\njaisa hai...', -sp * 0.4, bubY(A), {
              size: 40,
              to: [-sp * 0.88, -135],
              color: '#d8ffd9',
            });
          }
          if (t >= 5.6) {
            A.word("DAY 2: 'ANONYMOUS' SURVEY", 0, botY(A), {
              size: 52,
              color: '#ffe14d',
              s: A.back(A.clamp((t - 5.6) * 5)),
            });
          }
        },
      },
    ],
  };
})();