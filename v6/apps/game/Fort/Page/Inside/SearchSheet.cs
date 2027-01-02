using Godot;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fortune;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of a building that looks for people: how many stars the next one may have, what its notice asks for, and whom it has found.</summary>
internal sealed partial class SearchSheet : InsideSheet
{
    private const float Gap = 8, HeadHigh = 46, AboveHead = 10, ChanceHigh = 78, RowHigh = 46, FootHigh = 76, Smallest = 46, Largest = 76;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly Action<Goes> _goes;
    private InsideView? _view;
    private float _y, _side;

    public SearchSheet(KitTools kit, Playing playing, Action<Goes> goes)
    {
        (_kit, _playing, _goes, MouseFilter) = (kit, playing, goes, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) Lay(view); };
    }

    public override void Show(InsideView view)
    {
        if (_view == view) return;
        _view = view;
        Lay(view);
    }

    private void Lay(InsideView view)
    {
        if (Size.X <= 0 || view.Search is not { } search) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        _y = 4;
        _side = SideFor(search);
        bool isRecruits = search.Finds == FindKind.Recruit;
        Head(isRecruits ? "prizes-and-items/recruit" : "prizes-and-items/captive", isRecruits ? Line.Of("fort-page/search/next-recruit") : Line.Of("fort-page/search/next-captive"), null);
        Coming(search);
        NoticeView notice = search.Notice;
        Head("prizes-and-items/skill-training", Line.Of("fort-page/search/skill"), notice.SkillNeeds is null ? notice.SkillSurely : null);
        if (notice.SkillNeeds is { } sign) Needs(sign);
        else Rows(notice.Skills.Select(skill => Tile(Signs.Of(skill.Key), skill.Name, notice.Now.Skill == skill.Key, notice.Turned(skill.Key), null)));
        Head("menus-and-layers/roster", Line.Of("fort-page/search/people"), notice.Surely);
        if (notice.PeopleNeeds is { } list) Needs(list);
        else
        {
            Rows(notice.Peoples.Select(people => Tile(Signs.Of(people.People), people.Name, notice.Now.Peoples.Contains(people.People), notice.Turned(people.People), people.WhyNot))
                .Concat(new[] { (Gender.Woman, Line.Of("people/woman")), (Gender.Man, Line.Of("people/man")) }.Select(gender => Tile(Signs.Of(gender.Item1), gender.Item2, notice.Now.Genders.Contains(gender.Item1), notice.Turned(gender.Item1), null))));
            Put(new Tick(_kit, isRecruits ? Line.Of("fort-page/search/all-recruits") : Line.Of("fort-page/search/all-captives"), notice.Now.ForAll, () => Asks(notice.TurnedForAll())), new(0, _y, Size.X, RowHigh));
            _y += RowHigh + Gap;
        }
        Found(search);

        Toggle Tile(string icon, Line name, bool isOn, Wish to, Line? whyNot) => new(_kit, icon, name, () => Asks(to), _side) { IsOn = isOn, HasEdge = true, WhyNot = whyNot is null ? [] : [whyNot] };
        void Asks(Wish to) => _playing.Does(new SetWish(search.Building, to));
    }

    /// <param name="surely">How sure it is that whoever comes is so.</param>
    private void Head(string sign, Line says, Share? surely)
    {
        _y += AboveHead;
        Put(new Icon(_kit, sign, null) { CustomMinimumSize = Vector2.Zero }, new(0, _y, HeadHigh - 4, HeadHigh - 4));
        Put(new Words(_kit, says, TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(HeadHigh + 8, _y, Size.X - HeadHigh - 170, HeadHigh - 4));
        if (surely is { } share) Put(new Words(_kit, Line.Of("fort-page/search/surely", ("chance", share)), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Right, Ink = Colours.Good }, new(Size.X - 160, _y, 160, HeadHigh - 4));
        _y += HeadHigh;
    }

    /// <summary>A card for each number of stars, with how surely it will be that many.</summary>
    private void Coming(SearchView search)
    {
        if (search.WhyNobody is { } why)
        {
            Put(new Words(_kit, why, TextSize.Plain, Weight.Bold) { Ink = Colours.Bad, GivesWay = true }, new(0, _y, Size.X, RowHigh));
            _y += RowHigh + Gap;
            return;
        }
        float wide = (Size.X - (search.Stars.Count - 1) * Gap) / search.Stars.Count;
        foreach ((int at, StarChance one) in search.Stars.Index())
        {
            ChanceCard card = new(one);
            Put(card, new(at * (wide + Gap), _y, wide, ChanceHigh));
        }
        _y += ChanceHigh + Gap;
    }

    /// <summary>What it can't ask for yet, and which upgrade lets it.</summary>
    private void Needs(Line upgrade)
    {
        Put(new Icon(_kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero }, new(4, _y + 4, 36, 36));
        Put(new Words(_kit, Line.Of("fort-page/search/needs", ("upgrade", upgrade)), TextSize.Plain, Weight.Bold) { Ink = Colours.Faint, GivesWay = true }, new(HeadHigh + 8, _y, Size.X - HeadHigh - 8, RowHigh));
        _y += RowHigh + Gap;
    }

    private void Rows(IEnumerable<Toggle> tiles)
    {
        int inARow = InARow(_side);
        Toggle[] all = [.. tiles];
        foreach ((int at, Toggle tile) in all.Index()) Put(tile, new(at % inARow * (_side + Gap), _y + at / inARow * (_side + Gap), _side, _side));
        _y += Rows(all.Length, _side) * (_side + Gap);
    }

    private int InARow(float side) => Math.Max(1, (int)((Size.X + Gap) / (side + Gap)));

    private int Rows(int many, float side) => (many + InARow(side) - 1) / InARow(side);

    /// <summary>The signs are as large as the sheet has room for.</summary>
    private float SideFor(SearchView search)
    {
        float rest = Size.Y - FootHigh - 3 * (HeadHigh + AboveHead) - ChanceHigh - RowHigh - 3 * Gap - (search.Found.Count > 0 ? HeadHigh + AboveHead + FindCard.Small.Y : 0);
        float side = Largest;
        while (side > Smallest && (Rows(search.Notice.Skills.Count, side) + Rows(search.Notice.Peoples.Count + 2, side)) * (side + Gap) > rest) side -= 2;
        return side;
    }

    /// <summary>As many of their covers as there is room for, and the way to all of them.</summary>
    private void Found(SearchView search)
    {
        float foot = Size.Y - FootHigh;
        Vector2 card = FindCard.Small;
        if (search.Found.Count > 0 && foot - _y - HeadHigh >= card.Y)
        {
            Head("menus-and-layers/unknowns", Line.Of("fort-page/search/found"), null);
            foreach ((int at, FindView find) in search.Found.Take((int)((Size.X + Gap) / (card.X + Gap))).Index())
                Put(new FindCard(_kit, find, isLarge: false, () => _goes(Goes.Fortune)), new(new(at * (card.X + Gap), _y), card));
        }
        WordButton fortune = new(_kit, Line.Of("fortune/title"), () => _goes(Goes.Fortune), icon: "menus-and-layers/unknowns");
        Vector2 size = fortune.CustomMinimumSize;
        Put(fortune, new((Size.X - size.X) / 2, foot + (FootHigh - size.Y) / 2, size.X, size.Y));
    }

    private void Put(Control part, Rect2 where)
    {
        AddChild(part);
        Lie(part, where);
    }

    private sealed partial class ChanceCard : Control
    {
        public ChanceCard(StarChance of)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            StarRow stars = new(Star.Of(of.Stars)) { IsCentred = true };
            Words chance = new(Numbers.PartOf(of.Chance), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center };
            AddChild(stars);
            AddChild(chance);
            Resized += () =>
            {
                Lie(stars, new(6, 10, Size.X - 12, 26));
                Lie(chance, new(0, 38, Size.X, 34));
            };
        }

        public override void _Draw() => DrawStyleBox(Sheet.LookOf(SheetKind.Card, null), new(Vector2.Zero, Size));
    }
}
