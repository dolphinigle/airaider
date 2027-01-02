import { attackWords } from './attack.ts';
import { card } from './card.ts';
import { comments } from './comments.ts';
import { back, epilogue } from './epilogue.ts';
import { event } from './event.ts';
import { nickname } from './nickname.ts';
import { questTalk } from './quest.ts';
import type { Recipe } from './recipe.ts';
import { thrallWords } from './thrall.ts';

export { readAnswer, shapeOf, type Prompt, type Recipe } from './recipe.ts';

export const recipes: ReadonlyMap<string, Recipe> = new Map([card, attackWords, thrallWords, nickname, questTalk, event, comments, epilogue, back].map(recipe => [recipe.kind, recipe]));
