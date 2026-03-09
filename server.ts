import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import fs from "fs";

const app = express();
const PORT = 3000;
const db = new Database("news_monitor.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS channels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    category TEXT DEFAULT 'general'
  );

  CREATE TABLE IF NOT EXISTS cameras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    city TEXT NOT NULL,
    country TEXT NOT NULL,
    url TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS countries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    flag_url TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS news_sites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    country_id INTEGER,
    FOREIGN KEY (country_id) REFERENCES countries(id)
  );

  CREATE TABLE IF NOT EXISTS stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT UNIQUE,
    visits INTEGER DEFAULT 0
  );
`);

app.use(express.json());

// Stats Middleware
app.use((req, res, next) => {
  if (!req.path.startsWith('/api')) {
    const today = new Date().toISOString().split('T')[0];
    db.prepare("INSERT OR IGNORE INTO stats (date, visits) VALUES (?, 0)").run(today);
    db.prepare("UPDATE stats SET visits = visits + 1 WHERE date = ?").run(today);
  }
  next();
});

// API Routes
app.get("/api/stats", (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const totalVisits = db.prepare("SELECT SUM(visits) as total FROM stats").get() as { total: number };
  const todayVisits = db.prepare("SELECT visits FROM stats WHERE date = ?").get(today) as { visits: number };
  res.json({
    total: totalVisits.total || 0,
    today: todayVisits ? todayVisits.visits : 0,
    online: Math.floor(Math.random() * 10) + 1 // Simulated online users
  });
});

// Channels CRUD
app.get("/api/channels", (req, res) => {
  res.json(db.prepare("SELECT * FROM channels").all());
});

app.post("/api/channels", (req, res) => {
  const { name, url } = req.body;
  const info = db.prepare("INSERT INTO channels (name, url) VALUES (?, ?)").run(name, url);
  res.json({ id: info.lastInsertRowid });
});

app.delete("/api/channels/:id", (req, res) => {
  db.prepare("DELETE FROM channels WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Cameras CRUD
app.get("/api/cameras", (req, res) => {
  res.json(db.prepare("SELECT * FROM cameras").all());
});

app.post("/api/cameras", (req, res) => {
  const { city, country, url } = req.body;
  const info = db.prepare("INSERT INTO cameras (city, country, url) VALUES (?, ?, ?)").run(city, country, url);
  res.json({ id: info.lastInsertRowid });
});

app.delete("/api/cameras/:id", (req, res) => {
  db.prepare("DELETE FROM cameras WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Countries & Sites CRUD
app.get("/api/countries", (req, res) => {
  const countries = db.prepare("SELECT * FROM countries").all();
  const sites = db.prepare("SELECT * FROM news_sites").all();
  
  const result = countries.map((c: any) => ({
    ...c,
    sites: sites.filter((s: any) => s.country_id === c.id)
  }));
  
  res.json(result);
});

app.post("/api/countries", (req, res) => {
  const { name, flag_url } = req.body;
  const info = db.prepare("INSERT INTO countries (name, flag_url) VALUES (?, ?)").run(name, flag_url);
  res.json({ id: info.lastInsertRowid });
});

app.post("/api/sites", (req, res) => {
  const { name, url, country_id } = req.body;
  const info = db.prepare("INSERT INTO news_sites (name, url, country_id) VALUES (?, ?, ?)").run(name, url, country_id);
  res.json({ id: info.lastInsertRowid });
});

// Seed Initial Data
const seedData = () => {
  const channelCount = db.prepare("SELECT count(*) as count FROM channels").get() as { count: number };
  if (channelCount.count < 10) { // Increased check to allow re-seeding if incomplete
    // Clear existing to avoid duplicates if re-seeding
    db.prepare("DELETE FROM news_sites").run();
    db.prepare("DELETE FROM countries").run();
    db.prepare("DELETE FROM cameras").run();
    db.prepare("DELETE FROM channels").run();

    const channels = [
      { name: "Al Jazeera English", url: "https://www.youtube.com/embed/gCNeDWCI0vo" },
      { name: "NOW from FOX", url: "https://www.youtube.com/embed/qjqNRR8EAg8" },
      { name: "Agenda-Free TV", url: "https://www.youtube.com/embed/wWbHTA2dJY8" },
      { name: "الجزيرة مباشر", url: "https://www.youtube.com/embed/rvJOGTSQNj8" },
      { name: "الجزيرة", url: "https://www.youtube.com/embed/bNyUyrR0PHo" },
      { name: "العربية", url: "https://www.youtube.com/embed/n7eQejkXbnM" },
      { name: "الحدث", url: "https://www.youtube.com/embed/xWXpl7azI8k" },
      { name: "الغد", url: "https://www.youtube.com/embed/4N5jTVWB7vA" },
      { name: "الميادين", url: "https://www.youtube.com/embed/gCRJLjGUVgU" },
      { name: "الشرق", url: "https://www.youtube.com/embed/f6VpkfV7m4Y" },
      { name: "CNBC Arabia", url: "https://www.youtube.com/embed/pQSTFsOtrH0" },
      { name: "France 24", url: "https://www.youtube.com/embed/3ursYA8HMeo" },
      { name: "BBC News عربي", url: "https://www.youtube.com/embed/rJdP5Bo4kZs" },
      { name: "TRT عربي", url: "https://www.youtube.com/embed/0YBF1h2oFcM" },
      { name: "DW News", url: "https://www.youtube.com/embed/AGkp2AL8e7o" }
    ];
    const insert = db.prepare("INSERT INTO channels (name, url) VALUES (?, ?)");
    channels.forEach(c => insert.run(c.name, c.url));

    const cameras = [
      { city: "تل أبيب", country: "فلسطين المحتلة", url: "https://www.youtube.com/embed/Ndr9Ol0GQts" },
      { city: "بيروت", country: "لبنان", url: "https://www.youtube.com/embed/goDyConhxjg" },
      { city: "لندن", country: "بريطانيا", url: "https://www.youtube.com/embed/8JCk5M_xrBs" },
      { city: "العالم مباشرة", country: "Global", url: "https://www.youtube.com/embed/HfgIFGbdGJ0" },
      { city: "أوكرانيا مباشرة", country: "Ukraine", url: "https://www.youtube.com/embed/V_0az0lQ6Ww" },
      { city: "أوكرانيا مباشرة 2", country: "Ukraine", url: "https://www.youtube.com/embed/e2gC37ILQmk" },
      { city: "البيت الأبيض", country: "USA", url: "https://www.youtube.com/embed/Fu8vYoIkaeM" },
      { city: "كاميرا 1", country: "Live", url: "https://www.youtube.com/embed/4E-iFtUM2kk" },
      { city: "كاميرا 2", country: "Live", url: "https://www.youtube.com/embed/_Kivp-IPRws" },
      { city: "كاميرا 3", country: "Live", url: "https://www.youtube.com/embed/ogpiatxBmas" },
      { city: "كاميرا 4", country: "Live", url: "https://www.youtube.com/embed/JboXN7CuKxc" }
    ];
    const insertCam = db.prepare("INSERT INTO cameras (city, country, url) VALUES (?, ?, ?)");
    cameras.forEach(c => insertCam.run(c.city, c.country, c.url));

    const countriesData = [
      { name: "السعودية", flag: "sa", sites: ["spa.gov.sa", "aawsat.com", "sabq.org", "okaz.com.sa", "alriyadh.com"] },
      { name: "الإمارات", flag: "ae", sites: ["wam.ae", "albayan.ae", "alkhaleej.ae", "alittihad.ae", "emaratalyoum.com"] },
      { name: "الكويت", flag: "kw", sites: ["kuna.net.kw", "alqabas.com", "alraimedia.com", "aljarida.com", "al-seyassah.com"] },
      { name: "قطر", flag: "qa", sites: ["qna.org.qa", "aljazeera.net", "raya.com", "al-sharq.com", "alarab.qa"] },
      { name: "عمان", flag: "om", sites: ["omannews.gov.om", "omandaily.om", "shabiba.com", "alroya.om", "atheer.om"] },
      { name: "البحرين", flag: "bh", sites: ["bna.bh", "alayam.com", "akhbar-alkhaleej.com", "albiladpress.com", "alwatannews.net"] },
      { name: "اليمن", flag: "ye", sites: ["sabanew.net", "almasdaronline.com", "adengad.net", "yemenfuture.net", "26sepnews.net"] },
      { name: "العراق", flag: "iq", sites: ["ina.iq", "alsumaria.tv", "almadapaper.net", "shafaq.com", "ninanews.com"] },
      { name: "سوريا", flag: "sy", sites: ["sana.sy", "enabbaladi.net", "tishreen.news.sy", "syria.tv", "shamfm.fm"] },
      { name: "الأردن", flag: "jo", sites: ["petra.gov.jo", "alrai.com", "alghad.com", "ammonnews.net", "royanews.tv"] },
      { name: "لبنان", flag: "lb", sites: ["nna-leb.gov.lb", "annahar.com", "lbcgroup.tv", "al-akhbar.com", "mtv.com.lb"] },
      { name: "فلسطين", flag: "ps", sites: ["wafa.ps", "maannews.net", "alquds.com", "qudsn.co", "palinfo.com"] },
      { name: "مصر", flag: "eg", sites: ["ahram.org.eg", "youm7.com", "almasryalyoum.com", "shorouknews.com", "masrawy.com"] },
      { name: "ليبيا", flag: "ly", sites: ["lana.gov.ly", "alwasat.ly", "libyaalahrar.tv", "elwan.ly", "ainlibya.com"] },
      { name: "تونس", flag: "tn", sites: ["tap.info.tn", "mosaiquefm.net", "alchourouk.com", "shemsfm.net", "jawharafm.net"] },
      { name: "الجزائر", flag: "dz", sites: ["aps.dz", "elkhabar.com", "echoroukonline.com", "ennaharonline.com", "elbilad.net"] },
      { name: "المغرب", flag: "ma", sites: ["mapnews.ma", "hespress.com", "assabah.ma", "medi1news.com", "lakome2.com"] },
      { name: "الولايات المتحدة", flag: "us", sites: ["nytimes.com", "washingtonpost.com", "cnn.com", "wsj.com", "reuters.com"] },
      { name: "فرنسا", flag: "fr", sites: ["france24.com", "lemonde.fr", "lefigaro.fr", "afp.com", "rfi.fr"] },
      { name: "ألمانيا", flag: "de", sites: ["dw.com", "spiegel.de", "bild.de", "faz.net", "tagesschau.de"] },
      { name: "الصين", flag: "cn", sites: ["xinhuanet.com", "people.com.cn", "arabic.cgtn.com", "globaltimes.cn", "chinadaily.com.cn"] },
      { name: "روسيا", flag: "ru", sites: ["arabic.rt.com", "sputnikarabic.ae", "tass.com", "themoscowtimes.com", "kommersant.ru"] },
      { name: "بريطانيا", flag: "gb", sites: ["bbc.com", "theguardian.com", "thetimes.co.uk", "independent.co.uk", "dailymail.co.uk"] }
    ];

    const insertCountry = db.prepare("INSERT INTO countries (name, flag_url) VALUES (?, ?)");
    const insertSite = db.prepare("INSERT INTO news_sites (name, url, country_id) VALUES (?, ?, ?)");

    countriesData.forEach(c => {
      const info = insertCountry.run(c.name, `https://flagcdn.com/${c.flag}.svg`);
      c.sites.forEach(site => {
        const siteName = site.split('.')[0].toUpperCase();
        insertSite.run(siteName, `https://${site}`, info.lastInsertRowid);
      });
    });
  }
};
seedData();

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
