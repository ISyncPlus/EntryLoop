import { afterEach, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CameraScanner } from './CameraScanner';
const state = vi.hoisted(() => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { gate, release: () => release(), start: vi.fn() };
});
vi.mock('@zxing/browser', async () => {
  await state.gate;
  return {
    BrowserQRCodeReader: class {
      decodeFromVideoDevice(...args: unknown[]) {
        return state.start(...args);
      }
    },
  };
});
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, 'mediaDevices');
});
it('never starts camera capture after the user cancels while the decoder is loading', async () => {
  vi.stubGlobal('isSecureContext', true);
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia: vi.fn() },
  });
  render(<CameraScanner onPayload={vi.fn()} disabled={false} />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Scan with camera' }));
  await user.click(screen.getByRole('button', { name: 'Stop camera' }));
  await act(async () => {
    state.release();
    await vi.dynamicImportSettled();
  });
  expect(state.start).not.toHaveBeenCalled();
});

it('reports a rejected payload handler instead of leaving an unhandled promise', async () => {
  vi.stubGlobal('isSecureContext', true);
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia: vi.fn() },
  });
  const stop = vi.fn();
  state.start.mockImplementation(async (_device, _video, callback) => {
    callback({ getText: () => 'signed payload' }, undefined, { stop });
    return { stop };
  });
  const onPayload = vi
    .fn()
    .mockRejectedValue(new Error('Storage write failed.'));
  render(<CameraScanner onPayload={onPayload} disabled={false} />);
  await userEvent
    .setup()
    .click(screen.getByRole('button', { name: 'Scan with camera' }));
  await act(async () => {
    await vi.dynamicImportSettled();
  });
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Storage write failed.',
  );
  expect(onPayload).toHaveBeenCalledWith('signed payload');
  expect(stop).toHaveBeenCalled();
});
