using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Records;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Paper.Year;

/// <summary>What the page of a year opens with: its name, and six numbers.</summary>
internal sealed partial class YearHead : Control
{
    private const float Title = 170, SoFar = 56, NumbersHigh = 124, Number = 66, Above = 10, Below = 26;
    private readonly float _numbers;

    public YearHead(KitTools kit, YearView year, float wide)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        AddChild(new Words(kit.Book.Say(ToldWords.TitleOf(year.Year)).ToUpperInvariant(), TextSize.Shout, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(0, Above), Size = new(wide, Title) });
        float top = Above + Title;
        if (!year.IsOver)
        {
            AddChild(new Words(kit, Line.Of("paper/so-far"), TextSize.Title) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(0, top), Size = new(wide, SoFar) });
            top += SoFar;
        }
        _numbers = top + Above;
        YearNumbers of = year.Numbers;
        (Amount Much, string Says)[] all = [(Amount.Of(of.QuestsWon), "paper/year/quests-won"), (of.Gold, "paper/year/gold-earned"), (of.Prestige, "paper/year/prestige"), (Amount.Of(of.Joined), "paper/year/joined-us"), (Amount.Of(of.RaidsBeaten), "paper/year/raids-beaten"), (Amount.Of(of.Buildings), "paper/year/buildings")];
        float each = wide / all.Length;
        foreach ((int i, (Amount much, string says)) in all.Index())
        {
            AddChild(new Words(Numbers.Rounded(much), TextSize.Key, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(i * each, _numbers + 8), Size = new(each, Number) });
            AddChild(new Words(kit, Line.Of(says), TextSize.Strong) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(i * each, _numbers + 8 + Number), Size = new(each, NumbersHigh - Number - 16) });
        }
        Size = new(wide, _numbers + NumbersHigh + Below);
    }

    public override void _Draw()
    {
        PrintedRule.Double(this, 0, Size.X, _numbers);
        PrintedRule.Double(this, 0, Size.X, _numbers + NumbersHigh);
    }
}

/// <summary>Up to four people of the year side by side, each in the frame of their award, with what they say above and what they did below.</summary>
internal sealed partial class PeopleOfTheYear : Control
{
    public const int InARow = 4;
    private const float Head = 62, Says = 104, FrameHigh = 427, NameHigh = 48, Did = 44, Gap = 28, Below = 30;
    private static readonly Vector2 Edge = new(20, 11);

    /// <param name="said">What those who say something say.</param>
    /// <param name="hasHead">It is the first row.</param>
    public PeopleOfTheYear(KitTools kit, IEnumerable<AwardView> awards, IReadOnlyDictionary<Remark, SpokenLine> said, float wide, bool hasHead)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        AwardView[] all = [.. awards];
        float top = hasHead ? Head : 0, each = (wide - (InARow - 1) * Gap) / InARow, left = (wide - all.Length * each - (all.Length - 1) * Gap) / 2, says = all.Any(award => LineOf(award) is not null) ? Says : 0;
        if (hasHead) AddChild(new Words(kit, Line.Of("paper/people-of-the-year"), TextSize.Title, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Size = new(wide, Head) });
        foreach ((int i, AwardView award) in all.Index())
        {
            float at = left + i * (each + Gap);
            if (LineOf(award) is { } line) AddChild(new SaidAbove(line.Says, new(each, Says)) { Position = new(at, top) });
            AddChild(new AwardFrame(kit, award.Award, award.Who) { Position = new(at, top + says), Size = new(each, FrameHigh) });
            AddChild(new Words($"{award.Who.Name}, {kit.Book.Say(award.Name)}", TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(at, top + says + FrameHigh + 6), Size = new(each, NameHigh) });
            AddChild(new Counted(Numbers.Rounded(award.Amount), kit.Book.Say(award.Counts), each) { Position = new(at, top + says + FrameHigh + 6 + NameHigh) });
        }
        Size = new(wide, top + says + FrameHigh + 6 + NameHigh + Did + Below);

        SpokenLine? LineOf(AwardView award) => award.Says is { } by ? said.GetValueOrDefault(by.Remark) : null;
    }

    /// <summary>A large number and, smaller, what it counts.</summary>
    private sealed partial class Counted : Control
    {
        private const float Near = 9;

        public Counted(string number, string what, float wide)
        {
            (Size, MouseFilter) = (new(wide, Did), MouseFilterEnum.Ignore);
            float big = Words.WidthOf(number, TextSize.Title, Weight.Heavy) + 2, small = Words.WidthOf(what, TextSize.Strong, Weight.Plain) + 2, left = (wide - big - small - Near) / 2;
            AddChild(new Words(number, TextSize.Title, Weight.Heavy) { Position = new(left, 0), Size = new(big, Did) });
            AddChild(new Words(what, TextSize.Strong) { Position = new(left + big + Near, 5), Size = new(small, Did - 5) });
        }
    }

    /// <summary>A bubble whose tail points down, to whoever stands under it.</summary>
    private sealed partial class SaidAbove : Control
    {
        private const float Tail = 13, Near = 16;
        private readonly Words _says;

        public SaidAbove(string says, Vector2 size)
        {
            (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
            float wide = Math.Min(size.X, Words.WidthOf(says, TextSize.Strong, Weight.Plain) + 2 * Edge.X + 2);
            _says = new(says, TextSize.Plain) { Wraps = true, Align = HorizontalAlignment.Center };
            float high = _says.HighAt(wide - 2 * Edge.X);
            (_says.Position, _says.Size) = (new((size.X - wide) / 2 + Edge.X, size.Y - Near - Edge.Y - high), new(wide - 2 * Edge.X, high));
            AddChild(_says);
        }

        public override void _Draw()
        {
            Rect2 paper = new(_says.Position - Edge, _says.Size + 2 * Edge);
            DrawStyleBox(RemarkBox.Paper, paper);
            float middle = Size.X / 2;
            Vector2[] tail = [new(middle - Tail * .7f, paper.End.Y - 3), new(middle, paper.End.Y + Tail - 1), new(middle + Tail * .7f, paper.End.Y - 3)];
            DrawColoredPolygon(tail, Colours.Card);
            DrawPolyline(tail, Colours.Ink, 2.5f, true);
        }
    }
}
