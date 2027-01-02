using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.NewGame;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>Everything about the player's person that is only told and changes no number (D-1103 points 3996, 4591): free, for whoever was rolled or made. Nothing is ever empty.</summary>
internal sealed partial class DescribeBox
{
    private const float From = 200, Wide = 786, Row = 54, BodyHigh = 92, Between = 18;

    private readonly StartTools _tools;
    private readonly GiltBox _box;
    private readonly CalledRow _called;
    private readonly Words _voice, _background;
    private readonly Chip[] _loves, _bodies;
    private readonly LongField _life;
    /// <summary>None: they are no fighter.</summary>
    private readonly Field? _attack;
    private float _down = 68;

    private DescribeBox(StartTools tools)
    {
        _tools = tools;
        _box = new(GiltBox.Large, Line.Of("start/describe-title"), tools.Kit);
        Reading reading = tools.Founder.Reading;
        FlavorView view = reading.FlavorView();
        _called = Add(Line.Of("start/name"), Row, new CalledRow(tools, titleWide: 220, Row * PaintedPage.Unit));
        _voice = Written(Line.Of("start/voice"), PaintedButton.Small(tools.Kit, Line.Of("start/choose"), () => Voices.Choose(tools)), wide: 130);
        _loves = Chips(Line.Of("start/loves"), Row, view.Orientations.Count, _ => null, at => tools.Founder.Reading.FlavorView().Orientations[at]);
        PersonPieces pieces = tools.Kit.Tables.Read<PersonPieces>("start/pieces");
        Gender gender = reading.Unit(reading.You()).Gender;
        _bodies = Chips(Line.Of("start/body"), BodyHigh, view.Bodies.Count, at => pieces.SignOf(tools.Kit, gender, view.Bodies[at].Key), at => tools.Founder.Reading.FlavorView().Bodies[at]);
        _background = Written(Line.Of("start/background"), PaintedSign.Next(tools.Kit, Line.Of("start/another-background"), () => tools.Does(Around.Next(tools.Founder.Reading.FlavorView().Backgrounds, 1).Does)), wide: 40);
        if (!reading.AttackOf(reading.You()).IsImprovised) _attack = Add(Line.Of("start/attack"), Row, new Field("", reading.Def(OwnText.Attack).Longest, says => Writes(OwnText.Attack, says)));
        const float Foot = 690;
        float high = Foot - _down;
        _life = Add(Line.Of("start/about"), high, new LongField(reading.Def(OwnText.About).Longest, 0, says => Writes(OwnText.About, says)));
        _box.Sheet.Put(PaintedButton.Main(tools.Kit, Line.Of("start/done"), tools.Open.CloseTop, TextSize.Title), PaintedPage.At(354, 700, 300, 76));
        Fill();
    }

    public static void Open(StartTools tools)
    {
        DescribeBox describes = new(tools);
        tools.Founder.Changed += describes.Fill;
        describes._box.TreeExited += () => tools.Founder.Changed -= describes.Fill;
        tools.Open.Open(describes._box, Layer.Dialog);
    }

    private void Fill()
    {
        _called.Fill();
        // Until they write their own, there stands what was dealt (D-1103 points 4541, 4558).
        Reading reading = _tools.Founder.Reading;
        FlavorView view = reading.FlavorView();
        if (!_life.IsBeingWritten) _life.Text = _tools.Words.LifeOf(reading, reading.You());
        if (_attack is { } attack && !attack.Line.HasFocus()) attack.Line.Text = _tools.Words.AttackNameOf(reading, reading.You()) ?? "";
        _voice.Text = _tools.Kit.Book.Say(Voices.Now(reading).Name);
        _background.Text = _tools.Kit.Book.Say(view.Backgrounds.First(one => one.IsPicked).Name);
        foreach ((Chip[] chips, Seq<FreeChoice> all) in new[] { (_loves, view.Orientations), (_bodies, view.Bodies) })
            foreach ((FreeChoice choice, Chip chip) in all.Zip(chips)) chip.IsOn = choice.IsPicked;
    }

    private T Add<T>(Line name, float high, T what) where T : Control
    {
        _box.Sheet.Put(new Words(_tools.Kit, name, TextSize.Strong, Weight.Heavy) { IsSign = true, GivesWay = true }, PaintedPage.At(20, _down, From - 30, Math.Min(high, BodyHigh)));
        _box.Sheet.Put(what, PaintedPage.At(From, _down, Wide, high));
        _down += high + Between;
        return what;
    }

    /// <summary>What is chosen now, and at its end the way to another.</summary>
    /// <param name="wide">Of what is pressed, as it is measured in the painting.</param>
    private Words Written(Line name, Control another, float wide)
    {
        const float High = 40, Edge = 8;
        Control row = Add(name, Row, new WrittenRow());
        Words says = new("", TextSize.Strong, Weight.Bold) { GivesWay = true };
        foreach ((Control what, Rect2 at) in new[] { (says, PaintedPage.At(18, 0, Wide - wide - 40, Row)), (another, PaintedPage.At(Wide - wide - Edge, (Row - High) / 2, wide, High)) })
        {
            (what.Position, what.Size) = (at.Position, at.Size);
            row.AddChild(what);
        }
        return says;
    }

    /// <summary>One beside the other. What a press says hangs on all that was said by then.</summary>
    private Chip[] Chips(Line name, float high, int many, Func<int, Control?> sign, Func<int, FreeChoice> of)
    {
        const float Gap = 8;
        Control row = Add(name, high, new Control { MouseFilter = Control.MouseFilterEnum.Ignore });
        float wide = (Wide - (many - 1) * Gap) / many;
        return [.. Enumerable.Range(0, many).Select(at =>
        {
            Rect2 place = PaintedPage.At(at * (wide + Gap), 0, wide, high);
            Chip chip = new(_tools.Kit, () => _tools.Does(of(at).Does), sign(at)) { Position = place.Position, Size = place.Size };
            chip.Says(of(at).Name);
            row.AddChild(chip);
            return chip;
        })];
    }

    /// <summary>What they write is theirs, whoever is rolled next; all taken away, what was dealt is there again.</summary>
    private void Writes(Key<OwnText> text, string says) => _tools.Says(was => was with { Texts = says.Trim().Length > 0 ? was.Texts.SetItem(text, says) : was.Texts.Remove(text) });

    private sealed partial class WrittenRow : Control
    {
        public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;
        public override void _Draw() => Framed.Card(this, new(Vector2.Zero, Size), Colours.Card, Colours.Low);
    }
}

/// <summary>What lies beside the pictures of these pages (assets v6/new-company/pieces.json).</summary>
/// <param name="Cloth">The upper and the lower edge of the company's cloth, from the pole to its end, in shares of its height.</param>
/// <param name="Bodies">Which of the signs shows a man's or a woman's body.</param>
internal sealed record PersonPieces(float[][] Cloth, Dictionary<string, Dictionary<string, int>> Bodies)
{
    private const int Columns = 9, Rows = 3;

    public PictureBox? SignOf(KitTools kit, Gender gender, string body) => Bodies[gender == Gender.Man ? "man" : "woman"].TryGetValue(body, out int at)
        ? new(kit, "start/signs") { Part = new((float)(at % Columns) / Columns, (float)(at / Columns) / Rows, 1f / Columns, 1f / Rows) }
        : null;
}
