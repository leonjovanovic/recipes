import { photoFileName, unusedPhotoFiles } from './productPhoto';

const prawns = { id: 'mercadona-gamba', photo: 'https://example.com/22437.webp?v=2' };

/** A saved photo must be found again, and replaced when the photo link changes. */
describe('photoFileName', () => {
  it('gives the same name for the same photo, a new name when the link changes, none without a photo', () => {
    const name = photoFileName(prawns);
    expect(name).toBe(photoFileName({ ...prawns }));
    expect(photoFileName({ ...prawns, photo: 'https://example.com/22437.webp?v=3' })).not.toBe(
      name,
    );
    expect(photoFileName({ id: 'salt' })).toBeUndefined();
  });
});

/** Old photos must not pile up on the phone, and photos still in use must never be deleted. */
describe('unusedPhotoFiles', () => {
  it('lists photos of removed products and old photo links, keeps the ones in use', () => {
    const current = photoFileName(prawns) ?? '';
    const old = photoFileName({ ...prawns, photo: 'https://example.com/old.webp' }) ?? '';
    const gone = photoFileName({ id: 'gone', photo: 'https://example.com/x.webp' }) ?? '';
    expect(unusedPhotoFiles([current, old, gone], [prawns])).toEqual([old, gone]);
  });
});
