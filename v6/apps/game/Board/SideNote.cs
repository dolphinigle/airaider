using Godot;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Game.Asked;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>The small paper of whoever asks for a side quest (quest-ui/side-…).</summary>
/// <param name="Name">How far down the middle of the strip is that their name stands on.</param>
/// <param name="From">Under the strip: here the rest begins.</param>
/// <param name="Strip">So far from each side the strip's ornaments end.</param>
internal sealed record SidePaper(string Picture, float Name, float From, float Strip)
{
    private static readonly Dictionary<string, SidePaper> All = new SidePaper[]
    {
        new("company", 30, 52, 20) { IsPale = true },
        new("catfolk-bazaar", 36, 54, 54),
        new("dragon-throne", 33, 52, 34),
        new("eastern-empire", 29, 50, 30) { Side = 36 },
        new("elven-woods", 30, 50, 72) { IsPale = true, Side = 30 },
        new("northern-jarldom", 40, 60, 50),
        new("orc-horde", 33, 54, 40),
        new("southern-isles", 36, 52, 42) { Side = 28 },
        new("western-kingdom", 29, 50, 42),
        new("wolfkin-tribes", 44, 63, 48) { IsPale = true },
    }.ToDictionary(paper => paper.Picture);

    /// <summary>The name's strip is light: dark ink on it.</summary>
    public bool IsPale { get; private init; }
    /// <summary>So wide is its border.</summary>
    public float Side { get; private init; } = 22;
    public string Piece => "side-" + Picture;

    public static SidePaper Of(AskedBy? client) => All[client?.Faction.Name ?? "company"];
}

/// <summary>A side quest's note on the board (pictures quest-1-selection and quest-9-on-the-map): who asks, what for, who could do it, and what it pays.</summary>
internal sealed partial class SideNote : Pressable
{
    public static readonly Vector2 Whole = new(300, 270);
    private const float Foot = 250, Pin = 28, Face = 56, FaceHigh = 62, Loot = .74f;
    private readonly Action<Id<SideQuest>> _opens;
    private readonly Control _inside = new() { MouseFilter = MouseFilterEnum.Ignore }, _over = new() { MouseFilter = MouseFilterEnum.Ignore };
    private SideQuestView? _view;
    private SidePaper _paper = SidePaper.Of(null);

    public SideNote(KitTools kit, Action<Id<SideQuest>> opens) : base(kit, () => { })
    {
        (_opens, Size, CustomMinimumSize) = (opens, Whole, Whole);
        AddChild(_inside);
        AddChild(_over);
    }

    private float Edge => _paper.Side;
    public Id<SideQuest>? Id => _view?.Id;

    protected override string PressSound => "paper";

    /// <summary>Its drawer is open.</summary>
    public bool IsPicked { get; set { field = value; QueueRedraw(); } }
    /// <summary>Another one's drawer is open.</summary>
    public bool IsDark { get; set { field = value; Changed(); } }

    protected override void Act()
    {
        if (_view is { } view) _opens(view.Id);
    }

    protected override void Changed() => Modulate = State is PressState.Under or PressState.Pressed ? new(1.06f, 1.06f, 1.06f) : IsDark ? new(.5f, .48f, .46f) : Colors.White;

