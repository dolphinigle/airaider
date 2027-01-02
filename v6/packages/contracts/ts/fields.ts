// The check of an answer's fields. It does what the game's own does (simulation/Asks/Field.cs); samples/ hold both to it.
import type { FieldForm } from './forms.ts';

const NotSaid = /[{}<>[\]_#|`\\]/;
const LatinName = /^[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F' .-]*$/;
const Quotes = [['"', '"'], ["'", "'"], ['“', '”'], ['‘', '’'], ['„', '“'], ['«', '»']] as const;
const LettersPerSlip = 4;

/** What of it counts, clean. None: the field stays as the game has it. */
export function checked(form: FieldForm, texts: readonly string[]): string[] | undefined {
  const good = all(form, texts);
  return good && good.length > 0 ? good : undefined;
}

/** The names of the fields that don't count, those that are missing too. */
export const badOnes = (forms: readonly FieldForm[], answer: Readonly<Record<string, readonly string[]>>): string[] =>
  forms.filter(form => !checked(form, answer[form.name] ?? [])).map(form => form.name);

function all(form: FieldForm, texts: readonly string[]): string[] | undefined {
  const of = form.of ?? [], most = form.most ?? Infinity;
  switch (form.sort) {
    case 'texts': return texts.map(text => told(form, text)).filter(text => text !== undefined && text !== '').slice(0, most) as string[];
    case 'names': {
      const names = texts.map(text => name(form, text)).filter(one => one !== undefined);
      return names.length === form.most && texts.length === form.most ? names : undefined;
    }
    case 'some-of': {
      const picks = [...new Set(texts.map(text => find(text, of)).filter(one => one !== undefined))].slice(0, most);
      return picks.length >= (form.least ?? 1) ? picks : undefined;
    }
    case 'other': return [...texts];
    default: {
      if (texts.length !== 1) return undefined;
      const one = single(form, texts[0]!, of);
      return one === undefined ? undefined : [one];
    }
  }
}

function single(form: FieldForm, text: string, of: readonly string[]): string | undefined {
  switch (form.sort) {
    case 'text': {
      const clean = told(form, text);
      return clean !== undefined && clean.length >= (form.shortest ?? 1) && clean.split(' ').length <= (form.words ?? Infinity) && !(form.noDigits && /\p{Nd}/u.test(clean)) ? clean : undefined;
    }
    case 'name': return name(form, text);
    case 'one-of': return find(text, of);
    case 'nearest': return find(text, of) ?? nearest(text, of);
    default: return text.length <= (form.longest ?? Infinity) ? text : undefined;
  }
}

function told(form: FieldForm, text: string): string | undefined {
  const clean = cleaned(text, form.speakers ?? []);
  return clean.length <= (form.longest ?? Infinity) && !NotSaid.test(clean) ? clean : undefined;
}

function name(form: FieldForm, text: string): string | undefined {
  const clean = cleaned(text.replace(/[. ]+$/, ''), []).replace(/\.+$/, '');
  return clean.length <= (form.longest ?? Infinity) && clean.split(' ').length <= (form.words ?? 3) && LatinName.test(clean) ? clean : undefined;
}

const isSame = (one: string, other: string): boolean => one.trim().toLowerCase() === other.trim().toLowerCase();
const find = (text: string, of: readonly string[]): string | undefined => of.find(one => isSame(one, text));

/** The one that is spelled most like it, if it is no more than a slip and no other is as near. */
function nearest(text: string, of: readonly string[]): string | undefined {
  const near = of.map(one => ({ one, slips: slips(one.toLowerCase(), text.trim().toLowerCase()) })).sort((a, b) => a.slips - b.slips);
  const [first, second] = near;
  return first && first.slips <= Math.floor(first.one.length / LettersPerSlip) && (!second || first.slips < second.slips) ? first.one : undefined;
}

/** How many letters have to be put in, taken out or changed. */
function slips(one: string, other: string): number {
  let row = Array.from({ length: other.length + 1 }, (_, at) => at);
  for (let i = 1; i <= one.length; i++) {
    const next = [i];
    for (let j = 1; j <= other.length; j++) next.push(Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (one[i - 1] === other[j - 1] ? 0 : 1)));
    row = next;
  }
  return row.at(-1)!;
}

/** "Ann (laughing): 'Let's  go.'" becomes "Let's go." */
function cleaned(text: string, speakers: readonly string[]): string {
  let clean = text.replace(/\s+/g, ' ').trim();
  for (const label of speakers.flatMap(speaker => [speaker, speaker.split(' ')[0]!]).filter(label => label !== '')) {
    const before = new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*(\\([^)]*\\))?\\s*:\\s*`, 'i').exec(clean);
    if (!before) continue;
    clean = clean.slice(before[0].length);
    break;
  }
  for (const [open, close] of Quotes) if (clean.length > 1 && clean.startsWith(open) && clean.endsWith(close)) return clean.slice(1, -1).trim();
  return clean;
}
