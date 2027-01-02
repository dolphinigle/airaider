using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.NewGame;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>The player's own person from scratch (D-1103 points 4590, 4619): at the left who they are, in the middle what they can do, at the right their traits, their people and their voice; above, the chest with the points.</summary>
internal sealed partial class MakePage : StartPage
{
    private readonly StartTools _tools;
    private readonly GiltPicture _splash;
    private readonly WrittenName _name;
    private readonly PaintedSheet _life;
    private readonly AttributeCard[] _attributes;
    private readonly MakeBoard _board;
    private readonly PickedTraits _traits;
    private readonly WhoSigns _who;
    private readonly Words _voice;
    private readonly PointsChest _points;
    private readonly PaintedButton _isMe;

    /// <param name="rolls">To the page where the dice bring one.</param>
    public MakePage(StartTools tools, Action rolls) : base(tools.Kit, "create-scene")
    {
        _tools = tools;
        _points = new(Kit, Put(new Control { MouseFilter = MouseFilterEnum.Ignore }, new(Vector2.Zero, Whole)));
        _splash = Put(new GiltPicture(Kit, "start/create-scene", idFromLeft: 60), At(34, 22, 414, 546));
        Put(PaintedSign.Before(Kit, Line.Of("start/look-before"), () => Look(-1)), At(58, 500, 52, 52));
        Put(PaintedSign.Next(Kit, Line.Of("start/look-next"), () => Look(1)), At(372, 500, 52, 52));
        Put(new PaintedPiece("company/name-sheet"), At(34, 576, 414, 108));
        _name = Put(YourName.Field(tools, TextSize.Title), At(102, 598, 278, 56));
        _life = Put(PaintedSheet.Plain(), At(34, 692, 414, 234));

        _attributes = [.. tools.Founder.Reading.MakingView().Attributes.Select((attribute, at) => Put(new AttributeCard(tools, attribute), At(474 + at * 173, 196, 160, 166)))];
        _board = new(tools, Put(PaintedSheet.Plain(), At(474, 374, 560, 552)));
        _traits = new(tools, Put(PaintedSheet.Plain(), At(1044, 374, 282, 552)), () => _board!.Open(MakeBoard.Part.Traits));

        Put(PaintedSheet.Plain(), At(1344, 84, 314, 660));
        _who = new(tools, gender => Make(was => was with { Gender = gender }), people => Make(was => was with { People = people }));
        for (int i = 0; i < _who.Genders.Count; i++) Put(_who.Genders[i], At(1394 + i * 114, 110, 100, 112));
        for (int i = 0; i < _who.Peoples.Count; i++) Put(_who.Peoples[i], At(1371 + i % 3 * 88, 240 + i / 3 * 104, 84, 98));
        Put(new Words(Kit, Line.Of("start/voice"), TextSize.Plain, Weight.Bold) { IsSign = true, Align = HorizontalAlignment.Center }, At(1370, 572, 262, 28));
        Put(PaintedSign.Before(Kit, Line.Of("start/voice-before"), () => Voices.Step(tools, -1)), At(1370, 606, 48, 48));
        Put(PaintedSign.Next(Kit, Line.Of("start/voice-next"), () => Voices.Step(tools, 1)), At(1584, 606, 48, 48));
        _voice = Put(new PressedWords(Kit, Line.Of("start/all-voices"), () => Voices.Choose(tools)), At(1420, 606, 162, 48)).Words;

        _isMe = Put(PaintedButton.Main(Kit, Line.Of("start/this-is-me"), tools.Next), At(1344, 758, 314, 98));
        Put(PaintedButton.Small(Kit, Line.Of("start/roll-instead"), rolls, TextSize.Strong), At(1344, 868, 314, 58));
        Put(_points.Flying, new(Vector2.Zero, Whole));
    }

    /// <summary>For the gallery.</summary>
    internal void Open(MakeBoard.Part part) => _board.Open(part);

    public override void _Ready()
    {
        if (_tools.IsFirstTimeMaking()) HowToMake.Open(_tools);
    }

