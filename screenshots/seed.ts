import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { DatabaseSync } from "node:sqlite";

// Verzonnen gegevens. De repo is openbaar: zet hier nooit echte onderwerpen in.

const categories = [
  ["Gerealiseerd", "#1F921F", "mdi-check-bold", null],
  [
    "Gevaarlijk",
    "#E31E1E",
    "mdi-exclamation-thick",
    "<p>Een verkeersonveilige situatie.</p>",
  ],
  ["Plan gemeente", "#0177A9", "mdi-folder-clock-outline", null],
  ["Sociaal onveilig", "#9D4EDD", "mdi-lightbulb-off-outline", null],
  ["Verbeteren", "#E76F51", "mdi-hammer", null],
  ["Wens", "#FFD503", "mdi-heart-outline", null],
] as const;

const tags = [
  ["30km", "30 km", "mdi-speedometer-slow"],
  ["fietsenstalling", "fietsenstalling", "mdi-bicycle"],
  ["oversteek", "oversteek", "mdi-walk"],
  ["verkeerslicht", "verkeerslicht", "mdi-traffic-light"],
] as const;

type Position = [longitude: number, latitude: number];
type Issue = [
  title: string,
  category: (typeof categories)[number][0],
  positions: Position[],
  tags: (typeof tags)[number][0][],
];

// Eén positie is een punt, meer posities zijn een lijn.
const issues: Issue[] = [
  [
    "Voorbeeld: onoverzichtelijke oversteek",
    "Gevaarlijk",
    [[6.1705, 52.2625]],
    ["oversteek"],
  ],
  [
    "Voorbeeld: krappe rotonde",
    "Gevaarlijk",
    [[6.2105, 52.2492]],
    ["oversteek"],
  ],
  [
    "Voorbeeld: smalle fietsstrook",
    "Gevaarlijk",
    [
      [6.176, 52.246],
      [6.1835, 52.2425],
      [6.192, 52.2405],
    ],
    ["30km"],
  ],
  [
    "Voorbeeld: lang wachten bij het verkeerslicht",
    "Verbeteren",
    [[6.189, 52.2555]],
    ["verkeerslicht", "oversteek"],
  ],
  [
    "Voorbeeld: hobbelig fietspad",
    "Verbeteren",
    [
      [6.225, 52.262],
      [6.238, 52.267],
      [6.251, 52.2695],
    ],
    [],
  ],
  [
    "Voorbeeld: meer plek voor fietsen",
    "Wens",
    [[6.1605, 52.2535]],
    ["fietsenstalling"],
  ],
  [
    "Voorbeeld: doorgaande fietsroute",
    "Wens",
    [
      [6.196, 52.268],
      [6.202, 52.278],
      [6.205, 52.289],
    ],
    ["30km"],
  ],
  [
    "Voorbeeld: donkere onderdoorgang",
    "Sociaal onveilig",
    [[6.2, 52.2585]],
    [],
  ],
  [
    "Voorbeeld: nieuwe fietsstraat",
    "Plan gemeente",
    [
      [6.15, 52.269],
      [6.158, 52.276],
      [6.163, 52.285],
    ],
    ["30km"],
  ],
  [
    "Voorbeeld: verkeerslicht wordt aangepast",
    "Plan gemeente",
    [[6.224, 52.2445]],
    ["verkeerslicht"],
  ],
  [
    "Voorbeeld: stalling uitgebreid",
    "Gerealiseerd",
    [[6.178, 52.274]],
    ["fietsenstalling"],
  ],
  [
    "Voorbeeld: veilige oversteek aangelegd",
    "Gerealiseerd",
    [[6.244, 52.253]],
    ["oversteek"],
  ],
];

// Eigen foto's van vrijwilligers, overgenomen van de testkaart.
const photos: Record<string, string> = {
  "Voorbeeld: krappe rotonde": "rotonde",
  "Voorbeeld: hobbelig fietspad": "fietspad",
};

export const password = "alleen-voor-screenshots";
export const users = {
  admin: { id: 1, username: "anna@example.test", name: "Anna Voorbeeld" },
  user: { id: 2, username: "bram@example.test", name: "Bram Voorbeeld" },
};

const comments = [
  [
    "Voorbeeld: krappe rotonde",
    users.user.id,
    "Besproken met de gemeente. Zij kijken naar de voorrang.",
    "2026-01-20 10:30:00",
  ],
  [
    "Voorbeeld: krappe rotonde",
    users.admin.id,
    "Mooi. Ik zet het op de agenda voor het volgende overleg.",
    "2026-01-21 19:15:00",
  ],
] as const;

const introduction = `<h1>Welkom bij de Fietsersbond</h1>
<p>Deze kaart toont alle onderwerpen waar we ons mee bezighouden.</p>
<p><strong>Om te beginnen:</strong></p>
<ol><li data-list="ordered"><span class="ql-ui"></span>Klik op een onderwerp op de kaart om de details te bekijken</li><li data-list="ordered"><span class="ql-ui"></span>Bekijk de legenda om te zien wat de kleuren betekenen</li></ol>`;

