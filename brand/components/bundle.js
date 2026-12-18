/* @ds-bundle: {"format":4,"namespace":"Fluid","components":[{"name":"Logo"},{"name":"CellField"}]} */
// Fluid's logo and cell field, drawn from the logo's cells in currentColor. Reads window.React.
(function () {
  var h = window.React.createElement;

  var CW = 6;
  var CH = 10.5;
  var DX = CW * 0.5;
  var DY = CH * 0.32;
  var DROP = 0.32;
  var STEPS = [0, 0.3, 0.52, 0.76, 1];
  var INK = { '1': 0.3, '2': 0.52, '3': 0.76, '#': 1 };
  var GRADIENT = ['112233', '122333', '22333#', '2333##'];
  var WORD = [
    '███████ ██      ██    ██ ██ ██████ ',
    '██      ██      ██    ██ ██ ██   ██',
    '█████   ██      ██    ██ ██ ██   ██',
    '██      ██      ██    ██ ██ ██   ██',
    '██      ███████  ██████  ██ ██████ '
  ];
  var MARK_W = 6 * CW;
  var MARK_H = 4 * CH;
  var WORD_W = 35 * CW;
  var WORD_H = 5 * CH;
  var GAP = 3 * CW;

  function runs(map, ox, oy, ink, o) {
    var out = [];
    map.forEach(function (row, y) {
      var cs = Array.from(row);
      var x = 0;
      while (x < cs.length) {
        var v = ink(cs[x]);
        if (v === null) { x++; continue; }
        var start = x;
        while (x < cs.length && ink(cs[x]) === v) x++;
        out.push({ x: ox + start * CW, y: oy + y * CH, w: (x - start) * CW, h: CH, o: v * o });
      }
    });
    return out;
  }
  function markInk(c) { return INK[c] === undefined ? null : INK[c]; }
  function solid(c) { return c === ' ' || c === '.' ? null : 1; }

  function markCells(ox, oy, drop) {
    var shade = drop
      ? [
          { x: ox + MARK_W, y: oy + DY, w: DX, h: MARK_H, o: DROP },
          { x: ox + DX, y: oy + MARK_H, w: MARK_W - DX, h: DY, o: DROP }
        ]
      : [];
    return shade.concat(runs(GRADIENT, ox, oy, markInk, 1));
  }
  function wordCells(ox, oy) {
    return runs(WORD, ox + DX, oy + DY, solid, DROP).concat(runs(WORD, ox, oy, solid, 1));
  }
  function scaled(cells, k, dx, dy) {
    return cells.map(function (c) { return { x: c.x * k + dx, y: c.y * k + dy, w: c.w * k, h: c.h * k, o: c.o }; });
  }

  function drawing(kind) {
    if (kind === 'mark') return { w: MARK_W + DX, h: MARK_H + DY, cells: markCells(0, 0, true), unit: MARK_H };
    if (kind === 'flat') return { w: MARK_W, h: MARK_H, cells: markCells(0, 0, false), unit: MARK_H };
    if (kind === 'word') return { w: WORD_W + DX, h: WORD_H + DY, cells: wordCells(0, 0), unit: WORD_H };
    if (kind === 'stacked') {
      var mx = (WORD_W - 2 * MARK_W) / 2;
      var wy = 2 * MARK_H + 2 * CH;
      return { w: WORD_W + DX, h: wy + WORD_H + DY, cells: scaled(markCells(0, 0, true), 2, mx, 0).concat(wordCells(0, wy)), unit: WORD_H };
    }
    var wx = MARK_W + GAP;
    return { w: wx + WORD_W + DX, h: WORD_H + DY, cells: markCells(0, (WORD_H - MARK_H) / 2, true).concat(wordCells(wx, 0)), unit: WORD_H };
  }

  function draw(d, height, props, label) {
    return h(
      'svg',
      {
        className: props.className,
        viewBox: '0 0 ' + d.w + ' ' + d.h,
        width: Math.round(((height * d.w) / d.h) * 100) / 100,
        height: Math.round(height * 100) / 100,
        fill: 'currentColor',
        shapeRendering: 'crispEdges',
        role: label ? 'img' : undefined,
        'aria-label': label || undefined,
        'aria-hidden': label ? undefined : 'true',
        style: Object.assign({ display: 'block', flex: 'none', color: props.color }, props.style)
      },
      d.cells.map(function (c, i) {
        return h('rect', { key: i, x: c.x, y: c.y, width: c.w, height: c.h, opacity: c.o === 1 ? undefined : c.o });
      })
    );
  }

  /** The logo. `size` is the letters' height (lockup, stacked, word) or the mark's height (mark, flat). */
  function Logo(props) {
    var kind = props.kind || 'lockup';
    var d = drawing(kind);
    var size = props.size || 32;
    var label = props.title === undefined ? 'Fluid' : props.title;
    return draw(d, (size * d.h) / d.unit, props, label);
  }

  /** A field of the logo's cells, solid at the `from` edge's bottom corner, stepping down to nothing by `reach`. */
  function CellField(props) {
    var cols = props.cols || 32;
    var rows = props.rows || 8;
    var from = props.from || 'right';
    var reach = props.reach == null ? 0.5 : props.reach;
    var slope = props.slope == null ? 0.45 : props.slope;
    var cell = props.cell || 12;
    var cells = [];
    for (var j = 0; j < rows; j++) {
      var i = 0;
      while (i < cols) {
        var l = level(i, j);
        if (l <= 0) { i++; continue; }
        var s = i;
        while (i < cols && level(i, j) === l) i++;
        cells.push({ x: s * CW, y: j * CH, w: (i - s) * CW, h: CH, o: STEPS[Math.min(4, l)] });
      }
    }
    function level(i, j) {
      var a = (from === 'right' ? cols - 1 - i : i) / Math.max(1, cols - 1);
      var b = 1 - j / Math.max(1, rows - 1);
      var t = a / reach + b * slope;
      return t >= 1 ? 0 : 4 - Math.floor(t * 4);
    }
    return draw({ w: cols * CW, h: rows * CH, cells: cells }, rows * cell * (CH / CW), props, '');
  }

  window.Fluid = { Logo: Logo, CellField: CellField };
})();
