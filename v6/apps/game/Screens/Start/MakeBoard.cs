using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>The board in the middle of the page from scratch: on its two tabs the skills they have and the style they fight in (D-1103 point 4647); or all the skills or traits there are to choose from.</summary>
internal sealed class MakeBoard
{
    internal enum Part { Theirs, Style, Skills, Traits }

    private const float Unit = PaintedPage.Unit;
    private readonly StartTools _tools;
    private readonly Words _title;
    private readonly PaintedButton _back, _skillsTab, _styleTab;
    private readonly ScrollList _theirs;
    private readonly List<ChoiceTile> _styles = [], _skills = [], _traits = [];
    private readonly Control _allStyles = new() { MouseFilter = Control.MouseFilterEnum.Ignore }, _allSkills = new() { MouseFilter = Control.MouseFilterEnum.Ignore }, _allTraits = new() { MouseFilter = Control.MouseFilterEnum.Ignore };
    private readonly Words _noStyle;
    private SkillForSale[] _has = [];
    private MakingView? _making;
    private Seq<FreeChoice> _fightsIn = [];
    private Gender _gender;
    private Part _part;

    /// <param name="on">560 by 552 in the painting.</param>
    public MakeBoard(StartTools tools, PaintedSheet on)
    {
        _tools = tools;
        _title = on.Put(new Words("", TextSize.Strong, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true }, PaintedPage.At(125, -4, 258, 38));
        _back = on.Put(PaintedButton.Small(tools.Kit, Line.Of("start/back"), () => Open(Part.Theirs)), PaintedPage.At(0, -4, 120, 42));
        _skillsTab = on.Put(PaintedButton.Small(tools.Kit, Line.Of("start/skills"), () => Open(Part.Theirs), TextSize.Strong), PaintedPage.At(0, -4, 250, 42));
        _styleTab = on.Put(PaintedButton.Small(tools.Kit, Line.Of("start/style"), () => Open(Part.Style), TextSize.Strong), PaintedPage.At(258, -4, 250, 42));
        _noStyle = on.Put(new Words(tools.Kit, Line.Of("start/no-style"), TextSize.Strong, Weight.Bold) { Wraps = true, Align = HorizontalAlignment.Center, Ink = Colours.Faint }, PaintedPage.At(54, 200, 400, 90));
        _theirs = on.Put(new ScrollList(tools.Kit, MathF.Round(70 * Unit), () => new SkillRow(tools, () => Open(Part.Skills)), (row, at) => ((SkillRow)row).Show(_has.ElementAtOrDefault(at), isMain: at == 0), Line.Of("start/no-skills")) { Gap = 7 * Unit }, PaintedPage.At(0, 38, 508, 462));
        foreach (Control all in new[] { _allStyles, _allSkills, _allTraits }) on.Put(all, PaintedPage.At(0, 46, 508, 454));
    }

    public void Open(Part part)
    {
        _part = part;
        Lay();
    }

    /// <param name="fightsIn">The styles that suit their skills.</param>
    public void Show(MakingView making, Seq<FreeChoice> fightsIn, Gender gender)
    {
        (_making, _fightsIn, _gender) = (making, fightsIn, gender);
        _has = [.. making.Skills.Where(skill => skill.Price > 0).OrderByDescending(skill => skill.Has)];
        Lay();
    }

    private void Lay()
    {
        if (_making is not { } making) return;
        bool isOnTabs = _part is Part.Theirs or Part.Style;
        (_theirs.Visible, _allStyles.Visible, _allSkills.Visible, _allTraits.Visible) = (_part == Part.Theirs, _part == Part.Style, _part == Part.Skills, _part == Part.Traits);
        (_skillsTab.Visible, _styleTab.Visible, _back.Visible, _title.Visible) = (isOnTabs, isOnTabs, !isOnTabs, !isOnTabs);
        (_skillsTab.IsOn, _styleTab.IsOn) = (_part == Part.Theirs, _part == Part.Style);
        _noStyle.Visible = _part == Part.Style && _fightsIn.Count == 0;
        _title.Text = _tools.Kit.Book.Say(_part == Part.Traits ? Line.Of("start/choose-a-trait") : Line.Of("start/choose-a-skill"));
        switch (_part)
        {
            case Part.Theirs:
                _theirs.Show(_has.Length + (_has.Length < making.Skills.Count ? 1 : 0));
                break;
            case Part.Style:
                Tiles(_allStyles, _styles, _fightsIn.Count, columns: 6, new(85, 113), isWide: false, at => _tools.Does(_fightsIn[at].Does));
                foreach ((FreeChoice style, ChoiceTile tile) in _fightsIn.Zip(_styles)) tile.Show(new(Signs.Of(style.Mark!, _gender), style.Name, null, style.IsPicked, [], new(style.Name)));
                break;
            case Part.Skills:
                Tiles(_allSkills, _skills, making.Skills.Count, columns: 6, new(85, 113), isWide: false, Take);
                foreach ((SkillForSale skill, ChoiceTile tile) in making.Skills.Zip(_skills)) tile.Show(Of(skill));
                break;
            case Part.Traits:
                Tiles(_allTraits, _traits, making.Traits.Count, columns: 5, new(102, 56), isWide: true, at => _tools.Does(_making!.Traits[at].Press));
                foreach ((TraitForSale trait, ChoiceTile tile) in making.Traits.Zip(_traits))
                    tile.Show(new(Signs.Of(trait.Mark, _gender), trait.Mark.Name, trait.Price, trait.IsPicked, trait.WhyNot is { } why ? [why] : [], TraitFacts.TipOf(trait)));
                break;
        }
    }

