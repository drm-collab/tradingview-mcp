import { z } from 'zod';
import { jsonResult } from './_format.js';
import * as core from '../core/watchlist.js';

export function registerWatchlistTools(server) {
  server.tool('watchlist_get', 'Get all symbols from the current TradingView watchlist with last price, change, and change%', {}, async () => {
    try { return jsonResult(await core.get()); }
    catch (err) { return jsonResult({ success: false, error: err.message }, true); }
  });

  server.tool('watchlist_add', 'Add a symbol to the TradingView watchlist', {
    symbol: z.string().describe('Symbol to add (e.g., AAPL, BTCUSD, ES1!, NYMEX:CL1!)'),
  }, async ({ symbol }) => {
    try { return jsonResult(await core.add({ symbol })); }
    catch (err) {
      // Try to close any open search/input on error
      try {
        const { getClient } = await import('../connection.js');
        const c = await getClient();
        await c.Input.dispatchKeyEvent({ type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
        await c.Input.dispatchKeyEvent({ type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      } catch (_) {}
      return jsonResult({ success: false, error: err.message }, true);
    }
  });

  server.tool('watchlist_remove', 'Remove one or more symbols from the TradingView watchlist', {
    symbols: z.array(z.string()).describe('Symbols to remove (e.g., ["AAPL", "NASDAQ:MSFT"]). Bare tickers auto-resolve.'),
  }, async ({ symbols }) => {
    try { return jsonResult(await core.remove({ symbols })); }
    catch (err) {
      try {
        const { getClient } = await import('../connection.js');
        const c = await getClient();
        await c.Input.dispatchKeyEvent({ type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
        await c.Input.dispatchKeyEvent({ type: 'keyUp', key: 'Escape', code: 'Escape' });
      } catch (_) {}
      return jsonResult({ success: false, error: err.message }, true);
    }
  });

  server.tool('watchlist_add_bulk', 'Add multiple symbols to the *active* TradingView watchlist panel (UI). Does NOT create a named cloud list — use watchlist_cloud_create for named lists that sync to mobile.', {
    symbols: z.array(z.string()).describe('Array of symbols to add (e.g., ["AAPL", "MSFT", "GOOGL"])'),
  }, async ({ symbols }) => {
    try { return jsonResult(await core.addBulk({ symbols })); }
    catch (err) {
      try {
        const { getClient } = await import('../connection.js');
        const c = await getClient();
        await c.Input.dispatchKeyEvent({ type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
        await c.Input.dispatchKeyEvent({ type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      } catch (_) {}
      return jsonResult({ success: false, error: err.message }, true);
    }
  });

  server.tool(
    'watchlist_cloud_list',
    'List all named custom cloud watchlists (id, name, symbols). Works without an open chart — needs Desktop signed in + CDP :9222.',
    {},
    async () => {
      try { return jsonResult(await core.cloudList()); }
      catch (err) { return jsonResult({ success: false, error: err.message }, true); }
    }
  );

  server.tool(
    'watchlist_cloud_create',
    'Create a *named* cloud watchlist with symbols (or append if name exists). Syncs to mobile. Prefer this over watchlist_add_bulk when user asks for a named list / phone list. Requires Desktop CDP cookies (tv_launch).',
    {
      name: z.string().describe('Watchlist name, e.g. "Martis Gold Silver"'),
      symbols: z.array(z.string()).describe('Symbols, preferably EXCHANGE:SYMBOL (AMEX:GDX, TVC:GOLD)'),
    },
    async ({ name, symbols }) => {
      try { return jsonResult(await core.cloudCreate({ name, symbols })); }
      catch (err) { return jsonResult({ success: false, error: err.message }, true); }
    }
  );

  server.tool(
    'watchlist_cloud_append',
    'Append symbols to an existing named cloud watchlist by name or id.',
    {
      name: z.string().optional().describe('List name'),
      id: z.union([z.string(), z.number()]).optional().describe('List id'),
      symbols: z.array(z.string()).describe('Symbols to append'),
    },
    async ({ name, id, symbols }) => {
      try { return jsonResult(await core.cloudAppend({ name, id, symbols })); }
      catch (err) { return jsonResult({ success: false, error: err.message }, true); }
    }
  );
}