    /// <param name="asker">What they are, where no faction asks: "a tired innkeeper".</param>
    public void Show(SideQuestView view, string? asker)
    {
        if (view.Equals(_view)) return;
        _view = view;
        foreach (Node old in _inside.GetChildren().Concat(_over.GetChildren())) old.QueueFree();
        // What is promised is done: its paper fades, and who does it stays bright.
        _inside.Modulate = Colors.White with { A = view.State == SideState.Promised ? .7f : 1 };
        _paper = SidePaper.Of(view.Client);
        _inside.AddChild(new Ornament(Kit, _paper.Piece) { Size = Whole });
        _inside.AddChild(new Ornament(Kit, "pin") { Position = new((Whole.X - Pin) / 2, 2 - Pin / 2), Size = new(Pin, Pin) });
        Asker(view, asker);
        Weeks(view.WeeksLeft, _paper.From);
        Wants(view.Wants, _paper.From + 2);
        Who(view);
        Pays(view);
        if (view.State == SideState.Promised) _over.AddChild(new DoneStamp { Position = new(Edge + 36, Foot - FaceHigh - 20), Size = new(46, 46) });
        if (view.IsNew) New();
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_view is null) return;
        bool isReady = _view.State == SideState.Ready;
        StyleBoxFlat under = new()
        {
            BgColor = Colors.Transparent,
            ShadowColor = IsPicked ? Colours.Picked : isReady ? Colours.GoodOnDark with { A = .9f } : Colours.Shadow,
            ShadowSize = IsPicked ? 18 : isReady ? 11 : 8,
            ShadowOffset = new(0, IsPicked || isReady ? 0 : 4),
        };
        under.SetCornerRadiusAll(8);
        DrawStyleBox(under, new Rect2(Vector2.Zero, Whole).Grow(-5));
        DrawFocus(new Rect2(Vector2.Zero, Whole).Grow(-6));
    }

    /// <summary>A faction by its mark and name in the middle of its strip; anybody else by what they are, in two lines where one is too short.</summary>
    private void Asker(SideQuestView view, string? asker)
    {
        const float Sign = 28, Gap = 6, Ribbon = 84;
        float right = Whole.X - (view.IsNew ? Math.Max(Ribbon, _paper.Strip) : _paper.Strip), most = right - _paper.Strip - Sign - Gap;
        string name = view.Client is { } client ? Kit.Book.Say(client.Name) : asker is { Length: > 0 } ? char.ToUpperInvariant(asker[0]) + asker[1..] : Kit.Book.Say(Line.Of("board/somebody"));
        float wide = Math.Min(most, Words.WidthOf(name, TextSize.Small, Weight.Bold) + 3), from = view.Client is null ? _paper.Strip : MathF.Round((_paper.Strip + right - wide - Sign - Gap) / 2);
        Icon whose = Small(view.Client is { } faction ? "faction-marks/" + faction.Faction : "menus-and-layers/talk", null, new(from, _paper.Name - Sign / 2, Sign, Sign));
        _inside.AddChild(view.Client is { } who ? whose.Asking(Kit, new Topic.OfFaction(who.Faction)) : whose);
        bool isLong = view.Client is null && wide >= most;
        _inside.AddChild(new Words(name, TextSize.Small, Weight.Bold)
        {
            Ink = _paper.IsPale ? Colours.Ink : Colours.OnDark,
            GivesWay = !isLong,
            Wraps = isLong,
            Position = new(from + Sign + Gap, _paper.Name - (isLong ? 18 : 14)),
            Size = new(wide, isLong ? 44 : 28),
        });
    }

    private void Weeks(int left, float top)
    {
        _inside.AddChild(Small("time/weeks-left", new("board/weeks-left", [new("weeks", Amount.Of(left))]), new(Whole.X - Edge - 60, top + 2, 30, 30)));
        _inside.AddChild(new Words($"{left}", TextSize.Strong, Weight.Heavy) { Ink = left == 1 ? Colours.Bad : Colours.Ink, Position = new(Whole.X - Edge - 27, top), Size = new(27, 34) });
    }

    private void Wants(WantView wants, float top)
    {
        const float Side = 78;
        Rect2 first = new(Edge, top, Side, Side);
        float beside = Edge + Side + 10, wide = Whole.X - Edge - 64 - beside;
        switch (wants)
        {
            case WantView.Goods goods:
                _inside.AddChild(Small("goods/" + goods.Good, goods.Name, first));
                _inside.AddChild(Large("×" + Numbers.Rounded(goods.HowMuch)));
                break;
            case WantView.Merc merc:
                _inside.AddChild(Small(Signs.Of(merc.Skill), merc.Name, first).Asking(Kit, new Topic.OfSkill(merc.Skill)));
                _inside.AddChild(Large(Kit.Book.Say(new Line("board/level", [new("level", Amount.Of(merc.Level))]))));
                break;
            case WantView.Captive captive:
                _inside.AddChild(Small(Signs.Of(captive.Skill), captive.Name, first).Asking(Kit, new Topic.OfSkill(captive.Skill)));
                if (captive.Level > 1) _inside.AddChild(new Words(Kit.Book.Say(new Line("board/level", [new("level", Amount.Of(captive.Level))])), TextSize.Strong, Weight.Heavy) { Position = new(beside, top), Size = new(wide, 32) });
                else _inside.AddChild(new StarRow(captive.Star) { Position = new(beside, top + 5), Size = new(wide, 22) });
                _inside.AddChild(Small(Signs.Is + "captive", Line.Of("board/a-captive"), new(beside, top + 36, 42, 42)));
                if (captive.Of is var (thing, name)) _inside.AddChild(Small(TopicSigns.Of(thing), name, new(beside + 50, top + 36, 42, 42)).Asking(Kit, thing));
                else if (captive.Gender is { } gender) _inside.AddChild(Small(Signs.Of(gender), Line.Of(gender == Gender.Man ? "people/man" : "people/woman"), new(beside + 50, top + 36, 42, 42)));
                break;
            case WantView.Relic relic:
                _inside.AddChild(Small("menus-and-layers/relics", null, first));
                _inside.AddChild(new Words(Kit, relic.Name, TextSize.Strong, Weight.Heavy) { GivesWay = true, Position = new(beside, top + 20), Size = new(wide, 40) });
                break;
        }

        Words Large(string says) => new(says, TextSize.Heading, Weight.Heavy) { GivesWay = true, Position = new(beside, top + 18), Size = new(wide, 42) };
    }

    /// <summary>At the lower left: who or what would do it. Nobody: an empty place.</summary>
    private void Who(SideQuestView view)
    {
        float y = Foot - FaceHigh, x = Edge;
        if (view.Wants is WantView.Goods goods)
        {
            _over.AddChild(new Words($"{Numbers.Short(goods.Stock)}/{Numbers.Rounded(goods.HowMuch)}", TextSize.Strong, Weight.Heavy) { GivesWay = true, Ink = goods.Stock >= goods.HowMuch ? Colours.Good : Colours.Bad, Position = new(x, Foot - 38), Size = new(130, 36) });
            return;
        }
        if (view.Relic is { } relic) _over.AddChild(Icon.OfPicture(Kit, "relics/" + relic.Thing, relic.Name, new(x, y, FaceHigh, FaceHigh)));
        else if (view.Who.Count == 0) _over.AddChild(new EmptyPlace { Position = new(x, y), Size = new(Face, FaceHigh) });
        foreach (PersonView who in view.Who.AsEnumerable())
        {
            _over.AddChild(new RarityFace(Kit, who.Look.Name, who.Star, new(Face, FaceHigh)) { Position = new(x, y), IsGrey = view.State == SideState.AfterTraining });
            x += Face + 5;
        }
        if (view.Who is not [{ Captive.IsTrained: false }, ..]) return;
        _over.AddChild(Small("company-numbers/obedience", Line.Of("people/until-obeys"), new(x + 1, Foot - 34, 30, 30)));
        _over.AddChild(new Words(view.Weeks is { } weeks ? $"{weeks}" : "…", TextSize.Plain, Weight.Heavy) { Position = new(x + 37, Foot - 34), Size = new(26, 30) });
    }

    private void Pays(SideQuestView view)
    {
        string gold = Numbers.Rounded(view.Gold) + (view.IsLeast ? "+" : "");
        float wide = Words.WidthOf(gold, TextSize.Strong, Weight.Heavy) + 2, y = Foot - (view.Favour.Count > 0 ? 64 : 36), right = Whole.X - Edge;
        if (view.Gold > Amount.Zero)
        {
            _inside.AddChild(Small("company-numbers/gold", null, new(right - wide - 38, y, 34, 34)));
            _inside.AddChild(new Words(gold, TextSize.Strong, Weight.Heavy) { Position = new(right - wide, y), Size = new(wide, 34) });
        }
        float x = right;
        foreach (FavourChange favour in view.Favour.Take(2))
        {
            string by = Numbers.Change(favour.By);
            float digits = Words.WidthOf(by, TextSize.Plain, Weight.Heavy) + 2;
            _inside.AddChild(new Words(by, TextSize.Plain, Weight.Heavy) { Ink = favour.By >= Amount.Zero ? Colours.Good : Colours.Bad, Position = new(x - digits, Foot - 30), Size = new(digits, 30) });
            _inside.AddChild(Small("faction-marks/" + favour.Faction, Kit.Book.Game?.NameOf(favour.Faction), new(x - digits - 30, Foot - 29, 28, 28)));
            x -= digits + 40;
        }
        foreach ((int at, LootView loot) in view.Loot.Take(2).Index())
            _inside.AddChild(new PrizeTile(Kit, loot) { Scale = new(Loot, Loot), Position = new(right - (at + 1) * (PrizeTile.Wide * Loot + 5) + 5, y - PrizeTile.High * Loot - 3) });
    }

    private void New()
    {
        Ornament ribbon = new(Kit, "side-new") { Position = new(Whole.X - 86, -7), Size = new(92, 29) };
        ribbon.AddChild(new Words(Kit, Line.Of("board/new"), TextSize.Small, Weight.Heavy) { Ink = Colours.Card, GivesWay = true, Align = HorizontalAlignment.Center, Position = new(15, 0), Size = new(62, 26) });
        _over.AddChild(ribbon);
    }

    private Icon Small(string icon, Line? name, Rect2 where) => new(Kit, icon, name) { CustomMinimumSize = Vector2.Zero, Position = where.Position, Size = where.Size };

    private sealed partial class EmptyPlace : Control
    {
        public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;
        public override void _Draw() => Dashed.Draw(this, new(Vector2.Zero, Size), Colours.Faint);
    }
}

/// <summary>It is done, or chosen.</summary>
internal sealed partial class DoneStamp : Control
{
    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;
    public override void _Draw() => Drawn.Of("done").Stamp(this, new(Vector2.Zero, Size), Colours.Good);
}
