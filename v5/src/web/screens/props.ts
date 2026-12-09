// What every GUI screen gets: the state, its choices, and the two ways to act (both send a listed choice's command, D-0201).
import type { Dispatch, SetStateAction } from 'react';
import type { Choice, Command, GameEvent, GameState, StepResult } from '../../engine/types';
import type { Prefs } from '../App';

export interface ScreenProps {
  s: GameState;
  cs: Choice[];                                  // choices(s)
  send: (c: Choice) => void;                     // apply a choice (events shown as toasts)
  act: (cmd: Command) => StepResult | null;      // apply a listed choice's command and get its events (the run screen animates them)
  toast: (events: GameEvent[], before?: GameState | null, after?: GameState | null) => void; // show events as toasts (a chain of `act`s, or a refused drag's reason as an error); with the states, the gold it cost too
  prefs: Prefs;
  setPrefs: Dispatch<SetStateAction<Prefs>>;
  aiWait?: boolean;                              // the report is waiting for next week's quest cards (D-0721; D-1191: End week waits for nothing): a spinner on the button
  reportWriting?: boolean | null;               // D-1101 point 2: the end-of-week report still waits on the AI (true) or is back (false); null with the AI off (the run's Skip waits on it)
  prepping?: boolean | null;                     // D-0721: next week's prepared quests still wait on the AI (true) or are all back (false); null with the AI off (the run's Skip shows it)
  onLast?: () => void;                           // D-1103 point 1312: open last week's end-of-week report (the hold's Last week door)
  aiOn: boolean;                                 // an AI mode is on: free-text AI commands (a building theme) are offered (ui-ai.md Open details)
}
