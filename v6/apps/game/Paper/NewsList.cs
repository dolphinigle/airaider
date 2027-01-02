using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>All the small news of a week one under the other (D-1103 point 4725). A press opens one large, and closing that leads back here.</summary>
internal sealed partial class NewsList : Control
{
    private const float Wide = 860, Edge = 30, Button = 52, Head = 62, Gap = 10;
    private const int MostInSight = 7;
    private static readonly StyleBoxFlat Ground = Sheet.LookOf(SheetKind.Sheet);

    private NewsList(KitTools kit, IReadOnlyList<(SmallNewsView News, SmallNewsWords Words, Action Opens)> all, Action closes)
    {
        float high = Math.Min(all.Count, MostInSight) * (NewsRow.High + Gap) - Gap;
        CustomMinimumSize = Size = new(Wide, Edge + Head + high + Edge);
        AddChild(new Heading(kit, Line.Of("paper/news"), Wide - 2 * Edge - Button) { Position = new(Edge, Edge - 8) });
        AddChild(new SignButton(kit, "cross", Line.Of("kit/close"), closes, Button) { Position = new(Wide - Button - 14, 14), Size = new(Button, Button) });
        ScrollList list = new(kit, NewsRow.High, () => new NewsRow(kit), (row, at) => ((NewsRow)row).Show(all[at].News, all[at].Words, all[at].Opens), Line.Of("paper/no-news")) { Gap = Gap, Position = new(Edge, Edge + Head), Size = new(Wide - 2 * Edge, high) };
        AddChild(list);
        list.Show(all.Count);
    }

    /// <param name="all">In the order in which they stand there.</param>
    public static void Open(KitTools kit, OpenThings open, IReadOnlyList<(SmallNewsView, SmallNewsWords, Action)> all) => open.Open(new NewsList(kit, all, open.CloseTop), Layer.Popup);

    public override void _Draw() => DrawStyleBox(Ground, new(Vector2.Zero, Size));
}

/// <summary>One of them: its picture, its stars, and what happened.</summary>
internal sealed partial class NewsRow : Pressable
{
    public const float High = 104;
    private const float Inside = 8, StarSize = 20;
    private readonly KitTools _kit;
    private readonly Words _says;
    private PictureBox? _picture;
    private Star? _star;
    private Action? _opens;

    public NewsRow(KitTools kit) : base(kit, () => { })
    {
        _kit = kit;
        AddChild(_says = new("", TextSize.Plain, Weight.Heavy) { Wraps = true, GivesWay = true, MouseFilter = MouseFilterEnum.Ignore });
        Resized += Place;
    }

    public void Show(SmallNewsView news, SmallNewsWords words, Action opens)
    {
        (_star, _opens) = (news.Star, opens);
        _says.Text = $"{words.Head}: {words.Title}";
        string picture = StoryPicture.OrStandIn(_kit, news.Picture);
        if (_picture is null) AddChild(_picture = new(_kit, picture, fills: true));
        else _picture.Key = picture;
        Place();
    }

    protected override void Act() => _opens?.Invoke();

    public override void _Draw()
    {
        Framed.Card(this, new(Vector2.Zero, Size), State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card, Colours.Low);
        if (_star is { } star) Stars.Draw(this, new(Said, Inside + 2), StarSize, star);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

    private static float PictureWide => (High - 2 * Inside) * StoryPicture.Shape;
    private static float Said => Inside + PictureWide + 16;

    private void Place()
    {
        if (_picture is not null) (_picture.Position, _picture.Size) = (new(Inside, Inside), new(PictureWide, High - 2 * Inside));
        (_says.Position, _says.Size) = (new(Said, Inside + StarSize + 4), new(Size.X - Said - Inside - 4, High - 2 * Inside - StarSize - 4));
        QueueRedraw();
    }
}
