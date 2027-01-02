using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.NewGame;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>The player's own person by the dice (picture screens/start-2-roll): one at a time, everything at once, as often as they like.</summary>
internal sealed partial class RollPage : StartPage
{
    private const float Sign = 92, Between = 12;
    private readonly RolledPaper _person;
    private readonly WhoSigns _wish;
    private readonly CalledRow _called;
    private readonly VoiceRow _voice;

    /// <param name="makes">To the page where they make one.</param>
    public RollPage(StartTools tools, Action makes) : base(tools.Kit, "roll")
    {
        _wish = new(tools, Sign,
            gender => Wish(was => was with { Gender = was.Gender == gender ? null : gender }),
            people => Wish(was => was with { People = was.People == people ? null : people }));
        for (int i = 0; i < _wish.Genders.Count; i++) Put(_wish.Genders[i], new(232, 250 + i * (Sign + Between), Sign, Sign));
        for (int i = 0; i < _wish.Peoples.Count; i++) Put(_wish.Peoples[i], new(1580 + i % 3 * (Sign + Between), 200 + i / 3 * (Sign + Between), Sign, Sign));
        _person = Put(new RolledPaper(tools.Kit), new(344, 26, RolledPaper.Wide, RolledPaper.High));
        _called = Put(new CalledRow(tools, 170), new(344 + RolledPaper.Left + 18, 26 + 22, RolledPaper.Wide - RolledPaper.Left - 36, 58));
        _voice = Put(new VoiceRow(tools), new(344 + RolledPaper.Left + 18, 26 + 596, RolledPaper.Wide - RolledPaper.Left - 36, 84));
        Put(new WordButton(Kit, Line.Of("start/describe"), () => DescribeBox.Open(tools), Deed.Plain, ButtonSize.Small), new(344 + RolledPaper.Left + 18, 26 + 692, 190, 46));

        Put(new PaintedPlate(Kit, Line.Of("start/roll"), () => tools.Does(new RollYourself()), new(60, 124, 270, 72), Colours.Ink), new(590, 794, 400, 204));
        Put(new WordButton(Kit, Line.Of("start/this-is-me"), tools.Next, Deed.Main, ButtonSize.Large), new(1150, 900, 330, 74));
        Put(new WordButton(Kit, Line.Of("start/from-scratch"), makes, Deed.Plain, ButtonSize.Small), new(1180, 990, 270, 46));

        void Wish(Func<Wish, Wish> set) => tools.Does(new WishFor(set(tools.Founder.Reading.WishOf())));
    }

    protected override void Lay(NewCompanyView view)
    {
        _wish.Show(view.Wish.Gender, view.Wish.People);
        _person.Show(view.You.Page.Who, SortBy.Level, isPicked: false);
        _called.Fill();
        _voice.Fill();
    }

    /// <summary>Their splash on a card of its own, and beside it a paper each for name, skills, attributes, traits and voice.</summary>
    private sealed partial class RolledPaper(KitTools kit) : LargePaper(kit)
    {
        public new const float Wide = 1200;
        public const float High = 750, Left = 628;
        private static readonly Rect2[] Papers = [new(0, 0, Left - 20, High), new(Left, 0, Wide - Left, 102), new(Left, 120, Wide - Left, 168), new(Left, 306, Wide - Left, 92), new(Left, 416, Wide - Left, 150), new(Left, 584, Wide - Left, High - 584)];

        public override void _Draw()
        {
            foreach (Rect2 paper in Papers) DrawStyleBox(Sheet.LookOf(SheetKind.Sheet), paper);
        }

        protected override void Lay(PersonView person)
        {
            const float Edge = 20;
            Head(person, new(Broad, 2, Left - 20 - Broad - 2, High - 4));
            Skills(person, Papers[2].Grow(-Edge), 130, isExact: true);
            Attributes(person, Papers[3].Grow(-Edge), isTall: false, isExact: true);
            Named(person, Papers[4].Grow(-Edge), Under);
        }
    }
}
