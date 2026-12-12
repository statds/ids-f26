(() => {
  const clock = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", month: "long", weekday: "long",
    day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  });
  const summary = document.querySelector("#time-summary");
  const button = document.querySelector("#time-preview");
  let selectedHour = null;
  let animation = null;
  const counts = [26,31,39,8,11,12,27,45,85,95,75,87,131,97,146,135,154,159,96,91,90,72,64,32];
  const slider = document.querySelector("#hour-slider");
  const canvas = document.querySelector("#hour-chart");
  const ctx = canvas.getContext("2d");

  function draw(hour) {
    ctx.clearRect(0, 0, 600, 210);
    ctx.strokeStyle = "#93b8a8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    counts.forEach((count, i) => {
      const x = 20 + i * 560 / 23, y = 175 - count;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    const x = 20 + hour * 560 / 23, y = 175 - counts[hour];
    ctx.strokeStyle = "#ffbb78";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, 180); ctx.stroke();
    ctx.fillStyle = "#ffbb78";
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = "20px system-ui";
    ctx.fillStyle = "#c8dcd3";
    ctx.fillText("12 AM", 5, 205);
    ctx.fillText("12 PM", 285, 205);
    ctx.fillText("11 PM", 530, 205);
  }

  const digits = document.querySelectorAll(".flip-unit");

  function flip(tile, value) {
    if (tile.textContent === value) return;
    tile.dataset.previous = tile.textContent || value;
    tile.dataset.current = value;
    tile.classList.remove("turning");
    tile.textContent = value;
    if (tile.dataset.previous !== value) {
      void tile.offsetWidth;
      tile.classList.add("turning");
    }
  }

  function render() {
    const preview = selectedHour !== null;
    const parts = Object.fromEntries(clock.formatToParts(new Date()).map(p => [p.type, p.value]));
    if (preview) {
      parts.hour = String(selectedHour).padStart(2, "0");
      parts.minute = "00";
      parts.second = "00";
    }
    const h = Number(parts.hour);
    document.querySelector("#clock-mode").textContent = preview ? "Explore a time" : "Mansfield · live";
    const hour = String(h % 12 || 12).padStart(2, "0");
    const period = h < 12 ? "AM" : "PM";
    [hour, parts.minute, parts.second].forEach((value, i) => flip(digits[i], value));
    document.querySelector("#clock-period").textContent = period;
    document.querySelector("#clock-value").setAttribute("aria-label", hour + ":" + parts.minute + ":" + parts.second + " " + period);
    const strength = (counts[h] - 8) / (159 - 8);
    summary.style.background = "hsl(" + (145 - 120 * strength) + " 46% 24%)";
    summary.style.borderColor = "hsl(" + (145 - 120 * strength) + " 65% 62%)";
    summary.style.setProperty("--tile", "hsl(" + (145 - 120 * strength) + " 42% 21%)");
    document.querySelector("#time-heading").textContent = "Mansfield · 2021–2025";
    const context = counts[h] + " recorded crashes · " + (h % 12 || 12) + (h < 12 ? " AM" : " PM") + "–" + ((h + 1) % 12 || 12) + ((h + 1) % 24 < 12 ? " AM" : " PM");
    const message = document.querySelector("#time-context");
    if (message.textContent !== context) message.textContent = context;
    slider.value = h;
    slider.setAttribute("aria-valuetext", context);
    draw(h);
  }
  function stop() {
    clearInterval(animation);
    animation = null;
  }
  slider.addEventListener("input", () => {
    stop();
    selectedHour = Number(slider.value);
    render();
  });
  button.addEventListener("click", () => {
    stop();
    selectedHour = 0;
    render();
    animation = setInterval(() => {
      selectedHour += 1;
      if (selectedHour > 23) {
        stop();
        selectedHour = counts.indexOf(Math.max(...counts));
      }
      render();
    }, 160);
  });
  document.querySelector("#time-live").addEventListener("click", () => {
    stop();
    selectedHour = null;
    render();
  });
  render();
  window.setInterval(render, 1000);
})();
