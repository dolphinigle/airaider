using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Journal;

/// <summary>The right page: the one thing that is picked, its picture as large as the page lets it be, and a little text under it.</summary>
internal sealed partial class FoundPage : Control
{
    private const float Under = 12, PartGap = 7;

    /// <summary>How wide its picture is for its height. None: a woodcut, which is no larger than it was cut.</summary>
    private static float? Ratio(JournalChapter chapter) => chapter switch
    {
        JournalChapter.People => .75f,
        JournalChapter.Events => 1.5f,
        JournalChapter.Places or JournalChapter.Buildings => 16 / 9f,
        JournalChapter.Enemies => 1,
        JournalChapter.Relics or JournalChapter.Curios => 1.25f,
        _ => null,
    };

    /// <param name="opensLarge">The picture was pressed.</param>
    /// <param name="shows">Another of its parts.</param>
    public FoundPage(KitTools kit, JournalWords words, FoundOne one, string? part, Vector2 size, Action opensLarge, Action<string> shows)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        JournalText text = words.Of(one, part);
        (string picture, bool isCut) = words.PictureOf(one.Entry, part);
        float high = Ratio(one.Entry.Chapter) is { } ratio ? size.X / ratio : 420;
        // A face is the tallest of all and leaves room for its few words.
        if (one.Entry.Chapter == JournalChapter.People) high = Math.Min(high, size.Y - 158);
        AddChild(new LargeThing(kit, picture, isCut, opensLarge) { Size = new(size.X, high) });
        VBoxContainer below = new() { Position = new(0, high + Under), Size = new(size.X, 0), MouseFilter = MouseFilterEnum.Ignore };
        below.AddThemeConstantOverride("separation", 6);
        AddChild(below);
        below.AddChild(new Words(text.Name, TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Center, Wraps = true });
        if (text.Star is { } star) below.AddChild(new StarRow(star) { CustomMinimumSize = new(0, 30), IsCentred = true });
        if (text.Says.Length > 0) below.AddChild(new Words(text.Says, TextSize.Plain) { Align = HorizontalAlignment.Center, Wraps = true });
        if (text.Signs.Count > 0) below.AddChild(Signs(kit, text.Signs, size.X));
        if (one.Entry.Parts.Count > 1) below.AddChild(one.Entry.Chapter == JournalChapter.Places ? Rooms(kit, words, one, part, size.X, shows) : Numbers(kit, words, one, part, shows));
    }

    private static HFlowContainer Signs(KitTools kit, Seq<JournalSign> signs, float wide)
    {
        HFlowContainer row = new() { Alignment = FlowContainer.AlignmentMode.Center, MouseFilter = MouseFilterEnum.Ignore };
        row.AddThemeConstantOverride("h_separation", 22);
        row.AddThemeConstantOverride("v_separation", 4);
        foreach (JournalSign sign in signs)
        {
            HBoxContainer one = new() { MouseFilter = MouseFilterEnum.Ignore };
            one.AddThemeConstantOverride("separation", 7);
            if (sign.Sign is { } cut) one.AddChild(new Icon(kit, cut, null));
            bool isLong = sign.Says.Length > 40;
            one.AddChild(new Words(sign.Says, TextSize.Plain, Weight.Bold) { Wraps = isLong, CustomMinimumSize = isLong ? new(wide - 60, 0) : Vector2.Zero, SizeFlagsVertical = SizeFlags.ShrinkCenter });
            row.AddChild(one);
        }
        return row;
    }

    /// <summary>The twelve rooms of a place, each once its quest was won.</summary>
    private static GridContainer Rooms(KitTools kit, JournalWords words, FoundOne one, string? part, float wide, Action<string> shows)
    {
        const int Columns = 6;
        GridContainer all = new() { Columns = Columns, MouseFilter = MouseFilterEnum.Ignore };
        foreach (string side in new[] { "h_separation", "v_separation" }) all.AddThemeConstantOverride(side, (int)PartGap);
        Vector2 each = new((wide - (Columns - 1) * PartGap) / Columns, 60);
        foreach (string room in one.Entry.Parts)
            all.AddChild(one.Parts.Contains(room)
                ? new JournalTile(kit, words.PictureOf(one.Entry, room).Key, false, null, Fight.Rank.Normal, room == part, false, each, () => shows(room)) { CustomMinimumSize = each }
                : new NotFound(each) { CustomMinimumSize = each });
        return all;
    }

    /// <summary>The tellings of an event, the tiers of a building, the stars of an item: by their number.</summary>
    private static HBoxContainer Numbers(KitTools kit, JournalWords words, FoundOne one, string? part, Action<string> shows)
    {
        HBoxContainer all = new() { Alignment = BoxContainer.AlignmentMode.Center, MouseFilter = MouseFilterEnum.Ignore };
        all.AddThemeConstantOverride("separation", (int)PartGap);
        if (one.Entry.Chapter == JournalChapter.Events) all.AddChild(new Words(kit, Line.Of("journal/told-ways", ("many", Amount.Of(one.Entry.Parts.Count))), TextSize.Plain, Weight.Bold) { SizeFlagsVertical = SizeFlags.ShrinkCenter });
        foreach ((int at, string which) in one.Entry.Parts.AsEnumerable().Index())
        {
            string says = one.Entry.Chapter == JournalChapter.Items ? words.StarOf(one.Entry, which)?.ToString().TrimEnd('★') ?? "" : $"{at + 1}";
            Vector2 each = new(50, 46);
            all.AddChild(one.Parts.Contains(which) ? new PartButton(kit, says, which == part, () => shows(which)) { CustomMinimumSize = each } : new NotFound(each) { CustomMinimumSize = each });
        }
        return all;
    }
}

