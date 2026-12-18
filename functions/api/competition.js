import { onRequestGet as access } from "./access.js";
import { json, readJson, errorResponse, isSameOrigin } from "../_lib/http.js";
import { isRateLimited } from "../_lib/rate-limit.js";
import inputs from "../../data/competition.cjs";

const { catalog, bank } = inputs;
const targetIds = new Set([...inputs.nationalIds, ...catalog.rows.map(f=>f.id)]);
const validTarget = (id) => targetIds.has(id);
const packets = Array.from({ length: 10 }, (_, i) =>
  bank.items
    .filter((q) =>
      q.id.startsWith("SKD26-SET" + String(i + 1).padStart(2, "0") + "-"),
    )
    .sort(
      (a, b) =>
        ["TWK", "TIU", "TKP"].indexOf(a.id.split("-")[2]) -
        ["TWK", "TIU", "TKP"].indexOf(b.id.split("-")[2]),
    ),
);

export function grade(packet, answers) {
  const items = packets[packet - 1];
  if (
    !items ||
    items.length !== 110 ||
    !Array.isArray(answers) ||
    answers.length !== 110
  )
    return null;
  const score = [0, 0, 0];
  for (const [i, q] of items.entries()) {
    const a = answers[i];
    if (!Number.isInteger(a) || a < 0 || a > 4) return null;
    score[i < 30 ? 0 : i < 65 ? 1 : 2] += q.tkp
      ? (q.scores?.[a] ?? 5 - a)
      : q.a === a
        ? 5
        : 0;
  }
  return score;
}

function periodBounds(week, now) {
  const local = new Date(now + 7 * 3600000);
  local.setUTCHours(0, 0, 0, 0);
  const today = local.getTime() - 7 * 3600000;
  const since = week ? today - ((local.getUTCDay() + 6) % 7) * 86400000 : 0;
  return {today,since};
}

// Only @ handles are opt-in. Keep random verified aliases out of history.
// Accounts predating the launch of leaderboard profiles (PR 66).
const profilesLaunched = "2026-12-18T08:50:29Z";
const anonymousAlias = (chosen=false) => (chosen ? "Anonim " : "Peserta ") + crypto.randomUUID().slice(0, 8);
async function saveProfile(sql,user,body) {
  if (typeof body.anonymous !== "boolean")
    return errorResponse("Pilih visibilitas profil.");
  const name = typeof body.username === "string" ? body.username.trim().replace(/^@/, "") : "";
  if (!body.anonymous && (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(name) ||
      /^(admin|moderator|belajarskd|support|bkn|panrb|sscasn|kamu|peserta_?\d*)$/i.test(name)))
    return errorResponse("Gunakan 3–20 karakter, mulai dengan huruf. Nama ini tidak valid atau dicadangkan.");
  const alias = body.anonymous ? anonymousAlias(true) : "@"+name.toLowerCase();
  const result = await sql(
    `INSERT INTO skd_alias(user_id,alias) VALUES(?,?)
     ON CONFLICT(user_id) DO UPDATE SET alias=excluded.alias
     WHERE (?=0 OR skd_alias.alias GLOB 'Peserta *')
       AND NOT EXISTS (SELECT 1 FROM skd_alias WHERE alias=excluded.alias AND user_id<>excluded.user_id)
     ON CONFLICT(alias) DO NOTHING`, user, alias, body.welcome ? 1 : 0
  ).run();
  if (!result.meta.changes) return errorResponse("Username sudah dipakai. Pilih yang lain.",409);
  return json({username:body.anonymous ? "" : alias.slice(1)});
}

