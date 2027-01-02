using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>A story of five stars: its picture is the page, and everything it says lies on a dark band along the picture's foot.</summary>
internal sealed partial class WholePageStory : Control
{
    private const float StarSize = 38, Edge = 34, Gap = 12, Face = 100, QuestHigh = 58, QuestWide = 300, MostOfPicture = .68f;
    private static readonly Color Ground = Colours.Dark with { A = .84f };
    private static readonly GradientTexture2D Melting = new() { Width = 8, Height = 32, FillFrom = Vector2.Zero, FillTo = new(0, 1), Gradient = new() { Colors = [Ground with { A = 0 }, Ground], Offsets = [0, 1] } };
    private readonly FrontStory _story;
    private readonly float _newsWide;
    private readonly Words _title, _text;
    private readonly LinesAcross _did;
    private readonly RemarkBox? _says;
    private readonly InkButton? _quest;
    private readonly PictureBox _picture;
    private readonly CastRow _people;
    private readonly Foot _foot = new();

    /// <param name="newsWide">At the left, where the small news lie over the picture.</param>
    public WholePageStory(KitTools kit, FrontStory story, StoryWords words, SpokenLine? says, float newsWide, PaperDoes does)
    {
        (_story, _newsWide, MouseFilter) = (story, newsWide, MouseFilterEnum.Ignore);
        _title = new(words.Title, TextSize.Key, Weight.Heavy) { Wraps = true, Align = HorizontalAlignment.Center, Ink = Colours.OnDark };
        _text = new(words.Text, TextSize.Strong) { Wraps = true, Align = HorizontalAlignment.Center, Ink = Colours.OnDark };
        _did = new(kit, story.Did.Select(deed => PaperLine.Of(kit, deed, onDark: true)));
        _picture = new(kit, StoryPicture.OrStandIn(kit, story.Picture), fills: true);
        _people = new(kit, story.Cast);
        foreach (Control part in new Control[] { _picture, _foot, _people, _title, _text, _did }) AddChild(part);
        if (story.Says is { } by && says is not null) AddChild(_says = new(kit, by, says, Face));
        if (story.Quest is { } quest) AddChild(_quest = new(kit, Line.Of("paper/quest"), () => does.ToQuest(quest), TextSize.Strong));
        this.Opens(kit, () => does.OpensStory(story), onLeft: true);
        Resized += Place;
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    private void Place()
    {
        float left = _newsWide + Edge, wide = Size.X - left - Edge, end = Size.Y - Edge / 2;
        if (_says is not null) Above(_says, _says.HighAt(wide), left, wide);
        if (_quest is not null) Above(_quest, QuestHigh, left + (wide - QuestWide) / 2, QuestWide);
        if (_story.Did.Count > 0) Above(_did, _did.HighAt(wide), left, wide);
        Above(_text, _text.HighAt(wide), left, wide);
        end -= StarSize;
        float stars = end;
        end -= Gap / 2;
        Above(_title, _title.HighAt(wide), left, wide);
        _picture.Size = Size;
        // They stand in the picture, on the band that melts into it.
        if (_story.Cast.Count > 0) end -= CastRow.Under;
        // The tallest of them stand over their row, and must not reach the weeks above the picture.
        float people = Math.Min(CastRow.Highest, end * MostOfPicture);
        (_people.Position, _people.Size) = (new(left, end - people), new(wide, people));
        (_foot.Position, _foot.Size) = (new(0, end - Edge), new(Size.X, Size.Y - end + Edge));
        _foot.Show(_story.Star, new(left + (wide - Stars.Wide(_story.Star, StarSize)) / 2, stars - _foot.Position.Y));

        void Above(Control part, float high, float from, float partWide)
        {
            end -= high;
            (part.Position, part.Size) = (new(from, end), new(partWide, high));
            end -= Gap;
        }
    }

    private sealed partial class Foot : Control
    {
        private const float Melts = 46;
        private Star _star;
        private Vector2 _at;

        public Foot() => (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

        public void Show(Star star, Vector2 at)
        {
            (_star, _at) = (star, at);
            QueueRedraw();
        }

        public override void _Draw()
        {
            DrawTextureRect(Melting, new(0, 0, Size.X, Melts), false);
            DrawRect(new(0, Melts, Size.X, Size.Y - Melts), Ground);
            Stars.Draw(this, _at, StarSize, _star);
        }
    }
}
