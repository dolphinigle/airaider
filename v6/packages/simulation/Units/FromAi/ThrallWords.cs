using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>How somebody speaks as a thrall, and what they say.</summary>
public sealed record ThrallWordsDealt(Described Who, Wanted Wanted) : AboutOne(Who)
{
    public override AskSwitch Switch => AskSwitch.WhatPeopleSay;

    public override IEnumerable<Field> Form() => Wanted.Form();

    internal override void Take(Change change, Id<Unit> unit, Request answered) => Wanted.Take(change, unit, answered);
}

public static class ThrallWords
{
    /// <summary>For somebody who is to become a thrall, or bears it otherwise now. Until it is answered they have the lines of their disposition.</summary>
    public static void AskThrallWords(this Change change, Id<Unit> unit) =>
        change.Ask(unit, new ThrallWordsDealt(change.Now.Describe(unit), Wanted.Of(change.Now, unit, text => text.Part == TextPart.Speech, Standing.Thrall)));

    /// <summary>What the AI let them say was said by who they were.</summary>
    internal static void ForgetHowTheySpoke(this Change change, Id<Unit> unit)
    {
        if (change.Now.RequestOf<ThrallWordsDealt>(new OneUnit(unit)) is { } open) change.CloseRequest(open.Id);
        change.DropFromAi(unit, text => text.Part == TextPart.Speech, lines: true);
    }
}
