using System.Collections.Immutable;
using System.Diagnostics;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game;
using Misfits.Prestige;
using Misfits.Relics;
using Misfits.Session;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;

// The rules of the sketch, tried; then its speed in a fort far bigger than the rules allow.
const int People = 200, RoomsN = 80, Pairs = 6000, History = 20000;
string[] skills = ["cook", "smith", "farm", "brew"];
var buildings = Enumerable.Range(0, 40).ToDictionary(i => new Key<BuildingDef>($"b{i}"), i => new BuildingDef(skills[i % 4], 50, new($"g{i}")));
Rules rules = GameRules.Load(buildings, new Setup());
Reading r = rules.Read(rules.Start(7));
GameState now = rules.Apply(r, new Fill(People, RoomsN, Pairs, History, skills)).State;
int bad = 0;
void Must(string what, bool ok) { Console.WriteLine($"{(ok ? "ok  " : "FAIL")} {what}"); if (!ok) bad++; }
void Refused(string what, Action run) { bool threw = false; try { run(); } catch (InvalidOperationException) { threw = true; } catch (ArgumentException) { threw = true; } Must(what, threw); }
Result Do(Command c) { Result x = rules.Apply(r, c); now = x.State; return x; }

for (int i = 1; i < People; i++) if (Do(new GiveJob(new(i), new(i % RoomsN))).Refused is { } why) throw new($"setup: {why}");
Id<Unit> ann = new(0); Id<Room> kitchen = new(0), other = new(4);
Amount Out(Id<Room> room) => r.Get(WorkModule.View, room).Output.Total;
GameState was = now;
Must("a refusal gives its reason and changes nothing", Do(new GiveJob(ann, new(1))) is { Refused.Why.Key: "work.no-skill" } && ReferenceEquals(was, now));
Must("a higher system can refuse a lower one's command", Do(new Demolish(kitchen)).Refused?.Why.Key == "work.still-used");

Console.WriteLine("-- previews");
Amount before = Out(kitchen); int w0 = r.Worked;
Amount preview = rules.If(r, new GiveJob(ann, kitchen), x => x.Now.Get(WorkModule.View, kitchen).Output.Total);
w0 = r.Worked; Must("a preview leaves the real values kept as they were", Out(kitchen) == before && r.Worked == w0);
Do(new GiveJob(ann, kitchen));
Must($"the preview was right ({before} -> {preview})", Out(kitchen) == preview && preview > before);
Derived<Id<Room>, Amount> total = new("total", (x, room) => x.Get(WorkModule.View, room).Output.Total);
Derived<Id<Unit>, Amount> inKitchen = new("in the kitchen", (x, u) => x.Rules.If(x, new GiveJob(u, kitchen), y => y.Now.Get(total, kitchen)));
Id<Unit> dan = new(4), cook = new(80);
Amount first = r.Get(inKitchen, dan);
Do(new Gift(cook, first - Out(kitchen))); // the real total now is just what the preview had said
Must($"a preview inside a value is not mistaken for the real number ({first}, then {r.Get(inKitchen, dan)})", r.Get(inKitchen, dan) > first);
Derived<Id<Room>, Amount>[] own = new Derived<Id<Room>, Amount>[1];
own[0] = new("a value that previews itself", (x, room) => x.Get(WorkModule.View, room).Output.Total + (x.Of(UnitsModule.Units).ContainsKey(new(8)) ? x.Rules.If(x, new Dismiss(new(8)), y => y.Now.Get(own[0], room)) : Amount.Zero));
Must("a value may preview itself", r.Get(own[0], kitchen) > Out(kitchen));
Refused("a preview has no dice", () => rules.If(r, new Roll(), x => 1));
Seq<Made> forecast = r.Get(WeekModule.Forecast, 0);
Must("the forecast of the week is what the week then brings", forecast.Count == RoomsN && rules.Apply(rules.Read(now), new EndWeek()).Facts.OfType<Made>().SequenceEqual(forecast));

Console.WriteLine("-- kept values");
for (int i = 0; i < RoomsN; i++) r.Get(WorkModule.View, new(i));
int Again(Action change) { change(); int n = 0; for (int i = 0; i < RoomsN; i++) { var old = r.Get(WorkModule.View, new(i)); n += Seen.TryGetValue(i, out var s) && ReferenceEquals(s, old) ? 0 : 1; Seen[i] = old; } return n; }
Again(() => { });
Must("nothing changed: no room again", Again(() => { }) == 0);
Must("a worker renamed: one room again", Again(() => Do(new Rename(new(5), "Zed"))) == 1);
Must("one relic stronger: one room again", Again(() => Do(new Gift(new(6), Amount.Of(1)))) == 1);
Must("on duty elsewhere: one room again, the job stays", Again(() => Do(new Send(new(7)))) == 1 && r.Row(WorkModule.Jobs, new Id<Unit>(7)) is not null && !r.Get(WorkModule.View, new(7)).Workers.Contains("u7"));
Must("a relic counts and says why; its strength is a raised number itself", r.Get(WorkModule.View, kitchen).Output.Why.Any(b => b.Why.Key == "relic"));
r.Tidy(); r.Get(WorkModule.View, kitchen); r.Tidy(); w0 = r.Worked; r.Get(WorkModule.View, kitchen);
Must("tidying keeps what is used", r.Worked == w0);