export async function community(db,user,week,now){
  const since = periodBounds(week,now).since;
  const query = `WITH raw AS (
  SELECT p.user_id, json_extract(j.value,'$.r') r,
    json_extract(j.value,'$.TWK') w,json_extract(j.value,'$.TIU') i,
    json_extract(j.value,'$.TKP') k,json_extract(j.value,'$.createdAt') dt
  FROM user_learning_progress p, json_each(p.progress_json,'$.tryoutHistory') j
), best AS (
  SELECT user_id,MAX(w+i+k) score FROM raw
  WHERE length(r)=110 AND substr(r,1,65) NOT GLOB '*[^bs]*'
    AND substr(r,66) NOT GLOB '*[^1-5]*'
    AND w=(30-length(replace(substr(r,1,30),'b','')))*5
    AND i=(35-length(replace(substr(r,31,35),'b','')))*5
    AND k=(45-length(replace(substr(r,66),'1','')))*1
         +(45-length(replace(substr(r,66),'2','')))*2
         +(45-length(replace(substr(r,66),'3','')))*3
         +(45-length(replace(substr(r,66),'4','')))*4
         +(45-length(replace(substr(r,66),'5','')))*5
    AND julianday(dt) BETWEEN julianday(?) AND julianday(?)
  GROUP BY user_id
), ranks AS (
  SELECT user_id,score,RANK() OVER (ORDER BY score DESC) position FROM best
)
SELECT score,position,COUNT(*) n,
  json_group_array(alias) FILTER (WHERE alias GLOB '@*') handles,
  MAX(CASE WHEN user_id=? AND alias GLOB '@*' THEN alias END) own,
  MAX(CASE WHEN user_id=? THEN score END) personal,
  MAX(CASE WHEN user_id=? THEN position END) place
FROM ranks LEFT JOIN skd_alias USING(user_id) GROUP BY score,position ORDER BY score DESC`;
  const {results} = await db.prepare(query).bind(
    new Date(since).toISOString(),new Date(now).toISOString(),user,user,user
  ).all();
  const population=results.reduce((sum,x)=>sum+x.n,0);
  if(population<5)return {population,groups:[],mine:null};
  const self=results.find(x=>x.place!=null);
  const standings=results.map(({score,position,n,handles,own})=>{
    const names=JSON.parse(handles).sort();
    return {score,position,count:n,...(names.length ? {names} : {}),
      ...(own ? {ownIndex:names.indexOf(own)} : {})};
  });
  const bands=new Map();
  for(const {score,n} of results){
    const band=Math.min(500,Math.floor(score/50)*50);
    bands.set(band,(bands.get(band)||0)+n);
  }
  const groups=[];
  let top=550, pending=0;
  for(const [band,n] of bands){
    pending+=n;
    if(pending>=5){
      groups.push({top,bottom:band,count:pending});
      top=band-1;
      pending=0;
    }
  }
  const last=groups.at(-1);
  last.bottom=0;
  last.count+=pending;
  return {population,groups,standings,mine:self?{position:self.place,total:self.personal}:null};
}

export async function board(db, user, week, target, now) {
  const {today,since}=periodBounds(week,now);
  const query = `WITH attempts AS (
    SELECT a.user_id,alias,twk,tiu,tkp,twk+tiu+tkp total,finished,
      ROW_NUMBER() OVER(PARTITION BY a.user_id ORDER BY twk+tiu+tkp DESC,finished,id) choice
    FROM skd_attempts a JOIN skd_alias USING(user_id)
    WHERE finished>=? AND finished<? AND (?='' OR EXISTS(
      SELECT 1 FROM skd_targets t WHERE t.target=? AND t.user_id=a.user_id))
  ), ranked AS (
    SELECT alias,twk,tiu,tkp,total,user_id=? mine,
      RANK() OVER(ORDER BY total DESC) position,
      COUNT(*) OVER() population,
      ROUND(100.0*(RANK() OVER(ORDER BY total)-1)/COUNT(*) OVER()) percentile
    FROM attempts WHERE choice=1
  ) SELECT * FROM ranked WHERE position<=100 OR mine ORDER BY position,alias`;
  const read = async (end) =>
    (await db.prepare(query).bind(since, end, target, target, user).all())
      .results;
  const rows = await read(now + 1);
  const me = rows.find((x) => x.mine);
  if (me) {
    const previous = (await read(today)).find((x) => x.mine);
    me.change = previous ? previous.position - me.position : null;
  }
  return rows;
}

