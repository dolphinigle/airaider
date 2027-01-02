using System.Text.Json;
using Misfits.Asks;
using Misfits.Core;
using Xunit;

namespace Misfits.Contracts.Tests;

/// <summary>The same test answers the server reads (ts/samples.test.ts): both must find the same fields good, and the same words in them.</summary>
public sealed class SamplesTests
{
    private sealed record Sample(AiRequest Request, IReadOnlyList<Answered> Answers);
    private sealed record Answered(string About, IReadOnlyDictionary<string, IReadOnlyList<string>> Answer, IReadOnlyDictionary<string, IReadOnlyList<string>> Counts, IReadOnlyList<string> Bad);

    private static readonly JsonSerializerOptions Json = new() { PropertyNameCaseInsensitive = true };

    public static TheoryData<string> All => [.. Directory.EnumerateFiles(Path.Combine(AppContext.BaseDirectory, "samples")).Select(path => Path.GetFileNameWithoutExtension(path)).Order()];

    [Theory]
    [MemberData(nameof(All))]
    public void TheGameFindsTheSameFieldsGoodAsTheServer(string name)
    {
        (AiRequest request, IReadOnlyList<Answered> answers) = Read(name);
        Field[] fields = [.. request.Fields.Select(FieldOf)];
        foreach (Answered one in answers)
        {
            Dictionary<string, Seq<string>?> found = fields.ToDictionary(field => field.Name, field => field.Checked(one.Answer.GetValueOrDefault(field.Name, []).ToSeq()));
            Assert.Equal(one.Bad, fields.Select(field => field.Name).Where(field => found[field] is null));
            foreach ((string field, IReadOnlyList<string> counts) in one.Counts) Assert.Equal(counts, found[field]!);
        }
    }

    [Theory]
    [MemberData(nameof(All))]
    public void WhatAFieldTellsOfItselfIsWhatTheServerIsTold(string name)
    {
        foreach (FieldForm told in Read(name).Request.Fields)
        {
            Asks.FieldForm own = FieldOf(told).Form;
            Assert.Equal((told.Name, $"{told.Sort}", told.Longest, told.Shortest, told.Words, told.NoDigits ?? false, told.Most), (own.Name, $"{own.Sort}", own.Longest, own.Shortest, own.Words, own.HasNoDigits, own.Most));
            Assert.Equal(told.Of ?? [], own.Of);
            Assert.Equal(told.Speakers ?? [], own.Speakers);
        }
    }

    [Fact]
    public void WhatIsDealtCanBeReadAndWritten()
    {
        JsonElement dealt = Read("event").Request.Dealt;
        EventDealt read = dealt.Deserialize<EventDealt>()!;
        Assert.Equal((PersonStanding.Thrall, "Edvardt Garnas"), (read.People[0].Standing, read.Speaker!.Who.Name));
        Assert.True(JsonElement.DeepEquals(dealt, JsonSerializer.SerializeToElement(read)));
    }

    private static Sample Read(string name) => JsonSerializer.Deserialize<Sample>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "samples", name + ".json")), Json)!;

    private static Field FieldOf(FieldForm told)
    {
        int longest = (int)(told.Longest ?? int.MaxValue), words = (int)(told.Words ?? 3), most = (int)(told.Most ?? int.MaxValue);
        Seq<string> of = (told.Of ?? []).ToSeq();
        return told.Sort switch
        {
            FieldFormSort.Text => Field.Text(told.Name, longest, (int)(told.Shortest ?? 1), (int)(told.Words ?? int.MaxValue), told.NoDigits != true, (told.Speakers ?? []).ToSeq()),
            FieldFormSort.Texts => Field.Texts(told.Name, longest, most),
            FieldFormSort.Name => Field.NameOf(told.Name, longest, words),
            FieldFormSort.Names => Field.NamesOf(told.Name, most, longest, words),
            FieldFormSort.OneOf => Field.OneOf(told.Name, of),
            FieldFormSort.SomeOf => Field.SomeOf(told.Name, of, (int)(told.Least ?? 1), most),
            FieldFormSort.Nearest => Field.NameFrom(told.Name, of),
            FieldFormSort.AsItIs => Field.AsItIs(told.Name, longest),
            _ => throw new ArgumentOutOfRangeException(nameof(told), told.Sort, "No sample has it."),
        };
    }
}
