import { useRef } from 'react';
import type { Track } from './catalog';

/**
 * "How is this stored?": a modal that explains where the audio lives and what
 * the browser checks before it plays. Uses the native <dialog>, so focus is
 * trapped, Escape closes it and the page behind is inert without extra code.
 * Every claim here mirrors source.ts / catalog.ts / ckbfs/resolver.ts; keep
 * them in step if that code changes.
 */
export function StorageInfo({ track }: { track?: Track }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const pointer = track?.ckbfs;
  const close = () => dialog.current?.close();
  // showModal() would focus the first button (Close, at the bottom) and scroll there; start at the top instead.
  const open = () => { dialog.current?.showModal(); heading.current?.focus(); };

  return <>
    <button type="button" className="how-link" onClick={open} aria-label="How is this music stored?" title="How is this music stored?"><span aria-hidden="true">?</span></button>
    <dialog ref={dialog} className="storage-info" aria-labelledby="storage-info-title"
      onClick={e => { if (e.target === dialog.current) close(); }}>
      <div className="storage-body">
        <header>
          <p className="eyebrow">On chain, not on a server</p>
          <h2 id="storage-info-title" ref={heading} tabIndex={-1}>How this music is stored and served</h2>
        </header>

        <ol className="storage-steps">
          <li>
            <h3>The audio lives on CKB</h3>
            <p>Each song is a 48 kbps Opus file written to the Nervos CKB Pudge testnet with CKBFS, a file
              protocol for CKB. The file is cut into pieces of about 88 kB, each carried in the witness of its own
              transaction, and one cell holds the file's name, type and checksum and points back through the chain
              of pieces. That cell's capacity stays locked for as long as the file exists.</p>
          </li>
          <li>
            <h3>This website holds no audio</h3>
            <p>The site serves only the player, the cover art and a catalog. For each song the catalog lists the
              cell's Type ID, the file's size in bytes and its blake2b content hash. There is no copy of the audio
              on the web server to fall back on.</p>
          </li>
          <li>
            <h3>Your browser reads the chain directly</h3>
            <p>When you press play, your browser asks a public CKB node (testnet.ckb.dev) for the live cell with
              that Type ID, checks the node really is on Pudge, then follows the cell back through every transaction
              and joins the pieces in order.</p>
          </li>
          <li>
            <h3>Nothing unverified is played</h3>
            <p>The joined file must match the Adler-32 checksum stored on chain, then the exact byte count and
              blake2b hash in the catalog. Only then is it handed to the audio player, as a local copy that is kept
              for this visit so replays need no new requests. A file that fails any check is refused.</p>
          </li>
        </ol>

        {pointer && <dl className="storage-facts" aria-label={`Storage details for ${track!.title}`}>
          <div><dt>This track</dt><dd>{track!.title}</dd></div>
          <div><dt>Size on chain</dt><dd>{(pointer.bytes / 1024).toFixed(0)} kB, {pointer.contentType}</dd></div>
          <div><dt>Type ID</dt><dd><code>{pointer.typeId}</code></dd></div>
          <div><dt>Content hash</dt><dd><code>{pointer.contentHash}</code></dd></div>
        </dl>}

        <p className="storage-note">If the public node is down, songs cannot play: that is the cost of having no
          hosted copy.</p>

        <button type="button" className="storage-close" onClick={close}>Close</button>
      </div>
    </dialog>
  </>;
}
