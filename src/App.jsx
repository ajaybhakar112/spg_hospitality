import { useState } from "react";

/* ------------------------------------------------------------------
   1. THEME  – change colours here only (everything else uses these).
   I could not read the colours from thesecretplate.vercel.app (it loads
   with JavaScript), so these are placeholders. Replace with your real ones.
------------------------------------------------------------------- */
const THEME = {
  ink: "#1b1020",       // page background (deep aubergine)
  panel: "#2a1a31",     // card background
  cream: "#f6ecd9",     // text
  muted: "#b9a8bd",     // secondary text
  saffron: "#f0a93b",   // SPG + The Secret Plate
  jade: "#3fb59b",      // Mantoou
};

/* ------------------------------------------------------------------
   2. DATA  – the whole business lives here. Edit text, add branches.
   A node with `children` opens the next level.
   A node with `details` opens the final detail view.
------------------------------------------------------------------- */
const PAYMENTS = [
  { icon: "📲", label: "UPI", note: "GPay, PhonePe, Paytm" },
  { icon: "💳", label: "Cards", note: "Credit and debit" },
  { icon: "🏦", label: "Net banking", note: "All major banks" },
  { icon: "💵", label: "Cash", note: "Accepted at the counter" },
];
const OFFERS = [
  { icon: "🎉", label: "Weekend special", note: "Sample offer – edit me" },
  { icon: "🎂", label: "Birthday treat", note: "Sample offer – edit me" },
];

const DATA = {
  id: "spg",
  name: "SPG Hospitality",
  tagline: "One group, two restaurant brands",
  icon: "🏛️",
  accent: THEME.saffron,
  children: [
    {
      id: "tsp",
      name: "The Secret Plate",
      tagline: "Indian, Asian and seafood",
      icon: "🍽️",
      accent: THEME.saffron,
      children: [
        {
          id: "tsp-kharghar",
          name: "Kharghar",
          tagline: "Indian and Asian, with live music",
          icon: "📍",
          details: {
            cuisines: [
              { icon: "🍛", label: "Indian", note: "Curries, tandoor, thalis" },
              { icon: "🥢", label: "Asian", note: "Noodles, wok, dimsum" },
            ],
            experiences: [
              { icon: "🎤", label: "Live singing", note: "Evenings at the restaurant" },
              { icon: "🍴", label: "Sunday buffet", note: "Unlimited food" },
            ],
            offers: OFFERS,
            payments: PAYMENTS,
          },
        },
        {
          id: "tsp-belapur",
          name: "Belapur",
          tagline: "Indian and seafood",
          icon: "📍",
          details: {
            cuisines: [
              { icon: "🍛", label: "Indian", note: "Curries, tandoor, thalis" },
              { icon: "🦐", label: "Seafood", note: "Fresh catch, coastal dishes" },
            ],
            experiences: [],
            offers: OFFERS,
            payments: PAYMENTS,
          },
        },
      ],
    },
    {
      id: "man",
      name: "Mantoou",
      tagline: "Asian food in three locations",
      icon: "🥟",
      accent: THEME.jade,
      children: ["Vashi", "Belapur", "Kharghar"].map((city) => ({
        id: "man-" + city.toLowerCase(),
        name: city,
        tagline: "Asian cuisine",
        icon: "📍",
        details: {
          cuisines: [{ icon: "🥢", label: "Asian", note: "Noodles, wok, dimsum" }],
          experiences: [],
          offers: OFFERS,
          payments: PAYMENTS,
        },
      })),
    },
  ],
};

const SECTIONS = [
  ["cuisines", "What we serve"],
  ["experiences", "Experiences"],
  ["offers", "Offers"],
  ["payments", "How you can pay"],
];

/* ------------------------------------------------------------------
   3. LOGIC – turn the clicked path into a list of nodes
------------------------------------------------------------------- */
function resolve(path) {
  const list = [DATA];
  let node = DATA;
  for (const id of path) {
    node = node.children.find((c) => c.id === id);
    list.push(node);
  }
  return list;
}

