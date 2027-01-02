using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.TestCompany;

/// <summary>A young company with one of everything that can lie in Fortune, as the concept picture has it: every kind, every star, every place it can come from.</summary>
public static class FullOfFinds
{
    private static readonly Key<Strength> Surely = new("guaranteed");

    public static TestGame New()
    {
        TestGame game = YoungCompany.New();
        game.Do(change =>
        {
            change.Build(new("inn"));
            Reading now = change.Now;
            Source quest = new(now.NameOf(now.Board()[0].Place), WeWereThere: true), inn = new(now.NameOf(new Key<BuildingKind>("inn")), WeWereThere: false) { Building = new("inn") },
                elves = new(Line.Of("factions/gift", ("faction", now.NameOf(new Key<Factions.Faction>("elven-woods")))), WeWereThere: false) { Giver = "elven-woods" }, prestige = new(Line.Of("prestige/rung", ("at", Amount.Of(143))), WeWereThere: false);
            change.AddCovered(new(FindKind.Recruit, Star.Highest) { HasMoreLeans = true, OneOf = [new("spirit")] }, prestige);
            change.AddCovered(new(FindKind.Captive, Star.Of(4)) { OneOf = [new("magic")] }, quest);
            change.AddCovered(new(FindKind.Relic, new(7)), elves);
            change.AddCovered(new(FindKind.Recruit, Star.Of(3)) { OneOf = [new("survival")] }, inn);
            change.AddCovered(new(FindKind.Chest, Star.Of(3)), quest);
            change.AddCovered(new(FindKind.Captive, Star.Of(2)) { Leans = [new PeopleLean(Surely, new("orc"))] }, quest);
            change.AddCovered(new(FindKind.Chest, Star.Highest), prestige);
            change.AddCovered(new(FindKind.Relic, Star.Lowest), elves);
            change.AddCovered(new(FindKind.Recruit, Star.Lowest), inn);
            change.AddCovered(new(FindKind.Recruit, Star.Of(2)) { OneOf = [new("cooking")] }, inn);
            change.AddCovered(new(FindKind.Chest, Star.Lowest), quest);
            change.AddCovered(new(FindKind.Captive, Star.Lowest), quest);
        });
        return game;
    }
}
