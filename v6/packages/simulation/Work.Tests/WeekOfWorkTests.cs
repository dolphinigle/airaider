using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;
using static Misfits.Work.Tests.WorkGame;

namespace Misfits.Work.Tests;

public sealed class WeekOfWorkTests
{
    private static readonly Key<UpgradeKind> Manure = new("farm/manure-cart");

    [Theory]
    [InlineData(2.63, 0, 16.80, 160)]
    [InlineData(2.62, 2.62, 11.54, 110)]
    public void AToggleTakesAllItNeedsOrDoesntRun(double fertilizer, double left, double vegetables, int percent)
    {
        TestGame game = With(Farm, 2, Manure);
        game.Works(Farmer, 3);
        game.Hold(("fertilizer", fertilizer));
        Assert.Equal(Share.Percent(percent), game.Now.EffectivenessOf(Farm).Total);
        Seq<Fact> facts = game.Run();
        Assert.Equal((Much(left), Much(vegetables)), (game.Held("fertilizer"), game.Held("vegetables")));
        Assert.Equal(left > 0 ? 1 : 0, facts.OfType<ToggleStarved>().Count());
        // There or not, this much was needed.
        Assert.Equal(Much(2.63), game.Now.ThisWeek(Holdings.Of(new("fertilizer"))).Wanted);
    }

    [Fact]
    public void AToggleIsPaidOnlyForWorkTheTilesTake()
    {
        TestGame game = With(Farm, 2, Manure);
        game.Works(Farmer, 3);
        game.Paints(Farm, "vegetables", null);
        game.Hold(("fertilizer", 100));
        game.Run();
        Assert.Equal((Much(98.68), Much(8.40)), (game.Held("fertilizer"), game.Held("vegetables")));
    }

    [Fact]
    public void WithoutWorkNothingIsUsed()
    {
        TestGame game = With(Farm, 2, Manure);
        game.Hold(("fertilizer", 100));
        Assert.Empty(game.Run().OfType<ToggleStarved>());
        Assert.Equal(Much(100), game.Held("fertilizer"));
    }

    [Theory]
    [InlineData("GoodsMade", -10_000, 4.72, 2.00)]
    [InlineData("OutputTimes", 100_000, 10.50, 4.00)]
    public void TheLandChangesTheGoodsAndAnEventAllThatComesOut(string stat, int share, double aTile, double output)
    {
        TestGame game = Bent(stat, share, Farm);
        game.Works(Farmer, 3);
        Assert.Equal((Much(aTile), Much(output)), (game.TilesOf(Farm)[0].Makes, game.Now.TurnOf(Farm)!.Output));
    }

    [Fact]
    public void ABuildingWhereNobodyHasAJobWorksAlone()
    {
        TestGame game = New();
        game.Run();
        Assert.Equal(Much(1), game.Now.Output(new("war-room")));
    }

    [Fact]
    public void WhatCameOfAWeekStaysWhenPeopleAreMoved()
    {
        TestGame game = With(Library, 2);
        Id<Unit> ann = game.Works(new(Library, "librarian"), 3);
        Assert.Contains(new Worked(ann, Library, Much(2.2)), game.Run());
        game.Must(new TakeOffJob(ann));
        Assert.Equal((Much(2.2), new WorkerPart(ann, new("lore"), Much(2.2))), (game.Now.Output(Library), game.Now.PartOf(ann)));
        Assert.Equal(Much(0), game.Now.TurnOf(Library)!.Output);
        game.Run();
        Assert.Null(game.Now.PartOf(ann));
    }

    [Fact]
    public void AtHomeCountsWhoeverIsAwayAndTheTogglesTheyWouldNeed()
    {
        Key<UpgradeKind> toggle = new("library/copy-desks");
        TestGame game = With(Library, 2, toggle);
        Id<Unit> ann = game.Works(new(Library, "librarian"), 3);
        game.Hold((game.Now.Def(toggle).Good!.Value.Name, 100));
        game.Run();
        Assert.Equal((Much(3.2), Much(3.2)), (game.Now.Output(Library), game.Now.OutputAtHome(Library)));
        game.Do(change => change.SetDuty(ann, new(DutyKind.OnQuest)));
        game.Run();
        Assert.Equal((Much(0), Much(3.2)), (game.Now.Output(Library), game.Now.OutputAtHome(Library)));
    }

    [Fact]
    public void AWeekAtAJobTeachesAWeekOfItsSkill()
    {
        TestGame game = New(Farm);
        Id<Unit> ann = game.Works(Farmer, 3), bob = game.Works(Laborer, 1);
        game.Do(change => change.SetDuty(bob, new(DutyKind.OnQuest)));
        game.Run();
        XpGained learned = Assert.Single(game.Do(WorkModule.Learn).OfType<XpGained>());
        Assert.Equal((ann, new Key<Skill>("nature"), Teacher.Work), (learned.Unit, learned.Skill, learned.From));
        Assert.Equal(game.Now.XpOfAWeek(3) * 4, learned.Xp);
    }

    [Fact]
    public void ATeacherWorksAndLearnsWhereTheyTeach()
    {
        TestGame game = New(new Key<BuildingKind>("training-pit"), Farm);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 5);
        game.Do(change => change.SetDuty(ann, new(DutyKind.InLesson, Until: 1) { Teaches = new(new("training-pit"), new("melee")) }));
        game.Run();
        Assert.Equal(new WorkerPart(ann, new("melee"), Much(3)), game.Now.PartOf(ann));
        Assert.Equal(new("melee"), Assert.Single(game.Do(WorkModule.Learn).OfType<XpGained>()).Skill);
    }

    [Fact]
    public void ABedCostsTheFeeOfTheWorstWound()
    {
        TestGame game = New(Infirmary);
        Id<Unit> ann = game.Joins(Standing.Thrall);
        game.Do(change =>
        {
            change.Wound(change.Dice("test"), ann, Star.Of(1));
            change.Wound(change.Dice("test"), ann, Star.Of(2));
        });
        game.Must(new GiveJob(ann, new(Infirmary, "patient")));
        game.Hold(("gold", 80));
        Assert.Equal(Much(74), Assert.Single(game.Run().OfType<Treated>()).Fee);
        Assert.Equal((Much(6), 1), (game.Held("gold"), game.Now.WoundsOf(ann).Count));
        Assert.Equal(new TreatmentUnpaid(ann, Much(14)), Assert.Single(game.Run().OfType<TreatmentUnpaid>()));
        Assert.NotNull(game.Now.SeatOf(ann));
        game.Hold(("gold", 20));
        game.Run();
        Assert.Equal((Much(0), null), (game.Held("gold"), game.Now.SeatOf(ann)));
    }

    /// <summary>Somebody gives this building's number a share more or less.</summary>
    private static TestGame Bent(string stat, int share, Key<BuildingKind> building)
    {
        TestGame game = Company.With(new Giver(stat, new(share), building));
        game.Do(change => change.Build(building));
        return game;
    }

    private sealed class Giver(string stat, Share share, Key<BuildingKind> building) : Module
    {
        public override void Add(Registry to) => to.Gives((_, asked) => asked.Name == stat ? [new Bonus(Line.Of("test/bent"), new InBuilding(building)) { Share = share }] : []);
    }
}
