import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import QRCode from 'qrcode';

interface UpiQrDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  amount?: number;
  payeeName?: string;
  initialUpiId?: string | null;
  allowEdit?: boolean;
}

export default function UpiQrDialog({ open, onOpenChange, amount, payeeName, initialUpiId, allowEdit = true }: UpiQrDialogProps) {
  const [upiId, setUpiId] = useState(initialUpiId || '');
  const [qr, setQr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // when dialog opens, initialize upi and auto-generate if available
    if (open) {
      setUpiId(initialUpiId || '');
      setQr(null);
      if (initialUpiId) {
        generate(initialUpiId);
      }
    } else {
      setQr(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialUpiId]);

  const generate = async (id?: string) => {
    const useId = id ?? upiId;
    if (!useId) return;
    setLoading(true);
    try {
      const am = amount ? String(Number(amount).toFixed(2)) : undefined;
      const params = new URLSearchParams();
      params.set('pa', useId);
      if (payeeName) params.set('pn', payeeName);
      if (am) params.set('am', am);
      params.set('cu', 'INR');

      const upiUri = `upi://pay?${params.toString()}`;
      const dataUrl = await QRCode.toDataURL(upiUri, { margin: 1 });
      setQr(dataUrl);
    } catch (err) {
      setQr(null);
    } finally {
      setLoading(false);
    }
  };

  const copyUri = async () => {
    if (!upiId) return;
    const am = amount ? String(Number(amount).toFixed(2)) : undefined;
    const params = new URLSearchParams();
    params.set('pa', upiId);
    if (payeeName) params.set('pn', payeeName);
    if (am) params.set('am', am);
    params.set('cu', 'INR');
    const upiUri = `upi://pay?${params.toString()}`;
    await navigator.clipboard.writeText(upiUri);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Generate UPI QR</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Payee Name (optional)</label>
            <Input value={payeeName || ''} readOnly />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">UPI ID</label>
            <Input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="example@upi" readOnly={!allowEdit} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Amount (₹)</label>
            <Input value={amount ? amount.toFixed(2) : ''} readOnly />
          </div>

          <div className="flex gap-2 items-center">
            {allowEdit && (
              <Button onClick={() => generate()} disabled={!upiId || loading}>{loading ? 'Generating...' : 'Generate QR'}</Button>
            )}
            <Button variant="outline" onClick={() => { setQr(null); onOpenChange(false); }}>Close</Button>
            <Button variant="ghost" onClick={copyUri} disabled={!upiId}>Copy UPI URI</Button>
          </div>

          {qr && (
            <div className="mt-4 text-center">
              <img src={qr} alt="UPI QR" className="mx-auto" />
              <p className="mt-2 text-sm text-muted-foreground break-all">Scanning this QR with a UPI app will initiate a real payment.</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
