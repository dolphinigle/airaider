using System.Globalization;
using Misfits.Core;
using Misfits.Game.Fort.Page;

namespace Misfits.Game.Fort;

/// <summary>One fort made by hand, for its page to be looked at until Fort's rules give the true one (3.15): a middling company in autumn, 21 rooms.</summary>
internal static class HandMadeFort
{
    // Who does the work of each room comes from the accepted cast (E-0648 cast.txt); the rest are guests.
    private static readonly string[] Rooms =
    [
        "0 2 mage-tower 3 | orc-man/elemental-1 work, elf-woman/lightning-1 work, westerner-woman/elemental-1 work",
        "1 3 library 3 | westerner-man/lore-1 work, dragonkin-woman/melee-unorthodox-1 leisure",
        "2 3 war-room 3 | orc-woman/mining-1 talk, dragonkin-man/bow-1 idle, elf-man/mining-1 talk",
        "1 2 scriptorium 2 | elf-woman/lore-1 work, southerner-woman/lore-1 work, northerner-man/lore-1 work",
        "2 2 tailor 3 | elf-woman/tailoring-1 work, orc-man/tailoring-1 work, southerner-man/tailoring-1 work, catkin-woman/tailoring-1 work",
        "3 2 infirmary 2 | westerner-woman/doctor-1 work, orc-man/polearm-1 rest, elf-man/mining-2 rest",
        "0 1 shrine 2 | orc-man/faith-1 work, southerner-woman/faith-1 work, catkin-man/spirit-nature-1 work",
        "1 1 smithy 4 | westerner-woman/smithing-1 work, easterner-man/smithing-1 work, northerner-man/smithing-1 work, dragonkin-man/smithing-1 work",
        "2 1 guild-hall 3 | easterner-woman/leadership-1 work, orc-woman/mining-2 talk, wolfkin-man/crafting-1 leisure",
        "3 1 dormitory 2 | wolfkin-man/athletics-1 work, orc-woman/mining-3 rest, northerner-man/fae-1 rest, southerner-woman/cooking-2 rest",
        "4 1 apothecary 2 | easterner-man/doctor-1 work, elf-woman/doctor-1 work, dragonkin-woman/doctor-1 work",
        "0 0 pasture 2 | elf-woman/animal-handling-1 work, dragonkin-man/animal-handling-1 work, orc-man/animal-handling-1 work",
        "1 0 kitchen 3 | orc-man/cooking-1 work, southerner-woman/cooking-1 work, easterner-man/cooking-1 work, elf-woman/cooking-1 work, westerner-woman/cooking-1 work",
        "2 0 gate 3 | orc-man/polearm-2 idle, elf-woman/bow-1 idle",
        "3 0 training-ground 3 | westerner-man/single-weapon-1 windup, orc-woman/two-handed-heavy-1 attack, elf-woman/dual-wield-1 windup",
        "4 0 hunter-s-lodge 1 | southerner-man/survival-1 work, easterner-woman/survival-1 work, elf-man/survival-1 work",
        "1 -1 brewery 2 | southerner-woman/roguery-1 work, orc-woman/roguery-1 work, elf-woman/roguery-1 work",
        "2 -1 tavern 3 | southerner-woman/roguery-2 work-b, orc-man/athletics-3 leisure, dragonkin-woman/negotiation-1 leisure, easterner-man/crafting-2 leisure, westerner-woman/intimidation-6 leisure",
        "3 -1 workshop 2 | catkin-woman/crafting-1 work, westerner-woman/crafting-1 work, southerner-man/crafting-1 work",
        "2 -2 prison 2 | orc-man/thrall-mining-1 rest, elf-woman/thrall-lore-1 rest, wolfkin-man/thrall-smithing-1 rest",
        "1 -2 mine 2 | easterner-man/mining-1 work, dragonkin-woman/mining-1 work, northerner-man/mining-1 work, orc-woman/mining-4 work",
    ];

