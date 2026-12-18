// Renders data.json, which the DBDLounge bot uploads whenever tournaments, the leaderboard or results change.
(function () {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const STATUS = { open: "Sign-ups open", running: "In progress", finished: "Finished" };

  function roundName(i, total) {
    const left = total - i;
    return left === 1 ? "Final" : left === 2 ? "Semi-finals" : left === 3 ? "Quarter-finals" : `Round ${i + 1}`;
  }

  function tourney(t) {
    const card = el("article", "tcard " + t.status);
    const head = el("div", "thead");
    head.append(el("h4", null, t.name), el("span", "badge " + t.status, STATUS[t.status] || t.status));
    card.append(head);
    const meta = el("p", "muted");
    meta.textContent = `${t.teams.length}/${t.size} teams`;
    card.append(meta);
    if (t.champion) card.append(el("p", "champ", `🏆 ${t.champion}`));
    if (t.status === "open") {
      const p = el("p", null, "Captains: sign up in #tourney-signups on Discord.");
      card.append(p);
      if (t.teams.length) {
        const chips = el("div", "chips");
        t.teams.forEach((n) => chips.append(el("span", "chip", n)));
        card.append(chips);
      }
    }
    if (t.rounds && t.rounds.length) {
      const br = el("div", "bracket");
      t.rounds.forEach((r, i) => {
        const col = el("div", "bcol");
        col.append(el("h5", null, roundName(i, t.rounds.length)));
        const list = el("div", "blist");
        r.forEach((m) => {
          const box = el("div", "bmatch");
          const bye = i === 0 && (!!m.a !== !!m.b);
          [m.a, m.b].forEach((n) => {
            const cls = "bteam" + (n && m.winner === n ? " won" : "") + (n && m.winner && m.winner !== n ? " lost" : "") + (!n ? " empty" : "");
            box.append(el("div", cls, n || (bye ? "bye" : "TBD")));
          });
          list.append(box);
        });
        col.append(list);
        br.append(col);
      });
      card.append(br);
    }
    return card;
  }

  function render(d) {
    const when = new Date(d.updated);
    $("updated").textContent = "Updated " + when.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
    $("season").textContent = `· Season ${d.season}`;

    const tw = $("tourneys");
    if (d.tournaments.length) {
      tw.replaceChildren(...d.tournaments.map(tourney));
    }

    const body = $("board").querySelector("tbody");
    body.replaceChildren(...d.leaderboard.map((r) => {
      const tr = el("tr");
      [r.rank, r.team, r.elo, r.w, r.l, r.d].forEach((v, i) => tr.append(el("td", i === 1 ? "team" : null, String(v))));
      return tr;
    }));
    $("board").hidden = !d.leaderboard.length;
    $("board-empty").hidden = !!d.leaderboard.length;

    const ul = $("results");
    ul.replaceChildren(...d.results.map((r) => {
      const li = el("li");
      const a = el("span", r.winner === r.a ? "w" : null, r.a);
      const b = el("span", r.winner === r.b ? "w" : null, r.b);
      li.append(a, el("span", "score", r.score || "vs"), b,
        el("span", "tag", r.kind === "tourney" ? "tournament" : "scrim"));
      if (!r.winner) li.append(el("span", "tag", "draw"));
      return li;
    }));
    $("results-empty").hidden = !!d.results.length;
  }

  fetch("data.json?t=" + Date.now(), { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(render)
    .catch(() => { $("updated").textContent = "Live data isn't available right now."; });
})();