/// <summary>A number that shows another part of the same thing.</summary>
internal sealed partial class PartButton(KitTools kit, string says, bool isOpen, Action shows) : Pressable(kit, shows)
{
    public override void _Draw()
    {
        Framed.Card(this, new(Vector2.Zero, Size), isOpen ? Colours.Bad : State == PressState.Under ? Colours.PickedCard : Colours.Card, Colours.Ink);
        Font font = Type.Of(Weight.Heavy);
        const int Letters = (int)TextSize.Plain;
        DrawString(font, new((Size.X - font.GetStringSize(says, fontSize: Letters).X) / 2, Size.Y / 2 + Letters * .36f), says, fontSize: Letters, modulate: isOpen ? Colours.OnDark : Colours.Ink);
        DrawFocus(new(Vector2.Zero, Size));
    }
}

/// <summary>The picture on the right page. The glass at its corner says that it opens large.</summary>
internal sealed partial class LargeThing : Pressable
{
    private const float Edge = 5, Glass = 54;
    private readonly PictureBox _picture;
    private readonly GlassSign _glass;

    public LargeThing(KitTools kit, string picture, bool isCut, Action opens) : base(kit, opens)
    {
        Tip = new(Line.Of("journal/large"));
        AddChild(_picture = new(kit, picture, fills: !isCut));
        AddChild(_glass = new() { Size = new(Glass, Glass) });
    }

    public override void _Ready()
    {
        (_picture.Position, _picture.Size) = (new(Edge, Edge), Size - 2 * Edge * Vector2.One);
        _glass.Position = Size - new Vector2(Glass + 12, Glass + 12);
    }

    public override void _Draw()
    {
        Framed.Card(this, new(Vector2.Zero, Size), Colours.Card, Colours.Ink);
        DrawFocus(new(Vector2.Zero, Size));
    }

    private sealed partial class GlassSign : Control
    {
        public GlassSign() => MouseFilter = MouseFilterEnum.Ignore;

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            Drawn.Of("button-round").Print(this, box, Colours.Rest);
            Drawn.Of("glass").Stamp(this, box.Grow(-Size.X * .27f), Colours.Ink);
        }
    }
}
