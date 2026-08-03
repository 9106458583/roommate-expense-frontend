import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowRight, CheckCircle2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import type { Settlement } from '@/types';
import { Button } from '@/components/ui/button';
import UpiQrDialog from '@/components/ui/UpiQrDialog';
import { useState } from 'react';
import type { Roommate } from '@/types';

interface SettlementPanelProps {
  settlements: Settlement[];
  roommates?: Roommate[];
}

export function SettlementPanel({ settlements, roommates = [] }: SettlementPanelProps) {
  const formatAmount = (amount: number) => {
    return `₹${amount.toFixed(2)}`;
  };

  const [qrOpen, setQrOpen] = useState(false);
  const [qrAmount, setQrAmount] = useState<number | undefined>(undefined);
  const [qrPayee, setQrPayee] = useState<string | undefined>(undefined);
  const [qrUpi, setQrUpi] = useState<string | undefined>(undefined);
  const [sortField, setSortField] = useState<string>('from_name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4" />;
    return sortDirection === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
  };

  const sortedSettlements = [...settlements].sort((a, b) => {
    let aValue: any, bValue: any;

    switch (sortField) {
      case 'from_name':
        aValue = a.from_name.toLowerCase();
        bValue = b.from_name.toLowerCase();
        break;
      case 'to_name':
        aValue = a.to_name.toLowerCase();
        bValue = b.to_name.toLowerCase();
        break;
      case 'amount':
        aValue = a.amount;
        bValue = b.amount;
        break;
      default:
        return 0;
    }

    if (sortDirection === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  if (settlements.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-success" />
            Settlement Status
          </CardTitle>
          <CardDescription>
            Current settlement recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="bg-accent border-success/20">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <AlertDescription className="ml-2">
              All balances are settled! No payments needed.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-green-50 to-white border-green-200 py-0">
      <CardHeader className="bg-gradient-to-r from-green-100 to-green-50 border-b border-green-200 py-3 sm:py-4">
        <CardTitle className="text-green-900 flex items-center gap-2 text-lg sm:text-xl">
          <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
          <span className="hidden sm:inline">Settlement Recommendations</span>
          <span className="sm:hidden">Settlements</span>
        </CardTitle>
        <CardDescription className="text-green-700 text-sm">
          <span className="hidden sm:inline">Optimized payment plan to settle all balances ({settlements.length} transaction{settlements.length !== 1 ? 's' : ''})</span>
          <span className="sm:hidden">{settlements.length} payment{settlements.length !== 1 ? 's' : ''} needed</span>
        </CardDescription>
        <div className="flex flex-wrap gap-1 sm:gap-2 mt-3 sm:mt-4">
          <Button variant="outline" size="sm" onClick={() => handleSort('from_name')} className="flex items-center gap-1 border-green-300 text-green-700 hover:bg-green-100 text-xs px-2 py-1 h-7">
            From {getSortIcon('from_name')}
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleSort('to_name')} className="flex items-center gap-1 border-green-300 text-green-700 hover:bg-green-100 text-xs px-2 py-1 h-7">
            To {getSortIcon('to_name')}
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleSort('amount')} className="flex items-center gap-1 border-green-300 text-green-700 hover:bg-green-100 text-xs px-2 py-1 h-7">
            Amount {getSortIcon('amount')}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-2 sm:p-6">
        <div className="max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-green-400 scrollbar-track-green-100">
          <div className="space-y-2 sm:space-y-4">
            {sortedSettlements.map((settlement, index) => (
              <div
                key={`${settlement.from_id}-${settlement.to_id}-${index}`}
                className="bg-white border border-green-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
              >
                {/* Mobile Layout */}
                <div className="block sm:hidden">
                  <div className="p-3 bg-gradient-to-r from-green-50 to-white">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                          <span className="text-sm font-bold text-green-700">
                            {settlement.from_name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 text-sm">{settlement.from_name}</div>
                          <div className="text-xs text-gray-500">Pays</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">
                          {formatAmount(settlement.amount)}
                        </div>
                        <div className="text-xs text-gray-500">Amount</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-center my-2">
                      <div className="flex items-center gap-2 bg-green-500 text-white px-3 py-1 rounded-full">
                        <ArrowRight className="h-3 w-3" />
                        <span className="text-xs font-medium">TO</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                          <span className="text-sm font-bold text-green-700">
                            {settlement.to_name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 text-sm">{settlement.to_name}</div>
                          <div className="text-xs text-gray-500">Receives</div>
                        </div>
                      </div>
                    </div>

                    <Button
                      className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-2 rounded-lg shadow-md"
                      onClick={() => {
                        const payee = roommates.find(r => r.id === settlement.to_id);
                        setQrAmount(settlement.amount);
                        setQrPayee(settlement.to_name);
                        setQrUpi(payee ? (payee as any).upi_id : undefined);
                        setQrOpen(true);
                      }}
                    >
                      💳 Pay Now
                    </Button>
                  </div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden sm:flex sm:items-center sm:justify-between p-3">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                        <span className="text-sm font-medium text-green-700">
                          {settlement.from_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{settlement.from_name}</div>
                        <div className="text-xs text-gray-500">Payer</div>
                      </div>
                    </div>

                    <div className="w-6 h-6 rounded-full  flex items-center justify-center">
                      <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                        <span className="text-sm font-medium text-green-700">
                          {settlement.to_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{settlement.to_name}</div>
                        <div className="text-xs text-gray-500">Receiver</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xl font-bold text-green-600">
                        {formatAmount(settlement.amount)}
                      </div>
                      <div className="text-xs text-gray-500">Amount to pay</div>
                    </div>
                    <Button
                      size="sm"
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2"
                      onClick={() => {
                        const payee = roommates.find(r => r.id === settlement.to_id);
                        setQrAmount(settlement.amount);
                        setQrPayee(settlement.to_name);
                        setQrUpi(payee ? (payee as any).upi_id : undefined);
                        setQrOpen(true);
                      }}
                    >
                      Pay Now
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <UpiQrDialog open={qrOpen} onOpenChange={setQrOpen} amount={qrAmount} payeeName={qrPayee} initialUpiId={qrUpi} allowEdit={false} />
        {/* <div className="mt-4 sm:mt-6 p-3 sm:p-4 rounded-xl bg-gradient-to-r from-green-50 to-green-100 border border-green-200">
          <p className="text-xs sm:text-sm text-green-800 flex items-start sm:items-center gap-2">
            <span className="text-base sm:text-lg">💡</span>
            <span><span className="font-semibold">Smart Settlement:</span> This is the minimum number of transactions needed to settle all balances efficiently.</span>
          </p>
        </div> */}
      </CardContent>
    </Card>
  );
}
