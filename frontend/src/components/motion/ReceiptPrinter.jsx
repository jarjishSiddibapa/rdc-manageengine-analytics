import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { Button, Modal } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import { useCalm } from '../../hooks/useMedia';
import Barcode from './Barcode';

const STATUS = { read: 'Reading the record…', print: 'Printing…', done: 'Ready' };

// Prints only the slip: a copy of it is put beside the app, and the print style sheet hides everything else.
function printNode(node) {
  const root = document.createElement('div');
  root.className = 'print-root';
  root.appendChild(node.cloneNode(true));
  document.body.appendChild(root);
  const clean = () => { root.remove(); window.removeEventListener('afterprint', clean); };
  window.addEventListener('afterprint', clean);
  window.print();
}

// A small printer that feeds out a slip. slip = { name, heading, sub, kind, rows: [[label, value] | { section }], total, code }
export default function ReceiptPrinter({ slip, onClose, actions }) {
  const calm = useCalm();
  const [phase, setPhase] = useState('read');
  const [printedAt, setPrintedAt] = useState(null);
  const paper = useRef(null);
  const name = slip?.name;

  useEffect(() => {
    if (!name) return undefined;
    setPrintedAt(dayjs().format('DD-MMM-YYYY hh:mm A'));
    if (calm) { setPhase('done'); return undefined; }
    setPhase('read');
    const timers = [setTimeout(() => setPhase('print'), 500), setTimeout(() => setPhase('done'), 2300)];
    return () => timers.forEach(clearTimeout);
  }, [name, calm]);

  return (
    <Modal open={!!slip} onCancel={onClose} title={slip ? `${slip.kind} · ${slip.name}` : ''} footer={null} width={420} centered destroyOnHidden>
      {slip && (
        <div className="printer-wrap">
          <div className={`printer phase-${phase}`}>
            <div className="printer-screen" role="status">
              <i className="printer-led" aria-hidden="true" />
              <span>{STATUS[phase]}</span>
              <b>{slip.name}</b>
            </div>
            <div className="printer-slot" aria-hidden="true" />
          </div>
          <div className="printer-feed">
            {phase !== 'read' && (
              <div className="slip" ref={paper}>
                <div className="slip-head"><b>{slip.heading}</b>{slip.sub && <span>{slip.sub}</span>}<em>{slip.kind}</em></div>
                <dl>
                  {slip.rows.map(row => (row.section
                    ? <div key={row.section} className="slip-section">{row.section}</div>
                    : <div key={row[0]} className="slip-row"><dt>{row[0]}</dt><dd>{row[1]}</dd></div>))}
                </dl>
                {slip.total && <div className="slip-total"><span>{slip.total[0]}</span><b>{slip.total[1]}</b></div>}
                {slip.code && <div className="slip-code"><Barcode value={slip.code} height={36} /><span>{slip.name}</span></div>}
                <div className="slip-foot">Printed {printedAt}<br />From this app&apos;s read-only copy of ManageEngine</div>
              </div>
            )}
          </div>
          <div className="printer-actions">
            {actions}
            <Button type="primary" icon={<PrinterOutlined />} disabled={phase !== 'done'} onClick={() => printNode(paper.current)}>Print slip</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
