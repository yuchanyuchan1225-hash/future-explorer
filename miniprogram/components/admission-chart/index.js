Component({
  properties: {
    history: {
      type: Array,
      value: []
    }
  },

  data: {
    ready: false
  },

  observers: {
    history() {
      this.drawChart();
    }
  },

  lifetimes: {
    ready() {
      this.drawChart();
    }
  },

  methods: {
    drawChart() {
      const rows = (this.data.history || [])
        .filter(x => x.items && x.items.length)
        .slice()
        .sort((a, b) => a.year - b.year);

      this.setData({
        ready: rows.length > 0
      }, () => {
        if (!rows.length) return;

        this.createSelectorQuery()
          .select("#admissionCanvas")
          .fields({ node: true, size: true })
          .exec(res => {
            if (!res || !res[0] || !res[0].node) return;

            const canvas = res[0].node;
            const w = res[0].width;
            const h = res[0].height;

            if (!w || !h) return;

            const dpr = wx.getWindowInfo().pixelRatio || 1;

            canvas.width = w * dpr;
            canvas.height = h * dpr;

            const ctx = canvas.getContext("2d");

            ctx.scale(dpr, dpr);
            ctx.clearRect(0, 0, w, h);

            const left = 30;
            const right = w - 12;
            const top = 22;
            const bottom = h - 34;

            const scores = rows.reduce((all, row) => {
              return all.concat(
                row.items
                  .filter(x => x.min_score != null)
                  .map(x => Number(x.min_score))
                  .filter(Number.isFinite)
              );
            }, []);

            if (!scores.length) return;

            const low = Math.max(
              0,
              Math.floor(Math.min(...scores) / 20) * 20 - 20
            );

            const high = 660;

            const y = value =>
              bottom - (value - low) /
              (high - low) * (bottom - top);

            const step = Math.max(
              20,
              Math.ceil((high - low) / 120) * 20
            );

            ctx.font = "12px sans-serif";
            ctx.lineWidth = 1;

            for (let v = low; v <= high; v += step) {
              ctx.strokeStyle = "#D3E9E9";
              ctx.beginPath();
              ctx.moveTo(left, y(v));
              ctx.lineTo(right, y(v));
              ctx.stroke();

              ctx.fillStyle = "#657E83";
              ctx.textAlign = "right";
              ctx.fillText(String(v), left - 6, y(v) + 3);
            }

            const slot = (right - left) / rows.length;

            rows.forEach((row, i) => {
              const x = left + slot * (i + 0.5);

              const exact = row.items
                .filter(r => r.score_operator === "=" &&
                  r.min_score != null)
                .map(r => Number(r.min_score))
                .filter(Number.isFinite);

              const thresholds = [...new Set(
                row.items
                  .filter(r => r.score_operator === ">=" &&
                    r.min_score != null)
                  .map(r => Number(r.min_score))
                  .filter(Number.isFinite)
              )];

              if (exact.length) {
                const min = Math.min(...exact);
                const max = Math.max(...exact);

                ctx.fillStyle = "#009568";
                ctx.fillRect(
                  x - 10,
                  y(max),
                  20,
                  Math.max(3, y(min) - y(max))
                );

                ctx.textAlign = "center";
                ctx.fillText(
                  min === max
                    ? String(min)
                    : min + "-" + max,
                  x,
                  Math.min(bottom + 14, y(min) + 18)
                );
              }

              thresholds.forEach(value => {
                const py = y(value);

                ctx.strokeStyle = "#007895";
                ctx.fillStyle = "#007895";
                ctx.lineWidth = 1.5;

                ctx.setLineDash([]);
                ctx.beginPath();
                ctx.moveTo(x, py);
                ctx.lineTo(x, Math.max(top + 5, py - 20));
                ctx.stroke();
                ctx.setLineDash([]);

                ctx.beginPath();
                ctx.moveTo(x - 4, Math.max(top + 10, py - 15));
                ctx.lineTo(x, Math.max(top + 4, py - 21));
                ctx.lineTo(x + 4, Math.max(top + 10, py - 15));
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(x, py, 4, 0, Math.PI * 2);
                ctx.fill();

                ctx.textAlign = "center";
                ctx.textAlign = "left"; ctx.fillText("≥" + value, x + 10, py - 4);
              });

              ctx.fillStyle = "#103D46";
              ctx.textAlign = "center";
              ctx.font = "12px sans-serif";
              ctx.fillText(
                String(row.year),
                x,
                h - 7
              );

              ctx.font = "12px sans-serif";
            });
          });
      });
    }
  }
});