using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>A woodcut and a few words: what an event brought, what is to come.</summary>
/// <param name="Icon">Its name among the icons.</param>
/// <param name="Weeks">So long it goes on, or so many are left. None: nothing is said of it.</param>
internal sealed record PaperLine(string Icon, string Says, int? Weeks, Color Ink)
{
    public static PaperLine Of(KitTools kit, DeedView deed, bool onDark = false) => new(PaperSigns.Of(deed.What, deed.IsGood), kit.Book.Say(deed.Says), deed.Weeks, InkOf(deed.IsGood, onDark));

    public static Color InkOf(bool? isGood, bool onDark) => isGood switch
    {
        true => onDark ? Colours.GoodOnDark : Colours.Good,
        false => onDark ? Colours.BadOnDark : Colours.Bad,
        null => onDark ? Colours.OnDark : Colours.Ink,
    };
}

/// <summary>Lines one after the other, in the middle, in as many rows as they need.</summary>
internal sealed partial class LinesAcross : Control
{
    private const float Sign = 34, Near = 8, Between = 30, High = 38;
    private readonly List<(Control Icon, Words Says, float Wide)> _all = [];

    public LinesAcross(KitTools kit, IEnumerable<PaperLine> lines)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        foreach (PaperLine line in lines)
        {
            string says = line.Weeks is { } weeks ? $"{line.Says}, {kit.Book.Say(new Line("paper/in-weeks", [new("weeks", Amount.Of(weeks))]))}" : line.Says;
            Icon icon = new(kit, line.Icon, null) { CustomMinimumSize = Vector2.Zero, Size = new(Sign, Sign) };
            Words words = new(says, TextSize.Plain, Weight.Heavy) { Ink = line.Ink, GivesWay = true };
            AddChild(icon);
            AddChild(words);
            _all.Add((icon, words, Words.WidthOf(says, TextSize.Plain, Weight.Heavy)));
        }
        Resized += Place;
    }

    public float HighAt(float wide) => Lay(wide, moves: false);

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    private void Place() => Lay(Size.X, moves: true);

    private float Lay(float wide, bool moves)
    {
        float top = 0;
        for (int i = 0; i < _all.Count;)
        {
            int next = i;
            float row = -Between;
            while (next < _all.Count && (next == i || row + Between + Whole(next) <= wide)) row += Between + Whole(next++);
            float left = Math.Max(0, (wide - row) / 2);
            for (; i < next; i++)
            {
                if (moves)
                {
                    _all[i].Icon.Position = new(left, top + (High - Sign) / 2);
                    (_all[i].Says.Position, _all[i].Says.Size) = (new(left + Sign + Near, top), new(Math.Min(_all[i].Wide, wide - Sign - Near), High));
                }
                left += Whole(i) + Between;
            }
            top += High;
        }
        return top;
    }

    private float Whole(int i) => Sign + Near + _all[i].Wide;
}

/// <summary>Lines one under the other, each as high as its words need, with the weeks at the right.</summary>
internal sealed partial class LinesDown : Control
{
    private const float Sign = 40, Near = 12, Between = 8, WeeksWide = 54;

    /// <param name="most">So high it may become. What has no room is counted in a last line.</param>
    public LinesDown(KitTools kit, IReadOnlyList<PaperLine> lines, float wide, float most)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        float top = 0;
        for (int i = 0; i < lines.Count; i++)
        {
            PaperLine line = lines[i];
            float words = wide - Sign - Near - (line.Weeks is null ? 0 : WeeksWide);
            Words says = new(line.Says, TextSize.Plain, Weight.Bold) { Ink = line.Ink, Wraps = true };
            float high = Math.Max(Sign, says.HighAt(words));
            bool isLast = i == lines.Count - 1;
            if (top + high + (isLast ? 0 : Between + Sign) > most)
            {
                says.QueueFree();
                AddChild(new Words(kit, Line.Of("kit/more", ("many", Amount.Of(lines.Count - i))), TextSize.Plain) { Ink = Colours.Faint, Position = new(Sign + Near, top), Size = new(words, Sign) });
                top += Sign + Between;
                break;
            }
            (says.Position, says.Size) = (new(Sign + Near, top + (high - says.HighAt(words)) / 2), new(words, high));
            AddChild(new Icon(kit, line.Icon, null) { CustomMinimumSize = Vector2.Zero, Position = new(0, top + (high - Sign) / 2), Size = new(Sign, Sign) });
            AddChild(says);
            if (line.Weeks is { } weeks)
                AddChild(new Words(kit, Line.Of("paper/in-weeks", ("weeks", Amount.Of(weeks))), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Right, GivesWay = true, Position = new(wide - WeeksWide, top), Size = new(WeeksWide, high) });
            top += high + Between;
        }
        Size = new(wide, Math.Max(0, top - Between));
    }
}
