import { useState, useEffect, useRef, useMemo, useCallback } from "react";

/* ═══════════════════════════════════════
   ORDEN DE SUPERMERCADO
═══════════════════════════════════════ */
const SUPERMARKET_ORDER = [
  "frescos", "panadería", "lácteos", "básicos", "snacks",
  "bebidas", "alcohol", "congelados", "limpieza", "higiene", "otros",
];

const sortByStore = (items) =>
  [...items].sort((a, b) => {
    const ia = SUPERMARKET_ORDER.indexOf(a.category);
    const ib = SUPERMARKET_ORDER.indexOf(b.category);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

/* ═══════════════════════════════════════
   CATEGORIZACIÓN
═══════════════════════════════════════ */
const CATEGORY_RULES = [
  { keywords: ["leche","queso","yogur","kefir","mantequilla","nata","cuajada","mozzarella","parmesano","brie","gouda","ricotta"], category: "lácteos", emoji: "🥛" },
  { keywords: ["pollo","carne","ternera","cerdo","hamburguesa","pavo","lomo","costillas","salchichas","morcilla","chorizo","bacon","panceta"], category: "frescos", emoji: "🥩" },
  { keywords: ["fuet","jamón","pechuga","fiambre","mortadela","salami","pepperoni"], category: "frescos", emoji: "🥓" },
  { keywords: ["pescado","salmón","atún","merluza","gambas","langostinos","boquerones","sardinas","mejillones","almejas","pulpo","calamar"], category: "frescos", emoji: "🐟" },
  { keywords: ["manzana","plátano","naranja","fruta","uva","pera","fresa","limón","mango","kiwi","piña","melocotón","ciruela","cereza","sandía","melón","granada"], category: "frescos", emoji: "🍎" },
  { keywords: ["lechuga","tomate","cebolla","verdura","pepino","pimiento","zanahoria","espinaca","brócoli","calabacín","berenjena","apio","rúcula","espárrago","alcachofa","champiñón","aguacate","patata"], category: "frescos", emoji: "🥦" },
  { keywords: ["pan","bollería","croissant","baguette","brioche","chapata","hogaza","focaccia","pita","tortilla de trigo"], category: "panadería", emoji: "🥖" },
  { keywords: ["galletas","snack","patatas fritas","chocolate","nocilla","hummus","pipas","frutos secos","almendras","nueces","anacardos","cacahuetes","palomitas","barritas","gominolas","caramelos"], category: "snacks", emoji: "🍪" },
  { keywords: ["arroz","pasta","harina","legumbres","lentejas","garbanzos","alubias","fideos","macarrones","espaguetis","cuscús","quinoa","bulgur"], category: "básicos", emoji: "🍝" },
  { keywords: ["aceite","sal","azúcar","vinagre","pimienta","especias","ajo","comino","orégano","canela","pimentón","curry","cúrcuma","tomillo","romero","laurel","mayonesa","ketchup","mostaza","soja","salsa"], category: "básicos", emoji: "🧂" },
  { keywords: ["café","té","refresco","agua","cerveza","zumo","batido","horchata","nestea","cola","tónica","fanta","sprite","pepsi","limonada","cacao","cola-cao","nesquik"], category: "bebidas", emoji: "☕" },
  { keywords: ["vino","cava","champán","ron","whisky","vodka","ginebra","licor","sidra","vermut","brandy","tequila"], category: "alcohol", emoji: "🍷" },
  { keywords: ["pizza","congelado","helado","lasaña","croquetas","nuggets","empanadillas","canelones","paella congelada"], category: "congelados", emoji: "🧊" },
  { keywords: ["detergente","lejía","limpieza","suavizante","fregaplatos","bayeta","estropajo","mopa","escoba","bolsa basura","ambientador","desatascador","limpiacristales"], category: "limpieza", emoji: "🧼" },
  { keywords: ["papel higiénico","pañuelos","servilletas","bolsas","film","aluminio","papel cocina","papel de aluminio"], category: "hogar", emoji: "🧻" },
  { keywords: ["champú","gel","desodorante","crema","colonia","pasta de dientes","cepillo","maquinilla","afeitado","jabón","toallitas","compresas","tampones","pañales"], category: "higiene", emoji: "🧴" },
  { keywords: ["muesli","cereales","avena","granola","corn flakes","copos"], category: "desayuno", emoji: "🌾" },
];

const EXACT_ITEMS = {
  hummus: { category: "snacks", emoji: "🧆" },
  gazpacho: { category: "frescos", emoji: "🥣" },
  fuet: { category: "frescos", emoji: "🥓" },
  nocilla: { category: "snacks", emoji: "🍫" },
  nutella: { category: "snacks", emoji: "🍫" },
  aguacate: { category: "frescos", emoji: "🥑" },
  huevos: { category: "básicos", emoji: "🥚" },
  huevo: { category: "básicos", emoji: "🥚" },
  mantequilla: { category: "lácteos", emoji: "🧈" },
};

const categorizeItem = (name) => {
  const lower = name.toLowerCase().trim();
  if (EXACT_ITEMS[lower]) return EXACT_ITEMS[lower];
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((k) => lower.includes(k)))
      return { category: rule.category, emoji: rule.emoji };
  }
  return { category: "otros", emoji: "🛒" };
};

