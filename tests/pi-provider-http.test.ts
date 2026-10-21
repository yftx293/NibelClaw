import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import { expect, test } from 'vitest';
import { ModelRuntime } from '../container/agent-runner/node_modules/@earendil-works/pi-coding-agent/dist/index.js';
import { resolvePiProvider } from '../container/agent-runner/src/runtime/pi/pi-provider.js';
import { PiRuntimeAdapter } from '../container/agent-runner/src/runtime/pi/pi-runtime.js';
import { runPiQueryAttempt } from '../container/agent-runner/src/runtime/pi/pi-runner.js';
import { IpcTurnDeliveryTracker } from '../container/agent-runner/src/ipc-delivery.js';
import {
  attachStdoutHandler,
  createStdoutParserState,
} from '../src/agent-output-parser.js';

test.each([
  'openai-completions',
  'openai-responses',
  'anthropic-messages',
] as const)(
  'real Pi HTTP client round-trips %s against a local service',
  async (apiProtocol) => {
    const root = fs.mkdtempSync(
      path.join(os.tmpdir(), 'yanling-protocol-http-'),
    );
    let received: any;
    let rejectRequests = false;
    const answer = 'local protocol verified';
    const server = http.createServer(async (req, res) => {
      if (rejectRequests) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(
          JSON.stringify({
            error: {
              message: 'Incorrect API key provided',
              type: 'invalid_request_error',
              code: 'invalid_api_key',
            },
          }),
        );
        return;
      }
      let raw = '';
      for await (const chunk of req) raw += chunk;
      received = {
        url: req.url,
        authorization: req.headers.authorization,
        apiKey: req.headers['x-api-key'],
        body: JSON.parse(raw),
      };
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      const send = (event: any) =>
        res.write(
          `event: ${event.type || 'message'}\ndata: ${JSON.stringify(event)}\n\n`,
        );
      if (apiProtocol === 'openai-completions') {
        const chunk = {
          id: 'local',
          object: 'chat.completion.chunk',
          model: 'vendor/model',
          created: 1,
        };
        send({
          ...chunk,
          choices: [
            {
              index: 0,
              delta: { role: 'assistant', content: answer },
              finish_reason: null,
            },
          ],
        });
        send({
          ...chunk,
          choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
        });
        res.write('data: [DONE]\n\n');
      } else if (apiProtocol === 'openai-responses') {
        const item = {
          type: 'message',
          id: 'msg_local',
          role: 'assistant',
          status: 'completed',
          content: [{ type: 'output_text', text: answer, annotations: [] }],
        };
        send({
          type: 'response.created',
          response: { id: 'resp_local', status: 'in_progress', output: [] },
        });
        send({
          type: 'response.output_item.added',
          output_index: 0,
          item: { ...item, status: 'in_progress', content: [] },
        });
        send({
          type: 'response.content_part.added',
          item_id: item.id,
          output_index: 0,
          content_index: 0,
          part: { type: 'output_text', text: '', annotations: [] },
        });
        send({
          type: 'response.output_text.delta',
          item_id: item.id,
          output_index: 0,
          content_index: 0,
          delta: answer,
        });
        send({ type: 'response.output_item.done', output_index: 0, item });
        send({
          type: 'response.completed',
          response: {
            id: 'resp_local',
            status: 'completed',
            output: [item],
            usage: { input_tokens: 1, output_tokens: 4, total_tokens: 5 },
          },
        });
      } else {
        send({
          type: 'message_start',
          message: {
            id: 'msg_local',
            type: 'message',
            role: 'assistant',
            content: [],
            model: 'model',
            stop_reason: null,
            usage: { input_tokens: 1, output_tokens: 0 },
          },
        });
        send({
          type: 'content_block_start',
          index: 0,
          content_block: { type: 'text', text: '' },
        });
        send({
          type: 'content_block_delta',
          index: 0,
          delta: { type: 'text_delta', text: answer },
        });
        send({ type: 'content_block_stop', index: 0 });
        send({
          type: 'message_delta',
          delta: { stop_reason: 'end_turn' },
          usage: { output_tokens: 4 },
        });
        send({ type: 'message_stop' });
      }
      res.end();
    });
    try {
      await new Promise<void>((resolve) =>
        server.listen(0, '127.0.0.1', resolve),
      );
      const address = server.address() as { port: number };
      const runtime = await ModelRuntime.create({
        authPath: path.join(root, 'auth.json'),
        modelsPath: path.join(root, 'models.json'),
        refreshOnCreate: false,
      });
      const { model } = await resolvePiProvider(runtime, {
        apiProtocol,
        model: apiProtocol === 'anthropic-messages' ? 'model' : 'vendor/model',
        baseUrl: `http://127.0.0.1:${address.port}${apiProtocol === 'anthropic-messages' ? '' : '/v1'}`,
        apiKey: 'fixture-key',
      });
      const result = await runtime.completeSimple(
        model,
        {
          messages: [{ role: 'user', content: 'hello', timestamp: Date.now() }],
        },
        { signal: AbortSignal.timeout(5000) },
      );
      expect(result.stopReason).toBe('stop');
      expect(result.content).toContainEqual(
        expect.objectContaining({ type: 'text', text: answer }),
      );
      expect(received.url).toBe(
        apiProtocol === 'openai-completions'
          ? '/v1/chat/completions'
          : apiProtocol === 'openai-responses'
            ? '/v1/responses'
            : '/v1/messages',
      );
      expect(
        apiProtocol === 'anthropic-messages'
          ? received.apiKey
          : received.authorization,
      ).toBe(
        apiProtocol === 'anthropic-messages'
          ? 'fixture-key'
          : 'Bearer fixture-key',
      );
      expect(received.body.model).toBe(
        apiProtocol === 'anthropic-messages' ? 'model' : 'vendor/model',
      );
      const outputs: any[] = [];
      await runPiQueryAttempt({
        runtime: new PiRuntimeAdapter(),
        sessionOptions: {
          cwd: root,
          sessionDir: path.join(root, 'sessions'),
          allowedTools: [],
          model:
            apiProtocol === 'anthropic-messages' ? 'model' : 'vendor/model',
          provider: {
            apiProtocol,
            baseUrl: `http://127.0.0.1:${address.port}${apiProtocol === 'anthropic-messages' ? '' : '/v1'}`,
            apiKey: 'fixture-key',
          },
        },
        prompt: 'hello',
        containerInput: {
          prompt: 'hello',
          groupFolder: 'fixture',
          chatJid: 'web:fixture',
        },
        tracker: new IpcTurnDeliveryTracker(),
        emit: (output) => outputs.push(output),
        log: () => {},
        drainInput: () => [],
        shouldClose: () => false,
        shouldInterrupt: () => false,
        acceptIpcMessagesDuringQuery: false,
        onSessionId: () => {},
        onTurnActivated: () => {},
        onTurnCompleted: () => {},
      });
      expect(outputs).toContainEqual(
        expect.objectContaining({
          status: 'success',
          result: answer,
          inputTurnCompleted: true,
        }),
      );
      expect(outputs).toContainEqual(
        expect.objectContaining({
          status: 'stream',
          streamEvent: expect.objectContaining({
            eventType: 'text_delta',
            text: answer,
          }),
        }),
      );
      if (apiProtocol === 'openai-completions') {
        rejectRequests = true;
        const rejected = await runtime.completeSimple(
          model,
          {
            messages: [
              { role: 'user', content: 'hello', timestamp: Date.now() },
            ],
          },
          { signal: AbortSignal.timeout(5000) },
        );
        expect(rejected.stopReason).toBe('error');
        const state = createStdoutParserState();
        const stream = new PassThrough();
        const failures: any[] = [];
        attachStdoutHandler(stream, state, {
          groupName: 'local-http-fixture',
          label: 'Pi',
          resetTimeout: () => {},
          onOutput: async (output) => {
            failures.push(output);
          },
        });
        stream.end(
          `---MINICLAW_OUTPUT_START---${JSON.stringify({ status: 'error', result: null, error: rejected.errorMessage })}---MINICLAW_OUTPUT_END---`,
        );
        await state.outputChain;
        expect(failures[0]).toMatchObject({
          providerFailure: true,
          status: 'error',
          result: null,
        });
        expect(state.hasProviderFailureOutput).toBe(true);
      }
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
      if (
        !path
          .resolve(root)
          .startsWith(
            path.join(path.resolve(os.tmpdir()), 'yanling-protocol-http-'),
          )
      )
        throw new Error('Unsafe fixture cleanup');
      fs.rmSync(root, { recursive: true, force: true });
    }
  },
  10000,
);
