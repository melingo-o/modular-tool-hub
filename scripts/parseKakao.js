const fs = require("fs");
const path = require("path");

// scripts/parseKakao.js
// Parse KakaoTalk export txt files in data/ and output data/messages.json

const DATA_DIR = path.join(__dirname, "..", "data");
const OUTPUT = path.join(DATA_DIR, "messages.json");

const dateLineRegex = /^-+\s*(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일.*-+$/;
const msgLineRegex = /^\[(.+?)\]\s+\[(오전|오후)\s*(\d{1,2}):(\d{2})\]\s*(.*)$/;

function parseFiles() {
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.toLowerCase().endsWith(".txt"));
  let messages = [];

  files.forEach((file) => {
    const full = path.join(DATA_DIR, file);
    const content = fs.readFileSync(full, { encoding: "utf8" });
    const lines = content.split(/\r?\n/);

    // Room name: first line like "[맘캘린더] 자유수다방 님과 카카오톡 대화" → extract inside []
    let room = "맘캘린더 자유수다방";
    if (lines.length > 0) {
      const m = lines[0].match(/\[(.+?)\]/);
      if (m) room = m[1];
    }

    let currentDate = null; // { year, month, day }

    lines.forEach((line) => {
      const dateMatch = line.match(dateLineRegex);
      if (dateMatch) {
        const [, y, m, d] = dateMatch;
        currentDate = { year: Number(y), month: Number(m), day: Number(d) };
        return;
      }

      const msgMatch = line.match(msgLineRegex);
      if (msgMatch && currentDate) {
        const [, sender, ampm, hourStr, minuteStr, text] = msgMatch;
        let h = parseInt(hourStr, 10);
        const min = parseInt(minuteStr, 10);
        if (ampm === "오후" && h < 12) h += 12;
        if (ampm === "오전" && h === 12) h = 0;

        const iso = new Date(
          currentDate.year,
          currentDate.month - 1,
          currentDate.day,
          h,
          min,
          0,
          0,
        ).toISOString();

        messages.push({ room, date: iso, sender: `[${sender}]`, text });
      }
    });
  });

  fs.writeFileSync(OUTPUT, JSON.stringify(messages, null, 2), { encoding: "utf8" });
  console.log(`Parsed ${messages.length} messages from ${files.length} files -> ${OUTPUT}`);
}

if (require.main === module) {
  parseFiles();
}
