using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Asked;

/// <summary>An enemy's own page (popups.md, point 4132; picture popup-guide 06), as large as a person's: at the left its splash with what it is called, on the paper how it stands there, what it can do and what is good against it.</summary>
internal sealed partial class EnemyPopup : Control
{
    private const float Splash = 830, Left = 866, Wide = 900, Edge = 24, Shade = 190, Figure = 330, FigureWide = 412, High = 64;
    private static readonly Vector2 Whole = PersonPopup.Whole;
    private readonly KitTools _kit;
    private readonly EnemyPageView _enemy;

    /// <param name="name">What it is called. None: nobody has written it a name, and its kind stands there.</param>
    public EnemyPopup(KitTools kit, EnemyPageView enemy, string? name, Action closes)
    {
        (_kit, _enemy, CustomMinimumSize, Size, ClipContents) = (kit, enemy, Whole, Whole, true);
        AddChild(new PictureBox(kit, $"enemies/{enemy.Drawn}", fills: true) { Size = new(Splash, Whole.Y) });
        Called(name ?? kit.Book.Say(enemy.TypeName));
        Stands();
        float down = Numbers();
        down = Rows(Line.Of("enemy/attack"), enemy.Attack, down + 18);
        down = Rows(Line.Of("enemy/against"), enemy.Against, down + 14);
        AddChild(new Words(kit, enemy.About, TextSize.Plain) { Ink = Colours.Faint, Wraps = true, Position = new(Left, Math.Min(down + 14, Whole.Y - 84)), Size = new(Wide, 72) });
        AddChild(new SignButton(kit, "cross", Line.Of("kit/close"), closes) { Position = new(Whole.X - Edge - 48, Edge) });
    }

    public static EnemyPopup Open(KitTools kit, OpenThings open, Reading game, EnemyWords words, EnemyPageView enemy)
    {
        (string Name, Key<BossWord>? Word)? called = words.NameOf(game, enemy.Drawn, enemy.Naming);
        string? name = called is not { } own ? null : own.Word is { } word ? $"{own.Name} {kit.Book.Say(game.NameOf(word))}" : own.Name;
        EnemyPopup page = new(kit, enemy, name, open.CloseTop);
        open.Open(page, Layer.Popup);
        return page;
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    /// <summary>Over the foot of its splash: level, name, rank and class, and its type, which opens.</summary>
    private void Called(string name)
    {
        float top = Whole.Y - Shade;
        AddChild(new ColorRect { Color = Colours.Shade with { A = .74f }, Position = new(0, top), Size = new(Splash, Shade), MouseFilter = MouseFilterEnum.Ignore });
        AddChild(new Words($"{_enemy.Level}", TextSize.Title, Weight.Heavy) { Ink = Colours.Picked, Align = HorizontalAlignment.Center, Position = new(Edge, top + 22), Size = new(76, 56) });
        AddChild(new Words(name, TextSize.Title, Weight.Heavy) { IsSign = true, Ink = Colours.OnDark, GivesWay = true, Position = new(Edge + 92, top + 14), Size = new(Splash - 2 * Edge - 92, 54) });
        string fights = _kit.Book.Say(_enemy.Class);
        string rank = _enemy.Rank == Rank.Normal ? fights : $"{_kit.Book.Say(Line.Of(_enemy.Rank == Rank.Boss ? "enemy/boss" : "enemy/elite"))} · {fights}";
        AddChild(new Words(rank, TextSize.Strong, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true, Position = new(Edge + 92, top + 66), Size = new(Splash - 2 * Edge - 92, 36) });
        Topic type = new Topic.OfEnemyType(_enemy.Type);
        AddChild(new FactRow(_kit, new(null, type, null, _enemy.TypeName, null, null, Feel.Plain), new(360, High), () => _kit.Asks(type)) { Position = new(Edge + 92, top + 112) });
    }

    /// <summary>As it stands in a fight, whole, on the paper.</summary>
    private void Stands()
    {
        string sheet = $"enemies/{_enemy.Drawn}";
        Pose rest = new Figures(_kit.Tables).OnSheet(sheet, "idle");
        float centimetre = Math.Min(Figure / rest.Box.Size.Y, FigureWide / rest.Box.Size.X) * rest.PerCentimetre;
        Actor stands = new(_kit, sheet, 0, centimetre, looksLeft: true, sharpness: 1);
        stands.Position = new(Left + (FigureWide - stands.Wide) / 2 - stands.Leftmost, Edge + Figure);
        AddChild(stands);
    }

    /// <summary>Beside its figure: HP, damage, how often, and where it stands.</summary>
    private float Numbers()
    {
        float from = Left + FigureWide + 24, wide = Left + Wide - from - 60, down = Edge + 14;
        foreach (FactView fact in new FactView[]
        {
            new(FactSign.Hp, null, null, Line.Of("things/hp"), null, new FactNumber.Much(_enemy.Hp), Feel.Plain),
            new(FactSign.Damage, null, null, Line.Of("things/damage"), Line.Of("enemy/a-second", ("damage", _enemy.ASecond)), new FactNumber.Much(_enemy.Hit), Feel.Plain),
            new(FactSign.Cooldown, null, null, Line.Of("things/cooldown"), Line.Of("enemy/seconds", ("seconds", new Amount(_enemy.Every.Milliseconds / 10))), null, Feel.Plain),
            new(FactSign.People, null, null, Line.Of("enemy/place"), Line.Of("enemy/from-the-front"), new FactNumber.Much(Amount.Of(_enemy.Place)), Feel.Plain),
        })
        {
            AddChild(new FactRow(_kit, fact, new(wide, High), null) { Position = new(from, down) });
            down += High + 10;
        }
        return Math.Max(down, Edge + Figure + 20);
    }

    /// <summary>In two columns under their head. What is pressed opens.</summary>
    private float Rows(Line head, Seq<FactView> facts, float down)
    {
        if (facts.Count == 0) return down;
        AddChild(new Words(_kit, head, TextSize.Heading, Weight.Heavy) { IsSign = true, Position = new(Left, down), Size = new(Wide, 40) });
        float wide = (Wide - 12) / 2;
        foreach ((int at, FactView fact) in facts.AsEnumerable().Index())
            AddChild(new FactRow(_kit, fact, new(wide, High), fact.Is is { } thing ? () => _kit.Asks(thing) : null) { Position = new(Left + at % 2 * (wide + 12), down + 44 + at / 2 * (High + 8)) });
        return down + 44 + (facts.Count + 1) / 2 * (High + 8);
    }
}
