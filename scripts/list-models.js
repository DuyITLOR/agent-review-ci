#!/usr/bin/env node
// npm run list-models: print the model ids an OpenAI-compatible server offers,
// so REVIEWER_MODEL is copied from the server and never guessed.
import { listModels } from '../reviewer/providers/openai-compatible.js';

const ids = await listModels();
console.log(ids.sort().join('\n'));
