using Godot;
using Misfits.Fight;
using Misfits.Game.Kit;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Battle;

/// <summary>
/// Over everybody's head their health, with the shield as its blue end; under it a thin gold bar that fills until they strike and flashes as they do
/// (D-1103 points 780, 787, 4152); beside it a sign for whatever lasts on them. What a hit took stays lit for a moment, then drains (point 3325).
/// </summary>
internal sealed partial class Bars : Node2D
{
    private const float Wide = 170, High = 15, GoldHigh = 8, Gap = 5, Edge = 2.5f, Over = 26, MostOver = 160, Highest = 176;
    private const double Lit = .35, Drains = .5, Flashes = .16;
    private static readonly Color Ours = new("#63c22f"), Theirs = new("#d23325"), Lost = new("#ffd23e"), Shield = new("#3f9bea"), Gold = new("#f0b73a"), White = new("#fffaf2"), Ink = new("#17100c"), Shine = new(1, 1, 1, .28f);

    /// <summary>What is still lit of somebody's health, and since when.</summary>
    private sealed class Draining
    {
        public float From { get; set; }
        public double Since { get; set; }
        public double Struck { get; set; } = double.NegativeInfinity;
    }

    private readonly BattleStage _stage;
    private readonly Director _director;
    private readonly Vitals _vitals;
    private readonly Charges _charges;
    private readonly IReadOnlyList<Who> _bosses;
    private readonly Dictionary<Who, Draining> _lit;
    private readonly LastingSigns _signs;
    private double _now;

    public Bars(KitTools kit, BattleStage stage, Director director, Vitals vitals, BattleRecord record)
    {
        (_stage, _director, _vitals, _charges) = (stage, director, vitals, new(record));
        _bosses = [.. record.Blows.OfType<Began>().Single().Bout.Foes.Index().Where(foe => foe.Item.Rank == Rank.Boss).Select(foe => new Who(Side.Foes, foe.Index))];
        _lit = vitals.All.ToDictionary(one => one.Key, one => new Draining { From = one.Value.Share });
        (_signs, TextureFilter) = (new(kit, QueueRedraw), TextureFilterEnum.LinearWithMipmaps);
        director.Shows += Take;
    }

    public override void _ExitTree()
    {
        _director.Shows -= Take;
        _signs.Dispose();
    }

    /// <param name="seconds">As fast as the fight is shown.</param>
    public void Pass(double seconds)
    {
        _now += seconds;
        foreach ((Who who, Draining lit) in _lit)
        {
            float stands = _vitals.All[who].Share;
            if (lit.From <= stands) lit.From = stands;
            else if (_now > lit.Since + Lit) lit.From = Math.Max(stands, lit.From - (float)(seconds / Drains));
        }
        QueueRedraw();
    }

    public override void _Draw()
    {
        foreach (Who who in _vitals.All.Keys.Order(Comparer<Who>.Create((one, other) => other.Number.CompareTo(one.Number))))
            if (!_vitals.All[who].IsDown && !_bosses.Contains(who)) Print(who, _vitals.All[who]);
    }

    private void Print(Who who, Vital vital)
    {
        const float wide = Wide;
        Vector2 above = _stage[who].Above;
        // All on one line as far as heads allow it, and each where they belong, also while they are with somebody else to strike them.
        float line = _vitals.All.Keys.Where(one => !_bosses.Contains(one)).Min(one => _stage[one].Above.Y);
        Rect2 health = new(_stage[who].Home.X - wide / 2, Math.Max(Highest, Math.Max(line, above.Y - MostOver) - Over - High - Gap - GoldHigh), wide, High);
        Frame(health, White);
        float shield = vital.Shielded, hp = vital.Share, blue = Math.Min(hp, 1 - shield);
        Fill(health, hp, _lit[who].From, Lost);
        Fill(health, 0, hp, who.Side == Side.Squad ? Ours : Theirs);
        Fill(health, blue, blue + shield, Shield);
        DrawRect(new(health.Position, new(wide * Math.Max(hp, blue + shield), 5)), Shine);

        Rect2 gold = new(health.Position.X, health.End.Y + Gap, wide, GoldHigh);
        Frame(gold, null);
        bool strikes = _now < _lit[who].Struck + Flashes;
        Fill(gold, 0, strikes ? 1 : _charges.Of(who, _director.Clock), strikes ? White : Gold);

        Vector2 sign = new(health.End.X + LastingSigns.Side / 2 + 10, health.GetCenter().Y + 2);
        foreach (Lasting what in _vitals.On(who, _director.Clock))
        {
            _signs.Print(this, what, sign);
            sign.X += LastingSigns.Side + 6;
        }
    }

    private void Frame(Rect2 bar, Color? rim)
    {
        if (rim is { } colour) DrawRect(bar.Grow(Edge * 2), colour);
        DrawRect(bar.Grow(Edge), Ink);
    }

    private void Fill(Rect2 bar, float from, float to, Color colour)
    {
        if (to > from) DrawRect(new(bar.Position.X + bar.Size.X * from, bar.Position.Y, bar.Size.X * (to - from), bar.Size.Y), colour);
    }

    private void Take(Shown shown)
    {
        if (shown is { Part: ShownPart.Leaves, Blow: Acted acted }) _lit[acted.By].Struck = _now;
        if (shown.Part != ShownPart.Lands) return;
        // What is lit begins anew with each hit, and holds on to what the last one took.
        foreach ((Who who, Draining lit) in _lit)
            if (lit.From > _vitals.All[who].Share && WhomOf(shown).Contains(who)) lit.Since = _now;
    }

    private static IEnumerable<Who> WhomOf(Shown shown) => shown.Blow switch
    {
        Acted acted when acted.Struck.Count > 0 => [acted.Struck[shown.Number].Who],
        BombThrown bomb when bomb.Struck.Count > 0 => [bomb.Struck[shown.Number].Who],
        Ticked ticked => [ticked.Who],
        StruckBack back => [back.Who],
        _ => [],
    };
}
