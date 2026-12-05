import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StorageInfo } from '../src/music/StorageInfo';
import type { Track } from '../src/music/catalog';

const onChain: Track = {
  n: 8, title: 'Swap the Lock', style: 'Memphis phonk', duration: 117.7, source: 'RFC 42: Omnilock',
  link: 'https://example.com/rfc42', lyrics: 'swap the lock',
  ckbfs: { typeId: `0x${'ab'.repeat(32)}`, contentHash: `0x${'cd'.repeat(32)}`, bytes: 716_800, contentType: 'audio/webm' },
};

describe('StorageInfo', () => {
  it('names the question-mark trigger for screen readers', () => {
    const html = renderToStaticMarkup(createElement(StorageInfo, {}));
    expect(html).toMatch(/<button[^>]*aria-label="How is this music stored\?"[^>]*><span aria-hidden="true">\?<\/span><\/button>/);
  });

  it("shows the current track's own on-chain pointer", () => {
    const html = renderToStaticMarkup(createElement(StorageInfo, { track: onChain }));
    expect(html).toContain(onChain.ckbfs!.typeId);
    expect(html).toContain(onChain.ckbfs!.contentHash);
    expect(html).toContain('700 kB, audio/webm');
  });

  it('omits the details block for a track with no pointer', () => {
    const html = renderToStaticMarkup(createElement(StorageInfo, { track: { ...onChain, ckbfs: undefined, url: '/a.mp3' } }));
    expect(html).not.toContain('storage-facts');
  });
});
