using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.NewGame;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>
/// The player's own person from scratch (docs/design/new-company.md, "Creating yourself from scratch"; the clickable mock of E-0694): at the left who they are, in the middle what they
/// have, at the right what there is to have, and below the points for it.
/// </summary>
internal sealed partial class MakePage : StartPage
{
    private const float Sign = 40, Edge = 22;
    private static readonly Rect2 Portrait = new(36, 30, 528, 704), Names = new(36, 752, 528, 300), Own = new(588, 30, 546, 704), Things = new(1156, 30, 728, 704), Left = new(590, 834, 150, 182), Tray = new(760, 834, 812, 182);
    private readonly StartTools _tools;
    private readonly PortraitFrame _portrait;
    private readonly CalledRow _called;
    private readonly WhoSigns _who;
    private readonly VoiceRow _voice;
    private readonly OwnSheet _own;
    private readonly Shop _shop;
    private readonly Words _points, _ofPoints;
    private readonly CoinTray _tray = new();
    private readonly WordButton _isMe;
    private readonly Control _flying = new() { MouseFilter = MouseFilterEnum.Ignore };

    /// <param name="rolls">To the page where the dice bring one.</param>
    public MakePage(StartTools tools, Action rolls) : base(tools.Kit, "roll")
    {
        _tools = tools;
        Put(new ColorRect { Color = Colours.Behind, MouseFilter = MouseFilterEnum.Ignore }, new(Vector2.Zero, Whole));
        _portrait = Put(new PortraitFrame(Kit, idFromLeft: 50), Portrait);
        Put(new SignButton(Kit, "arrow", Line.Of("start/look-before"), () => Look(-1), 54), new(Portrait.Position.X + 24, Portrait.End.Y - 78, 54, 54));
        Put(new SignButton(Kit, "arrow", Line.Of("start/look-next"), () => Look(1), 54) { IsMirrored = true }, new(Portrait.End.X - 78, Portrait.End.Y - 78, 54, 54));

        foreach (Rect2 paper in new[] { Names, Own, Things, Left }) Put(new Paper(), paper);
        _called = Put(new CalledRow(tools, 150), new(Names.Position.X + Edge, Names.Position.Y + 18, Names.Size.X - 2 * Edge, 58));
        _who = new(tools, Sign, gender => Make(was => was with { Gender = gender }), people => Make(was => was with { People = people }));
        Toggle[] signs = [.. _who.Genders, .. _who.Peoples];
        for (int i = 0; i < signs.Length; i++) Put(signs[i], new(Names.Position.X + Edge + i * (Names.Size.X - 2 * Edge - Sign) / (signs.Length - 1), Names.Position.Y + 92, Sign, Sign));
        _voice = Put(new VoiceRow(tools), new(Names.Position.X + Edge, Names.Position.Y + 146, Names.Size.X - 2 * Edge, 84));
        Put(new WordButton(Kit, Line.Of("start/describe"), () => DescribeBox.Open(tools), Deed.Plain, ButtonSize.Small), new(Names.Position.X + Edge, Names.End.Y - 62, 190, 46));

        _shop = Put(new Shop(tools), Things);
        _own = Put(new OwnSheet(tools, _shop.Open), Own);
        _points = Put(new Words("", TextSize.Key, Weight.Heavy) { Align = HorizontalAlignment.Center }, new(Left.Position.X, Left.Position.Y + 30, Left.Size.X, 76));
        _ofPoints = Put(new Words(Kit, Line.Of("start/points"), TextSize.Plain, Weight.Bold) { Align = HorizontalAlignment.Center }, new(Left.Position.X, Left.Position.Y + 110, Left.Size.X, 34));
        Put(_tray, Tray);
        Put(new WordButton(Kit, Line.Of("start/roll-instead"), rolls), new(1590, 834, 294, 62));
        _isMe = Put(new WordButton(Kit, Line.Of("start/this-is-me"), tools.Next, Deed.Main, ButtonSize.Large), new(1590, 920, 294, 96));
        Put(_flying, new(Vector2.Zero, Whole));
    }

    protected override void Lay(NewCompanyView view)
    {
        Reading reading = _tools.Founder.Reading;
        SelfMade choices = reading.ChoicesOf();
        MakingView making = reading.MakingView();
        PersonView who = view.You.Page.Who;
        _portrait.Show(who);
        _called.Fill();
        _voice.Fill();
        _who.Show(choices.Gender, choices.People);
        _own.Show(who, making);
        _shop.Show(making, reading.FlavorView(), choices.Gender);
        _points.Text = Numbers.Rounded(Amount.Of(making.Points));
        _points.Ink = _ofPoints.Ink = making.Points < 0 ? Colours.Bad : Colours.Ink;
        _tray.Show(making.Points, _flying);
        _isMe.WhyNot = view.WhyNot is { } why ? [why] : [];
    }

    private void Make(Func<SelfMade, SelfMade> set) => _tools.Does(new MakeYourself(set(_tools.Founder.Reading.ChoicesOf())));

    private void Look(int by)
    {
        List<FreeChoice> all = [.. _tools.Founder.Reading.FlavorView().Looks];
        _tools.Does(all[(all.FindIndex(look => look.IsPicked) + by + all.Count) % all.Count].Does);
    }
}