Console.WriteLine("-- weeks, facts, dice, saves");
GameState s1 = now; Result a = Do(new EndWeek());
Must("a higher system (Garden) raises a lower one's number after the week", r.Get(WorkModule.View, kitchen).Output.Why.Any(b => b.Why.Key == "garden"));
Result b2 = rules.Apply(rules.Read(s1), new EndWeek());
Must("the same week from the same state is the same", a.Facts.Equals(b2.Facts) && rules.Write(a.State).AsSpan().SequenceEqual(rules.Write(b2.State)));
Do(new Dismiss(ann));
Must("somebody leaves: job and relic are cleared by their owners", r.Row(WorkModule.Jobs, ann) is null && r.Of(RelicsModule.Relics).Values.All(k => k.Holder != ann));
Must("an old state is untouched", rules.Read(s1).Row(UnitsModule.Units, ann) is not null && rules.Read(s1).Row(WorkModule.Jobs, ann) is not null);
byte[] file = rules.Write(now); GameState back = rules.Load(file);
Must("saved and loaded: the same file again, and the same rooms", file.AsSpan().SequenceEqual(rules.Write(back)) && rules.Read(back).Get(WorkModule.View, kitchen).Equals(r.Get(WorkModule.View, kitchen)));
Must("lists and kinds of facts come back from a save", rules.Read(back).Of(Setup.Told) is { Facts: [UnitLeft { Unit.N: 0 }], Text.With: ["Ann"] });
Dice d1 = new(7, "raid", 3, 1), d2 = new(7, "raid", 3, 1), d3 = new(7, "raid", 3, 2);
int Throw(Dice d) => d.Below(1_000_000);
Must("dice: the same purpose throws the same, another count another", Throw(d1) == Throw(d2) && Throw(d3) != Throw(new(7, "raid", 3, 1)));
Must("dice handed to somebody go on from there", Throw(d1) != Throw(new(7, "raid", 3, 1)) && Throw(d1) != Throw(d1));

Console.WriteLine("-- what is refused while it runs");
var self = new Derived<int, int>[1]; self[0] = new("a number that needs itself", (x, k) => x.Get(self[0], k) + 1);
Refused("a number that needs itself", () => r.Get(self[0], 1));
Refused("a derived array", () => new Derived<int, int[]>("array", (_, _) => []));
Refused("a value that carries out a command", () => r.Get(new Derived<int, int>("sly", (x, _) => x.Rules.Apply(x, new EndWeek()).Facts.Count), 0));
Refused("facts without end", () => Do(new Echo()));
Must("after all that the game is as it was", rules.Apply(r, new Demolish(new(999))) is { Refused: not null } z && ReferenceEquals(z.State, now));

Console.WriteLine("-- slow work beside the game");
int runs = 0;
Derived<Id<Room>, Amount> slow = new("a slow number", (x, room) => { Interlocked.Increment(ref runs); Thread.Sleep(60); return x.Get(WorkModule.View, room).Output.Total; });
using (GameSession g = new(rules, now))
{
    long t0 = Stopwatch.GetTimestamp(); bool quick = g.Ask(slow, kitchen) is { Known: false, Working: true };
    for (int i = 0; i < 20; i++) { g.Do(new Feel(i, 9)); g.Ask(slow, kitchen); }
    double asking = Stopwatch.GetElapsedTime(t0).TotalMilliseconds;
    Answer<Amount> x; while ((x = g.Ask(slow, kitchen)).Working) Thread.Sleep(2);
    Must($"asking doesn't wait ({asking:0.0} ms), and 20 other changes don't start it again (worked out {runs} time)", quick && runs == 1 && x.Last == g.Reader.Get(WorkModule.View, kitchen).Output.Total);
    g.Do(new Send(cook)); x = g.Ask(slow, kitchen); bool old = x is { Known: true, Working: true };
    while ((x = g.Ask(slow, kitchen)).Working) Thread.Sleep(2);
    Must("a change that matters: the last answer stands until the new one is there", old && runs == 2 && x.Last == g.Reader.Get(WorkModule.View, kitchen).Output.Total);
}

