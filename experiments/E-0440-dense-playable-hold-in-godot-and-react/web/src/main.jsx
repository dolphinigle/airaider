// E-0440 web mock: Ashen Hold console. React owns every control and all text (native DOM
// buttons, input, radio filter); PixiJS draws the painted rooms and the posted workers under
// transparent room buttons, so a click anywhere on a room (sprites included) selects it.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Cutaway, TOP_PLATE, BOTTOM_PLATE } from './cutaway.js';
import { GOODS, assignBlock, forecast, initialPostings, matches, occupants, releaseBlock, roomOutput, signed } from './model.js';
import { runSmoke } from './smoke.js';

const cfg = window.host.config;
const fixture = cfg.fixture;
const assets = cfg.assetsBase;
const roomById = Object.fromEntries((fixture?.rooms || []).map((r) => [r.id, r]));
const personById = Object.fromEntries((fixture?.crew || []).map((c) => [c.id, c]));
const postingName = (roomId) => (roomId ? roomById[roomId]?.name || roomId : 'Free');

function Header({ postings }) {
  const fc = forecast(fixture, postings);
  return (
    <header className="topbar">
      <div className="hold-title">
        <h1>Ashen Hold</h1>
        <span className="week" aria-label={`Week ${fixture.week}`}>Week {fixture.week}</span>
      </div>
      <ul className="stocks" aria-label="Stockpile and weekly change">
        {GOODS.map((g) => {
          const d = fc[g] ?? 0;
          const tone = d > 0 ? 'up' : d < 0 ? 'down' : 'flat';
          return (
            <li key={g} className={`stock ${tone}`} data-good={g}
              title={`${g}: ${fixture.stock[g]} in store, ${signed(d)} per week after demand of ${fixture.demand[g]}`}>
              <span className="stock-name">{g}</span>
              <span className="stock-amt">{fixture.stock[g]}</span>
              <span key={d} className="stock-delta" data-delta={d}>{signed(d)}<small>/wk</small></span>
            </li>
          );
        })}
      </ul>
    </header>
  );
}