/** Het ronde icoon op de kaart. De app maakt dit bij het opslaan van een categorie. */
function markerImage(iconBody: string, color: string) {
  const iconColor = color === "#FFD503" ? "#000" : "#fff";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="31" fill="${color}" stroke="#fff" stroke-width="2"/>
    <svg x="13" y="13" width="38" height="38" viewBox="0 0 24 24" color="${iconColor}">${iconBody}</svg>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** Slaat de foto van een onderwerp op; geeft de hash terug, het adres van de foto. */
function storePhoto(database: DatabaseSync, title: string) {
  const photo = photos[title];
  if (!photo) return null;
  const data = readFileSync(new URL(`./fotos/${photo}.jpg`, import.meta.url));
  const hash = createHash("sha256").update(data).digest("hex");
  database
    .prepare("INSERT INTO images (hash, mime_type, data) VALUES (?, ?, ?)")
    .run(hash, "image/jpeg", data);
  return hash;
}

/**
 * @param icons de MDI-iconen: SVG-inhoud per naam, zonder "mdi-" ervoor
 * @param passwordHash de bcrypt-hash van `password`, voor alle gebruikers
 */
export function seed(
  database: DatabaseSync,
  icons: Record<string, { body: string }>,
  passwordHash: string,
) {
  database.exec(
    "DELETE FROM users; DELETE FROM issue_tags; DELETE FROM issues; DELETE FROM tags; DELETE FROM categories;",
  );

  const insertUser = database.prepare(
    "INSERT INTO users (id, username, name, role, password_hash) VALUES (?, ?, ?, ?, ?)",
  );
  for (const [role, { id, username, name }] of Object.entries(users)) {
    insertUser.run(id, username, name, role, passwordHash);
  }

  const insertCategory = database.prepare(
    "INSERT INTO categories (name, color, icon, description, icon_data_url) VALUES (?, ?, ?, ?, ?)",
  );
  for (const [name, color, icon, description] of categories) {
    const { body } = icons[icon.replace("mdi-", "")]!;
    insertCategory.run(
      name,
      color,
      icon,
      description,
      markerImage(body, color),
    );
  }

  const insertTag = database.prepare(
    "INSERT INTO tags (tag, label, icon) VALUES (?, ?, ?)",
  );
  for (const tag of tags) insertTag.run(...tag);

  const insertIssue = database.prepare(
    `INSERT INTO issues (title, slug, description, plain_text, image_version, category_id, geometry, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, (SELECT id FROM categories WHERE name = ?), ?, '2026-01-15 12:00:00', ?)`,
  );
  const linkPhoto = database.prepare(
    "INSERT INTO issue_images (issue_id, image_hash) VALUES (?, ?)",
  );
  const insertIssueTag = database.prepare(
    "INSERT INTO issue_tags (issue_id, tag_id) SELECT ?, id FROM tags WHERE tag = ?",
  );
  for (const [
    index,
    [title, category, positions, issueTags],
  ] of issues.entries()) {
    const text = "Dit is een verzonnen onderwerp voor de handleiding.";
    const geometry =
      positions.length === 1
        ? { type: "Point", coordinates: positions[0] }
        : { type: "LineString", coordinates: positions };
    const photo = storePhoto(database, title);
    const { lastInsertRowid } = insertIssue.run(
      title,
      `voorbeeld-${index + 1}`,
      `<p>${text}</p>${photo ? `<p><img src="/api/images/${photo}"></p>` : ""}`,
      text,
      // Zonder versie toont de kaart geen foto in de lijst.
      photo,
      category,
      JSON.stringify(geometry),
      // Onderwerpen met een foto staan zo bovenaan in de lijst.
      photo ? "2026-01-16 12:00:00" : "2026-01-15 12:00:00",
    );
    if (photo) linkPhoto.run(lastInsertRowid, photo);
    for (const tag of issueTags) insertIssueTag.run(lastInsertRowid, tag);
  }

  const insertComment = database.prepare(
    `INSERT INTO comments (issue_id, author_id, body, plain_text, created_at)
     VALUES ((SELECT id FROM issues WHERE title = ?), ?, ?, ?, ?)`,
  );
  for (const [title, authorId, text, createdAt] of comments) {
    insertComment.run(title, authorId, `<p>${text}</p>`, text, createdAt);
  }

  const setText = database.prepare(
    `INSERT INTO text (key, text, text_type) VALUES (?, ?, ?)
     ON CONFLICT (key) DO UPDATE SET text = excluded.text`,
  );
  setText.run("navbar.header", "Fietsersbond Voorbeeld", "plain");
  setText.run("navbar.websiteUrl", "https://www.fietsersbond.nl/", "url");
  setText.run(
    "navbar.contactUrl",
    "https://www.fietsersbond.nl/contact/",
    "url",
  );
  setText.run("intro.content", introduction, "rich");
}
