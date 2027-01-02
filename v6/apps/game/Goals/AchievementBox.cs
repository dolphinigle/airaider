using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>An achievement large: its picture, the deed, and who earned it first, in which company and when.</summary>
internal sealed partial class AchievementBox : Control
{
    private const float Wide = 1080, PictureHigh = 720, Small = 260, Edge = 24, Cross = 52;

    private AchievementBox(KitTools kit, Reading reading, AchievementView one, AchievementsKept kept, Action closes)
    {
        ProfileEntry? earned = kept.Of(one);
        // A build may be without the pictures of events.
        bool isPainted = earned is not null && kit.Pictures.Has(kept.PictureOf(one));
        float high = isPainted ? PictureHigh : Small, top = Edge + high + 14;
        CustomMinimumSize = new(Wide + 2 * Edge, top + 190);
        if (isPainted) Lie(new PictureBox(kit, kept.PictureOf(one), fills: true), new(Edge, Edge, Wide, high));
        else Lie(new Icon(kit, AchievementSigns.Of(one.Epithet), null) { IsGrey = earned is null }, new((CustomMinimumSize.X - Small) / 2, Edge, Small, Small));
        Lie(new Words(kit, one.Name, TextSize.Title, Weight.Heavy) { GivesWay = true, Align = HorizontalAlignment.Center }, new(Edge, top, Wide, 58));
        Lie(new Words(kit, one.Deed, TextSize.Strong, Weight.Bold) { GivesWay = true, Align = HorizontalAlignment.Center }, new(Edge, top + 60, Wide, 40));
        Lie(new Words(kit, earned is null ? Line.Of("goals/nobody-yet") : First(reading, earned), TextSize.Plain) { GivesWay = true, Align = HorizontalAlignment.Center, Ink = Colours.Faint }, new(Edge, top + 104, Wide, 66));
        Lie(new SignButton(kit, "cross", Line.Of("kit/close"), closes, Cross), new(CustomMinimumSize.X - Cross - 12, 12, Cross, Cross));
    }

    public static AchievementBox Open(KitTools kit, OpenThings open, Reading reading, AchievementView one, AchievementsKept kept)
    {
        AchievementBox box = new(kit, reading, one, kept, open.CloseTop);
        open.Open(box, Layer.Dialog);
        return box;
    }

    public override void _Draw() => DrawStyleBox(Sheet.LookOf(SheetKind.Sheet), new(Vector2.Zero, Size));

    /// <summary>The week is told by the calendar, which is the same in every game.</summary>
    private static Line First(Reading reading, ProfileEntry earned)
    {
        string who = earned.With?.GetValueOrDefault(AchievementsKept.Who) ?? "";
        bool isThrall = earned.With?.GetValueOrDefault(AchievementsKept.Is) == nameof(Units.Standing.Thrall);
        return Line.Of(isThrall ? "goals/first-by-thrall" : "goals/first-by-merc", ("who", new Word(who)), ("company", new Word(earned.Company)), ("date", reading.DateOf(earned.Week)));
    }

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        AddChild(part);
    }
}
