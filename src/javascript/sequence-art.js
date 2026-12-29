(() => {
  const tau = 2 * Math.PI;
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const interpolate = (start, end, t) => start + (end - start) * t;

  function smooth(start, end, value) {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  }

  function create(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    let colors;

    function rectangle(x, y, width, height, fill, stroke, lineWidth = 1) {
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, width, height);
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.strokeRect(x, y, width, height);
      }
    }

    function line(points, color, weight = 1) {
      ctx.beginPath();
      ctx.moveTo(points[0], points[1]);
      for (let index = 2; index < points.length; index += 2) {
        ctx.lineTo(points[index], points[index + 1]);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.stroke();
    }

    function circle(x, y, radius, fill, stroke, weight = 1) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, tau);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = weight;
        ctx.stroke();
      }
    }

    function label(value, x, y, size, fill, weight = 600) {
      ctx.font = `${weight} ${size}px Allo, sans-serif`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = fill;
      ctx.fillText(value, x, y);
    }

    function panel(draw, opacity, x, y, scale) {
      if (opacity < .003) return;
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      draw();
      ctx.restore();
    }

    function documentCard(x, y, rotation, type, primary) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.beginPath();
      ctx.moveTo(-112, -143);
      ctx.lineTo(62, -143);
      ctx.lineTo(112, -93);
      ctx.lineTo(112, 143);
      ctx.lineTo(-112, 143);
      ctx.closePath();
      ctx.fillStyle = primary ? colors.ink : colors.paper;
      ctx.fill();
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = primary ? 1.8 : 1.25;
      ctx.stroke();

      const content = primary ? colors.paper : colors.ink;
      const quiet = primary ? colors.reverseMid : colors.mid;
      line([62, -143, 62, -93, 112, -93], quiet, 1.3);
      label(type, -83, -105, 15, content);
      if (primary) {
        label("Order", -83, -49, 43, content, 670);
        label("#1048", -83, 2, 50, content, 670);
      } else {
        line([-82, -61, 73, -61], content, 5);
        line([-82, -36, 58, -36], quiet, 4);
      }
      for (const [index, width] of [154, 134, 98].entries()) {
        line([-82, 48 + index * 15, -82 + width, 48 + index * 15], quiet, 2.25);
      }
      circle(-80, 112, 5, primary ? colors.reverseSignal : colors.signal);
      ctx.restore();
    }

    function intake(t) {
      // These three entry points meet before a job reaches the agent.
      const join = interpolate(214, 161, t);
      for (const [index, y] of [-120, 6, 131].entries()) {
        ctx.beginPath();
        ctx.moveTo(-355, y);
        ctx.bezierCurveTo(-122, y, 74, y, join, 28);
        ctx.lineTo(363, 28);
        ctx.lineWidth = index === 1 ? 2 : 1;
        ctx.strokeStyle = index === 1 ? colors.signal : colors.mid;
        ctx.stroke();
        circle(-355, y, index === 1 ? 5 : 3, colors.paper, colors.ink);
      }
      for (let index = 0; index < 11; index++) {
        const y = 13 + index * 3;
        line([join + 24, y, 363, y], colors.faint);
      }
      const packet = interpolate(join + 9, 347, t);
      line([packet - 32, 28, packet, 28], colors.signal, 2);
      circle(packet, 28, 5.5, colors.signal, colors.paper, 1.5);

      documentCard(interpolate(-188, -125, t), -57, interpolate(-.25, -.11, t), "Inbox", false);
      documentCard(interpolate(72, 4, t), 32, interpolate(.24, .14, t), "Queue", false);
      documentCard(-57, interpolate(14, -12, t), interpolate(-.032, 0, t), "Support request", true);
    }

    function toolIcon(type, x, y) {
      ctx.save();
      ctx.translate(x, y);
      if (type === "Orders") {
        rectangle(-10, -8, 20, 16, null, colors.ink, 1.5);
        line([-10, -2, 10, -2], colors.ink, 1.5);
        line([1, 3, 7, 3], colors.ink, 1.5);
      } else if (type === "Policy") {
        line([0, -10, 9, -6, 8, 4, 0, 11, -8, 4, -9, -6, 0, -10], colors.ink, 1.5);
        line([-4, 0, -1, 3, 5, -3], colors.ink, 1.5);
      } else {
        circle(0, -5, 4, null, colors.ink, 1.5);
        ctx.beginPath();
        ctx.arc(0, 8, 8, Math.PI, tau);
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    function agent(t) {
      const centerX = -74;
      const centerY = -13;
      const tools = ["Orders", "Policy", "Approval"];
      const radius = 144;

      line([-357, -12, centerX - radius - 12, -12], colors.mid, 1.4);
      circle(-336, -12, 4, colors.signal);

      tools.forEach((type, index) => {
        const y = -128 + index * 117;
        const portY = (index - 1) * 52 + centerY;
        line([centerX + 102, portY, 138, portY, 173, y, 213, y],
          index === 1 ? colors.signal : colors.mid, index === 1 ? 2.1 : 1.4);
        rectangle(213, y - 34, 143, 68, colors.paper, colors.ink, 1.3);
        toolIcon(type, 238, y);
        label(type, 259, y, 19, colors.ink);
        circle(212, y, 3.8, index === 1 ? colors.signal : colors.paper, colors.ink);
      });

      ctx.save();
      ctx.translate(centerX, centerY);
      circle(0, 0, 145, colors.paper, colors.ink, 1.8);
      circle(0, 0, 125, null, colors.mid, 1.5);
      circle(0, 0, 104, null, colors.ink, 1.8);
      circle(0, 0, 94, null, colors.faint, 1);
      circle(0, 0, 82, colors.ink);
      for (let index = 0; index < 72; index++) {
        const angle = index / 72 * tau;
        const inner = index % 6 === 0 ? 128 : 132;
        line([Math.cos(angle) * inner, Math.sin(angle) * inner,
          Math.cos(angle) * 138, Math.sin(angle) * 138], colors.mid, index % 6 === 0 ? 1.4 : .8);
      }

      ctx.save();
      ctx.rotate(interpolate(-.55, 1.3, t));
      for (let index = 0; index < 8; index++) {
        ctx.rotate(tau / 8);
        ctx.beginPath();
        ctx.moveTo(-8, -66);
        ctx.bezierCurveTo(35, -58, 31, -19, 7, -8);
        ctx.bezierCurveTo(20, -37, 10, -53, -8, -66);
        ctx.strokeStyle = colors.reverseMid;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.restore();
      circle(0, 0, 21, null, colors.reverseSignal, 1.3);
      circle(0, 0, 8, colors.reverseSignal);

      ctx.beginPath();
      const phase = interpolate(-2.7, 3.7, t);
      ctx.arc(0, 0, 152, phase - .7, phase);
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = colors.signal;
      ctx.stroke();
      circle(Math.cos(phase) * 152, Math.sin(phase) * 152, 4.5, colors.signal);
      ctx.restore();

      const signalX = interpolate(104, 198, t);
      circle(signalX, -13, 4.2, colors.signal, colors.paper, 1.4);
    }

    function review(t) {
      const contraction = interpolate(51, 17, t);
      for (let index = 0; index < 11; index++) {
        const offset = index - 5;
        line([-360, 25 + offset * 19, -280, 25 + offset * 19, -156, 34 + offset * 3],
          offset === 0 ? colors.signal : colors.faint, offset === 0 ? 2 : 1);
      }
      circle(-300 + t * 96, 25, 4.5, colors.signal);
      rectangle(-183, -145 + contraction * .45, 398, 280, colors.paper, colors.mid, 1.3);
      rectangle(-165 + contraction * .28, -172 + contraction * .3, 410, 295, colors.paper, colors.ink, 1.6);
      rectangle(-142, -200, 421, 323, colors.ink);
      line([-112, -135, 248, -135], colors.reverseMid, 1);
      label("Order #1048", -112, -165, 15, colors.paper);
      label("Draft reply", -112, -83, 57, colors.paper, 655);
      line([-112, -24, 212, -24], colors.reverseMid, 2.5);
      line([-112, -2, 181, -2], colors.reverseMid, 2.5);
      line([-112, 20, 126, 20], colors.reverseMid, 2.5);
      line([-112, 56, 248, 56], colors.reverseMid);
      circle(-101, 87, 7, colors.reverseSignal);
      label("Ready for review", -83, 87, 17, colors.paper, 650);

      // End the route at a human review checkpoint.
      line([279, 86, 328, 86, 328, 160], colors.signal, 1.7);
      circle(328, 176, 28, colors.paper, colors.ink, 1.5);
      line([316, 176, 325, 185, 342, 166], colors.signal, 2.8);
    }

    function clear() {
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    function render(progress, theme = "dark") {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;

      const ratio = Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(1_750_000 / (width * height)));
      const pixelWidth = Math.max(1, Math.round(width * ratio));
      const pixelHeight = Math.max(1, Math.round(height * ratio));
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      clear();

      const dark = theme !== "light";
      colors = dark
        ? { paper: "#101110", ink: "#f9f9f5", mid: "#a1a29b", faint: "#3d3f3a",
            reverseMid: "#7b7f76", signal: "#c4dda3", reverseSignal: "#496837" }
        : { paper: "#f9f9f5", ink: "#101110", mid: "#696c64", faint: "#bdbfb5",
            reverseMid: "#80867b", signal: "#496837", reverseSignal: "#c4dda3" };

      const portrait = width < 760 && width < height * 1.14;
      const designWidth = width * (portrait ? .96 : .53);
      const designHeight = height * (portrait ? .48 : .88);
      const scale = Math.min(designWidth / 748, designHeight / 520);
      ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
      ctx.translate(width * (portrait ? .5 : .704), height * (portrait ? .31 : .55));
      ctx.scale(scale, scale);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const t = clamp(progress);
      const first = smooth(.15, .42, t);
      const second = smooth(.60, .86, t);
      ctx.save();
      panel(() => intake(smooth(0, .44, t)), 1 - first, -86 * first, -53 * first, 1 - .12 * first);
      panel(() => agent(smooth(.18, .84, t)), first * (1 - second), 85 * (1 - first) - 66 * second,
        59 * second, .78 + .22 * first + .12 * second);
      panel(() => review(smooth(.63, 1, t)), second, 113 * (1 - second), 76 * (1 - second),
        .82 + .18 * second);
      ctx.restore();
    }

    return { render, clear };
  }

  window.PortfolioSequenceArt = { create };
})();