/* ═══════════════════════════════════════
   COLORES
═══════════════════════════════════════ */
const CAT_COLORS = {
  lácteos: "#60a5fa", frescos: "#34d399", panadería: "#fbbf24",
  snacks: "#f87171", básicos: "#a78bfa", bebidas: "#38bdf8",
  alcohol: "#f472b6", limpieza: "#4ade80", hogar: "#fb923c",
  higiene: "#e879f9", congelados: "#67e8f9", desayuno: "#facc15",
  otros: "#94a3b8",
};

/* ═══════════════════════════════════════
   SUGERENCIAS
═══════════════════════════════════════ */
const SUGGESTIONS_POOL = [
  "Leche entera","Leche desnatada","Yogur natural","Queso rallado","Mantequilla","Nata para cocinar",
  "Pechuga de pollo","Carne picada","Salmón fresco","Jamón york","Fuet","Huevos","Bacon",
  "Pan de molde","Barra de pan","Croissant","Chapata",
  "Arroz","Pasta","Lentejas","Garbanzos","Harina","Macarrones","Espaguetis","Quinoa",
  "Tomate frito","Lechuga","Cebolla","Pimiento rojo","Zanahoria","Espinacas","Aguacate","Patatas","Brócoli",
  "Plátano","Manzana","Naranjas","Fresas","Limones","Uvas","Kiwi",
  "Café molido","Té verde","Agua mineral","Coca-Cola","Cerveza","Zumo de naranja","Horchata",
  "Vino tinto","Cava","Cerveza sin alcohol",
  "Patatas fritas","Galletas","Chocolate negro","Hummus","Nocilla","Frutos secos","Almendras",
  "Pizza congelada","Helado de vainilla","Croquetas congeladas",
  "Detergente ropa","Lejía","Suavizante","Fregaplatos","Bayetas","Bolsas basura",
  "Papel higiénico","Servilletas","Papel de cocina",
  "Champú","Gel de ducha","Desodorante","Pasta de dientes",
  "Aceite de oliva","Sal","Azúcar","Vinagre","Mayonesa","Ketchup",
  "Muesli","Avena","Cereales","Corn Flakes",
];

/* ═══════════════════════════════════════
   COMPARTIR POR URL
═══════════════════════════════════════ */
const encodeList = (items) => {
  const minimal = items.map(({ name, emoji, category, done }) => ({ n: name, e: emoji, c: category, d: done ? 1 : 0 }));
  return btoa(encodeURIComponent(JSON.stringify(minimal)));
};

const decodeList = (str) => {
  try {
    const parsed = JSON.parse(decodeURIComponent(atob(str)));
    return parsed.map((i, idx) => ({ id: Date.now() + idx, name: i.n, emoji: i.e, category: i.c, done: !!i.d }));
  } catch { return null; }
};

const getSharedList = () => {
  const params = new URLSearchParams(window.location.search);
  const data = params.get("lista");
  return data ? decodeList(data) : null;
};

/* ═══════════════════════════════════════
   STORAGE HELPERS
═══════════════════════════════════════ */
const ls = {
  get: (key, fallback) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} },
};