function RoomGrid({ postings, selectedRoom, selectedPerson, onSelectRoom, setHint, cutawayRef }) {
  const hostRef = useRef(null);
  const tileRefs = useRef({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const cut = new Cutaway();
    cutawayRef.current = cut;
    let alive = true;
    cut.init(hostRef.current, fixture, assets).then(() => { if (alive) setReady(true); })
      .catch((err) => console.error('cutaway init failed', err));
    return () => { alive = false; };
  }, []);

  useLayoutEffect(() => {
    if (!ready) return;
    const cut = cutawayRef.current;
    const measure = () => {
      const host = hostRef.current;
      cut.resize(host.clientWidth, host.clientHeight);
      cut.setLayout(fixture.rooms.map((r) => {
        const el = tileRefs.current[r.id];
        return { id: r.id, x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
      }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hostRef.current);
    window.__holdReady = true;
    return () => ro.disconnect();
  }, [ready]);

  useEffect(() => {
    if (ready) cutawayRef.current.setData({ fixture, postings, selectedRoom, selectedPerson });
  }, [ready, postings, selectedRoom, selectedPerson]);

  return (
    <section className="rooms" aria-label="Rooms of Ashen Hold" ref={hostRef}>
      <div className="room-grid">
        {fixture.rooms.map((r) => {
          const crew = occupants(fixture, postings, r.id);
          const n = crew.length;
          const full = n >= r.capacity;
          const out = roomOutput(r, n);
          const sel = r.id === selectedRoom;
          const hint = `${r.name}: ${n} of ${r.capacity} posted, ${signed(out)} ${r.good} a week (${r.rate} each).${full ? ' Full.' : ''}`;
          return (
            <button key={r.id} type="button" ref={(el) => { tileRefs.current[r.id] = el; }}
              className={`room${sel ? ' selected' : ''}${full ? ' full' : ''}`} data-room={r.id}
              aria-pressed={sel} aria-label={hint}
              onClick={() => onSelectRoom(r.id)}
              onMouseEnter={() => setHint(`${hint} Click to select.`)} onMouseLeave={() => setHint(null)}
              onFocus={() => setHint(`${hint} Enter selects.`)} onBlur={() => setHint(null)}>
              <span className="room-name" style={{ height: TOP_PLATE }}>{r.name}</span>
              <span className="room-stats" style={{ height: BOTTOM_PLATE }}>
                <span className="occ" aria-hidden="true">
                  {Array.from({ length: r.capacity }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}
                  <b>{n}/{r.capacity}</b>
                </span>
                <span className={`out ${out > 0 ? 'up' : 'flat'}`}>{signed(out)} {r.good}</span>
              </span>
            </button>
          );
        })}
      </div>
      {!ready && <div className="loading">Loading the hold…</div>}
    </section>
  );
}

function RoomDetail({ roomId, postings, selectedPerson, onSelectPerson }) {
  const r = roomById[roomId];
  if (!r) return <section className="detail empty"><p>Select a room on the left.</p></section>;
  const crew = occupants(fixture, postings, r.id);
  const n = crew.length;
  const out = roomOutput(r, n);
  return (
    <section className="detail" aria-label="Selected room">
      <img className="detail-art" src={assets + r.art} alt="" />
      <div className="detail-head">
        <h2>{r.name}</h2>
        <dl className="detail-facts">
          <div><dt>Posted</dt><dd data-occupancy={`${n}/${r.capacity}`}>{n} / {r.capacity}{n >= r.capacity ? ' · full' : ''}</dd></div>
          <div><dt>Output</dt><dd className={out > 0 ? 'up' : 'flat'} data-output={out}>{signed(out)} {r.good}/wk</dd></div>
          <div><dt>Per worker</dt><dd>{r.rate} {r.good}</dd></div>
        </dl>
      </div>
        <ul className="detail-crew" aria-label={`Posted to ${r.name}`}>
          {crew.map((c) => (
            <li key={c.id}>
              <button type="button" className={`chip${c.id === selectedPerson ? ' selected' : ''}`} aria-pressed={c.id === selectedPerson}
                onClick={() => onSelectPerson(c.id)} title={`Select ${c.name}`}>
                <img src={assets + c.face} alt="" />{c.name}
              </button>
            </li>
          ))}
          {Array.from({ length: r.capacity - n }, (_, i) => <li key={`open${i}`} className="open-slot">Open</li>)}
        </ul>
    </section>
  );
}

function Company({ postings, selectedPerson, onSelectPerson, query, setQuery, filter, setFilter, setHint }) {
  const all = fixture.crew;
  const freeCount = all.filter((c) => !postings[c.id]).length;
  const shown = all.filter((c) => (filter === 'all' || !postings[c.id]) && matches(c, query));
  return (
    <section className="company" aria-label="Company">
      <div className="company-head">
        <h2>Company <span className="count">{all.length}</span></h2>
        <div className="filter" role="radiogroup" aria-label="Show">
          {[['all', `All ${all.length}`], ['available', `Available ${freeCount}`]].map(([k, label]) => (
            <button key={k} type="button" role="radio" aria-checked={filter === k} data-filter={k}
              className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}
              onMouseEnter={() => setHint(k === 'all' ? 'Show the whole company.' : 'Show only people with no posting.')}
              onMouseLeave={() => setHint(null)}>{label}</button>
          ))}
        </div>
      </div>
      <label className="search">
        <span>Search</span>
        <input type="search" value={query} placeholder="Name or role" aria-label="Search company by name or role"
          onChange={(e) => setQuery(e.target.value)} spellCheck={false} />
      </label>
      <ul className="roster" aria-label="Company list" data-shown={shown.length}>
        {shown.map((c) => {
          const sel = c.id === selectedPerson;
          const post = postings[c.id];
          return (
            <li key={c.id}>
              <button type="button" className={`person${sel ? ' selected' : ''}`} data-person={c.id} aria-pressed={sel}
                onClick={() => onSelectPerson(sel ? null : c.id)}
                onMouseEnter={() => setHint(`${c.name}, ${c.role}: ${post ? `posted to ${postingName(post)}` : 'free'}. Click to ${sel ? 'deselect' : 'select'}.`)}
                onMouseLeave={() => setHint(null)}>
                <img className="face" src={assets + c.face} alt="" />
                <span className="who"><b>{c.name}</b><small>{c.role}</small></span>
                <span className={`posting${post ? '' : ' free'}`}>{postingName(post)}</span>
              </button>
            </li>
          );
        })}
        {!shown.length && <li className="none">No one matches.</li>}
      </ul>
    </section>
  );
}

function Actions({ postings, selectedPerson, selectedRoom, onAssign, onRelease, onReset, hint, note, setHint }) {
  const p = personById[selectedPerson];
  const r = roomById[selectedRoom];
  const aBlock = assignBlock(fixture, postings, selectedPerson, selectedRoom);
  const rBlock = releaseBlock(postings, selectedPerson);
  const moving = p && postings[p.id] && r && postings[p.id] !== r.id;
  const reason = aBlock && p ? aBlock : null;
  const line = note || hint || reason || (p ? `${p.name} is ${postings[p.id] ? `posted to ${postingName(postings[p.id])}` : 'free'}.` : 'Select a person, then Assign them to the selected room.');
  return (
    <section className="actions" aria-label="Orders">
      <div className="who-line">
        {p ? <><img src={assets + p.face} alt="" /><span><b>{p.name}</b> · {p.role} · <em>{postingName(postings[p.id])}</em></span></>
          : <span className="muted">No one selected</span>}
      </div>
      <div className="buttons">
        <button type="button" className="primary" data-action="assign" disabled={!!aBlock} onClick={onAssign}
          onMouseEnter={() => setHint(aBlock || `${moving ? 'Move' : 'Post'} ${p.name} to ${r.name}.`)} onMouseLeave={() => setHint(null)}>
          Assign<small>{r ? `to ${r.name}` : 'to room'}</small>
        </button>
        <button type="button" data-action="release" disabled={!!rBlock} onClick={onRelease}
          onMouseEnter={() => setHint(rBlock || `Free ${p.name} from ${postingName(postings[p.id])}.`)} onMouseLeave={() => setHint(null)}>
          Release<small>{p && postings[p.id] ? `from ${postingName(postings[p.id])}` : 'unassign'}</small>
        </button>
        <button type="button" className="quiet" data-action="reset" onClick={onReset}
          onMouseEnter={() => setHint('Put every posting back as the fixture had it.')} onMouseLeave={() => setHint(null)}>
          Reset<small>all postings</small>
        </button>
      </div>
      <p className="hint" role="status" aria-live="polite">{line}</p>
    </section>
  );
}

function App() {
  const [postings, setPostings] = useState(() => initialPostings(fixture));
  const [selectedRoom, setSelectedRoom] = useState('hunterslodge');
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [hint, setHint] = useState(null);
  const [note, setNote] = useState(null);
  const cutawayRef = useRef(null);
  // A fresh hover hint replaces the last order's confirmation line.
  const hover = (h) => { if (h) setNote(null); setHint(h); };

  const say = (text) => setNote(text);
  const selectRoom = (id) => { setSelectedRoom(id); setNote(null); };
  const selectPerson = (id) => { setSelectedPerson(id); setNote(null); };
  const assign = () => {
    if (assignBlock(fixture, postings, selectedPerson, selectedRoom)) return;
    const from = postings[selectedPerson];
    setPostings({ ...postings, [selectedPerson]: selectedRoom });
    say(`${personById[selectedPerson].name} ${from ? `moved from ${postingName(from)} to` : 'posted to'} ${postingName(selectedRoom)}.`);
  };
  const release = () => {
    if (releaseBlock(postings, selectedPerson)) return;
    say(`${personById[selectedPerson].name} released from ${postingName(postings[selectedPerson])}.`);
    setPostings({ ...postings, [selectedPerson]: '' });
  };
  const reset = () => { setPostings(initialPostings(fixture)); say('Postings restored to the fixture.'); };

  // Read-only view for the smoke driver's assertions (inputs go through real Chromium events).
  const stateRef = useRef();
  stateRef.current = { postings, selectedRoom, selectedPerson, query, filter };
  useMemo(() => {
    window.__hold = {
      state: () => ({ ...stateRef.current, forecast: forecast(fixture, stateRef.current.postings) }),
      cutaway: () => cutawayRef.current,
    };
  }, []);

  return (
    <div className="app">
      <Header postings={postings} />
      <main className="main">
        <RoomGrid postings={postings} selectedRoom={selectedRoom} selectedPerson={selectedPerson}
          onSelectRoom={selectRoom} setHint={hover} cutawayRef={cutawayRef} />
        <aside className="side" aria-label="Roster">
          <RoomDetail roomId={selectedRoom} postings={postings} selectedPerson={selectedPerson} onSelectPerson={selectPerson} />
          <Company postings={postings} selectedPerson={selectedPerson} onSelectPerson={selectPerson}
            query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} setHint={hover} />
          <Actions postings={postings} selectedPerson={selectedPerson} selectedRoom={selectedRoom}
            onAssign={assign} onRelease={release} onReset={reset} hint={hint} note={note} setHint={hover} />
        </aside>
      </main>
    </div>
  );
}

const root = createRoot(document.getElementById('root'));
if (!fixture) {
  root.render(<div className="fatal">Fixture missing: {cfg.fixtureError}</div>);
} else {
  root.render(<App />);
  if (cfg.smoke) runSmoke(fixture).catch(async (err) => {
    await window.host.writeResult(JSON.stringify({ ok: false, error: String(err?.stack || err) }));
    window.host.quit(1);
  });
}