/* ------------------------------------------------------------------
   4. COMPONENT
------------------------------------------------------------------- */
export default function App() {
  const [path, setPath] = useState([]);            // e.g. ["tsp", "tsp-kharghar"]
  const [tilt, setTilt] = useState({ x: 0, y: 0 }); // mouse tilt of the 3D scene

  const nodes = resolve(path);
  const current = nodes[nodes.length - 1];
  const ancestors = nodes.slice(0, -1);
  const accentOf = (n) => n.accent || nodes.find((a) => a.accent && a.id === path[0])?.accent || THEME.saffron;
  const accent = path.length ? accentOf(nodes[1]) : THEME.saffron;

  const open = (id) => setPath([...path, id]);
  const goTo = (i) => setPath(path.slice(0, i)); // i = how many steps to keep

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({
      x: -((e.clientY - r.top) / r.height - 0.5) * 8,
      y: ((e.clientX - r.left) / r.width - 0.5) * 12,
    });
  };

  return (
    <div className="app" style={{ "--accent": accent }}>
      <style>{css}</style>

      {/* Breadcrumb: click any step to go back */}
      <nav className="crumbs" aria-label="Where you are">
        {nodes.map((n, i) => (
          <button
            key={n.id}
            className={i === nodes.length - 1 ? "crumb here" : "crumb"}
            onClick={() => goTo(i)}
            disabled={i === nodes.length - 1}
          >
            {n.name}
          </button>
        ))}
      </nav>

      <div className="scene" onMouseMove={onMove} onMouseLeave={() => setTilt({ x: 0, y: 0 })}>
        <div className="stage" style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}>
          {/* Parents recede into the background */}
          {ancestors.map((n, i) => (
            <div key={n.id}>
              <button
                className="parent"
                style={{ "--d": ancestors.length - i, "--c": n.accent || accent }}
                onClick={() => goTo(i)}
              >
                <span>{n.icon}</span> {n.name}
              </button>
              <div className="line" />
            </div>
          ))}

          {/* Current level */}
          {current.children ? (
            <>
              <h1 className="title">{current.name}</h1>
              <p className="sub">{current.tagline}. Pick one to open it.</p>
              <div className="row">
                {current.children.map((c, i, arr) => (
                  <button
                    key={c.id}
                    className="card"
                    style={{
                      "--ry": `${(i - (arr.length - 1) / 2) * 9}deg`,
                      "--c": c.accent || accent,
                    }}
                    onClick={() => open(c.id)}
                  >
                    <span className="icon">{c.icon}</span>
                    <strong>{c.name}</strong>
                    <small>{c.tagline}</small>
                    {c.children && <em>{c.children.length} locations inside</em>}
                    {c.details && <em>See the full menu of what we offer</em>}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <Details node={current} />
          )}
        </div>
      </div>

      {path.length > 0 && (
        <button className="back" onClick={() => goTo(path.length - 1)}>
          Go back
        </button>
      )}
    </div>
  );
}

function Details({ node }) {
  return (
    <div className="details">
      <h1 className="title">{node.name}</h1>
      <p className="sub">{node.tagline}</p>
      {SECTIONS.map(([key, heading]) => {
        const items = node.details[key];
        if (!items || items.length === 0) return null;
        return (
          <section key={key} className="group">
            <h2>{heading}</h2>
            <div className="row">
              {items.map((it, i) => (
                <div key={it.label} className="tile" style={{ "--i": i }}>
                  <span className="icon">{it.icon}</span>
                  <strong>{it.label}</strong>
                  <small>{it.note}</small>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------
   5. STYLES – the 3D effect comes from perspective + translateZ
------------------------------------------------------------------- */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,800&family=Outfit:wght@400;500&display=swap');
*{box-sizing:border-box}
.app{min-height:100vh;padding:20px 16px 90px;color:${THEME.cream};font-family:Outfit,system-ui,sans-serif;
  background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--accent) 22%,${THEME.ink}) 0%,${THEME.ink} 65%);
  transition:background .6s}
button{font:inherit;color:inherit;cursor:pointer}
button:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.crumbs{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:12px}
.crumb{background:none;border:1px solid ${THEME.muted}55;border-radius:99px;padding:6px 14px;font-size:14px;color:${THEME.muted}}
.crumb:not(:disabled):hover{border-color:var(--accent);color:${THEME.cream}}
.crumb.here{background:var(--accent);border-color:var(--accent);color:${THEME.ink};font-weight:500;cursor:default}
.scene{perspective:1100px;display:flex;justify-content:center;padding:10px 0}
.stage{transform-style:preserve-3d;transition:transform .2s ease-out;display:flex;flex-direction:column;align-items:center;width:100%;max-width:980px}
.parent{display:block;margin:0 auto;background:${THEME.panel};border:1px solid var(--c);border-radius:14px;padding:8px 18px;
  transform:translateZ(calc(var(--d) * -70px)) scale(.9);opacity:.8;transition:.25s}
.parent:hover{opacity:1;transform:translateZ(calc(var(--d) * -70px + 30px)) scale(.95)}
.line{width:2px;height:34px;margin:0 auto;background:linear-gradient(var(--accent),transparent)}
.title{font-family:Fraunces,serif;font-weight:800;font-size:clamp(34px,6vw,60px);margin:6px 0 4px;text-align:center;line-height:1.05;
  transform:translateZ(60px);text-shadow:0 10px 30px #0008}
.sub{margin:0 0 26px;color:${THEME.muted};text-align:center;transform:translateZ(30px)}
.row{display:flex;flex-wrap:wrap;justify-content:center;gap:22px;transform-style:preserve-3d}
.card{width:250px;display:flex;flex-direction:column;gap:6px;text-align:left;padding:22px;border-radius:22px;
  background:linear-gradient(160deg,color-mix(in srgb,var(--c) 28%,${THEME.panel}),${THEME.panel});
  border:1px solid color-mix(in srgb,var(--c) 70%,transparent);
  box-shadow:0 30px 40px -20px #000c,inset 0 1px 0 #fff2;
  transform:rotateY(var(--ry)) translateZ(40px);transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.card:hover{transform:rotateY(0) translateZ(110px) scale(1.04);box-shadow:0 50px 60px -20px #000e,0 0 40px -8px var(--c)}
.card strong{font-family:Fraunces,serif;font-size:26px;line-height:1.1}
.card small{color:${THEME.muted};font-size:15px}
.card em{margin-top:8px;font-style:normal;font-size:14px;color:var(--c)}
.icon{font-size:34px}
.details{width:100%;transform-style:preserve-3d}
.group{margin-bottom:28px;transform-style:preserve-3d}
.group h2{font-family:Fraunces,serif;font-size:22px;text-align:center;margin:0 0 14px;color:var(--accent)}
.tile{width:210px;display:flex;flex-direction:column;gap:4px;padding:18px;border-radius:18px;background:${THEME.panel};
  border:1px solid ${THEME.muted}33;transform:translateZ(30px);animation:pop .5s both;animation-delay:calc(var(--i) * 90ms);transition:.25s}
.tile:hover{transform:translateZ(80px) rotateX(4deg);border-color:var(--accent)}
.tile strong{font-size:18px}.tile small{color:${THEME.muted}}
.back{position:fixed;left:50%;bottom:22px;translate:-50% 0;background:var(--accent);color:${THEME.ink};border:0;border-radius:99px;
  padding:12px 28px;font-weight:500;box-shadow:0 10px 30px #000a}
@keyframes pop{from{opacity:0;transform:translateZ(-60px) scale(.9)}to{opacity:1;transform:translateZ(30px)}}
@media (prefers-reduced-motion:reduce){.tile{animation:none}.stage,.card,.parent,.tile{transition:none}}
@media (max-width:600px){.card{width:100%}.tile{width:calc(50% - 12px)}}
`;