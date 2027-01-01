using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Who could take a place, over the room: who gets most done comes first. For a place that is taken it can be given up, too.</summary>
internal sealed partial class Chooser : Control
{
    private const float Edge = 18, Head = 56, Gap = 10, SkillHigh = 52, CardHigh = 182 + SkillHigh;
    private const int MostRows = 2;
    private readonly KitTools _kit;
    private readonly Line _title;
    private readonly Key<Skill>? _skill;
    private readonly Seq<CandidateView> _who;
    private readonly Func<CandidateView, Amount> _gain;
    private readonly Command? _noJob;
    private readonly Action<Command> _does;
    private readonly Action _closes;
    private int _first;

    /// <param name="skill">That of the job. None: it asks for none.</param>
    /// <param name="gain">What the building puts out more with them.</param>
    /// <param name="noJob">Whoever is there now leaves the place.</param>
    public Chooser(KitTools kit, Line title, Key<Skill>? skill, Seq<CandidateView> who, Func<CandidateView, Amount> gain, Command? noJob, Action<Command> does, Action closes)
    {
        (_kit, _title, _skill, _who, _gain, _noJob, _does, _closes, MouseFilter) = (kit, title, skill, who, gain, noJob, does, closes, MouseFilterEnum.Stop);
        Resized += Lay;
    }

    /// <summary>At most two rows, and no more than there are people for.</summary>
    public float HighFor(float wide) => Head + Edge + Math.Clamp((_who.Count + InARow(wide) - 1) / InARow(wide), 1, MostRows) * (CardHigh + Gap);

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        DrawRect(new Rect2(Vector2.Zero, Size).Grow(-2), Colours.Ink, false, 3);
    }

    private void Lay()
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        _kit.Turns.Forget(this);
        if (Size.X <= 0) return;
        SignButton close = new(_kit, "cross", Line.Of("kit/close"), _closes, 44);
        Put(close, new(Size.X - Edge - 44, 8, 44, 44));
        float right = Size.X - Edge - 54;
        int inARow = InARow(Size.X), rows = Math.Max(1, (int)((Size.Y - Head - Edge + Gap) / (CardHigh + Gap))), seen = inARow * rows;
        if (_who.Count > seen)
        {
            int pages = (_who.Count + seen - 1) / seen, page = _first / seen;
            Put(new SignButton(_kit, "arrow", Line.Of("kit/next"), () => Turn((page + 1) % pages * seen), 44) { IsMirrored = true }, new(right - 44, 8, 44, 44));
            Put(new SignButton(_kit, "arrow", Line.Of("kit/before"), () => Turn((page + pages - 1) % pages * seen), 44), new(right - 94, 8, 44, 44));
            right -= 104;
        }
        if (_noJob is { } leaves)
        {
            WordButton button = new(_kit, Line.Of("fort-page/hand/no-job"), () => _does(leaves), size: ButtonSize.Small);
            float wide = button.GetCombinedMinimumSize().X;
            Put(button, new(right - wide, 7, wide, (float)ButtonSize.Small));
            right -= wide + 10;
        }
        Put(new Words(_kit, _title, TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(Edge, 8, right - Edge, 44));
        // What the building gains by somebody has to be tried, and that takes a while: the cards are laid down one after the other.
        foreach ((int at, CandidateView one) in _who.Skip(_first).Take(seen).Index())
            _kit.Turns.Take(this, () =>
            {
                Vector2 place = new(Edge + at % inARow * (WorkerCard.Whole.X + Gap), Head + at / inARow * (CardHigh + Gap));
                Put(CardOf(one), new(place, WorkerCard.Whole));
                if (_skill is { } skill) Put(new SkillUnder(_kit, skill, one), new(place + new Vector2(0, WorkerCard.Whole.Y), new(WorkerCard.Whole.X, SkillHigh)));
            });
    }

    private WorkerCard CardOf(CandidateView one)
    {
        Amount gain = _gain(one);
        return new(_kit, one.Who, one.Level, Signs.Numbers + "work", gain == Amount.Zero ? null : Numbers.Change(gain), gain < Amount.Zero ? Colours.Bad : Colours.Good, isAway: false, WhereNow(one), one.Who.Place, () => _does(one.Does));
    }

    private static Line WhereNow(CandidateView one) => one.WorksAt is { } works ? Line.Of("fort-page/inside/works-at", ("building", works)) : Line.Of("fort-page/hand/no-job");

    private static int InARow(float wide) => Math.Max(1, (int)((wide - 2 * Edge + Gap) / (WorkerCard.Whole.X + Gap)));

    private void Turn(int first)
    {
        _first = first;
        Lay();
    }

    private void Put(Control part, Rect2 where)
    {
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }

    /// <summary>The skill of the job under somebody's card: its sign, the level they have of how far its stars carry it, and the stars (point 4367).</summary>
    private sealed partial class SkillUnder : Control
    {
        public SkillUnder(KitTools kit, Key<Skill> skill, CandidateView of)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            string level = $"{of.Skill?.Own ?? 0}", cap = of.Cap is { } most ? $"/{most}" : "";
            float digits = Words.WidthOf(level, TextSize.Plain, Weight.Heavy), rest = Words.WidthOf(cap, TextSize.Small, Weight.Bold), left = (WorkerCard.Whole.X - 30 - digits - rest) / 2;
            Put(new Icon(kit, Signs.Of(skill), null), new(left, 2, 27, 27));
            Put(new Words(level, TextSize.Plain, Weight.Heavy), new(left + 30, 0, digits + 1, 30));
            Put(new Words(cap, TextSize.Small, Weight.Bold) { Ink = Colours.Faint }, new(left + 31 + digits, 2, rest + 1, 30));
            if (of.Skill is { } own) Put(new StarRow(own.Star) { IsCentred = true }, new(4, 30, WorkerCard.Whole.X - 8, 18));
        }

        private void Put(Control part, Rect2 where)
        {
            (part.CustomMinimumSize, part.MouseFilter) = (Vector2.Zero, MouseFilterEnum.Ignore);
            AddChild(part);
            (part.Position, part.Size) = (where.Position, where.Size);
        }
    }
}
