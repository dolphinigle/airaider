using System.Collections.Immutable;
using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Items.Tests.ItemGame;

namespace Misfits.Items.Tests;

public sealed class UsesTests
{
    private readonly TestGame _game = ItemGame.New();

    [Fact]
    public void RaisingASkillStopsAtTheItemsStarAndKeepsTheLevel()
    {
        Id<Unit> cook = _game.JoinsWith(Standing.Merc, ("melee", 3), ("cooking", 2));
        _game.Do(change => change.GiveXp(cook, Cooking, Amount.Of(60), Teacher.Item));
        OwnSkill before = _game.SkillOf(cook, Cooking);
        Item item = _game.Gets("raise-skill", 3, Cooking);
        _game.Must(new UseItem(item, new AtUnit(cook)));
        Assert.Equal(before with { Star = Company.Stars(2.5) }, _game.SkillOf(cook, Cooking));
        Assert.Equal("items/none-left", _game.Refused(new UseItem(item, new AtUnit(cook))));

        _game.Gets("raise-skill", 3, Cooking);
        _game.Must(new UseItem(item, new AtUnit(cook)));
        _game.Gets("raise-skill", 3, Cooking);
        Assert.Equal("items/star-already", _game.Refused(new UseItem(item, new AtUnit(cook))));
    }

    [Fact]
    public void OneForAnySkillNeedsAPickAndTheMainOneNeedsNone()
    {
        Id<Unit> cook = _game.JoinsWith(Standing.Thrall, ("melee", 3), ("cooking", 2));
        Item any = _game.Gets("raise-any-skill", 4), main = _game.Gets("raise-main-skill", 4);
        Assert.Equal("items/pick-a-skill", _game.Refused(new UseItem(any, new AtUnit(cook))));
        Assert.Equal("items/lacks-skill", _game.Refused(new UseItem(any, new AtUnit(cook, Lore))));
        _game.Must(new UseItem(any, new AtUnit(cook, Cooking)));
        _game.Must(new UseItem(main, new AtUnit(cook)));
        Assert.Equal((Company.Stars(2.5), Company.Stars(3.5)), (_game.SkillOf(cook, Cooking).Star, _game.SkillOf(cook, Melee).Star));
    }

    [Fact]
    public void ARiskyStarRaisesOrTakesButNeverUnderTheLeast()
    {
        Id<Unit> mage = _game.JoinsWith(Standing.Merc, ("magic", 2));
        Item item = _game.Gets("risky-star", 4, Magic);
        Seq<May> may = _game.Now.MayCome(new(item, new AtUnit(mage)));
        Assert.Equal(["items/star-becomes", "items/star-stays"], may.Select(one => one.What.Key));
        Assert.All(may, one => Assert.Equal(Share.Percent(50), one.Chance));
        HashSet<Star> seen = [];
        for (int time = 0; time < 40; time++)
        {
            TestGame game = ItemGame.New();
            Id<Unit> one = game.JoinsWith(Standing.Merc, ("magic", 2));
            for (int use = 0; use <= time; use++)
            {
                game.Gets("risky-star", 2.5, Magic);
                if (game.Refused(new UseItem(item with { Star = Company.Stars(2.5) }, new AtUnit(one))) is not null) break;
                game.Must(new UseItem(item with { Star = Company.Stars(2.5) }, new AtUnit(one)));
                seen.Add(game.SkillOf(one, Magic).Star);
            }
            if (seen.Count == 2) break;
        }
        Assert.Equal([Company.Stars(2), Company.Stars(2.5)], seen.Order());
    }

    [Fact]
    public void CaptivesGetOnlyBooksAndTrades()
    {
        Id<Unit> captive = _game.JoinsWith(Standing.Captive, ("melee", 2), ("cooking", 2));
        Assert.Equal("items/not-on-captives", _game.Refused(new UseItem(_game.Gets("raise-skill", 3, Cooking), new AtUnit(captive))));
        Assert.Equal("items/not-on-captives", _game.Refused(new UseItem(_game.Gets("new-attack"), new AtUnit(captive))));
        Assert.Null(_game.Refused(new UseItem(_game.Gets("book-of-skill", 3, Cooking), new AtUnit(captive))));
        Assert.Null(_game.Refused(new UseItem(_game.Gets("attribute-trade"), new AtUnit(captive))));
    }

