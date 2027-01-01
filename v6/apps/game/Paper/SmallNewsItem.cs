using Godot;
using Misfits.Content;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>One of the small news: what happened in capitals, then its title; with its picture and somebody's word where there is room. Pressed it opens.</summary>
internal sealed partial class SmallNewsItem : Pressable
{
    private const float PictureShape = .52f, Gap = 8, StarSize = 22, Face = 62;
    private readonly SmallNewsView _news;
    private readonly Words _says;
    private readonly PictureBox _picture;
    private readonly RemarkBox? _remark;
    private bool _hasPicture, _hasRemark;

    public SmallNewsItem(KitTools kit, SmallNewsView news, SmallNewsWords words, SpokenLine? says, Action opens) : base(kit, opens)
    {
        (_news, TextureFilter) = (news, TextureFilterEnum.LinearWithMipmaps);
        AddChild(_says = new($"{words.Head}: {words.Title}", TextSize.Plain, Weight.Heavy) { Wraps = true });
        CanShow = kit.Pictures.Has(news.Picture);
        AddChild(_picture = new(kit, StoryPicture.OrStandIn(kit, news.Picture), fills: true) { Visible = false });
        if (news.Says is { } by && says is not null) AddChild(_remark = new(kit, by.Look, says, Face, TextSize.Small) { Visible = false });
    }

    /// <summary>Its picture is drawn.</summary>
    public bool CanShow { get; }
    public bool CanRemark => _remark is not null;

    public float HighAt(float wide, bool withPicture, bool withRemark) =>
        StarSize + _says.HighAt(wide) + (withPicture ? wide * PictureShape + Gap : 0) + (withRemark && _remark is not null ? _remark.HighAt(wide) + Gap : 0);

    public void Lay(float wide, bool withPicture, bool withRemark)
    {
        (_hasPicture, _hasRemark) = (withPicture, withRemark && _remark is not null);
        Size = new(wide, HighAt(wide, withPicture, withRemark));
        float top = _hasPicture ? wide * PictureShape + Gap : 0;
        (_picture.Visible, _picture.Position, _picture.Size) = (_hasPicture, new(2, 2), new(wide - 4, wide * PictureShape - 4));
        (_says.Position, _says.Size) = (new(0, top + StarSize), new(wide, _says.HighAt(wide)));
        if (_remark is null) return;
        float high = _remark.HighAt(wide);
        (_remark.Visible, _remark.Position, _remark.Size) = (_hasRemark, new(0, Size.Y - high), new(wide, high));
    }

    public override void _Draw()
    {
        float top = _hasPicture ? Size.X * PictureShape + Gap : 0;
        if (_hasPicture) DrawRect(new(0, 0, Size.X, Size.X * PictureShape), Colours.Ink);
        Stars.Draw(this, new(0, top - 2), StarSize, _news.Star);
        DrawFocus(new(Vector2.Zero, Size));
    }

    protected override void Changed()
    {
        if (_says is not null) _says.Ink = State == PressState.Under ? Colours.Under.Line : Colours.Ink;
        base.Changed();
    }
}