Console.WriteLine($"\n{People} people, {RoomsN} rooms, {Pairs} pairs, {History} old facts");
void Time(string what, int n, Action<int> run)
{
    for (int i = 0; i < Math.Min(n, 200); i++) run(i);
    double[] ms = new double[n];
    for (int i = 0; i < n; i++) { long t = Stopwatch.GetTimestamp(); run(i); ms[i] = Stopwatch.GetElapsedTime(t).TotalMilliseconds; }
    Array.Sort(ms);
    Console.WriteLine($"{what,-62} middle {ms[n / 2],8:0.000} ms   slowest of 100 {ms[(int)(n * .99)],8:0.000} ms");
}
int moved = 0;
Id<Unit> Someone(int i) => new(1 + i % (People - 1));
Time("one drag: preview of a unit in every room", 300, i => { foreach (Choice c in rules.Choices(r, Someone(i))) if (c is { Refused: null, Command: GiveJob g }) rules.If(r, g, x => x.Now.Get(WorkModule.View, g.Room).Output.Total); });
Command[] drops = [.. Enumerable.Range(0, 300).Select(i => { Id<Unit> u = Someone(i); return new GiveJob(u, new((i * 7 % 20) * 4 + u.N % 4)); })];
Time("drop: the command, then every room's view again", 300, i => { if (Do(drops[i]).Refused is null) moved++; for (int k = 0; k < RoomsN; k++) r.Get(WorkModule.View, new(k)); });
Time("nothing changed: every room's view", 300, _ => { for (int k = 0; k < RoomsN; k++) r.Get(WorkModule.View, new(k)); });
Time("one pair's feelings changed: every room's view", 300, i => { Do(new Feel(i % Pairs, i)); for (int k = 0; k < RoomsN; k++) r.Get(WorkModule.View, new(k)); });
Time("the forecast of a week, after a change", 100, i => { Do(new Rename(new(50), $"n{i}")); r.Get(WeekModule.Forecast, 0); });
Time("end of the week (this sketch's two steps)", 100, _ => Do(new EndWeek()));
Time("a save written (in the background in the game)", 20, _ => rules.Write(now));
Console.WriteLine($"{moved} of 500 drops were allowed; the save is {file.Length / 1024} KB");
return bad;

record Fill(int People, int Rooms, int Pairs, int History, string[] Skills) : Command;
record Rename(Id<Unit> Unit, string Name) : Command;
record Feel(int Pair, int Value) : Command;
record Feeling(int A, int B, int Value);
record Old(string What, int Week);
record Gift(Id<Unit> To, Amount More) : Command;
record Send(Id<Unit> Unit) : Command;
record Roll : Command;
record Echo : Command;
record Echoed : Fact;
record Told(Seq<Fact> Facts, Line Text);
partial class Program { static readonly Dictionary<int, RoomView> Seen = []; }
sealed class Setup : Module
{
    static readonly TablePen<int, Feeling> Pairs = new("pairs", 1);
    static readonly TablePen<int, Old> Past = new("past", 1);
    static readonly Pen<Told> Last = new("told", 1, new(new([]), Line.Of("nothing")));
    static readonly Pen<Extra> More = new("more", 1, new(ImmutableSortedDictionary<Id<Unit>, Amount>.Empty));
    record Extra(ImmutableSortedDictionary<Id<Unit>, Amount> By);
    public static Part<Told> Told => Last.Part;
    public override void Add(Registry to)
    {
        to.Part(Pairs.Table); to.Part(Past.Table); to.Part(Last.Part); to.Part(More.Part);
        to.Hear<UnitLeft>((x, f) => x.Set(Last, new(new([f]), Line.Of("left", "Ann"))));
        to.Hear<Echoed>((x, f) => x.Tell(f));
        to.Gives((r, stat) => stat == WorkModule.Output.Name ? r.Of(More.Part).By.Select(m => new Bonus(Line.Of("gift"), new ThatUnit(m.Key), m.Value, Share.None)) : []);
        to.Command<Gift>((_, _) => null, (x, c) => x.Set(More, new(x.Now.Of(More.Part).By.SetItem(c.To, c.More))));
        to.Command<Send>((_, _) => null, (x, c) => WorkModule.SetDuty(x, c.Unit, "quest"));
        to.Command<Roll>((_, _) => null, (x, _) => x.Dice("roll", 0, 0).Below(6));
        to.Command<Echo>((_, _) => null, (x, _) => x.Tell(new Echoed()));
        to.Command<Rename>((_, _) => null, (x, c) => UnitsModule.Join(x, x.Now.Row(UnitsModule.Units, c.Unit)! with { Name = c.Name }));
        to.Command<Feel>((_, _) => null, (x, c) => x.Put(Pairs, c.Pair, new(c.Pair, c.Pair + 1, c.Value)));
        to.Command<Fill>((_, _) => null, (x, c) =>
        {
            for (int i = 0; i < c.Rooms; i++) FortModule.Build(x, new(new(i), new($"b{i % 40}"), 1 + i % 6));
            for (int i = 0; i < c.People; i++) UnitsModule.Join(x, new(new(i), $"u{i}", Standing.Merc, ImmutableSortedDictionary<string, int>.Empty.Add(c.Skills[i % 4], 5 + i % 9)));
            for (int i = 0; i < c.People; i++) RelicsModule.Find(x, new(new(i), WorkModule.Output.Name, Share.Percent(1 + i % 5), new Id<Unit>(i)));
            x.All(Pairs, Enumerable.Range(0, c.Pairs).ToImmutableSortedDictionary(i => i, i => new Feeling(i, i + 1, 0)));
            x.All(Past, Enumerable.Range(0, c.History).ToImmutableSortedDictionary(i => i, i => new Old("something happened", i)));
        });
    }
}
