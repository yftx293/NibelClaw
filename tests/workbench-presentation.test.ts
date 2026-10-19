import { expect, test } from 'vitest';
import { resolveRunPresentation } from '../web/src/features/workbench/run-presentation';

test('connection loss never turns an unfinished run into success', () => {
  expect(
    resolveRunPresentation({
      connection: 'reconnecting',
      waiting: false,
      finalization: 'completed',
    }).phase,
  ).toBe('reconnecting');
  expect(
    resolveRunPresentation({ connection: 'offline', waiting: true }).phase,
  ).toBe('offline');
  expect(
    resolveRunPresentation({ connection: 'connected', waiting: false }).phase,
  ).toBe('ready');
});
test('only explicit delivery outcomes produce terminal labels', () => {
  expect(
    resolveRunPresentation({
      connection: 'connected',
      waiting: false,
      finalization: 'completed',
    }).phase,
  ).toBe('completed');
  expect(
    resolveRunPresentation({
      connection: 'connected',
      waiting: false,
      finalization: 'error',
    }).phase,
  ).toBe('error');
  expect(
    resolveRunPresentation({
      connection: 'connected',
      waiting: false,
      finalization: 'interrupted',
    }).phase,
  ).toBe('interrupted');
  expect(
    resolveRunPresentation({
      connection: 'connected',
      waiting: false,
      finalization: 'delivery_uncertain',
    }).phase,
  ).toBe('uncertain');
});
test('live waiting and tool states take priority over the previous completion', () => {
  expect(
    resolveRunPresentation({
      connection: 'connected',
      waiting: true,
      finalization: 'completed',
    }).phase,
  ).toBe('waiting');
  expect(
    resolveRunPresentation({ connection: 'connected', waiting: true, tools: 1 })
      .phase,
  ).toBe('tools');
});