    [Fact]
    public void ANewCraftHasAtLeastTheItemsStarAndTheirsAreAtMostThree()
    {
        Id<Unit> cook = _game.JoinsWith(Standing.Merc, ("melee", 3), ("cooking", 2));
        Item item = _game.Gets("add-craft-skill", 3);
        SkillAdded added = Assert.Single(_game.Must(new UseItem(item, new AtUnit(cook))).OfType<SkillAdded>());
        Assert.True(added.Star >= Company.Stars(3));
        Assert.Equal(SkillGroup.Special, _game.Now.Def(added.Skill).Group);
        _game.Gets("add-craft-skill", 3);
        _game.Must(new UseItem(item, new AtUnit(cook)));
        _game.Gets("add-craft-skill", 3);
        Assert.Equal("items/knows-enough", _game.Refused(new UseItem(item, new AtUnit(cook))));
        Assert.Equal("items/knows-enough", _game.Refused(new UseItem(_game.Gets("add-fighting-skill", 3), new AtUnit(cook))));
    }

    [Fact]
    public void ARiskyNewSkillTakesAnotherButNeverTheMainOne()
    {
        Id<Unit> cook = _game.JoinsWith(Standing.Merc, ("melee", 3), ("cooking", 2));
        Seq<Fact> told = _game.Must(new UseItem(_game.Gets("risky-new-skill", 2), new AtUnit(cook)));
        Assert.Equal(Cooking, Assert.Single(told.OfType<SkillForgotten>()).Skill);
        Assert.NotEqual(Cooking, Assert.Single(told.OfType<SkillAdded>()).Skill);
        Assert.Equal(4, _game.Now.SkillsOf(cook).Count);
    }

    [Fact]
    public void ForgettingNeedsThreeSkillsAndSparesTheMainOne()
    {
        Item item = _game.Gets("forget-skill");
        Id<Unit> learned = _game.JoinsWith(Standing.Merc, ("melee", 3), ("cooking", 2), ("lore", 2)), simple = _game.JoinsWith(Standing.Merc, ("melee", 3), ("cooking", 2));
        Assert.Equal("items/too-few-skills", _game.Refused(new UseItem(item, new AtUnit(simple))));
        Seq<May> may = _game.Now.MayCome(new(item, new AtUnit(learned)));
        Assert.Equal(2, may.Count);
        Assert.All(may, one => Assert.Equal(Share.Percent(50), one.Chance));
        Assert.Contains(Assert.Single(_game.Must(new UseItem(item, new AtUnit(learned))).OfType<SkillForgotten>()).Skill, new[] { Cooking, Lore });
    }

    [Fact]
    public void ABookGivesAsMuchXpAsItIsWorthAndSaysSoBefore()
    {
        Id<Unit> cook = _game.JoinsWith(Standing.Merc, ("melee", 5), ("cooking", 5));
        Item book = _game.Gets("book-of-skill", 1, Cooking);
        Assert.Equal(Amount.Of(37), _game.Now.WorthOf(book));
        May may = Assert.Single(_game.Now.MayCome(new(book, new AtUnit(cook))));
        XpGained gained = Assert.Single(_game.Must(new UseItem(book, new AtUnit(cook))).OfType<XpGained>());
        Assert.Equal((Cooking, Teacher.Item), (gained.Skill, gained.From));
        Assert.Equal(new Number(Amount.Of(_game.SkillOf(cook, Cooking).Level)), may.What.With.Single(slot => slot.Name == "to").Said);
    }

    [Fact]
    public void ABookThatTeachesNothingIsRefused()
    {
        Id<Unit> cook = _game.JoinsWith(Standing.Merc, ("melee", 3), ("cooking", 1));
        Item book = _game.Gets("book-of-skill", 5, Cooking);
        _game.Must(new UseItem(book, new AtUnit(cook)));
        _game.Gets("book-of-skill", 5, Cooking);
        // Their spirits carry less than they know.
        _game.Do(change => change.SetCarried(cook, 2, 2));
        Assert.Equal("items/learns-nothing", _game.Refused(new UseItem(book, new AtUnit(cook))));
        Assert.Null(_game.Refused(new UseItem(_game.Gets("book-of-random-skill", 1), new AtUnit(cook))));
    }