const DEFAULT_LISTS = {
  "Compra semanal": [
    { id: 1, name: "Café", emoji: "☕", category: "bebidas", done: false },
    { id: 2, name: "Galletas", emoji: "🍪", category: "snacks", done: false },
    { id: 3, name: "Leche entera", emoji: "🥛", category: "lácteos", done: false },
    { id: 4, name: "Naranjas", emoji: "🍎", category: "frescos", done: false },
    { id: 5, name: "Arroz", emoji: "🍝", category: "básicos", done: false },
  ],
};

/* ═══════════════════════════════════════
   HIGHLIGHT
═══════════════════════════════════════ */
function Highlight({ text, query }) {
  if (!query) return <span>{text}</span>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <mark style={{ background: "#f5e64244", color: "#f5e642", borderRadius: 3, padding: "0 1px" }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </span>
  );
}

/* ═══════════════════════════════════════
   COMPONENTE PRINCIPAL
═══════════════════════════════════════ */
export default function App() {
  // ── Multilista
  const [lists, setLists] = useState(() => ls.get("lists_v2", DEFAULT_LISTS));
  const [activeList, setActiveList] = useState(() => ls.get("activeList", "Compra semanal"));
  const [showListManager, setShowListManager] = useState(false);
  const [newListName, setNewListName] = useState("");

  // ── Items (lista activa)
  const items = useMemo(() => lists[activeList] || [], [lists, activeList]);
  const setItems = useCallback((updater) => {
    setLists((prev) => {
      const cur = prev[activeList] || [];
      const next = typeof updater === "function" ? updater(cur) : updater;
      const updated = { ...prev, [activeList]: next };
      ls.set("lists_v2", updated);
      return updated;
    });
  }, [activeList]);

  // ── Historial + uso
  const [history, setHistory] = useState(() => ls.get("history_v2", []));
  const [usageMap, setUsageMap] = useState(() => ls.get("usageMap", {}));

  // ── UI
  const [newItem, setNewItem] = useState("");
  const [filter, setFilter] = useState("todos");
  const [suggestions, setSuggestions] = useState([]);
  const [activeSugg, setActiveSugg] = useState(-1);
  const [copied, setCopied] = useState(false);
  const [sortByStoreMode, setSortByStoreMode] = useState(false);
  const [notification, setNotification] = useState(null);
  const inputRef = useRef(null);

  // ── Cargar lista compartida desde URL
  useEffect(() => {
    const shared = getSharedList();
    if (shared) {
      const name = "Lista compartida";
      setLists((prev) => {
        const updated = { ...prev, [name]: shared };
        ls.set("lists_v2", updated);
        return updated;
      });
      setActiveList(name);
      ls.set("activeList", name);
      window.history.replaceState({}, "", window.location.pathname);
      showNotif("📥 Lista compartida cargada");
    }
  }, []);

  useEffect(() => { ls.set("activeList", activeList); }, [activeList]);

  const showNotif = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2200);
  };

  // ── Sugerencias ordenadas por uso
  const sortedSuggestions = useCallback((query) => {
    const pool = [...new Set([...history, ...SUGGESTIONS_POOL])];
    return pool
      .filter((s) => s.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => (usageMap[b] || 0) - (usageMap[a] || 0))
      .slice(0, 7);
  }, [history, usageMap]);

  const handleInput = useCallback((e) => {
    const val = e.target.value;
    setNewItem(val);
    setActiveSugg(-1);
    setSuggestions(val.length > 0 ? sortedSuggestions(val) : []);
  }, [sortedSuggestions]);

  const addItem = useCallback((name = newItem) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const { category, emoji } = categorizeItem(trimmed);

    setItems((p) => sortByStore([...p, { id: Date.now(), name: trimmed, emoji, category, done: false }]));

    setHistory((p) => {
      const updated = [trimmed, ...p.filter((i) => i !== trimmed)].slice(0, 30);
      ls.set("history_v2", updated);
      return updated;
    });

    setUsageMap((p) => {
      const updated = { ...p, [trimmed]: (p[trimmed] || 0) + 1 };
      ls.set("usageMap", updated);
      return updated;
    });

    setNewItem("");
    setSuggestions([]);
    setActiveSugg(-1);
    inputRef.current?.focus();
  }, [newItem, setItems]);

  const toggle = useCallback((id) =>
    setItems((p) => p.map((i) => (i.id === id ? { ...i, done: !i.done } : i))), [setItems]);

  const removeItem = useCallback((id) =>
    setItems((p) => p.filter((i) => i.id !== id)), [setItems]);

  const clearDone = useCallback(() =>
    setItems((p) => p.filter((i) => !i.done)), [setItems]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveSugg((p) => Math.min(p + 1, suggestions.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActiveSugg((p) => Math.max(p - 1, -1)); }
    else if (e.key === "Enter") { activeSugg >= 0 ? addItem(suggestions[activeSugg]) : addItem(); }
    else if (e.key === "Escape") setSuggestions([]);
  }, [activeSugg, suggestions, addItem]);

  // ── Compartir
  const shareList = useCallback(() => {
    const encoded = encodeList(items);
    const url = `${window.location.origin}${window.location.pathname}?lista=${encoded}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      showNotif("🔗 Enlace copiado");
      setTimeout(() => setCopied(false), 2000);
    });
  }, [items]);

  // ── Multilista
  const createList = () => {
    const name = newListName.trim();
    if (!name || lists[name]) return;
    setLists((p) => { const u = { ...p, [name]: [] }; ls.set("lists_v2", u); return u; });
    setActiveList(name);
    ls.set("activeList", name);
    setNewListName("");
    setShowListManager(false);
  };

  const deleteList = (name) => {
    if (Object.keys(lists).length <= 1) return;
    setLists((p) => {
      const u = { ...p };
      delete u[name];
      ls.set("lists_v2", u);
      return u;
    });
    if (activeList === name) {
      const first = Object.keys(lists).find((k) => k !== name);
      setActiveList(first);
      ls.set("activeList", first);
    }
  };

  // ── Derivados
  const displayItems = useMemo(() => {
    const base = filter === "todos" ? items : items.filter((i) => i.category === filter);
    return sortByStoreMode ? sortByStore(base) : base;
  }, [items, filter, sortByStoreMode]);

  const pending = useMemo(() => displayItems.filter((i) => !i.done), [displayItems]);
  const done = useMemo(() => displayItems.filter((i) => i.done), [displayItems]);
  const doneCount = useMemo(() => items.filter((i) => i.done).length, [items]);
  const total = items.length;
  const progress = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  const categories = useMemo(() => ["todos", ...new Set(items.map((i) => i.category))], [items]);

  return (
    <>
      <style>{GLOBAL_CSS}</style>

      {notification && <div className="notif">{notification}</div>}

      <div className="page">

        {/* ── HEADER ── */}
        <header className="header">
          <div className="header-top">
            <span className="header-icon">🛒</span>
            <div style={{ flex: 1 }}>
              <h1 className="header-title">LISTA COMPRA</h1>
              <p className="header-sub">{doneCount} de {total} artículos</p>
            </div>
            <button className="icon-btn" onClick={shareList} title="Compartir lista">
              {copied ? "✓" : "🔗"}
            </button>
            <button className="icon-btn" onClick={() => setShowListManager(true)} title="Gestionar listas">
              📋
            </button>
          </div>

          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="progress-row">
            <span className="progress-pct">{progress}%</span>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className={`clear-btn ${sortByStoreMode ? "clear-btn-active" : ""}`}
                onClick={() => setSortByStoreMode((p) => !p)}
              >
                🏪 Orden supermercado
              </button>
              {doneCount > 0 && (
                <button className="clear-btn" onClick={clearDone}>🗑 Limpiar</button>
              )}
            </div>
          </div>
        </header>

        {/* ── SELECTOR DE LISTA ── */}
        <div className="list-selector">
          {Object.keys(lists).map((name) => (
            <button
              key={name}
              className={`list-chip ${activeList === name ? "list-chip-active" : ""}`}
              onClick={() => { setActiveList(name); setFilter("todos"); }}
            >
              {name}
              {activeList === name && total > 0 && (
                <span className="list-chip-badge">{total}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── FILTROS ── */}
        <div className="filters">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`chip ${filter === cat ? "chip-active" : ""}`}
              style={filter === cat && cat !== "todos"
                ? { background: (CAT_COLORS[cat] || "#94a3b8") + "22", borderColor: CAT_COLORS[cat] || "#94a3b8" }
                : {}}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ── LISTA PENDIENTE ── */}
        <div className="section-label">Por comprar · {pending.length}</div>
        <div className="list">
          {pending.length === 0 && <div className="empty">¡Todo comprado! 🎉</div>}
          {pending.map((item) => (
            <ItemRow key={item.id} item={item} onToggle={toggle} onRemove={removeItem} />
          ))}
        </div>

        {/* ── LISTA COMPRADA ── */}
        {done.length > 0 && (
          <>
            <div className="section-label done-label">Comprado · {done.length}</div>
            <div className="list">
              {done.map((item) => (
                <ItemRow key={item.id} item={item} onToggle={toggle} onRemove={removeItem} />
              ))}
            </div>
          </>
        )}

        {/* ── INPUT FLOTANTE ── */}
        <div className="input-wrapper">
          <div className="input-row">
            <input
              ref={inputRef}
              className="input"
              type="text"
              placeholder="Añadir producto..."
              value={newItem}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              autoComplete="off"
            />
            <button className="add-btn" onClick={() => addItem()}>+</button>
          </div>

          {suggestions.length > 0 && (
            <div className="suggestions">
              {suggestions.map((s, i) => {
                const { emoji, category } = categorizeItem(s);
                const isHistory = history.includes(s);
                return (
                  <div
                    key={i}
                    className={`suggestion-item ${i === activeSugg ? "suggestion-active" : ""}`}
                    onClick={() => addItem(s)}
                  >
                    <span className="sug-emoji">{emoji}</span>
                    <span className="sug-name">
                      <Highlight text={s} query={newItem} />
                    </span>
                    {isHistory && <span className="sug-hist">⏱</span>}
                    {usageMap[s] > 1 && <span className="sug-uses">×{usageMap[s]}</span>}
                    <span className="sug-cat" style={{ color: CAT_COLORS[category] || "#94a3b8" }}>
                      {category}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── MODAL MULTILISTA ── */}
      {showListManager && (
        <div className="modal-overlay" onClick={() => setShowListManager(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">📋 Mis listas</h2>

            <div className="modal-lists">
              {Object.entries(lists).map(([name, its]) => (
                <div key={name} className={`modal-list-item ${activeList === name ? "modal-list-active" : ""}`}>
                  <button
                    className="modal-list-btn"
                    onClick={() => { setActiveList(name); ls.set("activeList", name); setShowListManager(false); }}
                  >
                    <span>{name}</span>
                    <span className="modal-list-count">{its.length} productos</span>
                  </button>
                  {Object.keys(lists).length > 1 && (
                    <button className="modal-del-btn" onClick={() => deleteList(name)}>×</button>
                  )}
                </div>
              ))}
            </div>

            <div className="modal-add">
              <input
                className="input"
                placeholder="Nueva lista..."
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && createList()}
              />
              <button className="add-btn" onClick={createList}>+</button>
            </div>

            <button className="modal-close" onClick={() => setShowListManager(false)}>Cerrar</button>
          </div>
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════
   ITEM ROW
═══════════════════════════════════════ */
function ItemRow({ item, onToggle, onRemove }) {
  const color = CAT_COLORS[item.category] || "#94a3b8";
  return (
    <div className={`item ${item.done ? "item-done" : ""}`}>
      <button
        className={`check ${item.done ? "check-done" : ""}`}
        style={item.done ? { background: color, borderColor: color } : { borderColor: color + "88" }}
        onClick={() => onToggle(item.id)}
      >
        {item.done && "✓"}
      </button>
      <span className="item-emoji">{item.emoji}</span>
      <span className="item-name">{item.name}</span>
      <span className="item-cat" style={{ color, background: color + "18" }}>
        {item.category}
      </span>
      <button className="del-btn" onClick={() => onRemove(item.id)}>×</button>
    </div>
  );
}

/* ═══════════════════════════════════════
   ESTILOS
═══════════════════════════════════════ */
const GLOBAL_CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0b0b0f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #e2e8f0; }

  .page { max-width: 480px; margin: 0 auto; padding: 28px 16px 130px; }

  /* NOTIFICACIÓN */
  .notif {
    position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
    background: #1a1f2e; border: 1px solid #334155; color: #e2e8f0;
    padding: 10px 20px; border-radius: 99px; font-size: 13px; z-index: 1000;
    animation: fadeInDown .25s ease;
    box-shadow: 0 4px 24px rgba(0,0,0,.5);
  }
  @keyframes fadeInDown { from { opacity:0; transform: translateX(-50%) translateY(-10px) } to { opacity:1; transform: translateX(-50%) translateY(0) } }

  /* HEADER */
  .header { margin-bottom: 20px; }
  .header-top { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
  .header-icon { font-size: 38px; }
  .header-title { font-size: 24px; font-weight: 900; letter-spacing: .1em;
    background: linear-gradient(90deg, #f5e642, #ff9d4d); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .header-sub { font-size: 12px; color: #64748b; margin-top: 2px; }
  .icon-btn { background: #0f1117; border: 1px solid #1e293b; color: #94a3b8;
    width: 36px; height: 36px; border-radius: 10px; cursor: pointer; font-size: 16px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    transition: all .2s; }
  .icon-btn:hover { border-color: #334155; color: #e2e8f0; }

  .progress-bar { height: 5px; background: #1e1e2e; border-radius: 99px; overflow: hidden; }
  .progress-fill { height: 100%; background: linear-gradient(90deg,#f5e642,#ff9d4d); border-radius: 99px; transition: width .5s ease; }
  .progress-row { display: flex; justify-content: space-between; align-items: center; margin-top: 6px; flex-wrap: wrap; gap: 6px; }
  .progress-pct { font-size: 11px; color: #475569; }
  .clear-btn { font-size: 11px; color: #64748b; background: transparent; border: 1px solid #1e1e2e;
    padding: 4px 10px; border-radius: 99px; cursor: pointer; transition: all .2s; white-space: nowrap; }
  .clear-btn:hover { color: #f87171; border-color: #f87171; }
  .clear-btn-active { color: #f5e642 !important; border-color: #f5e64288 !important; background: #f5e64210 !important; }

  /* MULTILISTA */
  .list-selector { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid #1e293b; }
  .list-chip { padding: 5px 12px; border-radius: 10px; border: 1px solid #1e293b;
    background: transparent; color: #64748b; font-size: 12px; cursor: pointer; transition: all .2s;
    display: flex; align-items: center; gap: 6px; }
  .list-chip:hover { color: #cbd5e1; border-color: #334155; }
  .list-chip-active { color: #e2e8f0 !important; border-color: #334155 !important; background: #1e293b !important; }
  .list-chip-badge { background: #f5e642; color: #0b0b0f; font-size: 10px; font-weight: 800;
    padding: 1px 6px; border-radius: 99px; }

  /* FILTROS */
  .filters { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 20px; }
  .chip { padding: 5px 12px; border-radius: 99px; border: 1px solid #1e293b;
    background: transparent; color: #64748b; font-size: 11px; cursor: pointer;
    text-transform: capitalize; letter-spacing: .04em; transition: all .2s; }
  .chip:hover { color: #cbd5e1; border-color: #334155; }
  .chip-active { color: #f5e642 !important; border-color: #f5e64288 !important; background: #f5e64210 !important; }

  /* SECCIONES */
  .section-label { font-size: 11px; font-weight: 700; letter-spacing: .1em; color: #334155;
    text-transform: uppercase; margin-bottom: 10px; padding-left: 4px; }
  .done-label { margin-top: 24px; color: #1e3a5f; }
  .empty { text-align: center; color: #334155; font-size: 14px; padding: 24px 0; }

  /* LISTA */
  .list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 8px; }
  .item { display: flex; align-items: center; gap: 10px; padding: 13px 14px;
    background: #0f1117; border: 1px solid #1e293b; border-radius: 14px;
    transition: all .25s; animation: slideIn .2s ease; }
  @keyframes slideIn { from { opacity:0; transform:translateY(-6px) } to { opacity:1; transform:translateY(0) } }
  .item:hover { border-color: #334155; }
  .item-done { opacity: .35; }
  .check { width: 24px; height: 24px; border-radius: 50%; border: 2px solid;
    background: transparent; color: #0b0b0f; font-size: 13px; font-weight: 900;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; transition: all .2s; }
  .item-emoji { font-size: 18px; flex-shrink: 0; }
  .item-name { flex: 1; font-size: 15px; color: #e2e8f0; }
  .item-done .item-name { text-decoration: line-through; color: #475569; }
  .item-cat { font-size: 10px; padding: 2px 8px; border-radius: 99px; flex-shrink: 0;
    text-transform: capitalize; letter-spacing: .04em; font-weight: 600; }
  .del-btn { background: transparent; border: none; color: #334155; font-size: 20px;
    cursor: pointer; line-height: 1; padding: 0 2px; flex-shrink: 0; transition: color .2s; }
  .del-btn:hover { color: #ef4444; }

  /* INPUT FLOTANTE */
  .input-wrapper { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
    width: 100%; max-width: 480px; padding: 12px 16px 24px;
    background: linear-gradient(to top, #0b0b0f 70%, transparent); z-index: 100; }
  .input-row { display: flex; gap: 10px; }
  .input { flex: 1; padding: 14px 16px; border-radius: 14px; border: 1px solid #1e293b;
    background: #0f1117; color: #e2e8f0; font-size: 15px; outline: none;
    transition: border .2s; font-family: inherit; }
  .input:focus { border-color: #f5e64266; }
  .input::placeholder { color: #334155; }
  .add-btn { width: 50px; height: 50px; border-radius: 14px; border: none;
    background: linear-gradient(135deg,#f5e642,#ff9d4d); color: #0b0b0f;
    font-size: 28px; font-weight: 700; cursor: pointer; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    transition: transform .15s, opacity .15s; }
  .add-btn:active { transform: scale(.94); opacity: .85; }

  /* SUGERENCIAS */
  .suggestions { position: absolute; bottom: calc(100% - 12px); left: 16px; right: 16px;
    background: #0f1117; border: 1px solid #1e293b; border-radius: 14px;
    overflow: hidden; box-shadow: 0 -8px 32px rgba(0,0,0,.6); }
  .suggestion-item { display: flex; align-items: center; gap: 8px; padding: 10px 14px;
    cursor: pointer; transition: background .15s; border-bottom: 1px solid #0b0b0f; }
  .suggestion-item:last-child { border-bottom: none; }
  .suggestion-item:hover, .suggestion-active { background: #1a1f2e; }
  .sug-emoji { font-size: 16px; width: 22px; text-align: center; flex-shrink: 0; }
  .sug-name { flex: 1; font-size: 14px; color: #cbd5e1; }
  .sug-hist { font-size: 11px; color: #475569; }
  .sug-uses { font-size: 10px; color: #f5e64288; background: #f5e64211; padding: 1px 5px; border-radius: 99px; }
  .sug-cat { font-size: 10px; text-transform: capitalize; font-weight: 600; flex-shrink: 0; }

  /* MODAL */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.7);
    display: flex; align-items: flex-end; justify-content: center; z-index: 200;
    animation: fadeIn .2s ease; }
  @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
  .modal { background: #0f1117; border: 1px solid #1e293b; border-radius: 20px 20px 0 0;
    width: 100%; max-width: 480px; padding: 24px 20px 36px;
    animation: slideUp .25s ease; }
  @keyframes slideUp { from { transform: translateY(40px); opacity:0 } to { transform: translateY(0); opacity:1 } }
  .modal-title { font-size: 18px; font-weight: 800; margin-bottom: 18px; color: #e2e8f0; }
  .modal-lists { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
  .modal-list-item { display: flex; align-items: center; gap: 8px; }
  .modal-list-btn { flex: 1; display: flex; align-items: center; justify-content: space-between;
    padding: 12px 14px; background: #0b0b0f; border: 1px solid #1e293b;
    border-radius: 12px; color: #e2e8f0; cursor: pointer; text-align: left; transition: border .2s; }
  .modal-list-btn:hover { border-color: #334155; }
  .modal-list-active .modal-list-btn { border-color: #f5e64266; background: #f5e64208; }
  .modal-list-count { font-size: 11px; color: #475569; }
  .modal-del-btn { background: transparent; border: 1px solid #1e293b; color: #475569;
    width: 36px; height: 36px; border-radius: 10px; font-size: 18px; cursor: pointer;
    flex-shrink: 0; transition: all .2s; display: flex; align-items: center; justify-content: center; }
  .modal-del-btn:hover { color: #ef4444; border-color: #ef4444; }
  .modal-add { display: flex; gap: 10px; margin-bottom: 16px; }
  .modal-close { width: 100%; padding: 12px; border-radius: 12px; border: 1px solid #1e293b;
    background: transparent; color: #64748b; font-size: 14px; cursor: pointer; transition: all .2s; }
  .modal-close:hover { color: #e2e8f0; border-color: #334155; }
`;