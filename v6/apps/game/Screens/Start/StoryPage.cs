using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Fortune;
using Misfits.NewGame;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>The story, and how hard the game is (picture screens/start-1-story). What a difficulty gives is painted on its card: loaves, mugs and beds.</summary>
internal sealed partial class StoryPage : StartPage
{
    private static readonly Rect2[] Cards = [new(92, 652, 532, 318), new(656, 652, 566, 318), new(1252, 652, 578, 318)];
    private readonly StartTools _tools;
    private readonly Words _title;
    private readonly List<DifficultyPlace> _places = [];

    public StoryPage(StartTools tools) : base(tools.Kit, "story")
    {
        _tools = tools;
        _title = Put(new Words("", TextSize.Title, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true }, new(640, 30, 640, 76));
        const float Wide = 300;
        Put(new OpenButton(Kit, Line.Of("start/next"), tools.Next), new(1920 - Wide - 40, 1000, Wide, OpenButton.HighAt(Wide)));
    }

    protected override void Lay(NewCompanyView view)
    {
        _title.Text = Kit.Book.Say(view.Scenario);
        if (_places.Count == 0) _places.AddRange(Cards.Select(at => Put(new DifficultyPlace(Kit, _tools.Does), at)));
        foreach ((DifficultyPlace place, DifficultyCard card) in _places.Zip(view.Difficulties)) place.Show(card);
    }

    /// <summary>A painted card that can be picked.</summary>
    private sealed partial class DifficultyPlace : Pressable
    {
        private const float Seal = 74;
        private readonly Action<Command> _does;
        private readonly Words _name = new("", TextSize.Title, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center };
        private Words? _effect;
        private DifficultyCard? _card;

        public DifficultyPlace(KitTools kit, Action<Command> does) : base(kit, () => { })
        {
            _does = does;
            AddChild(_name);
        }

        public override void _Ready() => (_name.Position, _name.Size) = (new(20, 26), new(Size.X - 40, 62));

        // On paper of its own: the card under it is painted.
        private Rect2 Strip => new(34, Size.Y - 104, Size.X - 68, 76);

        public void Show(DifficultyCard card)
        {
            _card = card;
            _name.Text = Kit.Book.Say(card.Name);
            if (_effect is null)
            {
                AddChild(_effect = DifficultyWords.Of(Kit, card, TextSize.Plain));
                (_effect.Position, _effect.Size) = (Strip.Position, Strip.Size);
            }
            QueueRedraw();
        }

        protected override void Act() => _does(new PickDifficulty(_card!.Key));

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            DrawStyleBox(Sheet.LookOf(SheetKind.Sheet), Strip);
            if (_card is { IsPicked: true })
            {
                DrawStyleBox(Glow(), box);
                Vector2 middle = new(Size.X - Seal * .62f, Seal * .62f);
                Framed.Count(this, middle, Seal / 2, Colours.Bad, Colours.Ink);
                Drawn.Of("tick").Stamp(this, new(middle - Vector2.One * Seal * .27f, Vector2.One * Seal * .54f), Colours.Card);
            }
            else if (State is PressState.Under or PressState.Pressed) DrawStyleBox(Glow(strength: .5f), box);
            DrawFocus(box);
        }

        private static StyleBoxFlat Glow(float strength = 1)
        {
            StyleBoxFlat glow = new() { DrawCenter = false, BorderColor = Colours.Picked with { A = strength }, ShadowColor = Colours.Picked with { A = .55f * strength }, ShadowSize = 26 };
            glow.SetBorderWidthAll(5);
            glow.SetCornerRadiusAll(16);
            return glow;
        }
    }
}