    // Name | look | half stars, level, Nature | best at | works in | thrall, hurt or idle
    private static readonly string[] People =
    [
        "Rusk | northerner-man/mining-1 | 8 12 9 | Melee | mine", "Nia | elf-woman/animal-handling-1 | 8 11 8 | Magic | pasture", "Hesk | orc-man/animal-handling-1 | 5 9 7 | Melee | pasture",
        "Ama | southerner-woman/cooking-1 | 6 9 7 | Crafts | kitchen", "Pell | dragonkin-man/animal-handling-1 | 4 8 6 | Melee | pasture", "Mira | elf-woman/survival-1 | 4 8 6 | Ranged | hunter-s-lodge",
        "Odo | southerner-man/survival-1 | 3 7 5 | Ranged | hunter-s-lodge", "Dagna | easterner-woman/survival-1 | 5 7 5 | Ranged | hunter-s-lodge", "Torv | orc-man/thrall-mining-1 | 2 6 4 | Melee | | thrall",
        "Tamsin | westerner-woman/elemental-1 | 7 10 4 | Magic | mage-tower", "Garrow | dragonkin-woman/doctor-1 | 4 6 3 | Magic | apothecary", "Bram | orc-man/polearm-1 | 4 7 2 | Melee | infirmary | hurt",
        "Sigrid | westerner-woman/smithing-1 | 10 14 3 | Crafts | smithy", "Vosk | easterner-man/smithing-1 | 3 6 2 | Crafts | smithy", "Lene | elf-woman/tailoring-1 | 4 6 2 | Crafts | tailor",
        "Brann | northerner-man/smithing-1 | 6 8 1 | Melee | smithy", "Ysolde | elf-woman/lightning-1 | 5 8 1 | Magic | mage-tower", "Corr | wolfkin-man/thrall-smithing-1 | 2 4 1 | Melee | | thrall",
        "Halla | orc-woman/roguery-1 | 4 5 1 | Melee | brewery", "Fenn | westerner-man/lore-1 | 2 5 1 | Magic | library", "Iska | catkin-woman/crafting-1 | 6 7 1 | Crafts | workshop",
        "Marro | easterner-man/crafting-2 | 2 4 0 | Crafts | | idle", "Tova | southerner-woman/faith-1 | 3 5 0 | Magic | shrine", "Wenna | elf-woman/lore-1 | 4 4 0 | Magic | scriptorium",
        "Ost | elf-woman/thrall-lore-1 | 2 3 0 | Magic | | thrall", "Rhea | easterner-woman/leadership-1 | 8 10 0 | Melee | guild-hall", "Juno | orc-woman/two-handed-heavy-1 | 7 9 0 | Melee | training-ground",
        "Kell | westerner-man/single-weapon-1 | 5 6 0 | Melee | training-ground",
    ];

    // Building, its tier | good stock change needed
    private static readonly string[] Makers =
    [
        "farm 3 | grain 84 12 40, vegetables 46 -6 28, fruit 31 4 12, flax 18 2 16, flowers 9 1 4", "pasture 2 | meat 38 5 20, milk 22 3 10, eggs 41 6 14, wool 12 -4 16", "work-yard 2 | wood 120 14 36, clay 44 6 10",
        "hunter-s-lodge 1 | hides 16 2 12, herbs 25 -3 18, fish 19 5 8, mushrooms 11 1 5", "mine 2 | iron 29 -8 34, coal 63 9 30, stone 71 10 12", "kitchen 3 | bread 58 7 30, soup 26 3 14, cheese 17 -2 8, roast 0 0 6, meal 33 5 20",
        "brewery 2 | beer 47 6 24, mead 14 1 6", "tailor 3 | basic-clothes 21 3 8, hats 9 1 3, cloak 6 0 2", "smithy 4 | iron-tools 23 2 9, armaments 13 -1 6, armour 4 1 2, chains 15 0 3", "workshop 2 | furniture 12 2 4, woodenware 18 1 6, candles 5 -3 12",
        "apothecary 2 | bandages 28 4 10, tea 16 1 6, salve 7 0 4", "alchemy-lab 2 | soap 19 2 9, dye 0 -2 4", "scriptorium 2 | parchment 22 3 8, ink 10 1 5",
    ];