    protected override void Lay(NewCompanyView view)
    {
        Reading reading = _tools.Founder.Reading;
        SelfMade choices = reading.ChoicesOf();
        MakingView making = reading.MakingView();
        PersonView who = view.You.Page.Who;
        _splash.Key = $"people/{who.Look}/splash";
        YourName.Show(_name, reading);
        LifeSheet.Lay(_life, _tools, textHigh: 100);
        Key<AttributeKind> main = reading.Def(who.Skills[0].Skill).Attribute;
        foreach ((AttributeForSale attribute, AttributeCard card) in making.Attributes.Zip(_attributes)) card.Show(attribute, attribute.Attribute == main);
        _board.Show(making, reading.FlavorView().Styles, choices.Gender);
        _traits.Show(making, choices.Gender);
        _who.Show(choices.Gender, choices.People);
        _voice.Text = Kit.Book.Say(Voices.Now(reading).Name);
        _points.Show(making.Points);
        _isMe.WhyNot = view.WhyNot is { } why ? [why] : [];
    }

    private void Make(Func<SelfMade, SelfMade> set) => _tools.Does(new MakeYourself(set(_tools.Founder.Reading.ChoicesOf())));

    private void Look(int by) => _tools.Does(Around.Next(_tools.Founder.Reading.FlavorView().Looks, by).Does);
}

/// <summary>The one after or before the one that is picked, round and round.</summary>
internal static class Around
{
    public static FreeChoice Next(Seq<FreeChoice> all, int by) => all[(all.ToList().FindIndex(one => one.IsPicked) + by + all.Count) % all.Count];
}

/// <summary>Words that are pressed themselves.</summary>
internal sealed partial class PressedWords : Pressable
{
    public PressedWords(KitTools kit, Line tip, Action does) : base(kit, does)
    {
        Tip = new(tip);
        AddChild(Words = new("", TextSize.Strong, Weight.Heavy) { IsSign = true, GivesWay = true, Align = HorizontalAlignment.Center });
        this.LaysOut(() => Words.Size = Size);
    }

    public Words Words { get; }

    public override void _Draw()
    {
        if (State is PressState.Under or PressState.Pressed) DrawRect(new(Vector2.Zero, Size), Colours.PickedCard with { A = .7f });
        DrawFocus(new(Vector2.Zero, Size));
    }
}

/// <summary>What the points are for, told once to whoever makes a person for the first time.</summary>
internal static class HowToMake
{
    public static void Open(StartTools tools)
    {
        KitTools kit = tools.Kit;
        GiltBox box = new(new(920, 640), Line.Of("start/make-your-own"), kit);
        Row(0, [new PrintedBox("coin", 0)], Line.Of("start/make-points"));
        Row(1, [Sign(Signs.Of(new Key<Skill>("melee"))), Sign(Signs.Of(new Key<Skill>("lore")))], Line.Of("start/make-costs"));
        Row(2, [Sign("personality-and-mood/pessimist")], Line.Of("start/make-gives"));
        PaintedButton start = box.Sheet.Put(PaintedButton.Main(kit, Line.Of("start/make-start"), tools.Open.CloseTop, TextSize.Title), PaintedPage.At(274, 468, 300, 82));
        tools.Open.Open(box, Layer.Dialog, keysOn: start);

        PictureBox Sign(string icon) => new(kit, "icons/" + icon);

        void Row(int at, Control[] signs, Line says)
        {
            const float High = 112, From = 92, Room = 120, Most = 76;
            float side = signs.Length == 1 ? Most : Room / signs.Length;
            box.Sheet.Put(new ColorRect { Color = Colours.TabLine with { A = .5f }, MouseFilter = Control.MouseFilterEnum.Ignore }, PaintedPage.At(30, From + at * High, 788, 2));
            for (int i = 0; i < signs.Length; i++) box.Sheet.Put(signs[i], PaintedPage.At(50 + (Room - signs.Length * side) / 2 + i * side, From + at * High + (High - side) / 2, side, side));
            box.Sheet.Put(new Words(kit, says, TextSize.Heading, Weight.Bold) { GivesWay = true }, PaintedPage.At(200, From + at * High, 610, High));
        }
    }
}
