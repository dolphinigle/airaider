using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Week.Tests;

/// <summary>A company put together at random, and somebody who presses whatever can be pressed. The same number gives the same company.</summary>
internal sealed class PlayedByChance
{
    private const int Buildings = 9, People = 16, Presses = 50;
    private static readonly string[] Skills = ["nature", "cooking", "intimidation", "lore", "melee", "athletics"];

    private readonly Random _dice;

    public PlayedByChance(int number)
    {
        _dice = new(number);
        Game = Company.New();
        BuyingEverything();
        Game.Do(change =>
        {
            foreach (BuildingKind building in _dice.GetItems([.. change.Now.Defs<BuildingKind>()], Buildings).Distinct())
            {
                if (change.Now.Standing(building.Key) is not null) continue;
                Seq<Spot> places = change.Now.PlacesFor(building.Key);
                Spot where = places.Count > 0 && building.Stands == Stands.OnGround ? places[0] : change.Now.Openable().First(place => place.Floor < Spot.Ground);
                change.Place(building.Key, tier: _dice.Next(1, 5), where);
            }
        });
        for (int person = 0; person < People; person++) Game.JoinsPlain(person % 3 == 0 ? Standing.Thrall : Standing.Merc, Skills[_dice.Next(Skills.Length)], _dice.Next(1, 14));
    }

    public TestGame Game { get; }

    /// <summary>Changes many things and leaves a little of every good, too little of some.</summary>
    public void PlayAWeek()
    {
        BuyingEverything();
        for (int press = 0; press < Presses; press++) Press();
        Teach();
        Game.Hurt(Someone(), _dice.Next(3));
        while (Game.Now.OverManpower() > Amount.Zero) Game.Must(new TakeOffJob(Game.Now.Here().First(unit => Game.Now.SeatOf(unit) is { } seat && Game.Now.JobOf(seat)!.IsWork)));
        Game.Hold([("gold", _dice.Next(400)), .. Game.Now.Defs<Good>().Select(good => (good.Key.Name, _dice.Next(4) == 0 ? 0 : _dice.Next(1600) / 100.0))]);
    }

    private void BuyingEverything() => Game.Hold([("gold", 1_000_000), ("prestige", 1_000_000), .. Game.Now.Defs<Good>().Select(good => (good.Key.Name, 1_000_000.0))]);

    private Id<Unit> Someone() => Game.Now.Here()[_dice.Next(Game.Now.Here().Count)];

    private void Press()
    {
        Key<BuildingKind> building = Game.Now.Buildings()[_dice.Next(Game.Now.Buildings().Count)].Kind;
        Seq<Core.Choice> choices = _dice.Next(2) == 0 ? Game.Now.Choices(Someone()) : Game.Now.Choices(building);
        Core.Choice[] open = [.. choices.Where(choice => choice.Refused is null)];
        if (open.Length > 0) Game.Must(open[_dice.Next(open.Length)].Command);
    }

    private void Teach()
    {
        foreach (Id<Unit> teacher in Game.Now.Mercs())
            foreach (Key<Skill> skill in Game.Now.SkillsOf(teacher).Keys)
            {
                Command lesson = new Teach(Someone(), skill, teacher, Game.Now.SkillsOf(teacher)[skill].Level);
                if (Game.Now.Refuse(lesson) is null) Game.Must(lesson);
            }
    }
}
