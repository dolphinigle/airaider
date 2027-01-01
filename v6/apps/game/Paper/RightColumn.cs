using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Records;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>At the right, the same every week: what still goes on, what comes up, adverts in the room between, and the way to the fort.</summary>
internal sealed partial class RightColumn : Control
{
    private const float ButtonHigh = 92, Gap = 20, MostOfEach = .36f;

    public RightColumn(KitTools kit, NewspaperView paper, bool isNow, PaperDoes does, Vector2 size)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        float end = size.Y - ButtonHigh - Gap, top = 0;
        Part("paper/this-week", [.. paper.ThisWeek.Select(on => PaperLine.Of(kit, on.Deed) with { Weeks = on.Weeks })]);
        // Nobody foretold anything in an old one that is known now.
        if (isNow) Part("paper/coming-up", [.. paper.ComingUp.Select(coming => new PaperLine(PaperSigns.Of(coming.What), kit.Book.Say(coming.Says), coming.In, coming.IsThreat ? Colours.Bad : Colours.Ink))]);
        foreach (EngravedView engraved in paper.Side.Where(one => one.Kind == EngravingKind.Advert))
        {
            float high = Math.Min(EngravingBox.HighAt(engraved.Kind, size.X), end - top);
            if (high < EngravingBox.LeastHighAt(engraved.Kind, size.X)) break;
            AddChild(new EngravingBox(kit, engraved) { Position = new(0, top), Size = new(size.X, high) });
            top += high + Gap;
        }
        AddChild(new InkButton(kit, Line.Of("paper/to-the-fort"), does.Closes) { Position = new(0, size.Y - ButtonHigh), Size = new(size.X, ButtonHigh) });

        void Part(string head, PaperLine[] lines)
        {
            AddChild(new Heading(kit, Line.Of(head), size.X) { Position = new(0, top) });
            top += Heading.High + 8;
            if (lines.Length == 0) lines = [new("time/calendar", kit.Book.Say(Line.Of("paper/no-news")), null, Colours.Faint)];
            LinesDown down = new(kit, lines, size.X, size.Y * MostOfEach) { Position = new(0, top) };
            AddChild(down);
            top += down.Size.Y + Gap;
        }
    }
}
