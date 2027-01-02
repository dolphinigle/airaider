using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper.Year;
using Misfits.Views;

namespace Misfits.Game.Paper.Old;

/// <summary>A year that is over, on the board beside its papers: its name, the greatest that happened in it, and small the best of its seasons. A press opens the year's own page.</summary>
internal sealed partial class YearOnTheBoard : Pressable
{
    // In shares of the drawn sheet: within its laurels, and above the shield at its foot.
    private static readonly Rect2 Inside = new(.14f, .1f, .72f, .74f);
    private const float TitleHigh = 50, NameHigh = 40, PictureShape = .78f, HeadHigh = 58, SmallShape = 1, Gap = 10;
    private static readonly Color Lit = new(1.06f, 1.05f, 1.02f);
    private readonly TextureRect _sheet = new() { Texture = Printed.Of("old-paper-year"), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, MouseFilter = MouseFilterEnum.Ignore, TextureFilter = TextureFilterEnum.LinearWithMipmaps };
    private readonly Words _title, _name;
    private readonly Words _head = new("", TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, Wraps = true };
    private readonly Control? _picture;
    private readonly Control[] _small;
    private readonly ToldStory? _story;
    private Task<Dictionary<ToldStory, ToldWords>>? _coming;

    public YearOnTheBoard(KitTools kit, PaperTools tools, EditionView review) : base(kit, () => tools.ToYear(review.Year))
    {
        _title = new(kit, Line.Of("paper/year-in-review"), TextSize.Heading, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true };
        _name = new(kit, ToldWords.TitleOf(review.Year), TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true };
        foreach (Control part in new Control[] { _sheet, _title, _name, _head }) AddChild(part);
        _small = [.. review.Seasons.Select(best => ToldPicture.Of(kit, best.Story, best.Season, staysInside: true))];
        foreach (Control small in _small) AddChild(small);
        if (review.Greatest is { } greatest)
        {
            _story = greatest.Story;
            AddChild(_picture = ToldPicture.Of(kit, greatest.Story, greatest.Season, staysInside: true));
        }
        if (_story is not null && tools.Game() is { } game) _coming = Task.Run(ToldWords.Of(game, [_story], tools.Words, kit.Book));
        Resized += Place;
    }

    protected override string PressSound => "confirm";

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw() => DrawFocus(new(Vector2.Zero, Size));

    public override void _Process(double delta)
    {
        if (_coming is not { IsCompleted: true } come) return;
        _coming = null;
        SetProcess(false);
        // What can't be read is the fault of a broken file, and is seen where every fault is.
        if (come.GetAwaiter().GetResult().TryGetValue(_story!, out ToldWords? words)) _head.Text = words.Head;
        Place();
    }

    protected override void Changed()
    {
        base.Changed();
        _sheet.Modulate = State == PressState.Under ? Lit : Colors.White;
    }

    private void Place()
    {
        Rect2 free = new(Size * Inside.Position, Size * Inside.Size);
        float top = free.Position.Y, high = free.Size.X * PictureShape;
        _sheet.Size = Size;
        Lay(_title, TitleHigh);
        Lay(_name, NameHigh);
        top += Gap;
        if (_picture is not null) Lay(_picture, high);
        top += Gap / 2;
        Lay(_head, HeadHigh);
        top += Gap / 2;
        float each = (free.Size.X - (_small.Length - 1) * Gap) / Math.Max(_small.Length, 3);
        foreach ((int i, Control small) in _small.Index()) (small.Position, small.Size) = (new(free.Position.X + i * (each + Gap), top), new(each, each * SmallShape));

        void Lay(Control part, float with)
        {
            (part.Position, part.Size) = (new(free.Position.X, top), new(free.Size.X, with));
            top += with;
        }
    }
}
