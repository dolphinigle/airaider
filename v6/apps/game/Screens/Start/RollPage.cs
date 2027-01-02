using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.NewGame;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>The player's own person by the dice (D-1103 points 4589, 4619): one at a time, everything at once, as often as they like.</summary>
internal sealed partial class RollPage : StartPage
{
    private readonly StartTools _tools;
    private readonly GiltPicture _splash;
    private readonly Words _name;
    private readonly ThrownDie _die;
    private readonly WhoSigns _wish;
    private readonly RolledSkills _skills;
    private readonly RolledAttributes _attributes;
    private readonly Control _traits;
    private readonly PaintedSheet _life;
    private readonly PaintedButton _makes;
    private StarRow? _stars;

    /// <param name="makes">To the page where they make one.</param>
    public RollPage(StartTools tools, Action makes) : base(tools.Kit, "roll-scene")
    {
        _tools = tools;
        Put(new YawningDog(Kit), At(55, 743, 380, 198));
        _splash = Put(new GiltPicture(Kit, "start/roll-scene"), At(288, 24, 420, 548));
        Put(new PaintedPiece("company/name-sheet"), At(736, 24, 560, 140));
        _name = Put(new Words("", TextSize.Key, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true }, At(826, 38, 380, 64));
        _skills = Put(PaintedSheet.Plain(), At(736, 176, 304, 276)).Put(new RolledSkills(Kit), At(0, 0, 252, 224));
        _attributes = Put(new PaintedSheet(PaintedFrames.Vine, new(34, 34)), At(1052, 176, 244, 276)).Put(new RolledAttributes(Kit), At(0, 0, 176, 208));
        _traits = Put(new Control { MouseFilter = MouseFilterEnum.Ignore }, At(736, 464, 854, 108));
        _life = Put(PaintedSheet.Plain(), At(1308, 84, 282, 368));

        _wish = new(tools,
            gender => Wish(was => was with { Gender = was.Gender == gender ? null : gender }),
            people => Wish(was => was with { People = was.People == people ? null : people }));
        Put(new PaintedSheet(PaintedFrames.Board, default), At(150, 592, 378, 148));
        for (int i = 0; i < _wish.Genders.Count; i++) Put(_wish.Genders[i], At(230 + i * 118, 610, 100, 112));
        Put(new PaintedSheet(PaintedFrames.Board, default), At(862, 592, 728, 148));
        for (int i = 0; i < _wish.Peoples.Count; i++) Put(_wish.Peoples[i], At(926 + i * 67, 625, 64, 82));

        _die = Put(new ThrownDie(Kit, Roll), ThrownDie.Place);
        Put(new PaintedButton(Kit, Line.Of("start/roll"), "roll-plate", TextSize.Key, Colours.Ink, Roll), At(528, 806, 338, 112));
        Put(new PaintedButton(Kit, Line.Of("start/this-is-me"), "green-button", TextSize.Title, Colours.OnDark, tools.Next), At(1031, 754, 390, 93));
        _makes = Put(PaintedButton.Small(Kit, Line.Of("start/from-scratch"), makes, TextSize.Strong), At(1053, 858, 346, 56));

        void Wish(Func<Wish, Wish> set) => tools.Does(new WishFor(set(tools.Founder.Reading.WishOf())));
    }

    private void Roll()
    {
        _die.Throw();
        _tools.Does(new RollYourself());
    }

    protected override void Lay(NewCompanyView view)
    {
        Reading reading = _tools.Founder.Reading;
        PersonView who = view.You.Page.Who;
        _wish.Show(view.Wish.Gender, view.Wish.People);
        (_splash.Key, _name.Text) = ($"people/{who.Look}/splash", who.Name);
        _stars?.QueueFree();
        _stars = Put(new StarRow(who.Star) { IsCentred = true }, At(826, 104, 380, 34));
        _skills.Show(who);
        _attributes.Show(who, reading.Def(who.Skills[0].Skill).Attribute);
        Traits(who, reading.MakingView().Traits);
        LifeSheet.Lay(_life, _tools, textHigh: 232);
        _makes.WhyNot = view.You.WhyNotMade is { } why ? [why] : [];
    }

    /// <summary>A ribbon each, in the middle; more than four of them in two rows.</summary>
    private void Traits(PersonView who, Seq<TraitForSale> all)
    {
        const float Gap = 10, Whole = 854, High = 108;
        foreach (Node old in _traits.GetChildren()) old.QueueFree();
        MarkView[] marks = [.. who.Marks.Where(mark => mark.Kind is MarkKind.Character or MarkKind.Body)];
        int columns = Math.Clamp(marks.Length, 3, 4), rows = (marks.Length + columns - 1) / columns;
        float wide = Math.Min(Whole / columns - Gap, 272), high = rows > 1 ? 50 : 60;
        foreach ((int at, MarkView mark) in marks.Index())
        {
            int row = at / columns, inRow = Math.Min(columns, marks.Length - row * columns);
            TraitRibbon ribbon = new(Kit, mark, who.Gender, all.FirstOrDefault(trait => trait.Mark.Key == mark.Key));
            Rect2 place = At((Whole - inRow * (wide + Gap) + Gap) / 2 + at % columns * (wide + Gap), (High - rows * high - (rows - 1) * 6) / 2 + row * (high + 6), wide, high);
            (ribbon.Position, ribbon.Size) = (place.Position, place.Size);
            _traits.AddChild(ribbon);
        }
    }
}

/// <summary>What the player's person was and what has happened to them, and the way to everything that is only told of them.</summary>
internal static class LifeSheet
{
    /// <param name="textHigh">As it is measured in the painting.</param>
    public static void Lay(PaintedSheet sheet, StartTools tools, float textHigh)
    {
        const float HeadHigh = 34, ButtonWide = 208, ButtonHigh = 44;
        sheet.Clear();
        Reading reading = tools.Founder.Reading;
        float wide = sheet.Room.X;
        string background = tools.Kit.Book.Say(reading.FlavorView().Backgrounds.First(one => one.IsPicked).Name);
        sheet.Put(new Words(background, TextSize.Strong, Weight.Heavy) { IsSign = true, GivesWay = true }, PaintedPage.At(0, 0, wide, HeadHigh - 4));
        LongText text = sheet.Put(new LongText(tools.Words.LifeOf(reading, reading.You()), TextSize.Plain), PaintedPage.At(0, HeadHigh, wide, textHigh));
        text.Fit();
        sheet.Put(PaintedButton.Small(tools.Kit, Line.Of("start/describe"), () => DescribeBox.Open(tools)), PaintedPage.At((wide - ButtonWide) / 2, sheet.Room.Y - ButtonHigh, ButtonWide, ButtonHigh));
    }
}
