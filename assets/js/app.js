document.addEventListener("DOMContentLoaded", loadSchedule);

function loadSchedule() {
  fetch("data/schedule.json")
    .then((response) => response.json())
    .then((data) => {
      showSchedule(data);
    })
    .catch((err) => {
      console.log("Error loading JSON:", err);
    });
}

function showSchedule(events) {
  const schedule = document.getElementById("schedule");

  const START_HOUR = 8;
  const END_HOUR = 18;
  const PX_PER_MIN = 1.6;

  const totalMinutes = (END_HOUR - START_HOUR) * 60; //600
  schedule.style.height = totalMinutes * PX_PER_MIN + "px"; //960 px

  // Hour lines and labels
  for (let h = START_HOUR; h <= END_HOUR; h++) {
    const y = (h - START_HOUR) * 60 * PX_PER_MIN;

    // Hour line
    const line = document.createElement("div");
    line.className = "hour-line";
    line.style.top = y + "px";
    schedule.appendChild(line);

    // Hour label
    const label = document.createElement("div");
    label.className = "time-label";
    label.style.top = y - 10 + "px";

    const shown = h > 12 ? h - 12 : h;
    const ampm = h >= 12 ? "PM" : "AM";

    label.textContent = `${shown}:00 ${ampm}`;
    schedule.appendChild(label);

    // Half-hour label
    if (h < END_HOUR) {
      const half = document.createElement("div");
      half.className = "time-label";
      half.style.color = "#999";
      half.style.top = y + 30 * PX_PER_MIN - 10 + "px";
      half.textContent = `${shown}:30 ${ampm}`;
      schedule.appendChild(half);
    }
  }

  // Add end time to each event
  events.forEach((ev) => (ev.end = ev.start + ev.duration));

  // Sort events by start time
  events.sort((a, b) => a.start - b.start);

  const LEFT = 80;
  const RIGHT = 900;
  const FULL = RIGHT - LEFT;

  events.forEach((ev) => {
    //events overlap in time
    const overlaps = events.filter(
      (other) => other !== ev && ev.start < other.end && ev.end > other.start
    );

    const bar = document.createElement("div");
    bar.className = "task";
    bar.textContent = ev.title;
    bar.style.top = ev.start * PX_PER_MIN + "px";
    bar.style.height = ev.duration * PX_PER_MIN + "px";

    if (overlaps.length === 0) {
      bar.style.left = LEFT + "px";
      bar.style.width = FULL + "px";
    } else {
      // split width among overlapping items
      const cols = overlaps.length + 1;
      const colWidth = FULL / cols;

      //event's column index
      const group = overlaps.concat(ev).sort((a, b) => a.start - b.start);
      const index = group.indexOf(ev);

      bar.style.left = LEFT + index * colWidth + "px";
      bar.style.width = FULL - index * colWidth + "px";
    }

    schedule.appendChild(bar);
  });
}
