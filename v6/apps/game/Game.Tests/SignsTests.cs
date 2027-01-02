using System.Text.Json;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Game.Asked;
using Misfits.Items;
using Misfits.Modules;
using Misfits.Quests;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Views;
using Xunit;
using Signs = Misfits.Game.People.Signs;

namespace Misfits.Game.Tests;

public sealed class SignsTests
{
    /// <summary>A new skill, trait or building without its woodcut is found here and not by whoever meets it.</summary>
    [Fact]
    public void EverythingAPersonIsOrHasHasItsWoodcut()
    {
        using FileStream file = File.OpenRead(Path.Combine(TestGame.Folder, "..", "tools", "media", "names", "icons.json"));
        HashSet<string> drawn = [.. JsonSerializer.Deserialize<Dictionary<string, string>>(file)!.Keys];
        Reading reading = new TestGame(GameModules.All()).Now;
        Gender[] genders = Enum.GetValues<Gender>();
        IEnumerable<string> used =
        [
            .. genders.Select(Signs.Of),
            .. reading.Defs<QuestCondition>().Select(of => Signs.Of(of.Key)),
            .. reading.Defs<Skill>().Select(of => Signs.Of(of.Key)),
            .. reading.Defs<AttributeKind>().Select(of => Signs.Of(of.Key)),
            .. reading.Defs<BuildingKind>().Select(of => Signs.Of(of.Key)),
            .. reading.Defs<Units.People>().Select(of => Signs.Of(of.Key)),
            .. from gender in genders from of in reading.Defs<Background>() select Signs.Of(new MarkView(MarkKind.Background, of.Key.Name, reading.NameOf(of.Key)), gender),
            .. from gender in genders from of in reading.Defs<Style>() select Signs.Of(new MarkView(MarkKind.Style, of.Key.Name, reading.NameOf(of.Key)), gender),
            .. from gender in genders from of in reading.Defs<Trait>() from kind in new[] { of.Group is TraitGroup.Personality or TraitGroup.Mood ? MarkKind.Character : MarkKind.Body } select Signs.Of(new MarkView(kind, of.Key.Name, reading.NameOf(of.Key)), gender),
            .. new[] { "idle", "in-a-sickbed", "on-vacation", "hurt", "merc", "thrall", "on-a-quest", "captive", "trained-captive", "in-the-squad" }.Select(of => Signs.Is + of),
            .. new[] { "morale", "terror", "gold", "experience", "work", "obedience" }.Select(of => Signs.Numbers + of),
            .. reading.Defs<Move>().Select(of => FightSigns.Of(of.Key)),
            .. reading.Defs<Mod>().Select(of => FightSigns.Of(of.Key)),
            .. reading.Defs<DamageKind>().Select(of => "damage-types/" + of.Key),
            .. reading.Defs<BattleItem>().Select(of => "battle-items/" + of.Key),
            .. reading.Defs<FoeMod>().Select(of => FightSigns.Of(of.Key)),
            "time/weeks-left", "time/calendar",
        ];
        Assert.Equal([], used.Except(drawn));
    }

    /// <summary>The woodcut behind somebody's own page (D-1103 point 4241).</summary>
    [Fact]
    public void EverybodyHasADrawingOnTheirPaper()
    {
        string folder = Path.Combine(TestGame.Folder, "..", "..", "..", "assets", "v6", "paper-drawings");
        if (!Directory.Exists(folder)) return; // The pictures have a repo of their own, which a builder may not have.
        HashSet<string> drawn = [.. Directory.EnumerateFiles(folder, "*.webp", SearchOption.AllDirectories).Select(file => Path.GetRelativePath(folder, file)[..^5].Replace('\\', '/'))];
        Reading reading = new TestGame(GameModules.All()).Now;
        string[] does = [.. reading.Defs<Style>().Select(style => Signs.DrawingOf(style.Key, default)), .. reading.Defs<Skill>().Where(skill => skill.Group != SkillGroup.Combat).Select(skill => Signs.DrawingOf(null, skill.Key))];
        string[] who = [.. from people in reading.Defs<Units.People>() from gender in Enum.GetValues<Gender>() select Signs.DrawingOf(people.Key, gender)];
        Assert.Equal([], (from one in who from doing in does select $"{one}/{doing}").Except(drawn));
    }

    [Fact]
    public void EveryKindOfEnemyHasItsPicture()
    {
        string folder = Path.Combine(TestGame.Folder, "..", "..", "docs", "img", "concept-art", "enemy-type-icons");
        Assert.Equal([], new TestGame(GameModules.All()).Now.Defs<EnemyKind>().Select(of => of.Key.Name).Except(Directory.GetFiles(folder).Select(Path.GetFileNameWithoutExtension)));
    }
}
