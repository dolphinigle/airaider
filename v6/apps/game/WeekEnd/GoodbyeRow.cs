using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.WeekEnd;

/// <summary>Who leaves when this week ends, because the player wants it so: no trouble, so nothing of it is red (D-1103 point 4787). A press on somebody opens their page, where it can be taken back.</summary>
internal sealed partial class GoodbyeRow : Control
{
    public const float High = 106;
    private const float Sign = 64, Said = 98, SaidWide = 250, People = 356, Gap = 8, More = 50;
    private const int Most = 3;

    public GoodbyeRow(KitTools kit, Seq<GoodbyeView> all, EndWeekWays ways, float wide)
    {
        (Size, MouseFilter) = (new(wide, High), MouseFilterEnum.Ignore);
        Put(new Icon(kit, Signs.Is + "leaves-this-week", null), new((Said - 14 - Sign) / 2, (High - Sign) / 2, Sign, Sign));
        Put(new Words(kit, Line.Of("end-week/leaving"), TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(Said, High / 2 - 24, SaidWide, 48));
        bool isMore = all.Count > Most;
        float each = (wide - People - (isMore ? More : 0)) / Most - Gap;
        foreach ((int at, GoodbyeView one) in all.Take(Most).Index())
            Put(new Goodbye(kit, one, () => ways.Person(one.Who.Unit), new(each, High - 16)), new(People + at * (each + Gap), 8, each, High - 16));
        if (isMore) Put(new Words(Numbers.Change(Amount.Of(all.Count - Most)), TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(wide - More, High / 2 - 20, More, 40));
    }

    public override void _Draw() => DrawRect(new(0, High - 1, Size.X, 2), Colours.Low with { A = .7f });

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }

    /// <summary>Their face, their name, and how they go.</summary>
    private sealed partial class Goodbye : Pressable
    {
        private const float Face = 74, In = 8;

        public Goodbye(KitTools kit, GoodbyeView one, Action opens, Vector2 size) : base(kit, opens)
        {
            Size = size;
            this.Meets(kit, one.Who.Unit);
            AddChild(new RarityFace(kit, one.Who.Look.Name, one.Who.Star, new(Face, Face)) { Position = new(In, (size.Y - Face) / 2) });
            float left = In + Face + 8, room = size.X - left - 4;
            Write(new Words(one.Who.Name, TextSize.Plain, Weight.Heavy) { GivesWay = true }, new(left, size.Y / 2 - 30, room, 32));
            Write(new Words(kit, one.How, TextSize.Small, Weight.Bold) { GivesWay = true }, new(left, size.Y / 2, room, 26));
        }

        public override void _Draw()
        {
            if (State is PressState.Under or PressState.Pressed) Framed.Card(this, new(Vector2.Zero, Size), Colours.PickedCard, Colours.Low);
            DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
        }

        private void Write(Words words, Rect2 where)
        {
            (words.CustomMinimumSize, words.MouseFilter) = (Vector2.Zero, MouseFilterEnum.Ignore);
            AddChild(words);
            (words.Position, words.Size) = (where.Position, where.Size);
        }
    }
}
