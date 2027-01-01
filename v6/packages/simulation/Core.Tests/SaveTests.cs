using System.Collections.Immutable;
using System.Text;
using System.Text.Json;
using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Core.Tests;

public sealed class SaveTests
{
    private readonly record struct Pair(Id<Unit> One, Id<Unit> Other) : IComparable<Pair>
    {
        public int CompareTo(Pair other) => One == other.One ? Other.CompareTo(other.Other) : One.CompareTo(other.One);
    }

    private sealed record Tie(int Status, Whom Who, Line Why, Seq<Fact> History, ImmutableSortedSet<string> Tags)
    {
        public bool IsGood => Status > 0;
    }

    private sealed record Remember(int Status) : Command;

    /// <summary>A table by pairs, with everything in its rows that a state may hold.</summary>
    private sealed class Memory : Module
    {
        private static readonly TablePen<Pair, Tie> Pen = new("ties", 1);
        public static readonly Table<Pair, Tie> Ties = Pen.Table;

        public override void Add(Registry to)
        {
            to.Part(Ties);
            to.Command<Remember>((_, _) => null, (change, remember) => change.Put(
                Pen,
                new(Game.Ann, new(remember.Status)),
                new(remember.Status, new ThatUnit(Game.Ben), Line.Of("why", ("what", Amount.Of(3))), [new UnitLeft(Game.Cid), new Made(Game.Kitchen, "bread", 0)], ["b", "a"])));
        }
    }

    private static readonly Seq<Command> Played =
        [new GiveJob(Game.Ann, Game.Kitchen), new Remember(0), new EndWeek(), new GiveJob(Game.Cid, Game.Smithy), new Rename(Game.Ann, "Änn \"the\" <Cook>"), new EndWeek(), new Dismiss(Game.Ben), new Remember(-4)];

    [Fact]
    public void SavedAndLoadedIsTheSameGame()
    {
        Game game = Play(Played);
        byte[] file = game.Rules.Save(game.State);
        GameState loaded = game.Rules.Load(file);
        Assert.Equal(Encoding.UTF8.GetString(file), Encoding.UTF8.GetString(game.Rules.Save(loaded)));
        Reading again = game.Rules.Read(loaded);
        Assert.Equal(game.Reading.Of(Memory.Ties).Values.Select(tie => tie.Why), again.Of(Memory.Ties).Values.Select(tie => tie.Why));
        Assert.Equal(game.Must(new EndWeek()).Facts, game.Rules.Apply(again, new EndWeek()).Facts);
        Assert.Equal(game.Rules.Save(game.State), game.Rules.Save(again.State));
    }

    [Fact]
    public void AGameIsPlayedAgainFromItsSeedAndItsCommands()
    {
        Game first = Play(Played);
        string commands = JsonSerializer.Serialize(Played, first.Rules.Form);
        Game second = Play(JsonSerializer.Deserialize<Seq<Command>>(commands, first.Rules.Form)!);
        Assert.Equal(first.Rules.Save(first.State), second.Rules.Save(second.State));
    }

    [Theory]
    [InlineData("\"ties\":{\"form\":1", "\"ties\":{\"form\":2", "'ties' is saved in form 2; this build knows form 1")]
    [InlineData("\"ties\":", "\"tiez\":", "no 'ties'")]
    [InlineData("\"parts\":{", "\"parts\":{\"zoo\":{\"form\":1,\"rows\":[]},", "doesn't know 'zoo'")]
    [InlineData("\"tier\":", "\"tear\":", "damaged")]
    [InlineData("\"seed\":", "\"seed", "damaged")]
    public void ASaveThatCannotBeOpenedSaysWhy(string was, string isNow, string says)
    {
        Game game = Play(Played);
        string file = Encoding.UTF8.GetString(game.Rules.Save(game.State));
        Assert.Contains(was, file);
        Assert.Contains(says, Assert.ThrowsAny<UnreadableSave>(() => game.Rules.Load(Encoding.UTF8.GetBytes(file.Replace(was, isNow)))).Message);
    }

    [Fact]
    public void HalfASaveIsDamaged()
    {
        Game game = Play(Played);
        byte[] file = game.Rules.Save(game.State);
        Assert.Throws<UnreadableSave>(() => game.Rules.Load(file.AsMemory(0, file.Length / 2)));
    }

    private static Game Play(Seq<Command> commands)
    {
        Game game = new(new LanguageModule(), new Memory());
        foreach (Command command in commands) game.Must(command);
        return game;
    }
}
