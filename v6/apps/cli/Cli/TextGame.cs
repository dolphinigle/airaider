using Misfits.Content;
using Misfits.Core;
using Misfits.Session;

namespace Misfits.Cli;

/// <summary>What the text game is made of. The tests give it a tiny made-up game, the program the real one.</summary>
/// <param name="EndWeek">The command that plays a week.</param>
internal sealed record TextGameParts(Rules Rules, Teller Teller, Seq<Page> Pages, Type? EndWeek, Profile Profile, SessionPlace Place);

/// <summary>The whole game typed: a line in, a page out. It uses the session as the picture game does, and works nothing out.</summary>
internal sealed class TextGame(TextGameParts parts, GameSession session) : IDisposable
{
    private const string Help = """
        <page> <what>       opens a page
        <number>            presses that button
        <command> <what>    sends a command whole
        if <button or command>   shows what would change
        again               the page once more; "now" doesn't wait for slow numbers; "exact" shows them whole, or rounded again
        save <title>, saves, load <number>
        """;
    private GameSession _session = session;
    private Opened? _open;
    private IReadOnlyList<Choice> _buttons = [];
    private bool _isExact;

    private sealed record Opened(Page Page, object Key, string Title);

    public string Do(string line)
    {
        try
        {
            IReadOnlyList<string> words = WordReader.Split(line);
            return string.Join('\n', words.Count == 0 ? Show(waits: true) : Obey(words[0], [.. words.Skip(1)]));
        }
        catch (NotUnderstood fault) { return fault.Message; }
        catch (UnreadableSave fault) { return fault.Message; }
        catch (Exception fault) { return $"ERROR: {(fault.InnerException ?? fault).Message}\nReport: {_session.Report(fault)}"; }
    }

    public void Dispose() => _session.Dispose();

    private IEnumerable<string> Obey(string word, IReadOnlyList<string> rest)
    {
        switch (word)
        {
            case "help": return [Help, "Pages: " + string.Join(", ", parts.Pages.Select(page => page.Name))];
            case "again": return Show(waits: true);
            case "now": return Show(waits: false);
            case "exact":
                _isExact = !_isExact;
                return Show(waits: true);
            case "if": return WhatIf(Command(rest));
            case "save": return [_session.Save(string.Join(' ', rest)) is { } no ? Say(no) : "Saved."];
            case "saves": return Saves().Select((save, at) => $"{at + 1}  {(save.About is { } about ? $"{about.Game.Company}, week {about.Game.Week}, {about.Title} ({Printer.Plain(about.Kind.ToString())})" : $"{save.Path}: {save.Fault}")}");
            case "load": return Load(rest);
        }
        if (parts.Pages.FirstOrDefault(page => page.Name == word) is not { } found) return Send(Command([word, .. rest]));
        _open = new(found, Reader(rest).ReadAll(found.Key), string.Join(' ', [word, .. rest]));
        return Show(waits: true);
    }

    private WordReader Reader(IReadOnlyList<string> words) => new(_session.Reading, parts.Teller, words);

    private Command Command(IReadOnlyList<string> words)
    {
        if (words.Count == 0) throw new NotUnderstood("Which? A button's number or a command.");
        if (int.TryParse(words[0], out int number))
            return number >= 1 && number <= _buttons.Count ? _buttons[number - 1].Command : throw new NotUnderstood($"There is no button {number} here.");
        return parts.Rules.All.KindNamed(words[0]) is { } kind && kind.IsSubclassOf(typeof(Command))
            ? (Command)Reader([.. words.Skip(1)]).ReadAll(kind)
            : throw new NotUnderstood($"'{words[0]}' is no page and no command. Type help.");
    }

    private IEnumerable<string> Send(Command command)
    {
        Result result = command.GetType() == parts.EndWeek ? PlayWeek(command) : _session.Do(command);
        if (result.Refused is { } no) return ["Not possible: " + Say(no)];
        return [.. Told(_session.Reading, result.Facts), .. _open is null ? ["Done."] : Show(waits: true)];
    }

    private Result PlayWeek(Command command)
    {
        if (_session.BeginWeek(command) is { } no) return new(_session.Reading.State, no, []);
        Result? week;
        while ((week = _session.Week) is null) Thread.Sleep(1);
        _session.ArriveHome();
        return week;
    }

    /// <summary>The page before and after, and only the lines that differ: the same preview as dragging gives.</summary>
    private IEnumerable<string> WhatIf(Command command)
    {
        Reading now = _session.Reading;
        if (now.Refuse(command) is { } no) return ["Not possible: " + Say(no)];
        if (now.ThrowsDice(command)) return ["Dice decide this: nobody can see it beforehand."];
        IReadOnlyList<string> before = LinesOf(now);
        (IReadOnlyList<string> after, IReadOnlyList<string> told) = now.If(command, then => (LinesOf(then.Now), Told(then.Now, then.Facts))).Found;
        string[] changes = [.. Less(before, after).Select(line => "- " + line), .. Less(after, before).Select(line => "+ " + line), .. told];
        return changes.Length == 0 ? ["Nothing here would change."] : changes;

        IReadOnlyList<string> LinesOf(Reading reading) => _open is { } open ? new Printer(reading, parts.Teller, _isExact).Lines(open.Title, open.Page.View(reading, open.Key)) : [];
    }

    private static List<string> Less(IReadOnlyList<string> all, IReadOnlyList<string> without)
    {
        List<string> left = [.. all];
        foreach (string line in without) left.Remove(line);
        return left;
    }

    private IReadOnlyList<string> Told(Reading reading, Seq<Fact> facts)
    {
        Printer printer = new(reading, parts.Teller, _isExact);
        return [.. facts.Select(fact => "* " + printer.Told(fact))];
    }

    private IEnumerable<string> Show(bool waits)
    {
        if (_open is not { } open) return ["No page is open. Type help."];
        Printer printer = new(_session.Reading, parts.Teller, _isExact);
        List<string> lines = [.. printer.Lines(open.Title, open.Page.View(_session.Reading, open.Key))];
        _buttons = printer.Buttons;
        lines.InsertRange(1, open.Page.Slow(_session, open.Key, waits, printer.Short));
        if (_session.SaveFault is { } fault) lines.Add($"The game could not be saved: {fault}");
        return lines;
    }

    private IReadOnlyList<FoundSave> Saves() => new Saves(parts.Place.SaveFolder).All();

    private IEnumerable<string> Load(IReadOnlyList<string> words)
    {
        IReadOnlyList<FoundSave> all = Saves();
        if (words is not [var word] || !int.TryParse(word, out int number) || number < 1 || number > all.Count) throw new NotUnderstood("Which? \"saves\" lists them with their numbers.");
        GameSession loaded = GameSession.Open(parts.Rules, all[number - 1].Path, parts.Profile, parts.Place);
        _session.Dispose();
        (_session, _open, _buttons) = (loaded, null, []);
        return ["Loaded."];
    }

    private string Say(Refusal refusal) => parts.Teller.Tell(_session.Reading, refusal.Why);
}
