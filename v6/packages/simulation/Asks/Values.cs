using System.Text.Json.Serialization;
using Misfits.Core;

namespace Misfits.Asks;

/// <summary>Which of the player's three switches a kind of request belongs to, or none: it waits for a button.</summary>
public enum AskSwitch { Button, QuestStories, WhatPeopleSay, NamesAndDescriptions }

/// <summary>
/// One kind of request: what the AI is told and may choose from. Each module adds its own kinds with Says. What an answer to it looks like follows from it,
/// and an answer is checked against it and nothing else.
/// </summary>
public abstract record Dealt
{
    public abstract AskSwitch Switch { get; }

    /// <summary>Whoever asks takes the answer into their own keeping, and has words of their own until then: a person's life story. So nothing written stands by here.</summary>
    public virtual bool IsKeptByAsker => Switch == AskSwitch.Button;

    /// <summary>Every field of an answer, with its check.</summary>
    public abstract IEnumerable<Field> Form();
}

/// <summary>One field with what it says: one text, or several where the field is a list.</summary>
/// <param name="Texts">Written ones are texts by their key, so they are in the player's language; the AI's own are words as they came.</param>
[method: JsonConstructor]
public sealed record Filled(string Field, Seq<Said> Texts)
{
    public Filled(string field, params ReadOnlySpan<Said> texts) : this(field, Seq.Of(texts)) { }
}

/// <summary>One field as the AI answered it, not checked yet.</summary>
[method: JsonConstructor]
public sealed record Reply(string Field, Seq<string> Texts)
{
    public Reply(string field, params ReadOnlySpan<string> texts) : this(field, Seq.Of(texts)) { }
}

/// <summary>For which week something is asked: what is shown only after the end of this week has a round longer.</summary>
public enum AskedFor { ThisRound, NextRound }
