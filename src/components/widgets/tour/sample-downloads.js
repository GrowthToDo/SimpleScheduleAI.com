// The downloadable sample packs in public/samples/, built by scripts/sample-pack/ from the app's own
// output. Used under the home page viewer (HomeFiles) and on /how-it-works#files (DeliverableFiles).
const pack = (set) => ({
  zip: `/samples/sample-pack-${set}.zip`,
  files: [
    { name: 'Schedule PDF', href: `/samples/${set}/sample-${set}-schedule.pdf` },
    { name: 'Excel workbook', href: `/samples/${set}/sample-${set}-workbook.xlsx` },
    { name: 'Manager summary', href: `/samples/${set}/sample-${set}-manager-summary.pdf` },
    { name: 'Change log', href: `/samples/${set}/sample-${set}-change-log.pdf` },
  ],
  csv: `/samples/${set}/sample-${set}-change-log.csv`,
});

export const FULL = pack('full-coverage');
export const OPEN = pack('open-shift');
