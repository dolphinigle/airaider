using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>All a person can be made of, on four tabs: skills, body, character, and their past, which is free. Under skills and body stand the steps of the one that is picked.</summary>
internal sealed partial class Shop : Control
{
    internal enum Part { Skills, Body, Character, Past }

    private const float Edge = 18, TilesFrom = 82, Gap = 6, StairHigh = 232;
    private readonly StartTools _tools;
    private readonly Stair _stair;
    private readonly Dictionary<Part, Control> _pages;
    private readonly Dictionary<Part, List<ShopTile>> _tiles = [];
    private readonly Dictionary<Part, List<(TileSays Says, Action Does)>> _does = [];
    private Tabs _tabs;
    private Part _part = Part.Skills;
    private string _skill = "melee", _attribute = "strength";
    private (MakingView Making, FlavorView Free, Gender Gender)? _shown;

    public Shop(StartTools tools)
    {
        (_tools, MouseFilter) = (tools, MouseFilterEnum.Ignore);
        _stair = new(tools.Kit, tools.Does);
        _pages = Enum.GetValues<Part>().ToDictionary(part => part, _ => new Control { MouseFilter = MouseFilterEnum.Ignore });
        foreach (Control page in _pages.Values) AddChild(page);
        AddChild(_stair);
        AddChild(_tabs = TabsNow());
    }

    /// <summary>The steps of this attribute or skill.</summary>
    public void Open(string what)
    {
        bool isSkill = _shown!.Value.Making.Skills.Any(skill => skill.Skill.Name == what);
        if (isSkill) _skill = what;
        else _attribute = what;
        Open(isSkill ? Part.Skills : Part.Body);
    }

    public void Show(MakingView making, FlavorView free, Gender gender)
    {
        _shown = (making, free, gender);
        foreach ((Part part, Control page) in _pages) page.Visible = part == _part;
        (_stair.Position, _stair.Size, _stair.Visible) = (new(Edge, Size.Y - Edge - StairHigh), new(Size.X - 2 * Edge, StairHigh), _part is Part.Skills or Part.Body);
        switch (_part)
        {
            case Part.Skills:
                Lay(making.Skills.Select(skill => (new TileSays(Signs.Of(skill.Skill), skill.Name, skill.Has, [], 0, skill.Price > 0, skill.Skill.Name == _skill, null), (Action)(() => Pick(skill.Skill.Name)))), columns: 7, high: 112);
                SkillForSale picked = making.Skills.First(skill => skill.Skill.Name == _skill);
                _stair.Show(Signs.Of(picked.Skill), picked.Name, picked.Steps);
                break;
            case Part.Body:
                Lay(making.Traits.Where(trait => trait.Mark.Kind == MarkKind.Body).Select(Trait), columns: 6, high: 166);
                AttributeForSale of = making.Attributes.First(attribute => attribute.Attribute.Name == _attribute);
                _stair.Show(Signs.Of(of.Attribute), of.Name, of.Steps);
                break;
            case Part.Character:
                Lay(making.Traits.Where(trait => trait.Mark.Kind == MarkKind.Character).Select(Trait), columns: 7, high: 146);
                break;
            case Part.Past:
                Lay(free.Backgrounds.Concat(free.Styles).Select(choice => (new TileSays(Signs.Of(choice.Mark!, gender), choice.Name, null, [], 0, choice.IsPicked, IsOpen: false, null), (Action)(() => _tools.Does(choice.Does)))), columns: 7, high: 100);
                break;
        }

        (TileSays, Action) Trait(TraitForSale trait) => (new(Signs.Of(trait.Mark, gender), trait.Mark.Name, null, trait.Does, trait.Price, trait.IsPicked, IsOpen: false, trait.WhyNot) { Tip = TipOf(trait) }, () => _tools.Does(trait.Press));
    }

    /// <summary>Everything a trait does.</summary>
    internal static Tip TipOf(TraitForSale trait) => new(trait.Mark.Name, trait.Flavor) { Rows = trait.Does.Concat(trait.Besides).Select(Asked.FactRow.TipOf).ToSeq() };

    public override void _Draw()
    {
        if (_stair.Visible) DrawLine(new(Edge, _stair.Position.Y - 6), new(Size.X - Edge, _stair.Position.Y - 6), Colours.TabLine, 2);
    }

    private void Pick(string skill)
    {
        _skill = skill;
        Again();
    }

    /// <summary>To this tab, from elsewhere.</summary>
    internal void Open(Part part)
    {
        Turn(part);
        _tabs.QueueFree();
        AddChild(_tabs = TabsNow());
    }

    private void Turn(Part part)
    {
        _part = part;
        Again();
        QueueRedraw();
    }

    private void Again()
    {
        if (_shown is var (making, free, gender)) Show(making, free, gender);
    }

    private Tabs TabsNow() => new(_tools.Kit, [new(Line.Of("start/skills")), new(Line.Of("start/body-traits")), new(Line.Of("start/character")), new(Line.Of("start/past"))], (int)_part, at => Turn((Part)at)) { Position = new(Edge, Edge) };

    private void Lay(IEnumerable<(TileSays Says, Action Does)> all, int columns, float high)
    {
        List<(TileSays Says, Action Does)> now = [.. all];
        List<ShopTile> tiles = _tiles.TryGetValue(_part, out List<ShopTile>? known) ? known : _tiles[_part] = [];
        // What a tile does is asked when it is pressed: by then the choices are others.
        _does[_part] = now;
        while (tiles.Count < now.Count)
        {
            (Part part, int at) = (_part, tiles.Count);
            tiles.Add(new(_tools.Kit, () => _does[part][at].Does()));
            _pages[_part].AddChild(tiles[^1]);
        }
        float wide = (Size.X - 2 * Edge - (columns - 1) * Gap) / columns;
        for (int i = 0; i < tiles.Count; i++)
        {
            tiles[i].Visible = i < now.Count;
            if (i >= now.Count) continue;
            (tiles[i].Position, tiles[i].Size) = (new(Edge + i % columns * (wide + Gap), TilesFrom + i / columns * (high + Gap)), new(wide, high));
            tiles[i].Show(now[i].Says);
        }
    }
}
