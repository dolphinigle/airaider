using Misfits.Core;
using Misfits.Items;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

public sealed class InventoryPageTests
{
    private static readonly Key<ItemKind> Potion = new("healing-potion"), AnyStar = new("raise-any-skill");

    [Fact]
    public void WhoIsHurtComesFirstAndTheOthersSayWhyNot()
    {
        TestGame game = New(new Key<Fort.BuildingKind>("warehouse"));
        Id<Unit> ann = game.Joins(Standing.Merc), bob = game.Joins(Standing.Merc);
        game.Hurt(bob, 1);
        game.Do(change => change.GiveItem(new(Potion, new Star(2)), 2));
        ItemView potion = Assert.Single(game.Now.InventoryPage(), item => item.Kind == Potion.Name && item.Star == new Star(2));
        Assert.Equal((ItemFamily.Healing, false), (potion.Family, potion.IsForRelics));
        Seq<UserView> users = game.Now.UsersOf(potion);
        Assert.Equal((bob, null), (users[0].Who.Unit, users[0].WhyNot));
        Assert.NotNull(users.First(user => user.Who.Unit == ann).WhyNot);
        UseWay way = Assert.Single(users[0].Ways);
        Assert.Equal(Share.All, Assert.Single(way.May).Chance);
        game.Must(way.Does);
        Assert.Empty(game.Now.WoundsOf(bob));
        game.Must(Assert.Single(game.Now.InventoryPage(), item => item.Kind == Potion.Name && item.Star == new Star(2)).Sells);
        Assert.DoesNotContain(game.Now.InventoryPage(), item => item.Kind == Potion.Name && item.Star == new Star(2));
    }

    [Fact]
    public void WhereASkillIsPickedEachOfTheirsIsAWay()
    {
        TestGame game = New(new Key<Fort.BuildingKind>("warehouse"));
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking");
        game.Do(change => change.GiveItem(new(AnyStar, game.Now.Def(AnyStar).Stars[^1])));
        UserView user = game.Now.UsersOf(game.Now.InventoryPage().First(item => item.Kind == AnyStar.Name)).First(one => one.Who.Unit == ann);
        Assert.Equal(game.Now.SkillsOf(ann).Keys.Order(), user.Ways.Select(way => way.Skill!.Value).Order());
        Assert.All(user.Ways.Where(way => way.WhyNot is null), way => Assert.NotEmpty(way.May));
    }

    [Theory]
    [InlineData("attribute-trade", 2)]
    [InlineData("risky-star", 1)]
    [InlineData("book-of-random-skill", 1)]
    [InlineData("add-craft-skill", 1)]
    public void WhatCameOfItIsToldFromBeforeAndAfter(string kind, int came)
    {
        TestGame game = New(new Key<Fort.BuildingKind>("warehouse"));
        for (int i = 0; i < 6; i++) game.Joins(Standing.Merc, "cooking");
        ItemKind def = game.Now.Def(new Key<ItemKind>(kind));
        game.Do(change => change.GiveItem(new(def.Key, def.Stars.Count == 0 ? null : def.Stars[^1])));
        UseWay way = game.Now.UsersOf(game.Now.InventoryPage().First(item => item.Kind == kind)).First(one => one.WhyNot is null).Ways[0];
        BeforeUse? before = game.Now.BeforeUse(way);
        game.Must(way.Does);
        Assert.True(way.May.Count > came);
        Assert.Equal(came, game.Now.WhatCame(before, way).Count);
    }
}
