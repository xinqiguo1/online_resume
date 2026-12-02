(() => {
  const width = 360;
  const height = 226;
  const ink = '#38201a';
  const dark = '#221813';
  const far = '#745344';
  const red = '#8e3828';
  const gold = '#bd8546';
  const paper = '#f6db9e';
  const felt = '#74684e';
  const white = '#fff0c8';

  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (a, b, t) => a + (b - a) * t;

  function sample(keys, time) {
    let index = 1;
    while (index < keys.length - 1 && keys[index][0] < time) index += 1;
    const [start, from] = keys[index - 1];
    const [end, to] = keys[index];
    const t = clamp((time - start) / (end - start));
    return from.map((value, i) => mix(value, to[i], t));
  }

  function path(ctx, points, color, weight = 0, closed = false) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    if (closed) ctx.closePath();
    if (weight) {
      ctx.lineWidth = weight;
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  function oval(ctx, x, y, rx, ry, color, border = '', weight = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }

  function words(ctx, text, x, y, size, color = ink, font = '"Kaiti SC", "Songti SC", serif') {
    ctx.font = `700 ${size}px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function stamp(ctx, text, x, y, size = 16) {
    const w = text.length * size * (/[a-z0-9]/i.test(text) ? .64 : .95) + 17;
    path(ctx, [[x-w/2,y-12],[x+w/2,y-12],[x+w/2-1,y+12],[x-w/2+1,y+12]], red, 0, true);
    words(ctx, text, x, y+1, size, white);
  }

  function ground(ctx) {
    path(ctx, [[16,192],[344,192]], '#71473255', 1.3);
  }

  function ball(ctx, x, y, size = 4.4, color = white) {
    oval(ctx, x, y, size, size, color, ink, .85);
    if (size > 3) oval(ctx, x-1.1, y-1.2, .85, .85, '#fff3cfbb');
  }

  function spark(ctx, x, y) {
    path(ctx, [[x+5,y-8],[x+8,y-14]], red, 1.6);
    path(ctx, [[x+10,y-4],[x+16,y-6]], red, 1.5);
    path(ctx, [[x+11,y+2],[x+17,y+4]], red, 1.35);
  }

  function racket(ctx, hand, center, kind) {
    const angle = Math.atan2(center[1] - hand[1], center[0] - hand[0]);
    path(ctx, [hand, center], dark, kind === 'tennis' ? 3.6 : 3);
    ctx.save();
    ctx.translate(...center);
    ctx.rotate(angle);
    if (kind === 'tennis') {
      oval(ctx, 0, 0, 13, 9, '#ecd19f', dark, 2.7);
      ctx.beginPath();
      ctx.ellipse(0, 0, 11.8, 7.9, 0, 0, Math.PI * 2);
      ctx.clip();
      for (const step of [-7, -3.5, 0, 3.5, 7]) {
        path(ctx, [[step,-9],[step,9]], '#74513f99', .65);
        path(ctx, [[-13,step],[13,step]], '#74513f99', .65);
      }
    } else {
      oval(ctx, 0, 0, 10, 8.5, red, dark, 1.8);
      path(ctx, [[-3,-5],[4,-6]], '#d18157', 1.1);
    }
    ctx.restore();
  }

  // Hip, neck and head, then each shoulder/elbow/hand, the racket head and both knees/feet.
  function figurine(ctx, pose, { tool, look = 1, cap = false, lapel = false } = {}) {
    const [hip, neck, head, shoulder, elbow, hand, tip, otherShoulder, otherElbow,
      otherHand, backKnee, backFoot, frontKnee, frontFoot] =
      Array.from({ length: 14 }, (_, i) => pose.slice(i * 2, i * 2 + 2));
    const behind = tip[0] < hip[0] - 9 && tool;

    oval(ctx, hip[0]+4, 192, 37, 3, '#52332621');
    path(ctx, [hip, backKnee, backFoot], far, 5.4);
    path(ctx, [[backFoot[0]-3,backFoot[1]+1],[backFoot[0]+9,backFoot[1]+1]], far, 4.6);
    path(ctx, [otherShoulder, otherElbow, otherHand], far, 4.9);
    oval(ctx, ...otherHand, 3, 3, far);
    if (behind) racket(ctx, hand, tip, tool);

    path(ctx, [hip, frontKnee, frontFoot], ink, 6.2);
    path(ctx, [[frontFoot[0]-3,frontFoot[1]+1],[frontFoot[0]+9,frontFoot[1]+1]], ink, 5.2);
    const [left, right] = shoulder[0] < otherShoulder[0]
      ? [shoulder, otherShoulder] : [otherShoulder, shoulder];
    path(ctx, [[hip[0]-5,hip[1]+3],[left[0]-3,left[1]+1],[neck[0]-5,neck[1]-2],
      [neck[0]+5,neck[1]-2],[right[0]+3,right[1]+1],[hip[0]+7,hip[1]+4]], ink, 0, true);
    path(ctx, [[neck[0]-1,neck[1]+4],[hip[0]+2,hip[1]-5]], '#8a4d345c', 1.1);
    if (lapel) path(ctx, [[neck[0]+2,neck[1]+6],[neck[0]+8,neck[1]+12],[hip[0]+6,hip[1]-2]], gold, 1.05);

    path(ctx, [neck, [head[0], head[1]+8]], ink, 4.4);
    oval(ctx, ...head, 10.5, 12.2, ink);
    path(ctx, [[head[0]+look*8,head[1]-1],[head[0]+look*13,head[1]+3],
      [head[0]+look*8,head[1]+6]], ink, 0, true);
    oval(ctx, head[0]+look*5.7, head[1]-2.2, 1.2, 1.15, paper);
    if (cap) {
      path(ctx, [[head[0]-9,head[1]-7],[head[0]-4,head[1]-13],[head[0]+7,head[1]-12],
        [head[0]+11,head[1]-5]], dark, 0, true);
      path(ctx, [[head[0]-7*look,head[1]-6],[head[0]+17*look,head[1]-5]], dark, 2.3);
    }

    if (tool && !behind) racket(ctx, hand, tip, tool);
    path(ctx, [shoulder, elbow, hand], ink, 5.8);
    oval(ctx, ...hand, 3.5, 3.5, ink);
    oval(ctx, ...elbow, 1.15, 1.15, gold);
    oval(ctx, ...frontKnee, 1.1, 1.1, gold);
  }

  function tennisCourt(ctx) {
    path(ctx, [[19,177],[305,177],[343,191],[46,191]], '#9a603721', 0, true);
    path(ctx, [[19,177],[305,177],[343,191],[46,191],[19,177]], '#9b673e98', 1);
    path(ctx, [[113,177],[133,191]], '#9b673e98', 1);
    path(ctx, [[270,177],[292,191]], '#9b673e98', 1);
    path(ctx, [[136,184],[280,184]], '#9b673e98', .8);
    const net = [[206,127],[222,136],[222,189],[206,181]];
    path(ctx, net, '#58372429', 0, true);
    for (let row = 1; row < 6; row += 1) {
      path(ctx, [[206,127+row*9],[222,136+row*9]], '#52382b7a', .75);
    }
    path(ctx, [[213,131],[213,184]], '#52382b9a', .8);
    path(ctx, [[206,181],[206,127],[222,136],[222,189]], ink, 2.5);
    oval(ctx, 207, 126, 2.25, 2.25, gold);
    oval(ctx, 222, 135, 2.25, 2.25, gold);
  }

  const tennisReady = [87,137, 88,102, 91,87, 87,106, 105,119, 118,114, 139,110,
    95,104, 113,107, 128,111, 63,161, 56,190, 108,164, 122,190];
  const tennisTurn = [81,140, 79,105, 88,90, 68,107, 56,118, 45,125, 29,132,
    87,107, 105,116, 121,111, 60,162, 53,190, 105,165, 124,190];
  const tennisLow = [87,140, 88,105, 95,90, 77,109, 70,126, 73,140, 54,149,
    96,106, 110,114, 123,107, 65,165, 56,190, 108,161, 125,190];
  const tennisContact = [101,133, 101,100, 109,84, 103,104, 121,119, 139,122, 162,114,
    95,105, 84,114, 70,108, 80,163, 62,190, 118,159, 131,190];
  const tennisFinish = [104,129, 106,92, 112,76, 110,98, 119,75, 94,75, 78,58,
    99,100, 89,112, 77,105, 82,160, 65,188, 120,157, 132,190];
  const tennisLook = [88,137, 85,102, 77,84, 91,106, 100,124, 106,143, 122,159,
    79,106, 67,114, 53,105, 66,163, 55,190, 106,163, 122,190];

  const tennisStroke = [[0,tennisReady],[.61,tennisTurn],[.94,tennisLow],[1.14,tennisContact],
    [1.45,tennisFinish],[1.88,tennisFinish],[2.18,tennisReady]];
  const tennisFlight = [[0,[337,87]],[.42,[249,98]],[.71,[203,118]],[.88,[184,175]],
    [1.14,[162,114]],[1.46,[229,87]],[1.65,[277,113]],[1.9,[316,176]],[2.17,[355,132]]];

  function tennis(ctx, time) {
    ground(ctx);
    tennisCourt(ctx);
    const play = time < 4.36;
    const beat = time % 2.18;
    const pose = play ? sample(tennisStroke, beat) : sample([[4.36,tennisReady],[4.98,tennisLook],
      [6.67,tennisLook],[7.2,tennisReady]], time);
    figurine(ctx, pose, { tool: 'tennis', cap: true, look: time >= 4.8 && time <= 6.9 ? -1 : 1 });
    if (play && beat > .06 && beat < 2.14) ball(ctx, ...sample(tennisFlight, beat), 4.3, '#d3a744');
    if (play && Math.abs(beat - 1.15) < .095) spark(ctx, 162, 111);
    if (!play) {
      ctx.save();
      ctx.globalAlpha *= clamp((time-4.76)/.22) * clamp((7.15-time)/.25);
      stamp(ctx, '< 3.0', 57, 43, 18);
      ctx.restore();
    }
  }

  function tableTennisSet(ctx) {
    const surface = [[171,142],[318,142],[339,162],[146,162]];
    path(ctx, [[161,169],[155,191],[167,191],[174,169]], ink, 0, true);
    path(ctx, [[313,169],[320,191],[331,191],[324,169]], ink, 0, true);
    path(ctx, [[146,162],[339,162],[337,170],[147,170]], ink, 0, true);
    path(ctx, surface, '#846e54', 0, true);
    path(ctx, [...surface,surface[0]], dark, 1.4);
    path(ctx, [[154,157],[332,157]], paper, .8);
    path(ctx, [[166,148],[324,148]], '#efcf9180', .75);
    path(ctx, [[234,142],[244,160]], '#d1b17b', .8);
    path(ctx, [[234,124],[244,138],[244,160],[234,142]], '#513a3054', 0, true);
    for (let row = 0; row < 4; row += 1) {
      path(ctx, [[234,125+row*5],[244,138+row*6]], '#d3ac7b', .75);
    }
    path(ctx, [[234,142],[234,123],[244,137],[244,160]], dark, 2.1);
  }

  const ttReady = [93,143, 100,108, 104,93, 96,112, 102,128, 127,121, 141,113,
    108,113, 122,126, 134,123, 74,163, 67,190, 120,165, 135,190];
  const backhandLoad = [92,145, 99,110, 106,94, 95,115, 116,130, 105,126, 115,117,
    105,113, 121,121, 135,125, 75,166, 65,190, 116,165, 131,190];
  const backhandHit = [97,139, 104,107, 110,91, 100,110, 116,121, 137,118, 153,107,
    110,111, 126,121, 136,117, 77,164, 65,190, 120,162, 133,190];
  const backhandFinish = [98,137, 106,105, 111,88, 101,109, 119,115, 142,100, 159,89,
    112,109, 125,121, 139,121, 80,162, 65,190, 122,161, 134,190];
  const forehandLoad = [81,145, 82,112, 94,97, 67,116, 57,135, 49,141, 35,144,
    96,114, 109,122, 126,119, 60,165, 55,190, 114,163, 129,190];
  const forehandSwing = [106,138, 107,103, 119,88, 105,108, 124,119, 143,112, 159,101,
    105,108, 91,119, 81,112, 89,161, 63,188, 124,159, 138,190];
  const forehandFinish = [112,132, 111,96, 120,79, 116,100, 129,82, 107,78, 91,69,
    106,101, 92,110, 82,103, 90,157, 69,187, 127,158, 140,190];
  const forehandLook = [96,143, 93,107, 82,95, 99,111, 109,132, 105,149, 116,160,
    89,112, 73,126, 71,141, 75,164, 65,190, 116,165, 130,190];
  const backhand = [[0,ttReady],[.41,backhandLoad],[.72,backhandLoad],[.96,backhandHit],
    [1.22,backhandFinish],[1.6,backhandFinish],[1.98,ttReady]];
  const forehand = [[3.96,ttReady],[4.63,forehandLoad],[5.15,forehandLoad],[5.54,forehandSwing],
    [5.83,forehandFinish],[6.31,forehandLook],[6.85,forehandLook],[7.2,ttReady]];
  const ttFlight = [[0,[328,94]],[.52,[256,103]],[.79,[194,144]],[.96,[153,107]],
    [1.24,[246,93]],[1.57,[307,143]],[1.98,[352,111]]];
  const ttMiss = [[4,[329,100]],[4.57,[254,102]],[4.68,[230,112]],[4.81,[214,141]],[5.14,[153,103]],
    [5.55,[76,148]],[5.92,[32,187]],[6.14,[24,175]],[6.5,[17,187]]];

  function pingpong(ctx, time) {
    ground(ctx);
    tableTennisSet(ctx);
    const back = time < 3.96;
    const beat = time % 1.98;
    figurine(ctx, back ? sample(backhand, beat) : sample(forehand, time),
      { tool: 'pingpong', look: time >= 6.1 ? -1 : 1 });
    if (back && beat > .04 && beat < 1.96) ball(ctx, ...sample(ttFlight, beat), 3.8);
    if (!back && time < 6.95) ball(ctx, ...sample(ttMiss, time), 3.8);
    if (back && Math.abs(beat-.97) < .085) spark(ctx, 153, 103);
    const copy = window.islandI18n?.t.stage.pingpong;
    const label = back ? copy?.backhand ?? '反手' : copy?.forehand ?? '正手';
    stamp(ctx, label, 286, 60, 18);
  }

  // The perspective transform changes the spacing only. The nine files and ten ranks stay discrete.
  function boardPoint(file, rank) {
    const depth = rank / 9;
    return [mix(167,128,depth) + mix(153,207,depth) * file/8, mix(47,177,depth)];
  }

  function xiangqiBoard(ctx) {
    const corners = [boardPoint(0,0),boardPoint(8,0),boardPoint(8,9),boardPoint(0,9)];
    path(ctx, [[144,179],[142,191],[153,191],[158,179]], ink, 0, true);
    path(ctx, [[309,179],[315,191],[327,191],[321,179]], ink, 0, true);
    path(ctx, [[123,175],[341,175],[339,183],[124,183]], ink, 0, true);
    path(ctx, [[164,42],[325,42],[341,177],[123,177]], '#c7894a', 0, true);
    path(ctx, corners, '#edca89', 0, true);
    for (let rank = 0; rank < 10; rank += 1) {
      path(ctx, [boardPoint(0,rank),boardPoint(8,rank)], '#66432d', .9);
    }
    for (let file = 0; file < 9; file += 1) {
      if (file === 0 || file === 8) path(ctx, [boardPoint(file,0),boardPoint(file,9)], ink, 1.05);
      else {
        path(ctx, [boardPoint(file,0),boardPoint(file,4)], '#66432d', .9);
        path(ctx, [boardPoint(file,5),boardPoint(file,9)], '#66432d', .9);
      }
    }
    for (const rank of [0,7]) {
      path(ctx, [boardPoint(3,rank),boardPoint(5,rank+2)], '#71462d', .95);
      path(ctx, [boardPoint(5,rank),boardPoint(3,rank+2)], '#71462d', .95);
    }
    words(ctx, '楚河', ...boardPoint(1.75,4.54), 11, '#70482c');
    words(ctx, '漢界', ...boardPoint(6.2,4.54), 11, '#70482c');
  }

  function piece(ctx, name, x, y, color) {
    oval(ctx, x, y+1.3, 8.8, 5.8, '#4f2c2355');
    oval(ctx, x, y, 8.4, 5.65, '#fbdfa0', color, .95);
    words(ctx, name, x, y+.4, 9, color);
  }

  const chessPieces = [['車',0,0,ink], ['將',4,0,ink], ['馬',7,0,ink], ['士',3,1,ink],
    ['砲',1,2,ink], ['卒',4,3,ink], ['卒',8,3,ink], ['兵',4,6,red], ['兵',0,6,red],
    ['炮',7,7,red], ['俥',0,8,red], ['仕',3,9,red], ['帥',4,9,red], ['相',6,9,red]];
  const chessReady = [69,144, 75,106, 81,91, 75,110, 88,127, 100,135, 0,0,
    67,111, 62,125, 68,136, 58,165, 52,190, 83,167, 98,190];
  const chessPick = [75,144, 93,114, 102,98, 95,115, 111,140, 151,175, 0,0,
    82,117, 78,135, 86,145, 61,166, 52,190, 91,165, 103,190];
  const chessLand = [78,143, 103,108, 114,93, 104,111, 130,129, 181,147, 0,0,
    93,111, 99,132, 97,146, 65,166, 52,190, 98,164, 106,190];
  const chessWatch = [66,145, 66,109, 78,95, 70,111, 87,122, 78,102, 0,0,
    62,111, 55,133, 66,142, 55,165, 51,190, 82,168, 94,190];

  function chess(ctx, time) {
    ground(ctx);
    xiangqiBoard(ctx);
    for (const [name, file, rank, color] of chessPieces) {
      piece(ctx, name, ...boardPoint(file,rank), color);
    }
    const start = boardPoint(1,9);
    const end = boardPoint(2,7);
    const move = clamp((time-1.18)/.84);
    const horseX = mix(start[0],end[0],move);
    const horseY = mix(start[1],end[1],move) - Math.sin(Math.PI*move)*15;
    piece(ctx, '馬', horseX, horseY, red);

    const pose = sample([[0,chessReady],[1.18,chessPick],[2.02,chessLand],[2.6,chessReady],
      [4.8,chessWatch],[6.7,chessWatch],[7.2,chessReady]], time);
    if (time >= 1.18 && time <= 2.02) {
      pose[10] = horseX;
      pose[11] = horseY-5;
    }
    figurine(ctx, pose, { lapel: true });
    if (time > 2.28) {
      ctx.save();
      ctx.globalAlpha *= clamp((time-2.28)/.28);
      stamp(ctx, '业 6-1', 75, 49);
      ctx.restore();
    }
    if (time > 4.42) {
      ctx.save();
      ctx.globalAlpha *= clamp((time-4.42)/.58);
      const x=321, y=29, angle=(time-4.42)*6.8;
      oval(ctx, x, y, 11, 11, '#ecd09a', ink, 1.2);
      path(ctx, [[x,y-7],[x,y],[x+Math.sin(angle)*8,y-Math.cos(angle)*8]], ink, 1.15);
      path(ctx, [[325,44],[314,66],[295,45],[325,44],[306,57],[314,66]], '#75534188', 1);
      path(ctx, [[306,45],[309,50],[319,54],[321,45]], '#75534188', .75);
      ctx.restore();
    }
  }

  function snookerTable(ctx) {
    const corner = [[106,135],[322,135],[344,158],[88,158]];
    path(ctx, [[103,165],[99,190],[112,190],[118,165]], ink, 0, true);
    path(ctx, [[315,166],[320,190],[332,190],[328,166]], ink, 0, true);
    path(ctx, [[88,157],[344,157],[341,168],[90,168]], ink, 0, true);
    path(ctx, corner, felt, 0, true);
    path(ctx, [...corner,corner[0]], dark, 4.4);
    path(ctx, [[98,154],[333,154]], '#987e5b', 1.2);
    for (const [x,y] of [[108,137],[212,136],[321,137],[91,156],[217,157],[342,156]]) {
      oval(ctx, x, y, 4.3, 3.2, dark);
    }
  }

  const cueReady = [58,139, 97,107, 110,106, 83,111, 58,103, 57,127, 0,0,
    96,112, 111,125, 132,134, 45,161, 36,190, 74,163, 88,190];
  const cueStand = [71,137, 80,98, 84,82, 81,105, 97,121, 102,113, 0,0,
    73,106, 63,121, 66,134, 59,163, 53,190, 90,161, 105,190];

  function snooker(ctx, time) {
    ground(ctx);
    snookerTable(ctx);
    const pool = time > 4.72;
    if (pool) {
      ball(ctx, 155, 146, 4.2);
      for (let row = 0; row < 5; row += 1) {
        for (let column = 0; column <= row; column += 1) {
          const eight = row === 2 && column === 1;
          const x = 258 + row*9, y = 146 + (column-row/2)*5;
          ball(ctx, x, y, 3.15, eight ? ink : (column+row)%2 ? red : '#c19046');
          if (eight) words(ctx, '8', x, y, 5, white, 'serif');
        }
      }
      path(ctx, [[250,146],[300,132],[300,160],[250,146]], '#dcaf6b', 1.3);
      path(ctx, [[103,113],[110,64]], '#ab713a', 2.6);
      path(ctx, [[103,113],[96,182]], ink, 3.1);
      figurine(ctx, cueStand, { lapel: true });
      return;
    }
    const pose = cueReady.slice();
    const stroke = sample([[0,[0]],[.39,[-7]],[.7,[1]],[.93,[-7]],[1.21,[6]],[1.54,[8]],[4.7,[5]]], time)[0];
    pose[10] += stroke;
    path(ctx, [[24+stroke,124],[153+stroke,137]], dark, 3.2);
    path(ctx, [[65+stroke,128],[153+stroke,137]], '#bc884d', 1.8);
    figurine(ctx, pose, { lapel: true });
    path(ctx, [[130,138],[136,134],[141,138]], ink, 2.2);
    ball(ctx, ...sample([[0,[164,137]],[1.24,[164,137]],[1.91,[234,141]],[3.6,[241,150]]],time), 4.35);
    ball(ctx, ...sample([[0,[243,141]],[1.91,[243,141]],[2.55,[316,137]],[3.5,[287,150]]],time), 4.3, red);
    for (const [x,y] of [[193,151],[208,151],[222,152]]) ball(ctx, x,y,3.5,red);
    if (time > 2.48 && time < 2.67) spark(ctx, 313, 131);
  }

  const acts = { tennis: [tennis,5.75], chess: [chess,6], snooker: [snooker,5.8], pingpong: [pingpong,6.47] };
  const duration = 7.2;

  window.createIslandStagePuppets = function createIslandStagePuppets(reducedMotion) {
    let current = null;
    let frame = 0;
    let playing = false;

    function show(exhibit, play = true) {
      cancelAnimationFrame(frame);
      current = exhibit;
      playing = Boolean(exhibit) && play;
      if (!current) return;

      const canvas = exhibit.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      const [draw, still] = acts[exhibit.dataset.puppet];
      const start = performance.now();
      ctx.setTransform(canvas.width/width, 0, 0, canvas.height/height, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      function render(now) {
        const elapsed = Math.max(0, now - start) / 1000;
        const time = reducedMotion.matches ? still : elapsed % duration;
        ctx.clearRect(0, 0, width, height);
        ctx.globalAlpha = reducedMotion.matches ? 1 : clamp((duration-time)/.3) *
          (elapsed < duration ? 1 : clamp(time/.16));
        draw(ctx, time);
        if (playing && !reducedMotion.matches) frame = requestAnimationFrame(render);
      }
      render(start);
    }

    reducedMotion.addEventListener('change', () => show(current, playing));
    window.islandI18n?.onChange(() => {
      if (reducedMotion.matches && current?.dataset.puppet === 'pingpong') show(current, playing);
    });
    return { show };
  };
})();
