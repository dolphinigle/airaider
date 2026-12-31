using System.Text.Json;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.People;
using Misfits.Modules;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Views;
using Xunit;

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
            .. reading.Defs<Skill>().Select(of => Signs.Of(of.Key)),
            .. reading.Defs<AttributeKind>().Select(of => Signs.Of(of.Key)),
            .. reading.Defs<BuildingKind>().Select(of => Signs.Of(of.Key)),
            .. reading.Defs<Units.People>().Select(of => Signs.Of(of.Key)),
            .. from gender in genders from of in reading.Defs<Background>() select Signs.Of(new MarkView(MarkKind.Background, of.Key.Name, reading.NameOf(of.Key)), gender),
            .. from gender in genders from of in reading.Defs<Style>() select Signs.Of(new MarkView(MarkKind.Style, of.Key.Name, reading.NameOf(of.Key)), gender),
            .. from gender in genders from of in reading.Defs<Trait>() from kind in new[] { of.Group is TraitGroup.Personality or TraitGroup.Mood ? MarkKind.Character : MarkKind.Body } select Signs.Of(new MarkView(kind, of.Key.Name, reading.NameOf(of.Key)), gender),
            .. new[] { "idle", "in-a-sickbed", "on-vacation", "hurt", "merc", "thrall", "on-a-quest", "captive", "trained-captive", "in-the-squad" }.Select(of => Signs.Is + of),
            .. new[] { "morale", "terror", "gold", "experience", "work", "obedience" }.Select(of => Signs.Numbers + of),
            "time/weeks-left", "time/calendar",
        ];
        Assert.Equal([], used.Except(drawn));
    }
}
