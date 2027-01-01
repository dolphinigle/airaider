using Godot;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fortune;

/// <summary>Something unopened on the card of its rarity: its cover, its stars, what it leans to and where it comes from. A press opens it alone.</summary>
internal sealed partial class FindCard : Pressable
{
    public static readonly Vector2 Large = new(333, 539), Small = new(199, 260);
    private const float LeansHigh = 44, SmallLeans = 30;
    private const int FewLeans = 2, InOneRow = 3;
    private readonly FindView _find;
    private readonly float _rim, _foot;

    public FindCard(KitTools kit, FindView find, bool isLarge, Action opens) : base(kit, opens)
    {
        Vector2 size = isLarge ? Large : Small;
        (_find, Size, CustomMinimumSize, PivotOffset, TextureFilter) = (find, size, size, size / 2, TextureFilterEnum.LinearWithMipmaps);
        _rim = MathF.Round(size.X * RarityRim.Frame);
        _foot = isLarge ? 366 : 0;
        float inside = size.X - 2 * _rim, ground = isLarge ? _foot - 6 : size.Y - _rim - (find.Leans.Count > 0 ? 32 + SmallLeans : 34);
        Vector2 room = new(inside - 12, ground - _rim - 8), cover = Covers.SizeOf(kit, find, room.Y);
        cover *= Math.Min(1, Math.Min(room.X / cover.X, room.Y / (cover.Y * Covers.SeenOf(find))));
        AddChild(new PictureBox(kit, Covers.PictureOf(find)) { Down = 1, Position = new((size.X - cover.X) / 2, ground - cover.Y), Size = cover });
        AddChild(new StarRow(find.Star) { IsCentred = true, Position = new(_rim, isLarge ? _foot + 2 : ground + 2), Size = new(inside, isLarge ? 36 : 28) });
        Tip = new(NameOf(find.Kind)) { Rows = [.. find.Leans.Select(lean => new TipRow(Line.Of("fortune/promised", ("what", lean.Name), ("chance", lean.Chance)))), new(Line.Of("fortune/from", ("source", find.From.Says)))] };
        if (!isLarge)
        {
            LayLeans(find.Leans.Take(FewLeans).ToSeq(), new(_rim, ground + 31), inside, SmallLeans);
            return;
        }
        if (find.Leans.Count <= FewLeans) LayLeans(find.Leans, new(_rim, 408), inside, LeansHigh);
        else
        {
            int above = find.Leans.Count <= InOneRow ? find.Leans.Count : (find.Leans.Count + 1) / 2;
            LayLeans(find.Leans.Take(above).ToSeq(), new(_rim, above == find.Leans.Count ? 414 : 400), inside, SmallLeans);
            LayLeans(find.Leans.Skip(above).ToSeq(), new(_rim, 430), inside, SmallLeans);
        }
        AddChild(new Icon(kit, SignOf(find.From), null) { CustomMinimumSize = Vector2.Zero, Position = new(_rim + 10, 464), Size = new(42, 42) });
        AddChild(new Words(kit, find.From.Says, TextSize.Small, Weight.Bold) { Wraps = true, Position = new(_rim + 58, 458), Size = new(inside - 68, 54) });
    }

    /// <summary>What a find is called as long as nobody knows who or what it is.</summary>
    public static Line NameOf(FindKind kind) => kind switch
    {
        FindKind.Recruit => Line.Of("fortune/recruit"),
        FindKind.Captive => Line.Of("fortune/captive"),
        FindKind.Relic => Line.Of("fortune/relic"),
        _ => Line.Of("fortune/chest"),
    };

    public static string SignOf(SourceView from) => from switch
    {
        { Kind: SourceKind.Building, Of: { } building } => Signs.Of(new Key<Misfits.Fort.BuildingKind>(building)),
        { Kind: SourceKind.Faction, Of: { } faction } => "factions/" + faction,
        { Kind: SourceKind.Quest } => "menus-and-layers/quests",
        { Kind: SourceKind.SideQuest } => "paper-and-events/extra-side-quest",
        { Kind: SourceKind.Prestige } => Signs.Numbers + "prestige",
        _ => "paper-and-events/good-event",
    };

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        if (_foot == 0) RarityRim.Draw(this, box, _find.Star);
        else
        {
            RarityRim.DrawTall(this, box, _find.Star);
            DrawRect(new(_rim, _foot, Size.X - 2 * _rim, Size.Y - _foot - _rim), Colours.Card);
        }
        if (State == PressState.Under) DrawRect(box.Grow(-_rim), Colours.Lit with { A = .22f });
        DrawFocus(box);
    }

    protected override void Changed()
    {
        base.Changed();
        Scale = Vector2.One * (State switch { PressState.Under => 1.02f, PressState.Pressed => .99f, _ => 1 });
    }

    /// <summary>In one row, each with its sign and how sure it is.</summary>
    private void LayLeans(Seq<LeanView> leans, Vector2 corner, float inside, float high)
    {
        float wide = inside / Math.Max(1, leans.Count);
        TextSize size = high < LeansHigh ? TextSize.Small : TextSize.Plain;
        foreach ((int at, LeanView lean) in leans.Index())
        {
            string chance = NoticeCard.Percent(lean.Chance);
            float letters = Words.WidthOf(chance, size, Weight.Bold), left = at * wide + (wide - high - 4 - letters) / 2;
            AddChild(new Icon(Kit, SignOf(lean), null) { CustomMinimumSize = Vector2.Zero, Position = corner + new Vector2(left, 0), Size = new(high, high) });
            AddChild(new Words(chance, size, Weight.Bold) { Position = corner + new Vector2(left + high + 4, 0), Size = new(letters + 4, high) });
        }
    }

    private static string SignOf(LeanView lean) => lean switch
    {
        { Of: SkillLean skill } => Signs.Of(skill.Skill),
        { Of: PeopleLean people } => Signs.Of(people.People),
        { Of: GenderLean gender } => Signs.Of(gender.Gender),
        // Whose face it is nobody knows yet, so the sign is the plain one.
        { Mark: { } mark } => Signs.Of(mark, Gender.Man),
        _ => throw new ArgumentOutOfRangeException(nameof(lean)),
    };
}