    /// <summary>At the fewest stars it is sold with, and back to what they have.</summary>
    private void Take(int at)
    {
        _tools.Does(_making!.Skills[at].Steps[1].Does);
        Open(Part.Theirs);
    }

    private static ChoiceSays Of(SkillForSale skill)
    {
        StepForSale first = skill.Steps[1];
        bool isTheirs = skill.Price > 0;
        return new(Signs.Of(skill.Skill), skill.Name, first.Price, isTheirs, isTheirs ? [Line.Of("start/have-it")] : first.IsTooDear ? [Line.Of("start/too-dear")] : [], new(skill.Name));
    }

    /// <summary>They are made when they are first looked at, and stay: what a press does is asked when it comes. There may be fewer the next time.</summary>
    private void Tiles(Control on, List<ChoiceTile> tiles, int many, int columns, Vector2 each, bool isWide, Action<int> does)
    {
        const float Gap = 3;
        while (tiles.Count < many)
        {
            int at = tiles.Count;
            ChoiceTile tile = new(_tools.Kit, isWide, () => does(at)) { Position = new Vector2(at % columns, at / columns) * each * Unit, Size = (each - new Vector2(Gap, Gap)) * Unit };
            tiles.Add(tile);
            on.AddChild(tile);
        }
        foreach ((int at, ChoiceTile tile) in tiles.Index()) tile.Visible = at < many;
    }
}

/// <param name="Price">Less than nothing is given back. None: it is free.</param>
/// <param name="IsPicked">They have it.</param>
internal sealed record ChoiceSays(string Sign, Line Name, int? Price, bool IsPicked, Seq<Line> WhyNot, Tip Tip);

/// <summary>A skill, a style or a trait to choose: its woodcut, its name, and what it costs or gives back.</summary>
internal sealed partial class ChoiceTile : Pressable
{
    private const float PriceHigh = 18;
    private readonly bool _isWide;
    private readonly Printing _print = new();
    private readonly Icon _sign;
    private readonly Words _name;
    private ChoiceSays? _says;

    /// <param name="isWide">The sign beside the name and not above it.</param>
    public ChoiceTile(KitTools kit, bool isWide, Action does) : base(kit, does)
    {
        (_isWide, TextureFilter) = (isWide, TextureFilterEnum.LinearWithMipmaps);
        _sign = new(kit, "buttons/do", null) { CustomMinimumSize = Vector2.Zero };
        _name = new("", TextSize.Small, Weight.Heavy) { IsSign = true, GivesWay = true, Least = 13, Align = isWide ? HorizontalAlignment.Left : HorizontalAlignment.Center };
        foreach (Control part in new Control[] { _print, _sign, _name }) AddChild(part);
    }

    protected override string PressSound => "toggle";

    public void Show(ChoiceSays says)
    {
        if (says == _says) return;
        (_says, WhyNot, Tip) = (says, says.WhyNot, says.Tip);
        (_sign.Key, _name.Text) = ("icons/" + says.Sign, Kit.Book.Say(says.Name));
        // What they have is there to be seen, whatever can be done with it.
        Modulate = new(1, 1, 1, says.WhyNot.Count > 0 && !says.IsPicked ? .6f : 1);
        _print.Clear();
        if (_isWide)
        {
            const float Sign = 31, Edge = 4;
            float left = Edge + Sign + 2;
            (_sign.Position, _sign.Size) = (new(Edge, (Size.Y - Sign) / 2), new(Sign, Sign));
            (_name.Position, _name.Size) = (new(left, 3), new(Size.X - left - 4, Size.Y - PriceHigh - 9));
            if (says.Price is { } price) _print.Price(price, new(left, Size.Y - PriceHigh - 5, 44, PriceHigh));
        }
        else
        {
            const float Sign = 56, Top = 8;
            (_sign.Position, _sign.Size) = (new((Size.X - Sign) / 2, Top), new(Sign, Sign));
            (_name.Position, _name.Size) = (new(5, Top + Sign), new(Size.X - 10, Size.Y - Top - Sign - PriceHigh - 8));
            if (!says.IsPicked && says.Price is { } price) _print.Price(price, new(0, Size.Y - PriceHigh - 8, Size.X, PriceHigh));
        }
    }

    public override void _Draw()
    {
        DrawTextureRect(Printed.Of(_says is { IsPicked: true } ? "company/tile-picked" : "company/tile"), new(Vector2.Zero, Size), false, PaintedSign.LightOf(State));
        DrawFocus(new(Vector2.Zero, Size));
    }
}