async function handle(context) {
  const { request, env } = context;
  const write = request.method === "POST";
  if (write && !isSameOrigin(request))
    return errorResponse("Origin tidak valid.", 403);
  const check = await access(context);
  if (!check.ok) return check;
  const { userId: user, fullAccess } = await check.json();
  if (!user || !fullAccess)
    return errorResponse("Akses belajar diperlukan.", 403);
  const db = env.DB,
    now = Date.now();
  const sql = (s, ...args) => db.prepare(s).bind(...args);
  if (!write) {
    const params = new URL(request.url).searchParams;
    const target = params.get("target") || "";
    if (target && !validTarget(target))
      return errorResponse("Formasi tidak dikenal.");
    if (params.has("interest")) {
      // The primary key (user_id,target) guarantees a single vote per account.
      const {results} = await sql(
        "SELECT target, COUNT(*) AS n, MAX(user_id=?) AS mine FROM skd_targets GROUP BY target",
        user
      ).all();
      const counts = new Map(results.map(row => [row.target,row.n]));
      return json({
        targets: results.filter(row => row.mine && validTarget(row.target)).map(row => row.target),
        // Keep zeroes for legacy clients, send other totals sparsely.
        interest: Object.fromEntries([
          ...catalog.rows.map(({id}) => [id,counts.get(id) ?? 0]),
          ...results.filter(row=>validTarget(row.target)).map(row=>[row.target,row.n])
        ])
      });
    }
    const targets = (
      await sql("SELECT target FROM skd_targets WHERE user_id=?", user).all()
    ).results.map((x) => x.target);
    if (params.has("welcome")) {
      const eligible = await sql(
        `SELECT 1 FROM users u LEFT JOIN skd_alias a ON a.user_id=u.id
         WHERE u.id=? AND julianday(u.created_at)<julianday(?)
           AND (a.alias IS NULL OR a.alias GLOB 'Peserta *')`,user,profilesLaunched
      ).first();
      return json({userId:user, welcome:!!eligible, targets});
    }
    if (target && !targets.includes(target))
      return errorResponse("Simpan dulu formasi ini.", 403);
    const rows = params.has("board")
      ? await board(db, user, params.get("period") === "week", target, now)
      : [];
    const summary=params.has("board") && !target
      ? await community(db,user,params.get("period")==="week",now)
      : null;
    const profile = params.has("board") ? null : await sql(
      "SELECT alias FROM skd_alias WHERE user_id=? AND alias GLOB '@*'",user
    ).first();
    return json({ targets, rows, summary, username:profile?.alias.slice(1) ?? "" });
  }
  const body = await readJson(request);
  if (body?.action === "profile") {
    if (body.welcome && body.userId !== user)
      return errorResponse("Akun berubah. Muat ulang halaman.",409);
    return saveProfile(sql,user,body);
  }
  if (body?.action === "save" || body?.action === "remove") {
    if (!validTarget(body.target))
      return errorResponse("Formasi tidak dikenal.");
    const statement =
      body.action === "save"
        ? "INSERT OR IGNORE INTO skd_targets(user_id,target) VALUES (?,?)"
        : "DELETE FROM skd_targets WHERE user_id=? AND target=?";
    await sql(statement, user, body.target).run();
    const {n} = await sql("SELECT COUNT(*) AS n FROM skd_targets WHERE target=?", body.target).first();
    return json({ ok: true, count:n });
  }
  if (body?.action === "withdraw") {
    await sql("DELETE FROM skd_attempts WHERE user_id=?", user).run();
    return json({ ok: true });
  }
  if (body?.action === "start") {
    if (
      await isRateLimited(env, request, "ranked", user, 10, 3600, {
        identityMaximum: 10,
      })
    )
      return errorResponse("Coba lagi dalam satu jam.", 429);
    const id = crypto.randomUUID(),
      packet = 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 10);
    await sql(
      "DELETE FROM skd_attempts WHERE user_id=? AND finished IS NULL AND started<?",
      user,
      now - 6100000,
    ).run();
    await sql(
      "INSERT INTO skd_attempts(id,user_id,packet,started) VALUES(?,?,?,?)",
      id,
      user,
      packet,
      now,
    ).run();
    return json({
      id,
      ids: packets[packet - 1].map((q) => q.id),
      end: now + 6000000,
    });
  }
  if (body?.action !== "submit" || typeof body.id !== "string")
    return errorResponse("Permintaan tidak valid.");
  const attempt = await sql(
    "SELECT packet,started FROM skd_attempts WHERE user_id=? AND id=? AND finished IS NULL",
    user,
    body.id,
  ).first();
  // Allow network transit at automatic submission.
  if (!attempt || now > attempt.started + 6030000)
    return errorResponse("Sesi berakhir atau sudah dikirim.", 409);
  const scores = grade(attempt.packet, body.answers);
  if (!scores)
    return errorResponse("Jawab seluruh 110 soal untuk masuk peringkat.");
  await sql(
    "INSERT OR IGNORE INTO skd_alias(user_id,alias) VALUES(?,?)",
    user,
    anonymousAlias(),
  ).run();
  const r = await sql(
    "UPDATE skd_attempts SET finished=?,twk=?,tiu=?,tkp=? WHERE id=? AND user_id=? AND finished IS NULL",
    now,
    ...scores,
    body.id,
    user,
  ).run();
  return r.meta.changes
    ? json({ scores })
    : errorResponse("Sudah dikirim.", 409);
}
export const onRequestGet = handle;
export const onRequestPost = handle;
