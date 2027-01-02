using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper.Year;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>A story as it is opened.</summary>
/// <param name="Picture">A new one each time it is asked for.</param>
/// <param name="HasPeople">Some stand before the picture.</param>
internal sealed record OpenedStory(ToldWords Words, Star Star, Func<Control> Picture, bool HasPeople)
{
    /// <summary>The name of its picture alone, which a press shows as large as the screen. None: it is put together from several.</summary>
    public string? Whole { get; init; }
    /// <summary>What it brought.</summary>
    public IReadOnlyList<PaperLine> Did { get; init; } = [];
    /// <summary>To the quest it put on the board.</summary>
    public Action? ToQuest { get; init; }
    public RemarkView? By { get; init; }
    public SpokenLine? Says { get; init; }
}

/// <summary>One story opened large over its page (picture screens/paper-4-news-popup), and from it the one before and the next.</summary>
internal sealed partial class StoryPopup : Control
{
    private const float Wide = 1080, High = 980, Edge = 36, Button = 56, StarSize = 30, Face = 96, Gap = 14;
    private static readonly StyleBoxFlat Ground = Sheet.LookOf(SheetKind.Sheet);
    private readonly KitTools _kit;
    private readonly IReadOnlyList<OpenedStory> _all;
    private readonly Action<RemarkView, SpokenLine>? _says;
    private readonly OpenThings _open;
    private int _at;
    private float _stars;

    private StoryPopup(KitTools kit, IReadOnlyList<OpenedStory> all, int at, Action<RemarkView, SpokenLine>? says, OpenThings open)
    {
        (_kit, _all, _at, _says, _open) = (kit, all, at, says, open);
        (CustomMinimumSize, TextureFilter) = (new(Wide, High), TextureFilterEnum.LinearWithMipmaps);
    }

    /// <param name="all">Those one can go through.</param>
    /// <param name="at">The one that is opened first.</param>
    /// <param name="says">Somebody in it is heard.</param>
    public static void Open(KitTools kit, OpenThings open, IReadOnlyList<OpenedStory> all, int at, Action<RemarkView, SpokenLine>? says = null) =>
        open.Open(new StoryPopup(kit, all, at, says, open), Layer.Popup);

    public override void _Ready() => Show(_at);

    public override void _Draw()
    {
        DrawStyleBox(Ground, new(0, 0, Wide, High));
        Star star = _all[_at].Star;
        Stars.Draw(this, new((Wide - Stars.Wide(star, StarSize)) / 2, _stars), StarSize, star);
    }

    private void Show(int at)
    {
        _at = at;
        foreach (Node old in GetChildren()) old.QueueFree();
        OpenedStory story = _all[at];
        float wide = Wide - 2 * Edge, top = Edge - 6;
        // What happened stands small over the story's own title.
        if (story.Words.Under is not null) Under(new Words(story.Words.Head, TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = Colours.Faint }, 40, Button + 10);
        Words title = new(story.Words.Under ?? story.Words.Head, TextSize.Title, Weight.Heavy) { Wraps = true, Align = HorizontalAlignment.Center };
        Under(title, title.HighAt(wide - 2 * Button), Button);
        _stars = top - 6;
        top += StarSize + 4;
        Words? text = story.Words.Text is { } says ? new(says, TextSize.Strong) { Wraps = true, Align = HorizontalAlignment.Center } : null;
        RemarkBox? remark = story is { By: { } by, Says: { } line } ? new(_kit, by, line, Face) : null;
        LinesAcross? did = story.Did.Count > 0 ? new(_kit, story.Did) : null;
        InkButton? quest = story.ToQuest is { } goes ? new(_kit, Line.Of("paper/quest"), goes, TextSize.Strong) : null;
        float people = story.HasPeople ? StoryPicture.Under : 0, below = Edge + people + (text is null ? 0 : text.HighAt(wide) + Gap) + (did is null ? 0 : did.HighAt(wide) + Gap) + (quest is null ? 0 : StoryFoot.QuestHigh + Gap) + (remark is null ? 0 : remark.HighAt(wide) + Gap);
        // It is seen whole: with many words under it, it gets smaller and nothing of it is cut off.
        float high = Math.Min(wide / StoryPicture.Shape, High - top - below);
        Control picture = story.Picture();
        if (story.Whole is { } whole) picture.Opens(_kit, () => LargePicture.Open(_kit, _open, whole), onLeft: true);
        Under(picture, high, (wide - high * StoryPicture.Shape) / 2);
        top += people;
        if (text is not null) Under(text, text.HighAt(wide));
        if (did is not null) Under(did, did.HighAt(wide));
        if (quest is not null) Under(quest, StoryFoot.QuestHigh, (wide - StoryFoot.QuestWide) / 2);
        if (remark is not null) Under(remark, remark.HighAt(wide));
        AddChild(new SignButton(_kit, "cross", Line.Of("kit/close"), _open.CloseTop, Button) { Position = new(Wide - Button - 14, 14), Size = new(Button, Button) });
        if (at > 0) AddChild(new SignButton(_kit, "arrow", Line.Of("paper/before"), () => Show(at - 1), Button) { Position = new(-Button / 2, High / 2), Size = new(Button, Button) });
        if (at < _all.Count - 1) AddChild(new SignButton(_kit, "arrow", Line.Of("paper/next"), () => Show(at + 1), Button) { IsMirrored = true, Position = new(Wide - Button / 2, High / 2), Size = new(Button, Button) });
        if (story is { By: { } speaker, Says: { } said }) _says?.Invoke(speaker, said);
        QueueRedraw();

        void Under(Control part, float high, float in_ = 0)
        {
            (part.Position, part.Size) = (new(Edge + in_, top), new(wide - 2 * in_, high));
            AddChild(part);
            top += high + Gap;
        }
    }
}
