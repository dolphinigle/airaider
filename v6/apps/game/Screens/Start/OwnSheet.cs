using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>What the player has bought for their person: attributes, skills and traits. An attribute or a skill opens its steps in the shop; a trait is given back.</summary>
internal sealed partial class OwnSheet : Control
{
    private const float StepSide = 26, Strip = 42, Edge = 18, FiveHigh = 132, SkillsFrom = 160, TraitsFrom = 458;
    private readonly StartTools _tools;
    private readonly Action<string> _opens;
    private readonly Carving _strip;
    private readonly Control _inside = new() { MouseFilter = MouseFilterEnum.Ignore };
    private MakingView? _shown;

    /// <param name="opens">The steps of this attribute or skill.</param>
    public OwnSheet(StartTools tools, Action<string> opens)
    {
        (_tools, _opens, MouseFilter) = (tools, opens, MouseFilterEnum.Ignore);
        AddChild(_strip = new(tools.Kit, PersonPaper.StripOf(Units.Standing.Merc, Star.Lowest), Strip, isMirrored: false));
        AddChild(_inside);
    }

    public override void _Draw()
    {
        foreach (float y in new[] { SkillsFrom - 10, TraitsFrom - 10 }) DrawLine(new(Strip + Edge, y), new(Size.X - Edge, y), Colours.TabLine, 2);
    }

    public void Show(PersonView who, MakingView making)
    {
        (_strip.Of, _strip.Position, _strip.Size) = (PersonPaper.StripOf(who.Standing, who.Star), new(2, 2), new(Strip, Size.Y - 4));
        if (making.Equals(_shown)) return;
        _shown = making;
        foreach (Node old in _inside.GetChildren()) old.QueueFree();

        Rect2 room = new(Strip + Edge, 14, Size.X - Strip - 2 * Edge, FiveHigh);
        Lay(making.Attributes, room, columns: making.Attributes.Count, high: FiveHigh, attribute => new OwnThing(_tools.Kit, Signs.Of(attribute.Attribute), attribute.Name, () => _opens(attribute.Attribute.Name)) { Number = attribute.Now, Price = attribute.Price, IsTall = true, Steps = Beside(attribute) });

        SkillForSale[] skills = [.. making.Skills.Where(skill => skill.Price > 0).OrderByDescending(skill => skill.Has).ThenBy(skill => skill.Skill)];
        // The more there are, the smaller each.
        (int columns, float high) = skills.Length switch { <= 4 => (1, 70), <= 10 => (2, 56), _ => (3, 46) };
        Lay(skills, room with { Position = new(room.Position.X, SkillsFrom) }, columns, high, skill => new OwnThing(_tools.Kit, Signs.Of(skill.Skill), skill.Name, () => _opens(skill.Skill.Name)) { Stars = skill.Has, Price = skill.Price });

        TraitForSale[] traits = [.. making.Traits.Where(trait => trait.IsPicked)];
        if (skills.Length == 0) Hint(Line.Of("start/no-skills"), SkillsFrom);
        if (traits.Length == 0) Hint(Line.Of("start/no-traits"), TraitsFrom);
        Lay(traits, room with { Position = new(room.Position.X, TraitsFrom) }, 2, 56, trait => new OwnThing(_tools.Kit, Signs.Of(trait.Mark, who.Gender), trait.Mark.Name, () => _tools.Does(trait.Press)) { Price = trait.Price, IsGivenBack = true, Tip = Shop.TipOf(trait) with { Name = Line.Of("start/take-away", ("what", new Phrase(trait.Mark.Name))) } });
    }

    /// <summary>One less and one more of it, where there is such a step.</summary>
    private (SignButton Less, SignButton More) Beside(AttributeForSale attribute)
    {
        int now = attribute.Steps.AsEnumerable().Index().First(step => step.Item.IsNow).Index;
        return (Step("minus", Line.Of("start/one-less"), now - 1), Step("plus", Line.Of("start/one-more"), now + 1));

        SignButton Step(string sign, Line says, int to)
        {
            StepForSale? step = attribute.Steps.ElementAtOrDefault(to);
            return new(_tools.Kit, sign, says, () => _tools.Does(step!.Does), StepSide) { WhyNot = step is null ? [Line.Of(to < 0 ? "start/least" : "start/most")] : step.IsTooDear ? [Line.Of("start/too-dear")] : [] };
        }
    }

    private void Hint(Line says, float y) => _inside.AddChild(new Words(_tools.Kit, says, TextSize.Plain) { Ink = Colours.Faint, GivesWay = true, Position = new(Strip + Edge, y + 8), Size = new(Size.X - Strip - 2 * Edge, 34) });

    private void Lay<T>(IEnumerable<T> all, Rect2 room, int columns, float high, Func<T, Control> make)
    {
        const float Gap = 6;
        float wide = (room.Size.X - (columns - 1) * Gap) / columns;
        foreach ((int at, T one) in all.Index())
        {
            Control what = make(one);
            (what.Position, what.Size) = (room.Position + new Vector2(at % columns * (wide + Gap), at / columns * (high + Gap)), new(wide, high));
            _inside.AddChild(what);
        }
    }

    /// <summary>One thing they have, with what it cost.</summary>
    private sealed partial class OwnThing : Pressable
    {
        private readonly string _sign;
        private readonly Line _name;
        private readonly Printing _print = new();

        public OwnThing(KitTools kit, string sign, Line name, Action does) : base(kit, does)
        {
            (_sign, _name) = (sign, name);
            AddChild(_print);
        }

        public Amount? Number { get; init; }
        public Star? Stars { get; init; }
        public int Price { get; init; }
        /// <summary>The number under its sign.</summary>
        public bool IsTall { get; init; }
        /// <summary>At both sides of the number. Only of a tall one.</summary>
        public (SignButton Less, SignButton More)? Steps { get; init; }
        /// <summary>A press takes it away.</summary>
        public bool IsGivenBack { get; init; }

        protected override string PressSound => IsGivenBack ? "coins-few" : "click";

        public override void _Ready()
        {
            Tip ??= new(_name);
            float sign = IsTall ? 48 : Size.Y - 10;
            AddChild(new Icon(Kit, _sign, null) { CustomMinimumSize = Vector2.Zero, Position = IsTall ? new((Size.X - sign) / 2, 4) : new(6, 5), Size = new(sign, sign) });
            if (IsTall)
            {
                if (Steps is var (less, more))
                {
                    (less.Position, more.Position) = (new(0, 62), new(Size.X - StepSide, 62));
                    AddChild(less);
                    AddChild(more);
                }
                _print.Text(Numbers.Rounded(Number ?? Amount.Zero), new(0, 54, Size.X, 42), 30, Colours.Ink, align: HorizontalAlignment.Center);
                _print.Price(Price, new(0, 100, Size.X, 24));
                return;
            }
            float left = sign + 14, costs = Size.Y > 50 ? 58 : 46, wide = Size.X - left - costs, half = Size.Y / 2;
            _print.Text(Kit.Book.Say(_name), new(left, Stars is null ? 0 : 3, wide, Stars is null ? Size.Y : half), Size.Y > 60 ? 24 : 18, Colours.Ink, Weight.Bold);
            if (Stars is { } stars) _print.Stars(new(left, half + 1), Math.Min(half - 6, 24), stars);
            _print.Price(Price, new(Size.X - costs, half - 12, costs - 4, 24));
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            if (State is PressState.Under or PressState.Pressed) Framed.Card(this, box, Colours.PickedCard, Colours.Picked);
            DrawFocus(box.Grow(-4));
        }
    }
}