    public static FortView View(Season season = Season.Autumn) => new(3, "forest", season, season == Season.Winter, [.. Rooms.Select(Room)],
    [
        new(new("catkin-woman/nature-1", "walk"), new(0, 1), .55f, GoesLeft: false),
        new(new("northerner-man/mining-2", "walk"), new(3, 0), .3f, GoesLeft: true),
        new(new("easterner-woman/survival-2", "walk-b"), new(1, 3), .4f, GoesLeft: false),
    ], new("sun-rays", "lark", "#2f6fc0", "#f0b52c", "#f7f2e6", 100));

    /// <summary>Week 14 as on the accepted picture (screens/fort-1-busy).</summary>
    public static FortPageView Page(Season season = Season.Autumn) => new(View(season),
        new(14, season, 2, 3, Amount.Of(1240), new(Amount.Of(46), Amount.Of(6), 2, 63, 83), Amount.Of(7), Amount.Of(1), 16, 18, new(Amount.Of(6), Amount.Of(-1), 3, 4, 12, 9), 2, 1),
        [
            new(Goes.Build), new(Goes.Goods), new(Goes.Quests, 3), new(Goes.People), new(Goes.Goals, 1), new(Goes.Newspaper), new(Goes.Captives), new(Goes.Market, 0, NeedsBuilding("market")),
            new(Goes.Inventory, 0, NeedsBuilding("warehouse")), new(Goes.Relics, 0, NeedsBuilding("reliquary")), new(Goes.Fortune, 2), new(Goes.Embassy, 0, NeedsBuilding("embassy")), new(Goes.WarRoom), new(Goes.Teaching),
            new(Goes.Journal), new(Goes.MailRoom, 0, Line.Of("fort-page/opens/mail-room")),
        ],
        new([.. Makers.Select(Maker)]), new("nature", Line.Of("units/skills/nature/name"), 40, [.. People.Select(Card)]), new("Forgotten Land", "Jason Shaw"));

    private static Line NeedsBuilding(string building) => Line.Of("fort-page/opens/building", ("building", NameOf(building, 1)));
    private static Line NameOf(string building, int tier) => Line.Of($"fort/buildings/{building}/tier-{tier}");
    private static int Number(string text) => int.Parse(text, CultureInfo.InvariantCulture);

    private static RoomView Room(string line)
    {
        string[] halves = line.Split(" | "), where = halves[0].Split(' ');
        return new(new(Number(where[0]), Number(where[1])), where[2], NameOf(where[2], Number(where[3])), Number(where[3]),
            [.. halves[1].Split(", ").Select(person => person.Split(' ')).Select(person => new FigureView(person[0], person[1]))]);
    }

    private static MakerView Maker(string line)
    {
        string[] halves = line.Split(" | "), building = halves[0].Split(' ');
        return new(building[0], NameOf(building[0], Number(building[1])),
            [.. halves[1].Split(", ").Select(good => good.Split(' ')).Select(good => new GoodView(good[0], Line.Of($"stock/goods/{good[0]}/name"), Number(good[1]), Number(good[2]), Number(good[3])))]);
    }

    private static CardView Card(string line)
    {
        string[] parts = [.. line.Split('|').Select(part => part.Trim())], numbers = parts[2].Split(' ');
        string state = parts.Length > 5 ? parts[5] : "";
        return new(parts[0], parts[1], Number(numbers[0]), Number(numbers[1]), Number(numbers[2]), Enum.Parse<Knack>(parts[3]), parts[4] == "" ? null : parts[4], state == "thrall", state == "hurt", state == "idle");
    }
}
