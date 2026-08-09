import { register } from '../router.js';
import * as core from '../../core/watchlist.js';

register('watchlist', {
  description: 'Watchlist tools (get, add, add-bulk, cloud-list, cloud-create, cloud-append)',
  subcommands: new Map([
    ['get', {
      description: 'Get symbols from the *active* watchlist panel (UI)',
      handler: () => core.get(),
    }],
    ['add', {
      description: 'Add a symbol to the active panel (UI). Prefer cloud-create for named lists.',
      handler: (opts, positionals) => {
        if (!positionals[0]) throw new Error('Symbol required. Usage: tv watchlist add AAPL');
        return core.add({ symbol: positionals[0] });
      },
    }],
    ['remove', {
      description: 'Remove one or more symbols from the active watchlist',
      handler: (opts, positionals) => {
        if (!positionals.length) throw new Error('Symbols required. Usage: tv watchlist remove AAPL MSFT');
        return core.remove({ symbols: positionals });
      },
    }],
    ['add-bulk', {
      description: 'Add multiple symbols to the active panel (UI). Prefer cloud-create for named/mobile lists.',
      handler: (opts, positionals) => {
        if (!positionals.length) throw new Error('Symbols required. Usage: tv watchlist add-bulk AAPL MSFT GOOGL');
        return core.addBulk({ symbols: positionals });
      },
    }],
    ['cloud-list', {
      description: 'List named cloud watchlists (REST+cookies; no chart required)',
      handler: () => core.cloudList(),
    }],
    ['cloud-create', {
      description: 'Create named cloud list. Usage: tv watchlist cloud-create "Name" SYM1 SYM2 ...',
      handler: (opts, positionals) => {
        const name = positionals[0];
        const symbols = positionals.slice(1);
        if (!name || !symbols.length) {
          throw new Error('Usage: tv watchlist cloud-create "Martis Gold Silver" TVC:GOLD AMEX:GDX ...');
        }
        return core.cloudCreate({ name, symbols });
      },
    }],
    ['cloud-append', {
      description: 'Append to named cloud list. Usage: tv watchlist cloud-append "Name" SYM1 ...',
      handler: (opts, positionals) => {
        const name = positionals[0];
        const symbols = positionals.slice(1);
        if (!name || !symbols.length) {
          throw new Error('Usage: tv watchlist cloud-append "Name" SYM1 SYM2 ...');
        }
        return core.cloudAppend({ name, symbols });
      },
    }],
  ]),
});