    [Fact]
    public void TheOddsOfAnAttributeTradeAddUp()
    {
        Id<Unit> somebody = _game.JoinsWith(Standing.Merc, ("melee", 3));
        Seq<AttributeOdds> odds = _game.Now.OddsToMove(somebody);
        Assert.InRange(odds.Sum(one => one.Up.Parts), Share.Whole - 5, Share.Whole + 5);
        Assert.InRange(odds.Sum(one => one.Down.Parts), Share.Whole - 25, Share.Whole + 25);
        Unit before = _game.Now.Unit(somebody);
        AttributeMoved moved = Assert.Single(_game.Must(new UseItem(_game.Gets("attribute-trade"), new AtUnit(somebody))).OfType<AttributeMoved>());
        Assert.Equal(before.Attributes[moved.Up] + Amount.Of(1), _game.Now.Unit(somebody).Attributes[moved.Up]);
        Assert.Equal(before.Attributes[moved.Down] - Amount.Of(1), _game.Now.Unit(somebody).Attributes[moved.Down]);
    }

    [Fact]
    public void APotionHealsTheWoundThatIsPickedIfItIsNotTooBad()
    {
        Id<Unit> hurt = _game.JoinsWith(Standing.Merc, ("melee", 3));
        Item potion = _game.Gets("healing-potion", 2);
        Assert.Equal("items/not-hurt", _game.Refused(new UseItem(potion, new AtUnit(hurt))));
        Injury light = null!, bad = null!;
        _game.Do(change => (light, bad) = (change.Wound(change.Dice("test", 1), hurt, Company.Stars(2))!, change.Wound(change.Dice("test", 2), hurt, Company.Stars(3))!));
        Assert.Equal("items/pick-a-wound", _game.Refused(new UseItem(potion, new AtUnit(hurt))));
        Assert.Equal("items/too-bad", _game.Refused(new UseItem(potion, new AtUnit(hurt, Wound: bad.Id))));
        _game.Must(new UseItem(potion, new AtUnit(hurt, Wound: light.Id)));
        Assert.Equal([bad], _game.Now.WoundsOf(hurt));
    }

    [Fact]
    public void ANewAttackKeepsTheStyle()
    {
        Id<Unit> fighter = _game.JoinsWith(Standing.Merc, ("melee", 3));
        Attack before = _game.Now.AttackOf(fighter);
        _game.Must(new UseItem(_game.Gets("new-attack"), new AtUnit(fighter)));
        Attack after = _game.Now.AttackOf(fighter);
        Assert.NotEqual(before, after);
        // Theirs is of the star their skill had when they were made; a new one is of the star it has now.
        Assert.Equal((before.Class, Company.Stars(3)), (after.Class, after.Star));
    }

    [Fact]
    public void EverythingOfferedIsRefusedOrDone()
    {
        _game.JoinsWith(Standing.Merc, ("melee", 3), ("cooking", 2));
        _game.JoinsWith(Standing.Captive, ("lore", 2));
        foreach (ItemKind kind in _game.Now.Defs<ItemKind>())
        {
            Item item = _game.Gets(kind.Key.Name, kind.Stars.Count > 0 ? kind.Stars[^1].Halves / 2.0 : null, kind.NamesSkill == NamesSkill.Always ? Cooking : null);
            Assert.Contains(_game.Now.Choices(item), choice => choice.Command is SellItem);
        }
    }

    [Fact]
    public void WhereNothingOpensTheInventoryItWaits()
    {
        TestGame bare = Company.New();
        Id<Unit> cook = bare.JoinsWith(Standing.Merc, ("melee", 3), ("cooking", 2));
        Item item = bare.Gets("raise-skill", 3, Cooking);
        Assert.Equal("items/not-open", bare.Refused(new UseItem(item, new AtUnit(cook))));
        Assert.Equal(1, bare.Now.CountOf(item));
    }

    /// <summary>The only one that can fall can't be the one that rises.</summary>
    [Fact]
    public void AnAttributeRisesOnlyWhereAnotherCanFall()
    {
        Id<Unit> ann = _game.Joins(Standing.Merc);
        Item trade = _game.Gets("attribute-trade");
        Key<AttributeKind> only = Sets(high: 10);
        Assert.Equal(Share.None, _game.Now.OddsToMove(ann).Single(one => one.Attribute == only).Up);
        Assert.Equal(only, Assert.Single(_game.Must(new UseItem(trade, new AtUnit(ann))).OfType<AttributeMoved>()).Down);
        Sets(high: 5);
        Assert.Equal("items/no-attribute-to-trade", _game.Refused(new UseItem(_game.Gets("attribute-trade"), new AtUnit(ann))));

        Key<AttributeKind> Sets(int high)
        {
            Key<AttributeKind> first = _game.Now.Unit(ann).Attributes.Keys.First();
            _game.Becomes(ann, who => who with { Attributes = who.Attributes.ToImmutableSortedDictionary(one => one.Key, one => Amount.Of(one.Key == first ? high : 5)) });
            return first;
        }
    }
}
