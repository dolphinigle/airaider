using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper.Retired;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People.Letters;

/// <summary>
/// Somebody who retired, as a letter (picture screens/mail-room-2-letters): their new home with them in it, and every fact of them. No two are alike: the paper, what holds the
/// picture and the animal on the stamp are theirs for good (point 4173). A press opens it at the right; there are no buttons on it.
/// </summary>
internal sealed partial class LetterCard : PersonPaper
{
    private const float Right = 30, StampHigh = 82, PostmarkWide = 104;
    private static readonly string[] Papers = ["parchment", "airmail", "pink", "lace", "blue", "lines"];
    private static readonly string[] Holds = ["bow", "tape-flowers", "wool", "heart", "tape-checked", "rose", "wheat", "pin", "cornflower", "heart-cords", "feather"];
    private static readonly string[] Animals = ["fox", "owl", "hare", "cat", "hedgehog", "bear", "frog", "squirrel", "lamb", "duckling", "carp", "bee"];
    private readonly Func<Id<Unit>, LetterView?> _letterOf;
    private readonly HomePicture _home;
    private readonly PaperPiece _paper;
    private readonly PictureBox _holds, _stamp, _postmark;

    public LetterCard(KitTools kit, Func<Id<Unit>, LetterView?> letterOf, Action<PersonView> picks) : this(kit, letterOf, new HomePicture(kit) { HasFrame = false }, picks) { }

    private LetterCard(KitTools kit, Func<Id<Unit>, LetterView?> letterOf, HomePicture home, Action<PersonView> picks) : base(kit, home, picks)
    {
        (_letterOf, _home, TextureFilter) = (letterOf, home, TextureFilterEnum.LinearWithMipmaps);
        AddChild(_paper = new(kit, Papers[0]));
        MoveChild(_paper, 0);
        foreach (Control part in new Control[] { _postmark = new(kit, "letters/postmark") { Modulate = Colors.White with { A = .7f } }, _stamp = new(kit, "letters/fox"), _holds = new(kit, "letters/bow") }) AddChild(part);
    }

    public override void _Draw()
    {
        if (IsPicked) DrawStyleBox(PersonCard.Glow, new(Vector2.Zero, Size));
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-2));
    }

    protected override void Changed()
    {
        base.Changed();
        // Called before it is made whole, too.
        if (_paper is not null) _paper.Modulate = IsPicked ? Colours.PickedCard : State == PressState.Under ? Colors.White : new(.965f, .96f, .95f);
    }

    protected override void Lay(PersonView person)
    {
        if (_letterOf(person.Unit) is not { } letter) return;
        Changed();
        int number = (int)(person.Unit.Number % int.MaxValue);
        (_paper.Key, _paper.Position, _paper.Size) = ("letters/" + Papers[number % Papers.Length], new(StripWide - 6, 0), new(Size.X - StripWide + 6, Size.Y));
        StripPlace = new(0, 0, StripWide, Size.Y);

        Rect2 photo = new(54, 30, 190, Size.Y - 60);
        (_home.Position, _home.Size) = (photo.Position, photo.Size);
        _home.Show(letter.Life);
        Between.Frame(photo.Grow(3), Colors.Transparent, Colours.Ink, 2, 2);
        Between.Frame(photo.Grow(1), Colors.Transparent, Colors.White, 5, 1);
        Over.Disc(LevelOf(person), photo.Position + new Vector2(28, photo.Size.Y - 28), 23);
        const float Hold = 66;
        (_holds.Key, _holds.Position, _holds.Size) = ("letters/" + Holds[number / Papers.Length % Holds.Length], new(photo.GetCenter().X - Hold + number % 5 * 6 - 12, photo.Position.Y - Hold * .55f), new(Hold * 2, Hold));

        Vector2 stamp = new(StampHigh * .91f, StampHigh);
        (_stamp.Key, _stamp.Position, _stamp.Size) = ("letters/" + Animals[number % Animals.Length], new(Size.X - Right - stamp.X, 16), stamp);
        (_postmark.Position, _postmark.Size) = (new(_stamp.Position.X - PostmarkWide * .62f, 34), new(PostmarkWide, PostmarkWide * .61f));

        float left = photo.End.X + 16, wide = Size.X - Right - left, beside = wide - stamp.X - 10, y = 28;
        Called(person, new(left, y, beside, 36), 29);
        Sign(Signs.Of(person.People), Line.Of($"units/peoples/{person.People}/name"), new(left, y + 40, 28, 28));
        Sign(Signs.Of(person.Gender), person.Gender == Gender.Man ? Line.Of("people/man") : Line.Of("people/woman"), new(left + 31, y + 40, 28, 28));
        Under.Stars(new(left + 68, y + 44), 20, person.Star);
        const int Least = 13, Usual = 19;
        string says = letter.Comes ? Say(Line.Of("mail-room/comes-back")) : Kit.Book.Lives(letter.Life);
        // It has the whole width, under the stamp. What is long gets smaller, and where that isn't enough the land is left to the open letter.
        if (!letter.Comes && WidthAt(says, Least, Weight.Bold) > wide - 4) says = Kit.Book.JobOf(letter.Life);
        int size = (int)Math.Clamp(Usual * (wide - 4) / Math.Max(1, WidthAt(says, Usual, Weight.Bold)), Least, Usual);
        Under.Text(says, new(left, y + 72, wide, 26), size, letter.Comes ? Colours.High : Colours.Ink, Weight.Bold);

        const float Traits = 36, Points = 32, Tiles = 74;
        float down = y + 104, bottom = Size.Y - 24, free = (bottom - down - Traits - Points - Tiles) / 2;
        Marks(person, new(left, down, wide, Traits), Traits, 9);
        Attributes(person, new(left - 2, down + Traits + free, wide, Points), isTall: false);
        Skills(person, new(left, bottom - Tiles, wide, Tiles), 72);
    }

    /// <summary>One of the drawn papers, its edge as wide as it was drawn whatever shape the card has.</summary>
    private sealed partial class PaperPiece(KitTools kit, string paper) : PictureBox(kit, "letters/" + paper)
    {
        public override void _Draw() => LetterPaper.Draw(this, Shown, new(Vector2.Zero, Size));
    }
}
